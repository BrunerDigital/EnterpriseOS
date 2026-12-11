import { agentOperations } from "@/lib/agents/catalog";

const jsonObject = { type: "object" };
const objectResponse = { description: "JSON response", content: { "application/json": { schema: jsonObject } } };
const responses = {
  "400": { description: "Invalid input" },
  "401": { description: "Missing, expired, revoked, or invalid bearer key" },
  "403": { description: "The key lacks the required permission" },
  "429": { description: "Rate limited. Retry after the indicated delay." },
  "503": { description: "Operation unavailable. The error response includes a diagnostic reference." }
};

const postBody = {
  "create-task": {
    type: "object", required: ["requestId", "contactId", "title"], additionalProperties: false,
    properties: {
      requestId: { type: "string", format: "uuid", description: "Reuse this ID for retries of the same request for up to 90 days" },
      contactId: { type: "string", format: "uuid" },
      title: { type: "string", minLength: 1, maxLength: 160 },
      priority: { type: "integer", minimum: 1, maximum: 5, default: 3 },
      dueAt: { type: "string", format: "date-time" }
    }
  },
  "report-error": {
    type: "object", required: ["app", "code"], additionalProperties: false,
    properties: {
      app: { type: "string", maxLength: 48, example: "customer-portal" },
      code: { type: "string", maxLength: 48, example: "InvoiceLoadFailed" },
      route: { type: "string", maxLength: 180, pattern: "^/", example: "/invoices/[id]" },
      release: { type: "string", maxLength: 48, example: "v1.4.0" }
    }
  }
} as const;

const pageParameters = [
  { name: "limit", in: "query", schema: { type: "integer", minimum: 1, maximum: 50, default: 25 } },
  { name: "offset", in: "query", schema: { type: "integer", minimum: 0, maximum: 5000, default: 0 } }
];

export function GET() {
  const paths = Object.fromEntries(Object.entries(agentOperations).map(([name, definition]) => {
    const write = name === "create-task" || name === "report-error" ? name : null;
    return ["/api/agent/v1/" + name, {
      [definition.method.toLowerCase()]: {
        operationId: name.replace(/-([a-z])/g, (_, character: string) => character.toUpperCase()),
        summary: definition.summary,
        description: definition.scope ? "Required permission " + definition.scope : "Any valid Digital360 agent key",
        ...("paginated" in definition ? { parameters: pageParameters } : {}),
        ...(write ? { requestBody: { required: true, content: { "application/json": { schema: postBody[write] } } } } : {}),
        responses: {
          ...responses,
          ...(write === "report-error" ? { "202": objectResponse } : { "200": objectResponse }),
          ...(write === "create-task" ? { "201": objectResponse, "404": { description: "Contact unavailable in the key's workspace" },
            "409": { description: "The request ID was previously used for a different task or the original task was removed" } } : {})
        }
      }
    }];
  }));
  return Response.json({
    openapi: "3.1.0",
    info: { title: "Digital360 Agent API", version: "1.0.0", description: "Workspace-scoped operations for agent and service integrations." },
    servers: [{ url: "/" }],
    security: [{ AgentKey: [] }],
    components: { securitySchemes: { AgentKey: { type: "http", scheme: "bearer", bearerFormat: "Digital360 agent key" } } },
    paths
  }, { headers: { "Cache-Control": "public, max-age=300" } });
}
