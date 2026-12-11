import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MarketingShell } from "@/components/marketing/marketing-shell";
import { launchReadiness } from "@/lib/launch-readiness";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Private launch and availability",
  description: "What is available today, what is being built, and how to explore Digital360 with BrunerDigital.",
  alternates: { canonical: "/launch-status" }
};

export default function LaunchStatusPage() {
  return (
    <MarketingShell>
      <main className="d360-page-hero px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-7 lg:grid-cols-[1.1fr_.85fr] lg:items-center">
            <div>
              <p className="mb-4 text-sm font-semibold text-emerald-200">{launchReadiness.phase} · Reviewed November 4, 2026</p>
              <h1 className="d360-display max-w-[17ch]">A clear view of what is available.</h1>
              <p className="mt-5 max-w-[50ch] text-base leading-7 text-slate-300 sm:text-lg">{launchReadiness.summary}</p>
            </div>
            <section className="d360-overview-card glass-panel p-panel">
              <h2 className="text-xl font-semibold tracking-tight">Start with the workflow you need.</h2>
              <p className="mt-3 text-sm leading-6 text-slate-300">Tell us about your business, existing tools, and the first problem you want to solve. We will discuss fit, implementation, and commercial scope before a rollout.</p>
              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
                <Button asChild className="min-h-11 rounded-full bg-sky-400 text-slate-950 hover:bg-sky-300">
                  <Link href="/demo">Request a walkthrough <ArrowRight className="size-4" aria-hidden="true" /></Link>
                </Button>
                <Link className="d360-inline-link" href="/login">Existing user sign-in</Link>
              </div>
            </section>
          </div>
          <section className="mt-12" aria-labelledby="availability-heading">
            <h2 id="availability-heading" className="text-3xl font-semibold tracking-tight">Availability by capability</h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">Illustrative screens use sample data to show the intended experience.</p>
            <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {launchReadiness.capabilities.map((item, index) => (
                <article key={item.name} className="d360-workflow-card glass-panel p-panel" data-accent={index % 3}>
                  <p className="text-sm font-semibold text-emerald-200">{item.status}</p>
                  <h3 className="mt-2 text-xl font-semibold">{item.name}</h3>
                  <p className="mt-3 text-sm leading-6 text-slate-300">{item.detail}</p>
                </article>
              ))}
            </div>
            <Link className="d360-inline-link mt-5" href="/brunerdigital">Explore BrunerDigital services <ArrowRight className="size-4" aria-hidden="true" /></Link>
          </section>
        </div>
      </main>
    </MarketingShell>
  );
}
