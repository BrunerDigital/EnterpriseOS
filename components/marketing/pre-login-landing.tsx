import { BrandLogoPreview } from "@/components/marketing/brand-logo-preview";
import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowRight,
  BarChart3,
  Bot,
  Building2,
  CalendarCheck,
  Check,
  ChevronDown,
  FileText,
  Home,
  Landmark,
  Layers3,
  MessageSquare,
  Palette,
  Play,
  Sparkles,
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

const launchMetrics = [
  ["Discover", "Map your current customer journey and tools"],
  ["Prioritize", "Choose the first workflow and agree its scope"],
  ["Verify", "Confirm availability before planning a rollout"]
];

const sampleHandoffs = [
  { stage: "Inquiry", icon: FileText, title: "Capture the estimate request", body: "A prospect fills out a service landing-page form. The team needs their contact details, requested service, and the page or campaign that brought them in.", label: "Forms and funnels", href: "/features/funnel-builder" },
  { stage: "Owner", icon: Users, title: "Give the inquiry an owner", body: "The office coordinator reviews the request, assigns an estimator, and records the unanswered questions so the next person has the context.", label: "CRM and pipeline", href: "/features/crm" },
  { stage: "Booking", icon: CalendarCheck, title: "Book the appointment", body: "The estimator offers a time, confirms the appointment, and updates the opportunity so the office can see that it was booked.", label: "Calendar and scheduling", href: "/features/calendar-scheduling" },
  { stage: "Review", icon: BarChart3, title: "Review where leads move forward", body: "A manager reviews the source, booked appointment, and current pipeline stage to see where follow-up is working and where it stalls.", label: "Reporting", href: "/features/reporting" }
];

const audienceWorkflows = [
  { title: "Agencies", body: "Start with one client intake. Decide what belongs in the client workspace, who owns each request, and what to show in the first client report.", href: "/resources/agency-client-onboarding", icon: Building2 },
  { title: "Franchises and multi-location teams", body: "Try one routing rule for a location based on service area. Confirm who can see the inquiry locally and what leadership needs in a rollup.", href: "/solutions/franchises", icon: Landmark },
  { title: "Home and local services", body: "Map the path from an estimate request to a booked appointment. Identify the owner of the follow-up and what should happen when a lead goes quiet.", href: "/solutions/local-service-businesses", icon: Home },
  { title: "Consultants and coaches", body: "Start with a consultation request. Choose which questions help you qualify it and what the prospect receives before the first meeting.", href: "/solutions/consultants-coaches", icon: Users },
  { title: "In-house marketing teams", body: "Follow one campaign’s handoff to sales. Agree on which source and pipeline stages both teams need to review.", href: "/solutions/marketing-teams", icon: Layers3 }
];

const rolloutChecklist = [
  { title: "Confirm capability and scope", body: "Choose one workflow and a test account or location. Check the current status of each step before deciding what to pilot.", label: "View current availability", href: "/launch-status" },
  { title: "Identify owners and access", body: "List who receives requests, who can view records, and who approves follow-up. Verify that access matches the roles you need.", label: "Review security and access", href: "/security" },
  { title: "List tools and test data", body: "Note the forms, inboxes, calendars, and data sources you already use. Confirm which provider connections are needed, then plan a test with sample records.", label: "Read the data migration guide", href: "/resources/crm-migration-with-a-recovery-plan" }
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
              <Link href="#sample-workflow" className={styles.inlineLink}>
                Read the sample workflow <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
            <div className={styles.productPreview}>
              <ProductMockup compact />
            </div>
          </div>
        </section>

        <section id="sample-workflow" className={styles.sampleSection} aria-labelledby="sample-workflow-heading">
          <div className={cn(styles.editorialGrid, "mx-auto max-w-7xl")}>
            <div className={styles.editorialIntro}>
              <p className={styles.sampleLabel}>Illustrative workflow</p>
              <h2 id="sample-workflow-heading" className={styles.sectionTitle}>Follow a quote request from form to appointment.</h2>
              <p>A service company needs to pass an inquiry from its website to the person who can book the job. Here’s what each person needs to hand off.</p>
              <div className={styles.flowDiagram} aria-hidden="true">
                <div className={styles.flowNodes}>
                  {sampleHandoffs.map(({ stage, icon: Icon }) => (
                    <div key={stage} className={styles.flowStage}>
                      <span><Icon className="size-5" /></span>
                      {stage}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <ol className={styles.handoffList} role="list">
              {sampleHandoffs.map(({ title, body, label, href }, index) => (
                <li key={href}>
                  <span className={styles.workflowIcon} aria-hidden="true">{index + 1}</span>
                  <div>
                    <h3>{title}</h3>
                    <p>{body}</p>
                    <Link href={href} className={styles.inlineLink}>{label} <ArrowRight className="size-4" aria-hidden="true" /></Link>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className={styles.audiencesSection} aria-labelledby="audience-workflow-heading">
          <div className="mx-auto max-w-7xl">
            <div className={styles.sectionHeader}>
              <div>
                <h2 id="audience-workflow-heading" className={styles.sectionTitle}>A starting workflow for your team.</h2>
                <p>Choose the handoff closest to your day-to-day work to see what a rollout could cover.</p>
              </div>
            </div>
            <ul className={styles.audienceGrid} role="list">
              {audienceWorkflows.map(({ title, body, href, icon: Icon }) => (
                <li key={href}>
                  <Link href={href} className={styles.audienceCard}>
                    <span className={styles.workflowIcon}><Icon className="size-5" aria-hidden="true" /></span>
                    <div><h3>{title}</h3><p>{body}</p></div>
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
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

        <section className={styles.readinessSection} aria-labelledby="rollout-readiness-heading">
          <div className={cn(styles.editorialGrid, "mx-auto max-w-7xl")}>
            <div className={styles.editorialIntro}>
              <h2 id="rollout-readiness-heading" className={styles.sectionTitle}>Know what needs to be ready.</h2>
              <p>Digital360 is in an invite-only private launch. Before you choose a rollout date, confirm which capabilities are ready for the workflow you want to test.</p>
            </div>
            <ul className={styles.readinessList} role="list">
              {rolloutChecklist.map(({ title, body, label, href }) => (
                <li key={href}>
                  <Check className="size-5 shrink-0" aria-hidden="true" />
                  <div>
                    <h3>{title}</h3>
                    <p>{body}</p>
                    <Link href={href} className={styles.inlineLink}>{label} <ArrowRight className="size-4" aria-hidden="true" /></Link>
                  </div>
                </li>
              ))}
            </ul>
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
