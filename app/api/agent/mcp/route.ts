import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { z } from "zod";
import { agentOperations, isAgentOperation, taskInput } from "@/lib/agents/catalog";
import { externalReport } from "@/lib/diagnostics/format";
import { authorizeAgent } from "@/lib/server/agent-access";
import { runAgentOperation } from "@/lib/server/agent-operation";
import { readBoundedJson } from "@/lib/server/bounded-json";
import { captureServerError } from "@/lib/server/diagnostics";

export const dynamic = "force-dynamic";

const envelope = z.object({ method: z.string(), params: z.unknown().optional() }).passthrough();
const toolRequest = z.object({ name: z.string() });
const paging = z.object({
  limit: z.number().int().min(1).max(50).optional(),
  offset: z.number().int().min(0).max(5000).optional()
}).strict();

function fail(status: number, error: string) {
  const headers = new Headers({ "Cache-Control": "no-store" });
  if (status === 401) headers.set("WWW-Authenticate", 'Bearer realm="Digital360"');
  if (status === 429) headers.set("Retry-After", "60");
  return Response.json({ error }, { status, headers });
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return fail(403, "origin_denied");

  const body = envelope.safeParse(await readBoundedJson(request, 12_288));
  if (!body.success) return fail(400, "invalid_message");
  const call = body.data.method === "tools/call";
  const input = call ? toolRequest.safeParse(body.data.params) : null;
  const operation = input?.success ? input.data.name.replaceAll("_", "-") : "capabilities";
  if ((call && !input?.success) || !isAgentOperation(operation)) return fail(404, "operation_not_found");

  try {
    const agent = await authorizeAgent(request, operation);
    if (agent.status !== 200) return fail(agent.status,
      agent.status === 403 ? "missing_permission" : agent.status === 429 ? "rate_limit_exceeded" : "invalid_key");

    const server = new McpServer({ name: "Digital360", version: "1.0.0" });
    const transport = new WebStandardStreamableHTTPServerTransport({ enableJsonResponse: true });
    for (const name of Object.keys(agentOperations).filter(isAgentOperation)) {
      const definition = agentOperations[name];
      if (definition.scope && !agent.scopes.includes(definition.scope)) continue;
      const inputSchema = name === "create-task" ? taskInput : name === "report-error" ? externalReport :
        "paginated" in definition ? paging : z.object({}).strict();
      server.registerTool(name.replaceAll("-", "_"), {
        description: definition.summary,
        inputSchema,
        annotations: { readOnlyHint: definition.method === "GET", destructiveHint: false, openWorldHint: false }
      }, async args => {
        if (!call || name !== operation) {
          return { isError: true, content: [{ type: "text", text: "This operation was not authorized." }] };
        }
        const url = new URL("/api/agent/v1/" + name, request.url);
        const write = definition.method === "POST";
        if (!write) for (const [key, value] of Object.entries(args)) {
          if (typeof value === "number") url.searchParams.set(key, String(value));
        }
        const operationRequest = new Request(url, {
          method: definition.method,
          ...(write ? { headers: { "content-type": "application/json" }, body: JSON.stringify(args) } : {})
        });
        const result = await runAgentOperation(operationRequest, name, agent);
        return { isError: !result.ok, content: [{ type: "text", text: await result.text() }] };
      });
    }

    try {
      await server.connect(transport);
      const response = await transport.handleRequest(request, { parsedBody: body.data });
      const headers = new Headers(response.headers);
      headers.set("Cache-Control", "no-store");
      return new Response(response.body, { status: response.status, headers });
    } finally {
      await server.close();
    }
  } catch (error) {
    await captureServerError(error, "/api/agent/mcp");
    return fail(503, "operation_unavailable");
  }
}

export function GET() {
  return new Response(null, { status: 405, headers: { Allow: "POST", "Cache-Control": "no-store" } });
}

export const DELETE = GET;
