"use client";

import * as Dialog from "@radix-ui/react-dialog";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowRight, BarChart3, Building2, CalendarClock, Check, ChevronRight, Lock, Menu, MessageSquare, Search, X, Zap } from "lucide-react";
import { brand } from "@/lib/marketing";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const marketingNav = [
  { label: "Features", href: "/features" },
  { label: "Solutions", href: "/use-cases" },
  { label: "Resources", href: "/resources" },
  { label: "Pricing", href: "/pricing" },
  { label: "Availability", href: "/launch-status" }
];

export function BrandMark() {
  return (
    <Link href="/" aria-label="Digital360 by BrunerDigital home" className="d360-brand-link flex min-w-0 items-center gap-3 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300">
      <div className="d360-rotating-logo relative size-14 shrink-0 overflow-hidden rounded-lg border border-white/15 bg-white shadow-[0_0_30px_rgba(59,130,246,.24)]">
        <Image src="/brand/digital-360-logo.jpg" alt="Digital360 logo" fill sizes="56px" className="object-cover" priority />
      </div>
      <div>
        <div className="text-xl font-semibold leading-none tracking-normal text-white">Digital360</div>
        <div className="mt-1 text-sm font-medium leading-none text-slate-300">by BrunerDigital</div>
      </div>
    </Link>
  );
}

