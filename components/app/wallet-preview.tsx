import { CreditCard, WalletCards } from "lucide-react";
import type { ModuleConfig } from "@/lib/demo-data";

export function WalletPreview({ module }: { module: Pick<ModuleConfig, "stats"> }) {
  const [overview, ...details] = module.stats;

  return (
    <section aria-label="Sample wallet" className="d360-wallet d360-edge glass-panel mb-layout rounded-2xl p-panel">
      <div className="flex items-center gap-2 text-sm font-semibold text-sky-200">
        <WalletCards className="size-5" aria-hidden="true" /> Sample wallet
      </div>
      <div className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <h2 className="text-2xl font-semibold text-white">{overview}</h2>
        <p className="text-sm text-slate-300">Illustrative billing data</p>
      </div>
      <details className="d360-wallet-stack group mt-4 max-w-lg rounded-xl border border-white/20 bg-slate-950/65">
        <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 rounded-xl p-inset text-sm font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300 [&::-webkit-details-marker]:hidden">
          <CreditCard className="size-4 text-sky-200" aria-hidden="true" />
          <span className="flex-1">Wallet details</span>
          <span aria-hidden="true" className="text-sky-200 group-open:rotate-45">+</span>
        </summary>
        <ul className="grid gap-2 border-t border-white/10 p-inset sm:grid-cols-2">
          {details.map((detail) => (
            <li key={detail} className="rounded-lg border border-white/15 bg-white/5 p-3 text-sm text-slate-200">{detail}</li>
          ))}
        </ul>
      </details>
    </section>
  );
}
