import "server-only";
import { z } from "zod";
import type { IntegrationProvider } from "@/lib/integration-config/catalog";
import { readRuntimeIntegrationConfig, type RuntimeIntegrationConfig } from "@/lib/server/integration-config-store";
import { providerJson } from "@/lib/server/provider-request";

type Status = "healthy" | "attention" | "info";
export type ResponseSample = { datetime: number; value: number };
export type MonitorRow = { id: string; label: string; details: string; state: string; tone: Status; date?: string; href?: string; value?: number; samples?: ResponseSample[] };
type MonitorData = { rows: MonitorRow[]; dashboardHref?: string };
export type MonitorPanel = MonitorData & { provider: IntegrationProvider; label: string; description: string; state: "ready" | "missing" | "error"; checkedAt?: string };
type Reader = (config: RuntimeIntegrationConfig) => Promise<MonitorData | null>;
const slug = /^[a-zA-Z0-9_.-]{1,100}$/;

const deployments = z.object({ deployments: z.array(z.object({
  uid: z.string().optional(), id: z.string().optional(), name: z.string(), url: z.string(),
  readyState: z.string().optional(), state: z.string().optional(), inspectorUrl: z.string().optional(),
  created: z.number().min(0).max(8.64e15), target: z.string().nullable().optional(),
  meta: z.object({ githubCommitRef: z.string().optional() }).optional()
})) });
const workflows = z.object({ workflow_runs: z.array(z.object({
  id: z.number(), name: z.string(), head_branch: z.string().nullable(), conclusion: z.string().nullable(),
  status: z.string(), created_at: z.string()
})) });
const services = z.array(z.object({ name: z.string(), status: z.string(), healthy: z.boolean().optional() }));
const issues = z.array(z.object({ id: z.string(), shortId: z.string(), count: z.string(), lastSeen: z.string(), project: z.object({ id: z.union([z.string(), z.number()]) }).optional() }));
const uptimes = z.object({ stat: z.literal("ok"), monitors: z.array(z.object({
  id: z.number(), friendly_name: z.string(), status: z.number(), custom_uptime_ratio: z.string().nullish(),
  response_times: z.array(z.unknown()).nullish()
})) });
const responseSample = z.object({
  datetime: z.coerce.number().int().positive().max(8.64e12),
  value: z.union([z.number(), z.string().trim().regex(/^\d+(?:\.\d+)?$/)]).pipe(z.coerce.number().finite().nonnegative())
});
const vercelInspector = /^https:\/\/vercel\.com\/([a-z0-9-]+\/[a-z0-9-]+)\/[a-z0-9_-]+\/?$/i;
const serviceNames: Record<string, string> = { db: "Database", rest: "Data API", auth: "Auth", storage: "Storage" };

