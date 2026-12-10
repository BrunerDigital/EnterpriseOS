import Link from "next/link";
import { Activity, ArrowUpRight, Cloud, RefreshCw } from "lucide-react";
import { AppShellClient } from "@/components/app/app-shell-client";
import { requireAdmin } from "@/lib/auth/guards";
import { readMonitoring } from "@/lib/server/monitoring";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function MonitoringPage() {
  const session = await requireAdmin();
  const panels = await readMonitoring(session.profile.tenantId);

  return (
    <AppShellClient session={session}>
      <div className="space-y-5">
        <header className="glass-panel d360-wave-panel flex flex-wrap items-end justify-between gap-4 p-panel">
          <div>
            <Activity className="mb-3 size-6 text-sky-300" aria-hidden="true" />
            <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">Website &amp; app monitoring</h1>
            <p className="mt-2 text-sm text-slate-300">Deployments, service health, CI, and uptime for {session.tenant.name}.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline"><a href="/monitoring"><RefreshCw size={16} aria-hidden="true" /> Refresh data</a></Button>
            <Button asChild><Link href="/settings/config">Manage integrations</Link></Button>
          </div>
        </header>
        <div className="grid items-start gap-layout xl:grid-cols-2">
          {panels.map(panel => (
            <section key={panel.label} aria-label={panel.label} className="glass-panel min-w-0 p-panel">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="flex items-center gap-2 text-xl font-semibold"><Cloud className="size-5 text-sky-300" aria-hidden="true" />{panel.label}</h2>
                  <p className="mt-1 text-sm text-slate-300">{panel.description}</p>
                </div>
                <span className="rounded-full border border-white/15 px-2 py-1 text-xs font-semibold text-slate-200">
                  {panel.state === "ready" ? "Connected" : panel.state === "missing" ? "Setup needed" : "Unavailable"}
                </span>
              </div>
              {panel.state === "missing" ? <p className="mt-4 text-sm text-slate-300">Add this provider’s target and read credentials in Settings.</p> : null}
              {panel.state === "error" ? <p className="mt-4 text-sm text-amber-200">Data could not be loaded. Check the provider connection and try again.</p> : null}
              {panel.state === "ready" && !panel.rows.length ? <p className="mt-4 text-sm text-slate-300">The provider returned no matching records.</p> : null}
              <ul className="mt-4 grid gap-2">
                {panel.rows.map(item => (
                  <li key={item.id} className="glass-inset flex flex-wrap items-start justify-between gap-2 p-3 text-sm">
                    <div className="min-w-0">
                      {item.href ? <a href={item.href} target="_blank" rel="noreferrer" className="font-semibold text-sky-200 hover:underline">{item.label} <ArrowUpRight className="inline size-3.5" aria-hidden="true" /></a> : <p className="font-semibold">{item.label}</p>}
                      <p className="mt-1 text-xs text-slate-300">{item.details}{item.date && Number.isFinite(Date.parse(item.date)) ? " · " + new Date(item.date).toLocaleString("en-US", { timeZone: "UTC" }) + " UTC" : ""}</p>
                    </div>
                    <span className={item.tone === "healthy" ? "text-emerald-200" : item.tone === "attention" ? "text-amber-200" : "text-slate-200"}>{item.state.replaceAll("_", " ")}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </AppShellClient>
  );
}
