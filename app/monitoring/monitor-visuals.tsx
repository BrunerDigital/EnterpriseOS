import type { MonitorPanel, MonitorRow, ResponseSample } from "@/lib/server/monitoring";

const formatTime = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" });
const number = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
const statusColors = { healthy: "#34d399", attention: "#fbbf24", info: "#94a3b8" };

export function monitorTime(date: string | number) {
  return `${formatTime.format(new Date(date))} UTC`;
}

export function StatusBreakdown({ panel }: { panel: MonitorPanel }) {
  const labels = panel.provider === "vercel" ? ["Ready", "Error or blocked", "Other"] :
    panel.provider === "github" ? ["Succeeded", "Failed or needs action", "Other"] :
      ["Healthy", "Needs attention", "Other"];
  const title = panel.provider === "vercel" ? "Recent deployment outcomes" :
    panel.provider === "github" ? "Recent workflow outcomes" : "Current service health";
  let offset = 0;
  const breakdown = (Object.keys(statusColors) as (keyof typeof statusColors)[]).map((tone, index) => {
    const count = panel.rows.filter(row => row.tone === tone).length;
    const start = offset;
    offset += count;
    return { tone, label: labels[index], count, start };
  });

  return (
    <figure className="glass-inset mt-4 p-3">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm font-semibold">
        {title}
        <span className="text-xs font-normal text-slate-300">{panel.rows.length} {panel.provider === "supabase_monitor" ? "services reported" : "latest records"}</span>
      </figcaption>
      <svg className="mt-3 block h-2 w-full overflow-hidden rounded-full bg-white/10" viewBox={`0 0 ${panel.rows.length} 1`} preserveAspectRatio="none" aria-hidden="true">
        {breakdown.map(({ tone, count, start }) => <rect key={tone} fill={statusColors[tone]} x={start} width={count} height={1} />)}
      </svg>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-200">
        {breakdown.map(({ tone, label, count }) => (
          <li key={tone} className="flex items-center gap-1.5">
            <svg className="size-2" viewBox="0 0 8 8" aria-hidden="true"><circle cx="4" cy="4" r="4" fill={statusColors[tone]} /></svg>
            {label} <strong>{count}</strong>
          </li>
        ))}
      </ul>
    </figure>
  );
}

export function MetricBar({ row, scale, kind }: { row: MonitorRow; scale: number; kind: "events" | "uptime" }) {
  if (row.value === undefined) return null;
  return (
    <svg className="block h-1.5 w-full overflow-hidden rounded-full bg-white/10" viewBox={`0 0 ${scale} 1`} preserveAspectRatio="none" aria-hidden="true">
      <rect fill={kind === "uptime" ? "#38bdf8" : statusColors.attention} width={row.value} height={1} />
    </svg>
  );
}

export function ResponseHistory({ samples }: { samples: ResponseSample[] }) {
  const first = samples[0];
  const last = samples.at(-1);
  if (!first || !last) return <p className="text-xs text-slate-300">Response-time history unavailable.</p>;

  const max = Math.max(1, ...samples.map(sample => sample.value));
  const step = 10 ** Math.floor(Math.log10(max));
  const ceiling = Math.ceil(max / step) * step;
  const window = last.datetime - first.datetime;

  return (
    <figure className="space-y-2">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-3 text-xs text-slate-300">
        <span>Response time · 30-minute averages</span>
        <strong className="text-sky-200">Latest {number.format(last.value)} ms</strong>
      </figcaption>
      <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-2" aria-hidden="true">
        <div className="flex flex-col justify-between py-0.5 text-right text-[11px] text-slate-300"><span>{number.format(ceiling)} ms</span><span>0</span></div>
        <svg className="block h-12 w-full overflow-hidden border-y border-white/15 text-sky-300" aria-hidden="true">
          {samples.map(({ datetime, value }) => (
            <circle key={datetime} fill="currentColor" r={2.5} cx={`${window ? 2 + 96 * (datetime - first.datetime) / window : 50}%`} cy={`${94 - 88 * value / ceiling}%`} />
          ))}
        </svg>
      </div>
      <p className="text-[11px] text-slate-300">{samples.length === 1 ? monitorTime(first.datetime * 1000) : `${monitorTime(first.datetime * 1000)} – ${monitorTime(last.datetime * 1000)}`}</p>
      <details className="text-xs text-slate-300">
        <summary className="w-fit cursor-pointer rounded text-sky-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300">View {samples.length} response-time {samples.length === 1 ? "sample" : "samples"}</summary>
        <dl className="mt-2 grid max-h-48 gap-1 overflow-y-auto">
          {[...samples].reverse().map(({ datetime, value }) => (
            <div key={datetime} className="flex flex-wrap justify-between gap-x-2"><dt>{monitorTime(datetime * 1000)}</dt><dd>{number.format(value)} ms</dd></div>
          ))}
        </dl>
      </details>
    </figure>
  );
}