const sources: { provider: IntegrationProvider; label: string; description: string; read: Reader }[] = [
  {
    provider: "vercel", label: "Vercel", description: "Deployments and build status",
    async read({ values, secrets }) {
      if (!values.VERCEL_PROJECT_ID || !secrets.VERCEL_TOKEN) return null;
      const url = new URL("https://api.vercel.com/v6/deployments");
      url.searchParams.set("projectId", values.VERCEL_PROJECT_ID);
      url.searchParams.set("limit", "10");
      if (values.VERCEL_TEAM_ID) url.searchParams.set("teamId", values.VERCEL_TEAM_ID);
      const result = await providerJson(url, deployments, secrets.VERCEL_TOKEN);
      const projectPath = result.deployments.map(item => item.inspectorUrl?.match(vercelInspector)?.[1]).find(Boolean);
      const rows = result.deployments.map((item): MonitorRow => {
        const state = (item.readyState ?? item.state ?? "Unknown").toUpperCase();
        return {
          id: item.uid ?? item.id ?? item.url, label: item.meta?.githubCommitRef ?? item.name,
          details: item.target === "production" ? "Production" : item.target ?? "Preview",
          state, tone: state === "READY" ? "healthy" : ["ERROR", "BLOCKED"].includes(state) ? "attention" : "info",
          date: new Date(item.created).toISOString(),
          href: item.inspectorUrl && vercelInspector.test(item.inspectorUrl) ? item.inspectorUrl :
            /^[a-z0-9-]+\.vercel\.app$/i.test(item.url) ? "https://" + item.url : undefined
        };
      });
      return { rows, dashboardHref: projectPath ? `https://vercel.com/${projectPath}/observability` : "https://vercel.com/dashboard" };
    }
  },
  {
    provider: "supabase_monitor", label: "Supabase", description: "Database, API, Auth, and Storage health",
    async read({ values, secrets }) {
      const ref = values.SUPABASE_MONITOR_PROJECT_REF;
      if (!ref || !/^[a-z0-9]{20}$/.test(ref) || !secrets.SUPABASE_MANAGEMENT_TOKEN) return null;
      const url = new URL("https://api.supabase.com/v1/projects/" + ref + "/health");
      for (const service of ["db", "rest", "auth", "storage"]) url.searchParams.append("services", service);
      const result = await providerJson(url, services, secrets.SUPABASE_MANAGEMENT_TOKEN);
      const dashboardHref = "https://supabase.com/dashboard/project/" + ref + "/reports";
      const rows = result.map((item): MonitorRow => ({
        id: item.name, label: serviceNames[item.name] ?? item.name, state: item.status, details: "Service health",
        tone: (item.healthy ?? item.status === "ACTIVE_HEALTHY") ? "healthy" : "attention",
        href: dashboardHref
      }));
      return { rows, dashboardHref };
    }
  },
  {
    provider: "github", label: "GitHub Actions", description: "Recent CI and release workflow runs",
    async read({ values, secrets }) {
      const parts = values.GITHUB_REPOSITORY?.split("/");
      if (parts?.length !== 2 || !parts.every(part => slug.test(part) && part !== "." && part !== "..") || !secrets.GITHUB_ACTIONS_TOKEN) return null;
      const repo = parts.map(encodeURIComponent).join("/");
      const url = new URL("https://api.github.com/repos/" + repo + "/actions/runs");
      url.searchParams.set("per_page", "10");
      if (values.GITHUB_BRANCH) url.searchParams.set("branch", values.GITHUB_BRANCH);
      const result = await providerJson(url, workflows, secrets.GITHUB_ACTIONS_TOKEN, { headers: { "x-github-api-version": "2022-11-28" } });
      const rows = result.workflow_runs.map((item): MonitorRow => ({
        id: String(item.id), label: item.name, details: item.head_branch ?? values.GITHUB_REPOSITORY,
        state: item.conclusion ?? item.status, tone: item.conclusion === "success" ? "healthy" :
          ["failure", "timed_out", "action_required"].includes(item.conclusion ?? "") ? "attention" : "info",
        date: item.created_at, href: "https://github.com/" + repo + "/actions/runs/" + item.id
      }));
      return { rows, dashboardHref: "https://github.com/" + repo + "/actions" };
    }
  },
  {
    provider: "sentry", label: "Sentry", description: "Unresolved application errors",
    async read({ values, secrets }) {
      const org = values.SENTRY_ORG_SLUG;
      const project = values.SENTRY_PROJECT_SLUG;
      if (!org || !project || !/^[a-z0-9_-]+$/i.test(org) || !/^[a-z0-9_-]+$/i.test(project) || !secrets.SENTRY_READ_TOKEN) return null;
      const url = new URL("https://sentry.io/api/0/projects/" + org + "/" + project + "/issues/");
      url.searchParams.set("query", "is:unresolved");
      url.searchParams.set("statsPeriod", "14d");
      url.searchParams.set("per_page", "10");
      const result = await providerJson(url, issues, secrets.SENTRY_READ_TOKEN);
      const rows = result.slice(0, 10).map((item): MonitorRow => ({
        id: item.id, label: item.shortId, details: item.count + " recorded events", state: "Unresolved",
        date: item.lastSeen, tone: "attention",
        value: /^\d+$/.test(item.count) && Number.isSafeInteger(Number(item.count)) ? Number(item.count) : undefined,
        href: /^\d+$/.test(item.id) ? "https://sentry.io/organizations/" + org + "/issues/" + item.id + "/" : undefined
      }));
      const dashboard = new URL(`https://sentry.io/organizations/${org}/issues/`);
      const projectId = String(result[0]?.project?.id ?? "");
      if (/^\d+$/.test(projectId)) dashboard.searchParams.set("project", projectId);
      dashboard.searchParams.set("query", "is:unresolved");
      return { rows, dashboardHref: dashboard.toString() };
    }
  },
  {
    provider: "uptimerobot", label: "UptimeRobot", description: "Website and API availability over 30 days",
    async read({ values, secrets }) {
      const ids = values.UPTIMEROBOT_MONITOR_IDS?.split(",").map(value => value.trim());
      if (!ids?.length || ids.length > 30 || !ids.every(id => /^\d{1,20}$/.test(id)) || !secrets.UPTIMEROBOT_READ_TOKEN) return null;
      const body = new URLSearchParams({
        api_key: secrets.UPTIMEROBOT_READ_TOKEN, format: "json", monitors: ids.join("-"), custom_uptime_ratios: "30", limit: "30",
        response_times: "1", response_times_average: "30", response_times_limit: "48"
      });
      const result = await providerJson("https://api.uptimerobot.com/v2/getMonitors", uptimes, undefined, { method: "POST", body });
      const rows = result.monitors.filter(item => ids.includes(String(item.id))).map((item): MonitorRow => {
        const ratio = item.custom_uptime_ratio?.trim();
        const value = ratio && /^\d+(?:\.\d+)?$/.test(ratio) && Number(ratio) <= 100 ? Number(ratio) : undefined;
        const samples = new Map<number, ResponseSample>();
        for (const raw of item.response_times ?? []) {
          const parsed = responseSample.safeParse(raw);
          if (parsed.success) samples.set(parsed.data.datetime, parsed.data);
        }
        return {
          id: String(item.id), label: item.friendly_name,
          details: value === undefined ? "Uptime history unavailable" : `${value}% uptime over 30 days`,
          state: ({ 0: "Paused", 1: "Pending", 2: "Up", 8: "Suspected down", 9: "Down" } as Record<number, string>)[item.status] ?? "Unknown",
          tone: item.status === 2 ? "healthy" : [8, 9].includes(item.status) ? "attention" : "info",
          value, samples: [...samples.values()].sort((a, b) => a.datetime - b.datetime).slice(-48)
        };
      });
      return { rows, dashboardHref: "https://dashboard.uptimerobot.com/" };
    }
  }
];

export async function readMonitoring(tenantId: string): Promise<MonitorPanel[]> {
  return Promise.all(sources.map(async ({ provider, label, description, read }): Promise<MonitorPanel> => {
    try {
      const data = await read(await readRuntimeIntegrationConfig(tenantId, provider));
      if (!data) return { provider, label, description, state: "missing", rows: [] };
      return { provider, label, description, state: "ready", checkedAt: new Date().toISOString(), ...data };
    } catch {
      return { provider, label, description, state: "error", rows: [] };
    }
  }));
}
