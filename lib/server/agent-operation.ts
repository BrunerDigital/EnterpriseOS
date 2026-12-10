import { z } from "zod";
import "server-only";
import { agentOperations, pagination, taskInput, type OperationName } from "@/lib/agents/catalog";
import { externalReport } from "@/lib/diagnostics/format";
import { agentDigest, authorizeAgent, permittedOperations, readAgentRecords } from "@/lib/server/agent-access";
import { readBoundedJson } from "@/lib/server/bounded-json";
import { captureServerError, recordDiagnostic } from "@/lib/server/diagnostics";
import { createAdminClient } from "@/lib/supabase/admin";

type AuthorizedAgent = Extract<Awaited<ReturnType<typeof authorizeAgent>>, { status: 200 }>;
const taskResult = z.discriminatedUnion("status", [
  z.object({ status: z.literal(200), id: z.string().uuid(), replayed: z.literal(true) }),
  z.object({ status: z.literal(201), id: z.string().uuid(), replayed: z.literal(false) }),
  z.object({ status: z.literal(403) }),
  z.object({ status: z.literal(404) }),
  z.object({ status: z.literal(409) })
]);

function json(data: unknown, status = 200, headers?: Record<string, string>) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store", ...headers } });
}

function reject(status: number, error: string) {
  return json({ error }, status, status === 429 ? { "Retry-After": "60" } :
    status === 401 ? { "WWW-Authenticate": 'Bearer realm="Digital360"' } : undefined);
}

export async function runAgentOperation(request: Request, operation: OperationName, authorizedAgent?: AuthorizedAgent) {
  const method = agentOperations[operation].method;
  if (request.method !== method) return json({ error: "method_not_allowed" }, 405, { Allow: method });
  let workspaceId: string | undefined;
  try {
    const agent = authorizedAgent ?? await authorizeAgent(request, operation);
    if (agent.status !== 200) return reject(agent.status,
      agent.status === 403 ? "missing_permission" : agent.status === 429 ? "rate_limit_exceeded" : "invalid_key");
    const scope = agentOperations[operation].scope;
    if (scope && !agent.scopes.includes(scope)) return reject(403, "missing_permission");
    workspaceId = agent.workspaceId;
    if (operation === "capabilities") {
      return json({ workspaceId, scopes: agent.scopes, operations: permittedOperations(agent.scopes) });
    }
    if (operation === "report-error") {
      const report = externalReport.safeParse(await readBoundedJson(request));
      if (!report.success) return reject(400, "invalid_error_report");
      const id = await recordDiagnostic({ ...report.data, release: report.data.release ?? "", workspaceId, source: "external" });
      return id ? json({ id }, 202) : reject(429, "error_report_limit_exceeded");
    }
    if (operation === "create-task") {
      const body = taskInput.safeParse(await readBoundedJson(request));
      if (!body.success) return reject(400, "invalid_task");
      const { requestId, contactId, title, priority, dueAt } = body.data;
      const due = dueAt ? new Date(dueAt).toISOString() : null;
      const { data, error } = await createAdminClient().rpc("d360_create_agent_task", {
        p_key_id: agent.id, p_request_id: requestId, p_input_hash: agentDigest(JSON.stringify([contactId, title, priority, due])),
        p_contact_id: contactId, p_title: title, p_priority: priority, p_due_at: due
      });
      if (error) throw new Error("Task write unavailable");
      const task = taskResult.parse(data);
      if (!("id" in task)) return reject(task.status,
        task.status === 404 ? "contact_not_found" : task.status === 409 ? "request_id_conflict" : "missing_permission");
      return json({ id: task.id, replayed: task.replayed }, task.status);
    }
    const search = new URL(request.url).searchParams;
    const page = pagination.safeParse({ limit: search.get("limit") ?? undefined, offset: search.get("offset") ?? undefined });
    if (!page.success) return reject(400, "invalid_pagination");
    return json(await readAgentRecords(operation, workspaceId, page.data));
  } catch (error) {
    const requestRef = crypto.randomUUID();
    await captureServerError(error, "/api/agent/v1/" + operation, { workspaceId, requestRef });
    return json({ error: "operation_unavailable", requestRef }, 503);
  }
}
