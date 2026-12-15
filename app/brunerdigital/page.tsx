import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Compass, Layers, PanelsTopLeft, Share2, Workflow } from "lucide-react";
import { MarketingShell } from "@/components/marketing/marketing-shell";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "BrunerDigital services and solutions", description: "Connect strategy, design, development, content, and business systems with BrunerDigital.", alternates: { canonical: "/brunerdigital" } };
const services = [
  { name: "Pathway", role: "Direction", detail: "Business discovery, audience and offer clarity, customer-journey mapping, priorities, and a practical execution plan.", slug: "pathway", icon: Compass },
  { name: "DevTech", role: "Build", detail: "Websites, landing pages, applications, and digital experiences with a defined scope, responsive behavior, and a tested handoff.", slug: "dev-tech", icon: PanelsTopLeft },
  { name: "SocialHand", role: "Content and growth", detail: "Content strategy, creative production, social publishing plans, and marketing support shaped around agreed channels and deliverables.", slug: "social-hand", icon: Share2 },
  { name: "Systomatic", role: "Connected operations", detail: "Workflow discovery, integrations, automation design, reporting, and documentation for the systems behind the customer journey.", slug: "systomatic", icon: Workflow },
  { name: "Digital360 partnership", role: "Ongoing coordination", detail: "A scoped agency relationship connecting strategy, design, technology, and growth.", slug: "digital-360", icon: Layers }
];

export default function BrunerDigitalPage() {
  return <MarketingShell><main className="d360-page-hero px-4 py-14 sm:px-6 lg:px-8">
    <div className="mx-auto max-w-7xl">
    <div className="grid gap-6 lg:grid-cols-[1fr_0.75fr] lg:items-end">
      <div><p className="mb-4 text-sm font-semibold text-emerald-200">BrunerDigital services</p><h1 className="d360-display max-w-[15ch]">Bigger ideas. Better systems.</h1></div>
      <div>
        <p className="max-w-[45ch] text-base leading-7 text-slate-300 sm:text-lg">We connect strategy, design, technology, and marketing around the way your business works. Start with a focused project or discuss an ongoing partnership.</p>
        <Button asChild className="mt-5 min-h-11 rounded-full bg-sky-400 text-slate-950 hover:bg-sky-300"><a href="https://brunerdigital.com/start-a-project/">Start a BrunerDigital project <ArrowRight className="size-4" aria-hidden="true" /></a></Button>
      </div>
    </div>
    <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">{services.map(({ name, role, detail, slug, icon: Icon }) => (
      <article key={slug} className={slug === "digital-360" ? "lg:col-span-2" : undefined}>
        <a className="d360-route-card flex h-full flex-col rounded-2xl p-panel" href={`https://brunerdigital.com/digital-solutions/${slug}/`}>
          <div className="flex items-center justify-between gap-3"><span className="d360-icon-tile"><Icon className="size-5" aria-hidden="true" /></span><ArrowUpRight className="size-5 text-sky-200" aria-hidden="true" /></div>
          <p className="mt-5 text-sm font-semibold text-emerald-200">{role}</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight">{name}</h2>
          <p className="mt-3 max-w-[52ch] text-sm leading-6 text-slate-300">{detail}</p>
        </a>
      </article>
    ))}</div>
    <section className="mt-12"><h2 className="text-3xl font-semibold">One connected path from plan to delivery.</h2><ol className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{[["Understand", "Clarify goals, customers, systems, and constraints."], ["Scope", "Agree outcomes, deliverables, ownership, timing, and price."], ["Build", "Create and test the agreed experience and workflows."], ["Improve", "Review evidence, resolve gaps, and prioritize the next step."]].map(([title, detail], index) => <li key={title} className="border-t border-white/20 pt-4"><span className="text-sm text-emerald-300">0{index + 1}</span><h3 className="mt-2 text-xl font-semibold">{title}</h3><p className="mt-3 text-sm leading-7 text-slate-300">{detail}</p></li>)}</ol></section>
    <section className="d360-overview-card glass-panel mt-12 p-panel"><h2 className="text-2xl font-semibold">Services, software, and reusable resources.</h2><p className="mt-4 max-w-3xl leading-7 text-slate-300">Agency engagements are scoped around your needs. Digital360 is the software platform in private launch. The Digital Asset Vault is the home for separately defined resources and products. We will confirm availability, responsibilities, and terms before you commit.</p><div className="mt-4 flex flex-wrap gap-5"><Link className="d360-inline-link" href="/launch-status">Digital360 availability</Link><a className="d360-inline-link" href="https://brunerdigital.com/digital-asset-vault/">Visit the Digital Asset Vault</a></div></section>
    </div>
  </main></MarketingShell>;
}
