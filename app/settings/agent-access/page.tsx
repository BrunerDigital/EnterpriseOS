import Link from "next/link";
import { AppShellClient } from "@/components/app/app-shell-client";
import { PageHeader } from "@/components/app/page-header";
import { requireAdmin } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/admin";
import { IssueAgentKey, RevokeAgentKey } from "./key-forms";

export const dynamic = "force-dynamic";

export default async function AgentAccessPage() {
  const session = await requireAdmin();
  const tenantId = session.profile.tenantId;
  const db = createAdminClient();
  const [workspaces, keys] = await Promise.all([
    db.from("workspaces").select("id,name").eq("tenant_id", tenantId).order("name"),
    db.from("d360_agent_keys").select("id,workspace_id,label,key_hint,scopes,expires_at,revoked_at,last_used_at")
      .eq("tenant_id", tenantId).order("created_at", { ascending: false }).limit(100)
  ]);
  const names = new Map(workspaces.data?.map(workspace => [workspace.id, workspace.name]));
  const labels = new Map(keys.data?.map(key => [key.id, key.label]));
  const activity = labels.size ? await db.from("d360_agent_activity").select("id,key_id,operation,authorized,recorded_at")
    .in("key_id", [...labels.keys()]).order("recorded_at", { ascending: false }).limit(25) : null;

  return (
    <AppShellClient session={session}>
      <PageHeader title="Agent access" description="Issue workspace-specific keys and review which operations connected agents request." />
      <div className="mb-5 flex flex-wrap gap-4 text-sm font-medium text-sky-200">
        <a href="/api/agent/openapi.json" className="hover:underline">OpenAPI specification</a>
        <Link href="/settings/diagnostics" className="hover:underline">Error reports</Link>
        <Link href="/crm/tasks" className="hover:underline">Follow-up tasks</Link>
      </div>
      <p className="mb-5 break-all text-sm text-muted-foreground">MCP endpoint <code className="text-sky-200">/api/agent/mcp</code></p>
      {(workspaces.error || keys.error) && <p role="alert" className="mb-4 text-amber-200">Agent access storage is unavailable.</p>}
      <div className="grid items-start gap-layout xl:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <section className="glass-panel p-panel">
          <h2 className="mb-4 text-xl font-semibold">New agent key</h2>
          <IssueAgentKey workspaces={keys.error ? [] : workspaces.data ?? []} />
        </section>
        <div className="grid gap-layout">
          <section className="glass-panel p-panel">
            <h2 className="mb-3 text-xl font-semibold">Issued keys</h2>
            {!keys.error && !keys.data?.length && <p className="text-sm text-muted-foreground">No agent keys issued.</p>}
            <ul className="divide-y divide-white/10">
              {keys.data?.map(key => {
                const expired = Date.parse(key.expires_at) <= Date.now();
                return (
                  <li key={key.id} className="flex flex-wrap items-start justify-between gap-3 py-3">
                    <div className="min-w-0 text-sm">
                      <p className="break-words font-semibold">{key.label} <span className="text-xs text-muted-foreground">· {key.key_hint}…</span></p>
                      <p className="text-muted-foreground">{names.get(key.workspace_id) ?? "Workspace"} · {key.revoked_at ? "Revoked" : expired ? "Expired" : "Active"}</p>
                      <p className="break-words text-xs text-muted-foreground">{key.scopes.join(", ")}</p>
                      <p className="text-xs text-muted-foreground">Expires {key.expires_at.slice(0, 10)} UTC{key.last_used_at ? " · Last used " + key.last_used_at.slice(0, 10) + " UTC" : ""}</p>
                    </div>
                    {!key.revoked_at && !expired && <RevokeAgentKey id={key.id} label={key.label} />}
                  </li>
                );
              })}
            </ul>
          </section>
          <section className="glass-panel p-panel">
            <h2 className="mb-3 text-xl font-semibold">Recent requests</h2>
            {activity?.error ? <p role="alert" className="text-sm text-amber-200">Activity could not be loaded.</p> :
              !activity?.data?.length ? <p className="text-sm text-muted-foreground">No recent agent requests.</p> : (
                <ul className="divide-y divide-white/10 text-sm">
                  {activity.data.map(event => (
                    <li key={event.id} className="flex flex-wrap justify-between gap-2 py-2">
                      <span>{labels.get(event.key_id)} · {event.operation} · {event.authorized ? "Authorized" : "Denied"}</span>
                      <time dateTime={event.recorded_at} className="text-xs text-muted-foreground">{event.recorded_at.slice(0, 16).replace("T", " ")} UTC</time>
                    </li>
                  ))}
                </ul>
              )}
          </section>
        </div>
      </div>
    </AppShellClient>
  );
}
