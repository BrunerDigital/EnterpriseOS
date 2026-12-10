import "server-only";

import { createHash, randomBytes } from "node:crypto";
import { z } from "zod";
import { agentOperations, agentScope, type AgentScope, type OperationName } from "@/lib/agents/catalog";
import { createAdminClient } from "@/lib/supabase/admin";

export function agentDigest(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

export function makeAgentKey() {
  return "d360_" + randomBytes(32).toString("base64url");
}

const identity = z.object({
  status: z.literal(200),
  id: z.string().uuid(),
  workspaceId: z.string().uuid(),
  scopes: z.array(agentScope)
});
const rejected = z.object({ status: z.union([z.literal(401), z.literal(403), z.literal(429)]) });
const authorization = z.union([identity, rejected]);

export async function authorizeAgent(request: Request, operation: OperationName) {
  const key = request.headers.get("authorization")?.match(/^Bearer (d360_[A-Za-z0-9_-]{43})$/i)?.[1];
  if (!key) return { status: 401 } as const;
  const { data, error } = await createAdminClient().rpc("d360_authorize_agent", {
    p_hash: agentDigest(key), p_operation: operation, p_scope: agentOperations[operation].scope
  });
  if (error) throw new Error("Agent authorization unavailable");
  return authorization.parse(data);
}

export function permittedOperations(scopes: AgentScope[]) {
  return Object.entries(agentOperations).flatMap(([operation, definition]) =>
    definition.scope === null || scopes.includes(definition.scope) ?
      [{ operation, method: definition.method, path: "/api/agent/v1/" + operation, summary: definition.summary }] : []
  );
}

const errorFields = "id,source,app,error_code,route,frame,release,request_ref,bucket,occurrences,first_seen,last_seen";

export async function readAgentRecords(
  operation: OperationName, workspaceId: string, { limit, offset }: { limit: number; offset: number }
) {
  const db = createAdminClient();
  const through = offset + limit - 1;
  const read = (() => {
    switch (operation) {
      case "contacts":
        return db.from("contacts").select("id,company_id,first_name,last_name,email,phone,status,lead_score,created_at")
          .eq("workspace_id", workspaceId).order("created_at", { ascending: false }).order("id").range(offset, through);
      case "companies":
        return db.from("companies").select("id,name,domain,industry,created_at").eq("workspace_id", workspaceId)
          .order("created_at", { ascending: false }).order("id").range(offset, through);
      case "deals":
        return db.from("deals").select("id,name,value_cents,status,close_date,stage:stages!inner(name,pipeline:pipelines!inner(name,workspace_id))")
          .eq("stage.pipeline.workspace_id", workspaceId).order("created_at", { ascending: false }).order("id").range(offset, through);
      case "inquiries":
        return db.from("project_inquiries").select("id,contact_id,source,name,email,company,service,received_at")
          .eq("workspace_id", workspaceId).order("received_at", { ascending: false }).order("id").range(offset, through);
      case "tasks":
        return db.from("tasks").select("id,contact_id,title,priority,due_at,done_at,created_at,contact:contacts!inner(workspace_id)")
          .eq("contact.workspace_id", workspaceId).order("created_at", { ascending: false }).order("id").range(offset, through);
      case "calendars":
        return db.from("calendars").select("id,name,timezone,created_at").eq("workspace_id", workspaceId)
          .order("created_at", { ascending: false }).order("id").range(offset, through);
      case "appointments":
        return db.from("appointments").select("id,calendar_id,title,starts_at,ends_at,status,calendar:calendars!inner(workspace_id)")
          .eq("calendar.workspace_id", workspaceId).order("starts_at", { ascending: false }).order("id").range(offset, through);
      case "campaigns":
        return db.from("campaigns").select("id,name,status,created_at").eq("workspace_id", workspaceId)
          .order("created_at", { ascending: false }).order("id").range(offset, through);
      case "workflows":
        return db.from("workflows").select("id,name,trigger_key,created_at").eq("workspace_id", workspaceId)
          .order("created_at", { ascending: false }).order("id").range(offset, through);
      case "forms":
        return db.from("lead_forms").select("id,name,created_at").eq("workspace_id", workspaceId)
          .order("created_at", { ascending: false }).order("id").range(offset, through);
      case "funnels":
        return db.from("funnel_pages").select("id,title,slug,created_at").eq("workspace_id", workspaceId)
          .order("created_at", { ascending: false }).order("id").range(offset, through);
      case "reviews":
        return db.from("reviews").select("id,source,rating,created_at").eq("workspace_id", workspaceId)
          .order("created_at", { ascending: false }).order("id").range(offset, through);
      case "reports":
        return db.from("reports").select("id,name,created_at").eq("workspace_id", workspaceId)
          .order("created_at", { ascending: false }).order("id").range(offset, through);
      case "errors":
        return db.from("d360_error_groups").select(errorFields).eq("workspace_id", workspaceId)
          .order("last_seen", { ascending: false }).order("id").range(offset, through);
      default:
        throw new Error("Invalid agent read operation");
    }
  })();
  const { data, error } = await read;
  if (error) throw new Error("Workspace data unavailable");
  return { records: data, nextOffset: data.length < limit || through >= 5000 ? null : through + 1 };
}