export function MarketingShell({ children, home = false }: { children: React.ReactNode; home?: boolean }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const inSection = (href: string) => pathname === href || pathname.startsWith(`${href}/`) || (href === "/use-cases" && pathname.startsWith("/solutions/"));

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = () => {
      if (desktop.matches) setOpen(false);
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  return (
    <div className={cn("d360-marketing text-white", !home && "d360-marketing-horizon")}>
      <a href="#d360-content" className="d360-skip-link sr-only focus:not-sr-only">Skip to content</a>
      <header className="d360-toolbar sticky top-0 z-50 border-b">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <BrandMark />
          <nav aria-label="Primary navigation" className="hidden items-center gap-1 rounded-full border border-white/15 bg-white/5 p-1 lg:flex">
            {marketingNav.map((item) => (
              <Link key={item.href} href={item.href} data-section-active={inSection(item.href) || undefined} aria-current={pathname === item.href ? "page" : undefined} className="d360-nav-pill inline-flex min-h-11 items-center rounded-full px-3 text-sm font-semibold text-slate-200 xl:px-4">
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="hidden items-center gap-3 lg:flex">
            <Link href="/login" className="d360-inline-link px-2 text-sm font-semibold">Log in</Link>
            <Button asChild className="min-h-11 rounded-full bg-sky-400 px-4 text-slate-950 hover:bg-sky-300 xl:px-5">
              <Link href="/demo">
                Book a demo
                <ArrowRight data-icon="inline-end" className="size-4" />
              </Link>
            </Button>
          </div>
          <Dialog.Root open={open} onOpenChange={setOpen}>
            <Dialog.Trigger asChild>
              <Button variant="outline" size="icon" className="size-11 shrink-0 rounded-full lg:hidden" aria-label="Open menu">
                <Menu className="size-5" aria-hidden="true" />
              </Button>
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="fixed inset-0 z-[60] bg-slate-950/80 backdrop-blur-sm" />
              <Dialog.Content className="fixed inset-x-3 top-3 z-[61] mx-auto max-h-[calc(100dvh-1.5rem)] max-w-lg overflow-y-auto rounded-3xl border border-sky-300/30 bg-slate-950 p-4 text-white shadow-2xl">
                <div className="flex items-center justify-between gap-3">
                  <Dialog.Title className="text-lg font-semibold">Explore Digital360</Dialog.Title>
                  <Dialog.Close asChild>
                    <Button variant="outline" size="icon" className="size-11 rounded-full" aria-label="Close menu">
                      <X className="size-5" aria-hidden="true" />
                    </Button>
                  </Dialog.Close>
                </div>
                <Dialog.Description className="sr-only">Product pages and account access.</Dialog.Description>
                <nav aria-label="Mobile navigation" className="mt-4 grid grid-cols-2 gap-2">
                  {[...marketingNav, { label: "Book a demo", href: "/demo" }, { label: "Log in", href: "/login" }].map((item) => (
                    <Dialog.Close key={item.href} asChild>
                      <Link href={item.href} data-section-active={inSection(item.href) || undefined} aria-current={pathname === item.href ? "page" : undefined} className="d360-mobile-link d360-edge glass-inset flex min-h-14 items-center justify-between gap-2 px-3 py-2 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300">
                        {item.label}<ArrowRight className="size-4 shrink-0" aria-hidden="true" />
                      </Link>
                    </Dialog.Close>
                  ))}
                </nav>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </header>
      <aside aria-label="Digital360 launch availability" className="d360-availability-strip flex flex-wrap items-center justify-center gap-x-4 gap-y-1 border-b px-4 py-2 text-center text-sm leading-6 text-slate-200">
        <span className="inline-flex items-center gap-2"><span aria-hidden="true" className="size-1.5 rounded-full bg-emerald-300" /><span><strong className="text-emerald-200">Private launch.</strong> Access is invite-only.</span></span>
        <Link href="/launch-status" className="inline-flex items-center gap-1.5 font-semibold text-sky-100 underline underline-offset-4">View availability <ArrowRight className="size-3.5" aria-hidden="true" /></Link>
      </aside>
      <div id="d360-content" className="d360-anchor" tabIndex={-1}>{children}</div>
      <Footer />
    </div>
  );
}

export function Footer() {
  const columns = [
    { title: "Platform", links: [["Features", "/features"], ["Pricing", "/pricing"], ["Migration guide", "/resources/crm-migration-with-a-recovery-plan"], ["Security", "/security"]] },
    { title: "Solutions", links: [["Agency onboarding", "/resources/agency-client-onboarding"], ["Local services", "/solutions/local-service-businesses"], ["Franchises", "/solutions/franchises"], ["Marketing teams", "/solutions/marketing-teams"]] },
    { title: "Resources", links: [["Resources", "/resources"], ["Customer help (log in)", "/help"], ["Comparison", "/comparison"], ["Use cases", "/use-cases"]] },
    { title: "Company", links: [["BrunerDigital services", "/brunerdigital"], ["Availability", "/launch-status"], ["Contact", "/contact"], ["Privacy", "/legal/privacy"], ["Terms", "/legal/terms"]] }
  ];

  return (
    <footer className="d360-art-footer border-t border-white/10">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.2fr_2fr] lg:px-8">
        <div>
          <BrandMark />
          <p className="mt-5 max-w-md text-sm leading-6 text-slate-400">{brand.oneLiner}</p>
          <div className="mt-6 rounded-lg border border-sky-400/20 bg-sky-400/10 p-4 text-sm text-sky-100">
            Digital360 is in private launch. Product previews include sample data. Review current availability before planning a customer rollout.
          </div>
        </div>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {columns.map((column) => (
            <div key={column.title}>
              <div className="text-sm font-semibold text-white">{column.title}</div>
              <div className="mt-4 grid gap-3">
                {column.links.map(([label, href]) => (
                  <Link key={href} href={href} className="text-sm text-slate-400 transition hover:text-white">
                    {label}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="mx-auto flex max-w-7xl flex-col gap-2 border-t border-white/10 px-4 py-6 text-xs text-muted-foreground sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <span>© 2026 Digital360 by BrunerDigital. All rights reserved.</span>
        <Link href="/brunerdigital" className="underline underline-offset-4">Strategy, build, growth, and operations by BrunerDigital.</Link>
      </div>
    </footer>
  );
}

export function SectionHeader({ title, body, align = "left" }: { title: string; body?: string; align?: "left" | "center" }) {
  return (
    <div className={cn("max-w-3xl", align === "center" && "mx-auto text-center")}>
      <h2 className="text-balance text-3xl font-semibold leading-tight tracking-[-0.025em] text-white md:text-4xl">{title}</h2>
      {body ? <p className="mt-3 text-pretty text-sm leading-relaxed text-muted-foreground md:text-base">{body}</p> : null}
    </div>
  );
}

export function ProductMockup({ compact = false }: { compact?: boolean }) {
  const metrics = [
    ["Total Revenue", "$284,600", "+18.6%"],
    ["New Leads", "1,250", "+24.1%"],
    ["Appointments", "320", "+14.7%"],
    ["Conversion", "24.6%", "+8.3%"]
  ];
  const activity = ["Website form submitted", "Appointment booked", "Payment received", "Review received"];

  return (
    <div className={cn("glass-panel relative overflow-hidden p-inset", !compact && "lg:translate-y-3")}>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_78%_10%,rgba(37,99,235,.18),transparent_20rem)]" />
      <p className="relative mb-3 text-xs leading-5 text-slate-300">Illustrative product view · Sample data, not customer results.</p>
      <div className="glass-inset relative grid min-h-[360px] grid-cols-[2.75rem_minmax(0,1fr)] overflow-hidden">
        <div className="border-r border-white/10 bg-[#050913] p-2">
          <div className="relative mx-auto mb-4 size-7 overflow-hidden rounded-md bg-white">
            <Image src="/brand/digital-360-logo.jpg" alt="" fill sizes="28px" className="object-cover" />
          </div>
          <div className="grid gap-3">
            {[Building2, BarChart3, CalendarClock, MessageSquare, Zap, Lock].map((Icon, index) => (
              <div key={index} className={cn("flex size-8 items-center justify-center rounded-md text-muted-foreground", index === 0 && "bg-blue-600 text-white shadow-[0_0_20px_rgba(37,99,235,.45)]")}>
                <Icon className="size-4" />
              </div>
            ))}
          </div>
        </div>
        <div className="p-3 sm:p-4">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <div className="text-sm font-semibold text-white">Command Center</div>
              <div className="rounded-md border border-white/10 px-2 py-1 text-[10px] text-muted-foreground">Overview</div>
            </div>
            <div className="hidden w-32 items-center gap-2 glass-inset px-3 py-2 text-xs text-muted-foreground sm:flex">
              <Search className="size-3.5" />
              Search
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:gap-3 2xl:grid-cols-4">
            {metrics.map(([label, value, change]) => (
              <div key={label} className="glass-inset p-inset">
                <div className="text-[10px] text-muted-foreground">{label}</div>
                <div className="mt-2 break-words text-sm font-semibold text-white sm:text-lg">{value}</div>
                <div className="mt-1 text-[10px] font-medium text-emerald-300">{change}</div>
              </div>
            ))}
          </div>
          <div className={cn("mt-4 grid gap-3", compact ? "md:grid-cols-[1.25fr_.75fr]" : "lg:grid-cols-[1.25fr_.75fr]")}>
            <div className="glass-inset p-inset">
              <div className="mb-4 flex items-center justify-between">
                <div className="text-sm font-semibold text-white">Revenue</div>
                <div className="text-[10px] text-muted-foreground">The month</div>
              </div>
              <svg viewBox="0 0 360 150" className="h-36 w-full" preserveAspectRatio="none" aria-hidden="true">
                <defs>
                  <linearGradient id="mockLineBlue" x1="0" x2="1">
                    <stop stopColor="#2563eb" />
                    <stop offset="1" stopColor="#2dd4bf" />
                  </linearGradient>
                </defs>
                {[30, 70, 110].map((y) => <path key={y} d={`M0 ${y}H360`} stroke="rgba(148,163,184,.1)" />)}
                <path d="M0 118 C38 95 58 112 86 82 C114 52 138 78 166 63 C202 42 224 68 256 42 C292 14 312 40 360 16" fill="none" stroke="url(#mockLineBlue)" strokeWidth="4" />
                <path d="M0 126 C44 118 70 122 104 100 C138 82 164 95 198 76 C236 56 276 74 360 44" fill="none" stroke="#4f46e5" strokeWidth="3" opacity=".85" />
              </svg>
            </div>
            <div className={cn("glass-inset p-inset", compact && "hidden md:block")}>
              <div className="text-sm font-semibold text-white">Top Channels</div>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <div className="relative size-16 shrink-0 rounded-full bg-[conic-gradient(#2563eb_0_40%,#2dd4bf_40%_65%,#f59e0b_65%_85%,#8b5cf6_85%_100%)]">
                  <div className="absolute inset-3 rounded-full bg-[#050b15]" />
                </div>
                <div className="grid min-w-[5.8rem] flex-1 gap-2 text-[10px] text-slate-400">
                  {["Paid Search", "Direct", "Organic", "Social"].map((item, index) => (
                    <div key={item} className="flex items-center justify-between">
                      <span>{item}</span>
                      <span className="text-white">{[40, 25, 20, 15][index]}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className={cn("mt-3 gap-3 md:grid-cols-2", compact ? "hidden md:grid" : "grid")}>
            <div className="glass-inset p-inset">
              <div className="mb-3 text-sm font-semibold text-white">Recent Activity</div>
              {activity.map((item, index) => (
                <div key={item} className="flex items-center justify-between border-t border-white/10 py-2 text-xs first:border-t-0">
                  <span className="text-slate-300">{item}</span>
                  <span className="text-muted-foreground">{index + 2} min ago</span>
                </div>
              ))}
            </div>
            <div className="glass-inset p-inset">
              <div className="mb-3 text-sm font-semibold text-white">Tasks</div>
              {["Follow up with John Smith", "Revise proposal", "Check in with new lead"].map((item, index) => (
                <div key={item} className="flex items-center justify-between border-t border-white/10 py-2 text-xs first:border-t-0">
                <span>{item}</span>
                  <span className={cn("font-semibold", index === 0 ? "text-rose-300" : index === 1 ? "text-amber-300" : "text-sky-300")}>{["High", "Medium", "Low"][index]}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CtaBand() {
  return (
    <section className="px-4 py-16 sm:px-6 lg:px-8">
      <div className="d360-editorial-cta mx-auto max-w-7xl overflow-hidden rounded-[1.75rem]">
        <div className="grid gap-7 lg:grid-cols-[1.05fr_0.95fr] lg:items-end">
          <div>
            <h2 className="max-w-[20ch] text-balance text-3xl font-bold leading-[1.07] tracking-[-0.045em] md:text-5xl">Bring one workflow to a walkthrough.</h2>
            <p className="mt-4 max-w-[49ch] text-base leading-7">See the product with sample data, then discuss what your team would need for a private evaluation.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3 lg:justify-end">
            <Button asChild size="lg" className="min-h-11 rounded-full bg-slate-950 text-white hover:bg-slate-800">
              <Link href="/demo">Request a walkthrough <ArrowRight className="size-4" aria-hidden="true" /></Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="min-h-11 rounded-full border-slate-900/30 bg-transparent text-slate-950 hover:bg-white hover:text-slate-950">
              <Link href="/launch-status">View availability</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

export function CheckList({ items }: { items: string[] }) {
  return (
    <div className="grid gap-3">
      {items.map((item) => (
        <div key={item} className="flex items-start gap-3 text-sm leading-6 text-slate-300">
          <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-300">
            <Check className="size-3.5" />
          </span>
          <span>{item}</span>
        </div>
      ))}
    </div>
  );
}

export function LinkArrow({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2 text-sm font-semibold text-sky-300 transition hover:text-sky-200">
      {children}
      <ChevronRight className="size-4" />
    </Link>
  );
}

export const featureIcons = [Building2, Zap, MessageSquare, CalendarClock, BarChart3, Lock];

