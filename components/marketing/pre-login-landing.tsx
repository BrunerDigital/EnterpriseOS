import { BrandLogoPreview } from "@/components/marketing/brand-logo-preview";
import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowRight,
  BarChart3,
  Bot,
  Building2,
  CalendarClock,
  Check,
  ChevronDown,
  CreditCard,
  FileText,
  Home,
  Landmark,
  Layers3,
  MessageSquare,
  Palette,
  Play,
  Rocket,
  Sparkles,
  Star,
  Users,
  Workflow,
  Wrench
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MarketingShell, ProductMockup } from "@/components/marketing/marketing-shell";
import { cn } from "@/lib/utils";
import styles from "./homepage.module.css";

const trustSegments = [
  { label: "Marketing Agencies", icon: Building2 },
  { label: "Franchises", icon: Landmark },
  { label: "Multi-Location Brands", icon: Layers3 },
  { label: "Home Services", icon: Home },
  { label: "Consultants", icon: Users },
  { label: "Professional Services", icon: Wrench }
];

const growthCards = [
  { title: "Capture & Convert", body: "Collect inquiries through forms, funnels, and landing pages, then route them to the right place.", icon: MessageSquare, href: "/features/funnel-builder" },
  { title: "Nurture & Engage", body: "Follow up across SMS, email, and social from one conversation queue.", icon: Users, href: "/features/conversations" },
  { title: "Automate & Scale", body: "Use visual workflows and AI assistance to hand off repeatable work.", icon: Workflow, href: "/features/ai-automation" },
  { title: "Operate & Grow", body: "Connect reporting, reputation, billing, and client portals to the customer journey.", icon: BarChart3, href: "/features/reporting" }
];

const productLinks = [
  { label: "CRM", href: "/features/crm" },
  { label: "Conversations", href: "/features/conversations" },
  { label: "Automation", href: "/features/ai-automation" },
  { label: "Reporting", href: "/features/reporting" }
];

const aiCards = [
  { title: "AI Lead Scoring", body: "Identify your best leads and focus your efforts.", icon: Users },
  { title: "AI Reply Suggestions", body: "Respond faster with smart, context-aware replies.", icon: MessageSquare },
  { title: "AI Content Assistant", body: "Create emails, campaigns, and pages in seconds.", icon: Bot },
  { title: "AI Insights & Coaching", body: "Actionable insights and next steps to grow faster.", icon: Sparkles }
];

const agencyChecks = [
  "Complete white-label control",
  "Client portals & permissions",
  "Sub-accounts & workspaces",
  "Advanced reporting & dashboards"
];

const launchSteps = [
  ["Onboard", "Guided setup and platform training."],
  ["Configure", "Brand, team, workflows, and integrations."],
  ["Import & Connect", "Bring in data and connect tools."],
  ["Launch", "Go live when your workflow is ready."],
  ["Scale", "Review what’s working and expand to more workflows."]
];

const launchMetrics = [
  ["Discover", "Map your current customer journey and tools"],
  ["Prioritize", "Choose the first workflow and agree its scope"],
  ["Verify", "Confirm availability before planning a rollout"]
];

const replacementStack = [
  { title: "CRM & pipeline", body: "Contacts, companies, opportunities, stages, notes, tags, and next steps.", icon: Users },
  { title: "Conversations", body: "Email, SMS, missed-call, and social-style message workflows in one queue.", icon: MessageSquare },
  { title: "Campaigns & funnels", body: "Lead forms, landing pages, email campaigns, and attribution paths.", icon: FileText },
  { title: "Scheduling", body: "Calendar booking, appointments, reminders, and no-show recovery workflows.", icon: CalendarClock },
  { title: "Reputation", body: "Review requests, response drafting, scorecards, and local proof loops.", icon: Star },
  { title: "Billing & portals", body: "Invoices, subscriptions, client portal access, and white-label delivery.", icon: CreditCard }
];

