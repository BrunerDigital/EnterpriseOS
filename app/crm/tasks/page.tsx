import Link from "next/link";
import { AppShellClient } from "@/components/app/app-shell-client";
import { PageHeader } from "@/components/app/page-header";
import { requireAdmin } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export default async function TasksPage({ searchParams }: { searchParams: Promise<{ workspace?: string }> }) {
  const [session, params] = await Promise.all([requireAdmin(), searchParams]);
  const db = createAdminClient();
  const workspaces = await db.from("workspaces").select("id,name").eq("tenant_id", session.profile.tenantId).order("name");
  const workspace = workspaces.data?.find(item => item.id === params.workspace) ?? workspaces.data?.[0];
  const tasks = workspace ? await db.from("tasks")
    .select("id,title,priority,due_at,done_at,contact:contacts!inner(workspace_id,first_name,last_name)")
    .eq("contact.workspace_id", workspace.id).order("created_at", { ascending: false }).limit(100) : null;

  return (
    <AppShellClient session={session}>
      <PageHeader title="Follow-up tasks" description="Review internal CRM tasks created for contacts in your workspaces." />
      <nav aria-label="Task workspace" className="mb-5 flex flex-wrap gap-2 text-sm">
        {workspaces.data?.map(item => (
          <Link key={item.id} href={"/crm/tasks?workspace=" + item.id} aria-current={item.id === workspace?.id ? "page" : undefined}
            className="rounded-full border border-white/15 px-4 py-2 aria-[current=page]:border-sky-300 hover:text-sky-200">{item.name}</Link>
        ))}
      </nav>
      <section aria-label="Recent CRM tasks" className="glass-panel p-panel">
        {workspaces.error || tasks?.error ? <p role="alert" className="text-sm text-amber-200">Tasks could not be loaded.</p> :
          !tasks?.data?.length ? <p className="text-sm text-muted-foreground">No contact-linked tasks in this workspace.</p> : (
            <ul className="divide-y divide-white/10">
              {tasks.data.map(task => (
                <li key={task.id} className="flex flex-wrap items-start justify-between gap-2 py-3 text-sm">
                  <div><strong>{task.title}</strong><p className="text-muted-foreground">{task.contact.first_name} {task.contact.last_name}</p></div>
                  <p className="text-muted-foreground">{task.done_at ? "Complete" : "Open"} · Priority {task.priority}{task.due_at && " · Due " + task.due_at.slice(0, 16).replace("T", " ") + " UTC"}</p>
                </li>
              ))}
            </ul>
          )}
      </section>
    </AppShellClient>
  );
}
