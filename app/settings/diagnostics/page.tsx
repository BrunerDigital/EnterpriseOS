import Link from "next/link";
import { AppShellClient } from "@/components/app/app-shell-client";
import { PageHeader } from "@/components/app/page-header";
import { requireAdmin } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export default async function DiagnosticsPage({ searchParams }: { searchParams: Promise<{ workspace?: string }> }) {
  const [session, params] = await Promise.all([requireAdmin(), searchParams]);
  const db = createAdminClient();
  const workspaces = await db.from("workspaces").select("id,name").eq("tenant_id", session.profile.tenantId).order("name");
  const showPlatform = session.profile.role === "agency_owner" &&
    process.env.D360_PLATFORM_DIAGNOSTICS_TENANT_ID === session.profile.tenantId;
  const platformSelected = showPlatform && params.workspace === "platform";
  const workspace = workspaces.data?.find(item => item.id === params.workspace) ?? workspaces.data?.[0];
  const query = db.from("d360_error_groups").select("id,app,source,error_code,route,frame,release,request_ref,first_seen,last_seen,occurrences")
    .order("last_seen", { ascending: false }).limit(100);
  const reports = platformSelected ? await query.is("workspace_id", null) : workspace ? await query.eq("workspace_id", workspace.id) : null;

  return (
    <AppShellClient session={session}>
      <PageHeader title="Error reports" description="Review recent grouped browser, server, and connected application errors for debugging." />
      <nav aria-label="Diagnostic workspace" className="mb-5 flex flex-wrap items-center gap-2 text-sm">
        {[...(workspaces.data ?? []), ...(showPlatform ? [{ id: "platform", name: "Digital360 platform" }] : [])].map(item => (
          <Link key={item.id} href={"/settings/diagnostics?workspace=" + item.id}
            aria-current={(platformSelected ? item.id === "platform" : item.id === workspace?.id) ? "page" : undefined}
            className="rounded-full border border-white/15 px-4 py-2 aria-[current=page]:border-sky-300 aria-[current=page]:bg-sky-500/15 hover:text-sky-200">
            {item.name}
          </Link>
        ))}
      </nav>
      <section aria-label="Recent errors" className="glass-panel p-panel">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-semibold">{platformSelected ? "Digital360 platform" : workspace?.name ?? "Workspace"} errors</h2>
          <Link href="/settings/agent-access" className="text-sm text-sky-200 hover:underline">Manage reporting keys</Link>
        </div>
        {(workspaces.error || reports?.error) ? <p role="alert" className="text-sm text-amber-200">Error reports are unavailable.</p> :
          !reports?.data?.length ? <p className="text-sm text-muted-foreground">No error reports recorded here.</p> : (
            <ul className="divide-y divide-white/10">
              {reports.data.map(report => (
                <li key={report.id} className="min-w-0 py-3">
                  <details>
                    <summary className="cursor-pointer break-words text-sm">
                      <strong>{report.error_code}</strong> · {report.app} · {report.source} · {report.occurrences} {report.occurrences === 1 ? "occurrence" : "occurrences"}
                      <span className="block break-all text-xs text-muted-foreground">{report.route} · Last seen {report.last_seen.slice(0, 16).replace("T", " ")} UTC</span>
                    </summary>
                    <dl className="mt-2 grid gap-2 text-xs text-muted-foreground">
                      <div><dt className="inline font-semibold">First seen </dt><dd className="inline">{report.first_seen.slice(0, 16).replace("T", " ")} UTC</dd></div>
                      {report.frame && <div className="break-all"><dt className="inline font-semibold">Code location </dt><dd className="inline">{report.frame}</dd></div>}
                      {report.release && <div className="break-all"><dt className="inline font-semibold">Release </dt><dd className="inline">{report.release}</dd></div>}
                      {report.request_ref && <div className="break-all"><dt className="inline font-semibold">Reference </dt><dd className="inline">{report.request_ref}</dd></div>}
                      <div><dt className="inline font-semibold">Report ID </dt><dd className="inline">{report.id}</dd></div>
                    </dl>
                  </details>
                </li>
              ))}
            </ul>
          )}
      </section>
    </AppShellClient>
  );
}