const objectionCards = [
  { title: "We already have a CRM.", body: "Digital360 is the operating layer around the CRM: speed-to-lead, calendar, reviews, reporting, billing, portals, and AI follow-up." },
  { title: "Our tools are scattered.", body: "Start by centralizing the highest-leak workflows: lead capture, response, booking, pipeline, and client proof." },
  { title: "We need this under our brand.", body: "The suite is built around white-label controls, branded portals, custom domains, roles, and agency/client workspaces." }
];

const faqItems = [
  ["Who is Digital360 best for?", "Agencies, local service businesses, franchises, multi-location teams, consultants, and operators who need one connected growth workspace."],
  ["Can I see the product during private launch?", "You can explore sample data in a guided walkthrough. We’ll discuss the workflow you want to see and confirm what’s available for your rollout."],
  ["What still needs credentials?", "SMTP, Stripe, Twilio, SendGrid or Mailgun, Google Calendar, Meta, Google Business Profile, and OpenAI can be connected as production credentials are issued."],
  ["What should our team launch first?", "Start with one workflow, such as capturing inquiries or booking consultations. Use the onboarding console to plan and configure your first workspace."]
];

export function PreLoginLanding() {
  const demoHref = process.env.NEXT_PUBLIC_DEMO_BOOKING_URL || "/demo";

  return (
    <MarketingShell home>
      <main>
        <section className={styles.hero} aria-labelledby="home-heading">
          <div className={cn(styles.heroGrid, "mx-auto max-w-7xl")}>
            <div className={styles.heroCopy}>
              <h1 id="home-heading" className={styles.headline}>
                From inquiry <span>to next action.</span>
              </h1>
              <p>
                Connect your CRM, conversations, scheduling, and follow-up in one workspace. Bring funnels, reviews, reporting, billing, client portals, and AI assistance into the same customer journey.
              </p>
              <div className={styles.heroActions}>
                <Button asChild size="lg" className={styles.primaryAction}>
                  <Link href={demoHref}>
                    Request a walkthrough
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className={styles.secondaryAction}>
                  <Link href="/onboarding">
                    Explore onboarding
                    <Play className="size-4" />
                  </Link>
                </Button>
              </div>
              <Link className={styles.inlineLink} href="/launch-status">
                View private-launch availability <ArrowRight className="size-4" />
              </Link>
            </div>
            <div className={styles.heroVisual}>
              <div className={styles.heroOrbit} aria-hidden="true" />
              <nav className={styles.orbitLinks} aria-label="Explore Digital360 capabilities">
                {productLinks.map(({ label, href }) => (
                  <Link key={href} href={href}>
                    <span aria-hidden="true" />{label}
                    <ArrowRight className="size-3" aria-hidden="true" />
                  </Link>
                ))}
              </nav>
            </div>
          </div>

          <div className={cn(styles.teamRail, "mx-auto max-w-7xl")}>
            <p>Designed for</p>
            <ul role="list">
              {trustSegments.map(({ label, icon: Icon }) => (
                <li key={label}>
                  <Icon className="size-4 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={styles.workflowSection} aria-labelledby="workflow-heading">
          <div className="mx-auto max-w-7xl">
            <div className={styles.sectionHeader}>
              <div>
                <h2 id="workflow-heading" className={styles.sectionTitle}>One workspace for the handoffs that matter.</h2>
                <p>Explore the workflows Digital360 is building around the customer journey.</p>
              </div>
              <Link href="/features" className={styles.inlineLink}>
                Browse all features <ArrowRight className="size-4" />
              </Link>
            </div>
            <ul className={styles.workflows} role="list">
              {growthCards.map(({ title, body, icon: Icon, href }) => (
                <li key={href}>
                  <Link href={href} className={styles.workflowCard}>
                    <span className={styles.workflowIcon}><Icon className="size-5" aria-hidden="true" /></span>
                    <div><h3>{title}</h3><p>{body}</p></div>
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
            <p className={styles.workflowFootnote}>
              Planning a rollout? <Link href="/launch-status">Check current feature availability.</Link>
            </p>
          </div>
        </section>

        <section className={styles.productSection} aria-labelledby="product-heading">
          <div className={cn(styles.productBand, "mx-auto max-w-7xl")}>
            <div className={styles.productCopy}>
              <h2 id="product-heading" className={styles.sectionTitle}>See the work behind every next step.</h2>
              <p>Follow a sample workspace from new inquiries and appointments through pipeline activity and reporting.</p>
              <Link href="/onboarding" className={styles.inlineLink}>
                Explore onboarding <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
            <div className={styles.productPreview}>
              <ProductMockup compact />
            </div>
          </div>
        </section>

        <section className="border-b border-white/10 px-4 py-12 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="grid gap-8 lg:grid-cols-[0.76fr_1.24fr] lg:items-start">
              <div>
                <h2 className="text-3xl font-semibold tracking-normal text-white md:text-4xl">Replace the messy stack with one operating layer.</h2>
                <p className="mt-4 text-sm leading-6 text-slate-400 md:text-base">
                  Digital360 is built for the handoffs that usually break: ads to forms, forms to follow-up, follow-up to appointments, appointments to pipeline, pipeline to proof.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  {["CRM", "Inbox", "Calendar", "Funnels", "Reviews", "Reports", "Billing", "Portals", "AI"].map((item) => (
                    <span key={item} className="glass-inset px-3 py-2 text-sm font-medium text-slate-300">{item}</span>
                  ))}
                </div>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                {replacementStack.map((item) => {
                  const Icon = item.icon;
                  return (
                    <article key={item.title} className="glass-panel p-panel">
                      <div className="flex items-center gap-3">
                        <span className="flex size-10 items-center justify-center rounded-md bg-blue-600/20 text-blue-300">
                          <Icon className="size-5" />
                        </span>
                        <h3 className="font-semibold text-white">{item.title}</h3>
                      </div>
                      <p className="mt-3 text-sm leading-6 text-slate-400">{item.body}</p>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-white/10 bg-[#061426]/54 px-4 py-10 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.72fr_1.28fr] lg:items-center">
            <NeonCube />
            <div>
              <SectionTitle
                align="left"
                title={<>AI that works <span className="text-blue-400">for you.</span></>}
                body="AI assistance is part of the product direction. Live model connections, data access, usage controls, and human review need to be verified for each workflow."
              />
              <div className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                {aiCards.map((card) => {
                  const Icon = card.icon;
                  return (
                    <div key={card.title} className="glass-inset p-inset">
                      <div className="flex items-center gap-2 text-sm font-semibold text-cyan-200">
                        <Icon className="size-4" />
                        {card.title}
                      </div>
                      <p className="mt-2 text-xs leading-5 text-slate-400">{card.body}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-white/10 px-4 py-10 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div>
              <h2 className="text-2xl font-semibold text-white md:text-3xl">Built for agencies. Designed for scale.</h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400">
                White-label everything, manage clients, control access, and deliver a premium experience under your brand.
              </p>
              <div className="mt-5 grid gap-2">
                {agencyChecks.map((item) => (
                  <div key={item} className="flex items-center gap-2 text-sm text-slate-300">
                    <Check className="size-4 text-emerald-300" />
                    {item}
                  </div>
                ))}
              </div>
            </div>
            <BrandControlPanel />
          </div>
        </section>

        <section id="demo" className={styles.walkthrough} aria-labelledby="walkthrough-heading">
          <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
            <div>
              <h2 id="walkthrough-heading" className={styles.sectionTitle}>Plan your first workflow.</h2>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
                We’ll review your current tools, illustrate a workflow with sample data, and discuss what your team would need for a rollout.
              </p>
              <div className={styles.expectations}>
                <h3>What to expect</h3>
                <dl>
                  {launchMetrics.map(([title, body]) => (
                    <div key={title}>
                      <Check className="size-4 shrink-0" aria-hidden="true" />
                      <div><dt>{title}</dt><dd>{body}</dd></div>
                    </div>
                  ))}
                </dl>
              </div>
              <div className="mt-6 grid gap-3">
                {objectionCards.map((card) => (
                  <details key={card.title} className={styles.disclosure}>
                    <summary>{card.title}<ChevronDown className="size-4" aria-hidden="true" /></summary>
                    <p>{card.body}</p>
                  </details>
                ))}
              </div>
            </div>
            <LaunchDemoForm />
          </div>
        </section>

        <section className="px-4 py-10 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="grid gap-6 glass-panel p-panel md:grid-cols-[1fr_12rem] md:items-center">
              <div>
                <h2 className="text-center text-xl font-semibold text-white md:text-2xl">
                  Ready to run <span className="text-blue-400">your</span> business on one connected platform?
                </h2>
                <p className="mt-2 text-center text-sm text-slate-400">From setup to scale, demo Digital360 in the workflows that matter most.</p>
                <div className="mt-6 grid gap-layout sm:grid-cols-2 lg:grid-cols-5">
                  {launchSteps.map(([title, body], index) => (
                    <div key={title} className="relative">
                      <div className="mb-3 flex items-center gap-2">
                        <div className="flex size-8 items-center justify-center rounded-full border border-emerald-400/35 bg-emerald-400/10 text-emerald-300">
                          {index === 3 ? <Rocket className="size-4" /> : <span className="text-xs font-semibold">{index + 1}</span>}
                        </div>
                        {index < launchSteps.length - 1 ? <div className="hidden h-px flex-1 bg-white/15 lg:block" /> : null}
                      </div>
                      <div className="text-sm font-semibold text-white">{title}</div>
                      <p className="mt-1 text-xs leading-5 text-muted-foreground">{body}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="glass-inset p-card text-center">
                <p className="text-sm text-slate-300">Start with a scoped conversation</p>
                <div className="mt-2 text-2xl font-semibold text-emerald-300">Private access</div>
                <Button asChild className={cn(styles.primaryAction, "mt-6 w-full")}>
                  <Link href={demoHref}>Request a walkthrough</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        <section className="border-t border-white/10 px-4 py-12 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="grid gap-8 lg:grid-cols-[0.7fr_1.3fr]">
              <div>
                <h2 className={styles.sectionTitle}>Launch questions, answered.</h2>
                <p className="mt-4 text-sm leading-6 text-slate-300">Explore the product direction and discuss the first workflow you need. Current availability and implementation requirements are documented before a rollout.</p>
              </div>
              <div className="grid content-start gap-3">
                {faqItems.map(([question, answer]) => (
                  <details key={question} className={styles.disclosure}>
                    <summary>{question}<ChevronDown className="size-4" aria-hidden="true" /></summary>
                    <p>{answer}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>
    </MarketingShell>
  );
}

function SectionTitle({ title, body, align = "center" }: { title: ReactNode; body: string; align?: "center" | "left" }) {
  return (
    <div className={cn("max-w-3xl", align === "center" ? "mx-auto text-center" : "")}>
      <h2 className="text-2xl font-semibold tracking-normal text-white md:text-3xl">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-slate-400">{body}</p>
    </div>
  );
}

function NeonCube() {
  return (
    <div className="relative min-h-48 overflow-hidden rounded-lg bg-[radial-gradient(circle_at_50%_48%,rgba(37,99,235,.28),transparent_13rem)]">
      <div className="absolute inset-0 grid-fade opacity-40" />
      <svg viewBox="0 0 280 190" className="relative z-10 size-full min-h-48" aria-hidden="true">
        <defs>
          <linearGradient id="cubeStroke" x1="0" x2="1">
            <stop stopColor="#2dd4bf" />
            <stop offset=".55" stopColor="#2563eb" />
            <stop offset="1" stopColor="#8b5cf6" />
          </linearGradient>
          <filter id="cubeGlow">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <path d="M140 36 218 78v86l-78 42-78-42V78z" fill="rgba(37,99,235,.08)" stroke="url(#cubeStroke)" strokeWidth="3" filter="url(#cubeGlow)" />
        <path d="M62 78 140 120l78-42M140 120v86" fill="none" stroke="url(#cubeStroke)" strokeWidth="3" opacity=".92" />
        <path d="M90 92 140 66l50 26-50 28z" fill="rgba(45,212,191,.08)" stroke="#60a5fa" opacity=".7" />
      </svg>
    </div>
  );
}

function BrandControlPanel() {
  return (
    <div className="glass-panel p-card">
      <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-white">
        <Palette className="size-4 text-blue-300" />
        Your Brand
      </div>
      <div className="grid gap-4 md:grid-cols-[0.7fr_1fr_1.2fr]">
        <BrandLogoPreview />
        <div>
          <div className="text-xs text-muted-foreground">Primary Color</div>
          <div className="mt-3 flex flex-wrap gap-2">
            {["#2563eb", "#8b5cf6", "#f472b6", "#f97316", "#facc15", "#22c55e", "#14b8a6"].map((color) => (
              <span key={color} className="size-7 rounded-sm border border-white/10" style={{ backgroundColor: color }} />
            ))}
          </div>
        </div>
        <div>
          <div className="text-xs text-muted-foreground">Domain</div>
          <div className="mt-2 glass-inset px-3 py-3 text-sm text-slate-300">app.yourbrand.com</div>
          <p className="mt-3 text-xs leading-5 text-slate-300">Illustrative brand controls. Settings are not saved from this preview.</p>
        </div>
      </div>
    </div>
  );
}

function LaunchDemoForm() {
  const fields = [
    ["name", "Name", "text", "Your name", "name"],
    ["company", "Company", "text", "Company name", "organization"],
    ["email", "Work email", "email", "you@company.com", "email"]
  ];

  return (
    <form
      id="launch-demo"
      data-lead-form
      action="/api/leads"
      data-source="Digital360 public launch demo"
      data-thank-you="/demo/thank-you/"
      className={styles.form}
      aria-labelledby="launch-demo-title"
    >
      <input className="hidden" name="website" tabIndex={-1} autoComplete="off" />
      <input type="hidden" name="source" value="Digital360 public launch demo" />
      <input type="hidden" name="thank_you_path" value="/demo/thank-you/" />
      <h3 id="launch-demo-title">Request a walkthrough</h3>
      <p className="mt-2 text-sm text-slate-300">Required fields are marked with an asterisk.</p>
      <div className={styles.formGrid}>
        {fields.map(([name, label, type, placeholder, autoComplete]) => (
          <label key={name} className={styles.formField}>
            <span>{label} <span aria-hidden="true">*</span></span>
            <Input
              name={name}
              type={type}
              required
              placeholder={placeholder}
              autoComplete={autoComplete}
            />
          </label>
        ))}
      </div>
      <details className={cn(styles.disclosure, "mt-4")}>
        <summary>
          Add workflow details
          <span className="ml-auto text-xs font-medium text-slate-300">Optional</span>
          <ChevronDown className="size-4" aria-hidden="true" />
        </summary>
        <div className={styles.optionalFields}>
          <label className={styles.formField}>
            What do you want to improve first?
            <select name="launch_goal" className="d360-field min-h-11 w-full rounded-md border px-3 py-2 text-base text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm" defaultValue="">
              <option value="">Choose one</option>
              <option>Capture more leads</option>
              <option>Respond faster</option>
              <option>Book more appointments</option>
              <option>Improve reporting</option>
              <option>Package a white-label client offer</option>
            </select>
          </label>
          <label className={styles.formField}>
            Current tools
            <Input name="current_stack" placeholder="CRM, calendar, email/SMS, reporting tools" />
          </label>
          <label className={styles.formField}>
            Phone
            <Input name="phone" type="tel" placeholder="(555) 555-0199" autoComplete="tel" />
          </label>
        </div>
      </details>
      <label className={styles.consent}>
        <input name="contact_consent" value="yes" required type="checkbox" className="mt-1 size-4 shrink-0 accent-cyan-300" />
        <span>
          I agree BrunerDigital may contact me about Digital360 using the information I submit. I can opt out of marketing messages at any time.
        </span>
      </label>
      <Button type="submit" className={cn(styles.primaryAction, "mt-4 w-full")}>
        Request walkthrough
        <ArrowRight className="size-4" />
      </Button>
      <div data-lead-status role="status" className="mt-4 min-h-5 text-sm font-semibold text-emerald-300" />
    </form>
  );
}
