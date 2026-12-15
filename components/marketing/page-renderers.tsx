import Link from "next/link";
import { articles } from "@/lib/editorial";
import { ArrowRight, ArrowUpRight, Building2, CalendarClock, CalendarDays, ChartColumnIncreasing, ChartNoAxesCombined, ChevronDown, ContactRound, FileText, FolderClosed, FolderOpen, Magnet, Mail, Megaphone, MessagesSquare, PanelsTopLeft, ShieldCheck, Sparkles, Star, Users, Workflow } from "lucide-react";
import { adSystem, allPages, contentSystem, copyLibrary, emailSequences, flowSteps, funnelTemplates, launchChecklists, pricingPlans, salesEnablement, visualLibrary, type FlowStep, type FunnelTemplate, type MarketingPage } from "@/lib/marketing";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CtaBand, CheckList, LinkArrow, MarketingShell, SectionHeader } from "@/components/marketing/marketing-shell";
import { workflowExamples, type WorkflowExample } from "@/lib/landing-content";
import styles from "./page-graphics.module.css";

const solutions = [
  { href: "/solutions/local-service-businesses", label: "Local service businesses", description: "Connect new leads, booking, and follow-up.", icon: Building2 },
  { href: "/solutions/franchises", label: "Franchises", description: "Give locations a shared workflow and reporting view.", icon: PanelsTopLeft },
  { href: "/solutions/marketing-teams", label: "Marketing teams", description: "See how campaign activity reaches the pipeline.", icon: ChartNoAxesCombined },
  { href: "/solutions/consultants-coaches", label: "Consultants and coaches", description: "Connect booking, intake, and client follow-up.", icon: Users },
] as const;

const pageJumps: Partial<Record<string, { href: string; label: string }>> = {
  "/pricing": { href: "#plans", label: "Compare workspace options" },
  "/resources": { href: "#field-notes", label: "Browse field notes" },
  "/use-cases": { href: "#find-your-fit", label: "Find your solution" },
  "/comparison": { href: "#comparison", label: "Compare approaches" },
};

export function MarketingPageView({ page }: { page: MarketingPage }) {
  const example = workflowExamples[page.slug];

  return (
    <MarketingShell>
      <main>
        {page.slug === "/features" ? <FeatureIndex /> : <Hero page={page} />}
        {page.slug === "/use-cases" ? <SolutionIndex /> : null}
        {page.slug === "/resources" ? <FieldNotes /> : null}
        {page.slug === "/pricing" ? <PricingSection /> : null}
        {page.slug === "/resources" ? <ResourceLibrary /> : null}
        {page.slug === "/comparison" ? <ComparisonTable /> : null}
        <ContentSections page={page} />
        {example ? <WorkflowExampleSection example={example} /> : null}
        {page.slug === "/use-cases" ? <SolutionPlanningSection /> : null}
        {page.slug === "/pricing" ? <RolloutScopeSection /> : null}
        <FaqSection page={page} />
        <CtaBand />
      </main>
    </MarketingShell>
  );
}

function Hero({ page }: { page: MarketingPage }) {
  const demoHref = process.env.NEXT_PUBLIC_DEMO_BOOKING_URL || "/demo";
  const related = page.slug.startsWith("/features/") ? { href: "/features", label: "All features" }
    : page.slug.startsWith("/solutions/") ? { href: "/use-cases", label: "All solutions" }
    : null;
  const feature = featureGroups
    .map(group => group.items.find(item => `/features/${item.slug}` === page.slug))
    .find(Boolean);
  const OverviewIcon = feature?.icon
    ?? solutions.find(item => item.href === page.slug)?.icon
    ?? PanelsTopLeft;
  const secondary = pageJumps[page.slug] ?? (workflowExamples[page.slug]
    ? { href: "#workflow-example", label: "See a workflow example" }
    : { href: "#workflow", label: "See what it covers" });

  return (
    <section className="d360-page-hero relative px-4 py-14 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-7xl items-center gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
        <div>
          {related ? <Link href={related.href} className="d360-page-parent mb-5 inline-flex text-sm font-semibold">{related.label}</Link> : null}
          <h1 className="d360-display text-white">{page.headline}</h1>
          <p className="mt-5 max-w-[58ch] text-base leading-relaxed text-slate-300 md:text-lg">{page.subheadline}</p>
          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
            <Button asChild size="lg" className="min-h-11 rounded-full bg-sky-400 text-slate-950 hover:bg-sky-300">
              <Link href={demoHref}>
                Request a walkthrough
                <ArrowRight data-icon="inline-end" className="size-4" aria-hidden="true" />
              </Link>
            </Button>
            <a href={secondary.href} className="d360-inline-link">{secondary.label} <ChevronDown className="size-4" aria-hidden="true" /></a>
          </div>
        </div>
        <div className="d360-overview-card d360-hero-brief glass-panel p-panel">
          <InteriorGraphic icon={OverviewIcon} tone={page.slug.startsWith("/solutions/") ? "mint" : "cyan"} />
          <h2 className="mt-5 text-2xl font-semibold tracking-tight text-white">{page.title}</h2>
          <ul className="mt-4 grid gap-2">
            {page.bullets.map(item => (
              <li key={item} className="d360-overview-item flex items-start gap-3 rounded-xl px-3 py-3 text-sm leading-6 text-slate-200">
                <span className="mt-[0.55rem] size-1.5 shrink-0 rounded-full bg-emerald-300" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function InteriorGraphic({ icon: Icon, tone }: { icon: typeof PanelsTopLeft; tone: "cyan" | "mint" }) {
  return (
    <div className={styles.graphic} data-tone={tone} aria-hidden="true">
      <span className={styles.orbit} />
      <span className={styles.emblem}><Icon /></span>
    </div>
  );
}

function SolutionIndex() {
  return (
    <section id="find-your-fit" className="d360-anchor mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8" aria-labelledby="solution-index-heading">
      <h2 id="solution-index-heading" className="text-3xl font-semibold tracking-tight">Find the right starting point</h2>
      <ul className="d360-solution-grid mt-6 grid gap-3 sm:grid-cols-2">
        {solutions.map(({ href, label, description, icon: Icon }) => (
          <li key={href}>
            <Link href={href} className={`d360-solution-card d360-route-card flex h-full flex-col gap-5 rounded-2xl p-5 sm:p-6 ${styles.solutionCard}`}>
              <span className="flex items-center justify-between gap-3">
                <span className="d360-icon-tile"><Icon className="size-5" aria-hidden="true" /></span>
                <span className="d360-card-arrow"><ArrowUpRight className="size-4" aria-hidden="true" /></span>
              </span>
              <span className="mt-auto">
                <strong className="d360-solution-label block font-semibold leading-tight tracking-tight">{label}</strong>
                <span className="d360-solution-description mt-2 block text-sm">{description}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function FieldNotes() {
  return (
    <section id="field-notes" className="d360-anchor mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8">
      <SectionHeader title="Field notes for connected business" />
      <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {articles.map(article => (
          <article key={article.slug}>
            <Link href={`/resources/${article.slug}`} className="d360-route-card flex h-full flex-col rounded-2xl p-panel">
              <span className="text-sm font-semibold text-emerald-200">{article.category}</span>
              <h3 className="mt-3 text-xl font-semibold text-white">{article.title}</h3>
              <p className="mt-3 text-sm leading-6 text-slate-300">{article.description}</p>
              <span className="mt-auto flex items-center gap-2 pt-5 text-sm font-semibold text-sky-100">Read article <ArrowUpRight className="size-4" aria-hidden="true" /></span>
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}

function ContentSections({ page }: { page: MarketingPage }) {
  return (
    <section id="workflow" className="d360-anchor d360-workflow px-4 py-14 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <SectionHeader title={page.slug.startsWith("/solutions/") ? "How the workflows fit together" : "Explore the workflow"} />
        <div className="mt-7 grid gap-4 lg:grid-cols-3">
          {page.sections.map((section, index) => (
            <article key={section.title} className="d360-workflow-card glass-panel p-panel" data-accent={index % 3}>
              <h3 className="text-xl font-semibold tracking-tight text-white">{section.title}</h3>
              <p className="mt-3 text-sm leading-6 text-slate-300">{section.body}</p>
              <div className="mt-5">
                <CheckList items={section.points} />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function WorkflowExampleSection({ example }: { example: WorkflowExample }) {
  return (
    <section id="workflow-example" className="d360-anchor px-4 py-14 sm:px-6 lg:px-8" aria-labelledby="workflow-example-heading">
      <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[.8fr_1.2fr] lg:gap-10">
        <div className="self-start">
          <p className="mb-3 text-sm font-semibold text-emerald-200">Example workflow</p>
          <h2 id="workflow-example-heading" className="max-w-[16ch] text-balance text-3xl font-semibold tracking-tight md:text-4xl">{example.title}</h2>
          <p className="mt-4 max-w-[52ch] text-base leading-7 text-slate-300">{example.situation}</p>
          <div className="d360-overview-card glass-panel mt-6 p-panel">
            <h3 className="text-lg font-semibold">What to bring to a walkthrough</h3>
            <p className="mt-2 text-sm leading-6 text-slate-300">{example.review}</p>
            <Link href={example.related.href} className="d360-inline-link mt-2">
              {example.related.label} <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
        <ol className={styles.steps}>
          {example.steps.map((step, index) => (
            <li key={step.title} className={styles.step}>
              <span className={styles.stepNumber} aria-hidden="true">{index + 1}</span>
              <div className="d360-workflow-card glass-panel p-inset" data-accent={index}>
                <h3 className="text-lg font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-300">{step.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function SolutionPlanningSection() {
  return (
    <section className="px-4 py-14 sm:px-6 lg:px-8">
      <div className="d360-overview-card glass-panel mx-auto grid max-w-7xl gap-6 p-panel lg:grid-cols-[.85fr_1.15fr]">
        <SectionHeader title="Choose a workflow you can evaluate" body="Tell us what already works, what gets stuck, and which team should own the next action." />
        <dl className="grid gap-3">
          <div className="d360-overview-item rounded-xl p-inset">
            <dt className="font-semibold">Start with a real request</dt>
            <dd className="mt-1 text-sm leading-6 text-slate-300">Pick a quote, booking, or consultation request you hear often. Follow its journey using sample details.</dd>
          </div>
          <div className="d360-overview-item rounded-xl p-inset">
            <dt className="font-semibold">Find the decision point</dt>
            <dd className="mt-1 text-sm leading-6 text-slate-300">List what the owner needs to decide and where the handoff can go wrong, from missing fields to an unavailable calendar.</dd>
          </div>
          <div className="d360-overview-item rounded-xl p-inset">
            <dt className="font-semibold">Define a useful result</dt>
            <dd className="mt-1 text-sm leading-6 text-slate-300">Agree on the outcome you would review, such as a confirmed appointment, a clear owner, or a campaign source attached to the record.</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}

function RolloutScopeSection() {
  const scope = [
    { title: "Workspaces and teams", detail: "Bring the number of brands, clients, or locations you want to include and who needs access to each workspace.", icon: Building2 },
    { title: "Data and connected tools", detail: "List the records you would move and the calendars, channels, and reporting systems you want to connect.", icon: Workflow },
    { title: "Setup and ongoing ownership", detail: "Choose the first workflow, the people who will own it, and where you need implementation or training support.", icon: Users },
  ];

  return (
    <section id="rollout-scope" className="d360-anchor px-4 py-14 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <SectionHeader title="What shapes your rollout quote" body="A scoping discussion starts with the work your team needs to do and the systems it already uses." />
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {scope.map(({ title, detail, icon: Icon }, index) => (
            <article key={title} className="d360-workflow-card glass-panel p-panel" data-accent={index}>
              <span className={`d360-icon-tile mb-4 ${styles.scopeIcon}`} aria-hidden="true"><Icon className="size-5" /></span>
              <h3 className="text-xl font-semibold">{title}</h3>
              <p className="mt-3 text-sm leading-6 text-slate-300">{detail}</p>
            </article>
          ))}
        </div>
        <Link href="/launch-status" className="d360-inline-link mt-4">
          Check current availability <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

function FaqSection({ page }: { page: MarketingPage }) {
  if (!page.faqs?.length) return null;

  return (
    <section className="px-4 py-14 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[0.65fr_1fr] lg:gap-12">
        <SectionHeader title="Questions before a rollout" body="Bring your requirements to a walkthrough so we can confirm fit, availability, and next steps." />
        <div className="grid gap-2">
          {page.faqs.map(faq => (
            <details key={faq.q} className="d360-disclosure">
              <summary className="flex items-center justify-between gap-3 p-4 font-semibold text-white">
                {faq.q}<ChevronDown className="size-4 shrink-0 text-sky-200" aria-hidden="true" />
              </summary>
              <p className="border-t border-white/10 px-4 py-3 text-sm leading-6 text-slate-300">{faq.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function PricingSection() {
  const demoHref = process.env.NEXT_PUBLIC_DEMO_BOOKING_URL || "/demo";

  return (
    <section id="plans" className="d360-anchor px-4 pb-14 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <p className="mb-7 max-w-3xl text-base leading-7 text-slate-300">These are intended workspace options. Pricing, feature availability, implementation, and provider usage are confirmed in a scoped discussion. This page does not start a subscription.</p>
        <div className="grid gap-5 lg:grid-cols-3">
          {pricingPlans.map((plan, index) => (
            <article key={plan.name} className={`d360-edge glass-panel flex min-w-0 flex-col p-panel ${index === 1 ? "glass-panel-featured" : ""}`}>
              <div className="text-sm font-semibold text-sky-300">{plan.bestFor}</div>
              <h2 className="mt-3 text-2xl font-semibold text-white">{plan.name}</h2>
              <div className="mt-4 flex items-end gap-2">
                <span className="text-3xl font-semibold">Discuss scope</span>
              </div>
              <details open className="group mb-6 mt-4 rounded-xl border border-white/10 bg-white/[0.035]">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 rounded-xl px-3 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300 [&::-webkit-details-marker]:hidden">
                  What&apos;s included <span aria-hidden="true" className="text-sky-300 group-open:rotate-45">+</span>
                </summary>
                <div className="border-t border-white/10 p-3"><CheckList items={plan.features} /></div>
              </details>
              <Button asChild className="mt-auto w-full bg-sky-400 text-slate-950 hover:bg-sky-300">
                <Link href={demoHref} aria-label={`Discuss fit and availability for ${plan.name}`}>Discuss fit and availability</Link>
              </Button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

const featureGroups = [
  {
    title: "Capture",
    body: "Give each lead a clear route into the pipeline.",
    icon: Magnet,
    accent: "[--glass-rim:#8ee0ff] text-sky-200",
    items: [
      { slug: "funnel-builder", title: "Funnel Builder", body: "Landing pages, forms, and attribution.", icon: PanelsTopLeft },
      { slug: "crm", title: "CRM", body: "Contacts, companies, pipelines, and ownership.", icon: ContactRound },
    ],
  },
  {
    title: "Convert",
    body: "Follow up and make it easier to book.",
    icon: MessagesSquare,
    accent: "[--glass-rim:#8ff2d0] text-emerald-200",
    items: [
      { slug: "conversations", title: "Conversations", body: "Email, SMS, forms, chat, and team notes.", icon: MessagesSquare },
      { slug: "ai-automation", title: "AI Automation", body: "Qualification, summaries, and workflow triggers.", icon: Workflow },
      { slug: "calendar-scheduling", title: "Calendar", body: "Scheduling, routing, reminders, and no-show recovery.", icon: CalendarDays },
    ],
  },
  {
    title: "Measure",
    body: "Understand what drives results.",
    icon: ChartNoAxesCombined,
    accent: "[--glass-rim:#d8c8ff] text-violet-200",
    items: [
      { slug: "reputation", title: "Reputation", body: "Review requests, monitoring, and response workflows.", icon: Star },
      { slug: "reporting", title: "Reporting", body: "Pipeline, campaigns, reviews, revenue, and locations.", icon: ChartColumnIncreasing },
    ],
  },
] as const;

function FeatureIndex() {
  return (
    <section className="d360-feature-spotlight px-4 pb-12 pt-9 sm:px-6 sm:pt-14 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="d360-feature-stage grid min-w-0 items-center gap-3 sm:grid-cols-[1.05fr_0.95fr]">
          <div className="relative z-10">
            <h1 className="d360-display max-w-[15ch] text-white">Explore Digital360 <span className="d360-spectrum-text">features</span></h1>
            <p className="mt-4 max-w-[40ch] text-base leading-7 text-slate-300">Start with the part of your customer workflow you want to improve.</p>
            <nav aria-label="Jump to a workflow" className="mt-6 flex flex-wrap gap-2">
              {featureGroups.map(({ title, icon: Icon }) => (
                <a key={title} href={`#features-${title.toLowerCase()}`} className="d360-feature-pill inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-semibold">
                  <Icon className="size-4 text-sky-200" aria-hidden="true" />{title}
                </a>
              ))}
            </nav>
          </div>
          <div className="d360-feature-signal" aria-hidden="true">
            <div className="d360-signal-art" />
          </div>
        </div>

        <nav aria-label="Feature library" className="relative z-10 mt-7 grid min-w-0 gap-4 lg:grid-cols-[1fr_1.16fr_1fr]">
          {featureGroups.map(({ title, body, icon: GroupIcon, accent, items }, index) => (
            <section key={title} id={`features-${title.toLowerCase()}`} aria-label={title} data-accent={index} className={`d360-anchor d360-feature-panel d360-feature-group glass-panel min-w-0 p-4 sm:p-5 ${accent}`}>
              <h2 className="flex items-center gap-3 text-2xl font-semibold">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white/10"><GroupIcon className="size-5" aria-hidden="true" /></span>
                {title}
              </h2>
              <p className="mb-4 mt-3 text-sm leading-6 text-slate-300">{body}</p>
              <ul className="grid gap-2">
                {items.map(({ slug, title: feature, body: summary, icon: Icon }) => (
                  <li key={slug}>
                    <Link href={`/features/${slug}`} className="d360-feature-card grid min-h-[4.625rem] grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl p-3">
                      <Icon className="size-[1.125rem]" aria-hidden="true" />
                      <span>
                        <span className="block text-sm font-semibold text-white">{feature}</span>
                        <span className="mt-1 block text-xs leading-5 text-slate-300">{summary}</span>
                      </span>
                      <ArrowUpRight className="size-4" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </nav>

        <div className="d360-feature-rollout mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-sky-200/25 p-4 sm:px-5">
          <div>
            <h2 className="text-lg font-semibold text-white">Planning a rollout?</h2>
            <p className="mt-1 text-sm leading-6 text-slate-300">Digital360 is in private launch. Check current availability for each workflow.</p>
          </div>
          <Button asChild variant="outline" className="min-h-11 border-sky-200/25 text-sky-100">
            <Link href="/launch-status">View availability <ArrowRight data-icon="inline-end" aria-hidden="true" /></Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

function ResourceLibrary() {
  return (
    <section className="px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-3">
        <AssetPanel title="90-day calendar" icon={<CalendarClock />} items={contentSystem.calendar} />
        <AssetPanel title="SEO clusters" icon={<FileText />} items={contentSystem.keywordClusters} />
        <AssetPanel title="Lead magnets" icon={<Megaphone />} items={contentSystem.leadMagnets} />
      </div>
    </section>
  );
}

function ComparisonTable() {
  const rows = [
    ["CRM only", "Stores contacts", "Adds automations, funnels, calendars, reputation, reporting, portals, and billing"],
    ["Marketing tool", "Launches campaigns", "Connects campaigns to pipeline, conversations, appointments, and revenue"],
    ["Custom stack", "Flexible but fragile", "Standardizes the operating model while preserving brand control"]
  ];

  return (
    <section id="comparison" className="d360-anchor px-4 pb-14 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <SectionHeader title="Compare the approaches" />
        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          {rows.map(([name, role, advantage]) => (
            <article key={name} className="d360-workflow-card glass-panel p-panel">
              <h3 className="text-xl font-semibold">{name}</h3>
              <dl className="mt-4 grid gap-4 text-sm leading-6 text-slate-300">
                <div><dt className="font-semibold text-white">Typical role</dt><dd>{role}</dd></div>
                <div><dt className="font-semibold text-sky-200">Digital360 advantage</dt><dd>{advantage}</dd></div>
              </dl>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function AssetPanel({ title, icon, items }: { title: string; icon: React.ReactNode; items: string[] }) {
  return (
    <details className="d360-folder d360-edge glass-panel group self-start">
      <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 rounded-xl p-inset focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300">
        <span className="d360-folder-icon grid size-9 shrink-0 place-items-center rounded-lg bg-sky-400/15 text-sky-200" aria-hidden="true">
          <FolderClosed className="size-5 group-open:hidden" />
          <FolderOpen className="hidden size-5 group-open:block" />
        </span>
        <span className="flex-1 font-semibold text-white">{title}</span>
        <span className="text-xs text-slate-300">{Math.min(items.length, 8)} items</span>
      </summary>
      <ul className="grid gap-2 border-t border-white/10 p-inset">
        {items.slice(0, 8).map((item) => (
          <li key={item} className="glass-inset flex items-center gap-2 p-inset text-sm leading-6 text-slate-300">
            <span className="shrink-0 text-sky-300 [&>svg]:size-4" aria-hidden="true">{icon}</span>{item}
          </li>
        ))}
      </ul>
    </details>
  );
}

function CampaignPlan({ funnel }: { funnel: FunnelTemplate }) {
  return (
    <section id="campaign-plan" className="d360-anchor d360-workflow px-4 py-14 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <SectionHeader title="Plan the page and follow-up" />
        <dl className="mt-3 flex flex-wrap items-baseline gap-x-3 text-sm text-slate-300">
          <dt className="font-semibold text-emerald-200">Audience</dt>
          <dd>{funnel.audience}</dd>
        </dl>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="d360-workflow-card glass-panel p-panel">
            <h3 className="mb-4 flex items-center gap-3 text-lg font-semibold">
              <span className="d360-icon-tile"><PanelsTopLeft className="size-5" aria-hidden="true" /></span>
              Page sections
            </h3>
            <ul className="grid gap-2 sm:grid-cols-2">
              {funnel.sections.map(section => <li key={section} className="d360-overview-item rounded-xl px-3 py-2 text-sm text-slate-200">{section}</li>)}
            </ul>
          </div>
          <div className="d360-workflow-card glass-panel p-panel" data-accent={1}>
            <h3 className="mb-4 flex items-center gap-3 text-lg font-semibold">
              <span className="d360-icon-tile"><Mail className="size-5" aria-hidden="true" /></span>
              Suggested follow-up
            </h3>
            <ol className="grid list-decimal gap-2 space-y-1 pl-5 text-sm leading-6 text-slate-200">
              {funnel.followUp.map(step => <li key={step} className="pl-1">{step}</li>)}
            </ol>
          </div>
        </div>
        <div className="d360-overview-item mt-4 rounded-xl p-inset">
          <h3 className="font-semibold">Before you send traffic</h3>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-300">Check the page on a phone and walk one sample request through confirmation and ownership. Agree on message content, consent, and who handles replies before enabling a follow-up sequence.</p>
        </div>
      </div>
    </section>
  );
}

export function FunnelPageView({ funnel }: { funnel: FunnelTemplate }) {
  return (
    <MarketingShell>
      <main>
        <section className="d360-page-hero px-4 py-14 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1fr_0.82fr] lg:items-start">
            <div>
              <h1 className="d360-display text-white">{funnel.title}</h1>
              <p className="mt-5 text-xl leading-8 text-slate-300">{funnel.offer}</p>
              <p className="mt-4 text-base leading-7 text-slate-400">{funnel.hook}</p>
              <a href="#campaign-plan" className="d360-inline-link mt-6">See the campaign plan <ChevronDown className="size-4" aria-hidden="true" /></a>
            </div>
            <LeadForm title="Capture template" fields={funnel.formFields} cta="Use this funnel" />
          </div>
        </section>
        <CampaignPlan funnel={funnel} />
        <CtaBand />
      </main>
    </MarketingShell>
  );
}

export function FlowPageView({ flow }: { flow: FlowStep }) {
  const demoHref = process.env.NEXT_PUBLIC_DEMO_BOOKING_URL;
  const isDemoThankYou = flow.slug === "/demo/thank-you";
  const isWalkthrough = flow.slug === "/demo";

  return (
    <MarketingShell>
      <main>
        <section className="d360-page-hero px-4 py-14 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1fr_0.83fr] lg:items-start lg:gap-14">
            <div>
              <h1 className="d360-display text-white">{flow.headline}</h1>
              <p className="mt-5 max-w-[48ch] text-base leading-7 text-slate-300 sm:text-lg">{flow.body}</p>
              {isDemoThankYou && demoHref ? (
                <Button asChild size="lg" className="mt-7 bg-sky-400 text-slate-950 hover:bg-sky-300">
                  <Link href={demoHref}>
                    Pick a calendar time
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
              ) : null}
              <div className="d360-overview-card mt-7 glass-panel p-panel">
                <h2 className="flex items-center gap-3 text-xl font-semibold text-white">
                  <span className="d360-icon-tile"><CalendarClock className="size-5" aria-hidden="true" /></span>
                  {isWalkthrough ? "What to expect" : "Next steps"}
                </h2>
                <div className="mt-4">
                  <CheckList items={flow.checklist} />
                </div>
              </div>
            </div>
            <LeadForm title={flow.title} fields={flow.fields} cta={flow.cta} walkthrough={isWalkthrough} />
          </div>
        </section>
        {isWalkthrough ? <WalkthroughPreparation /> : null}
      </main>
    </MarketingShell>
  );
}

function WalkthroughPreparation() {
  return (
    <section id="prepare-for-walkthrough" className="d360-anchor d360-workflow px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-6xl gap-7 lg:grid-cols-[.9fr_1.1fr]">
        <div>
          <SectionHeader title="Prepare for your walkthrough" body="Use one example from your team’s day-to-day work to make the conversation concrete." />
          <div className="mt-5">
            <InteriorGraphic icon={CalendarClock} tone="mint" />
          </div>
        </div>
        <div className="d360-overview-card glass-panel p-panel">
          <CheckList items={[
            "Pick the first step you want to improve, such as responding to inquiries, booking an estimate, or attributing a campaign.",
            "List the tools and people involved. Note where information gets entered twice, lost, or handed off without a clear owner.",
            "Decide what a useful outcome looks like so we can discuss fit and next steps using sample data.",
          ]} />
          <Link href="/features" className="d360-inline-link mt-4">
            Browse workflow examples <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

function LeadField({ field, required = false }: { field: string; required?: boolean }) {
  return (
    <label className="grid gap-2 text-sm font-medium text-slate-200">
      {field}
      <Input name={field.toLowerCase().replaceAll(" ", "_")} required={required} placeholder={field} />
    </label>
  );
}

function LeadForm({ title, fields, cta, walkthrough = false }: { title: string; fields: string[]; cta: string; walkthrough?: boolean }) {
  const isRequired = (field: string) => field === "Name" || field === "Company";
  const primaryFields = walkthrough ? fields.filter(isRequired) : fields;
  const optionalFields = walkthrough ? fields.filter(field => !isRequired(field)) : [];

  return (
    <form data-lead-form={walkthrough ? undefined : true} data-walkthrough-form={walkthrough ? true : undefined}
      action={walkthrough ? "/api/walkthroughs" : "/api/leads"} method={walkthrough ? "post" : undefined}
      data-source={title} data-thank-you="/demo/thank-you/" className="d360-lead-panel glass-panel p-panel">
      <input className="hidden" name="website" tabIndex={-1} autoComplete="off" />
      {walkthrough ? null : <><input type="hidden" name="source" value={title} />
        <input type="hidden" name="thank_you_path" value="/demo/thank-you/" /></>}
      <h2 className="text-2xl font-semibold tracking-tight text-white">{walkthrough ? "Walkthrough request" : title}</h2>
      <p className="mt-2 text-sm leading-6 text-slate-300">{walkthrough ? "We’ll follow up about fit and scheduling." : "Share your contact details and tell us what you’re working on."}</p>
      <div className="mt-6 grid gap-4">
        <div className={walkthrough ? "grid gap-4 sm:grid-cols-2" : "grid gap-4"}>
          {primaryFields.map(field => <LeadField key={field} field={field} required={walkthrough && isRequired(field)} />)}
        </div>
        <label className="grid gap-2 text-sm font-medium text-slate-200">
          Work email
          <Input name="email" type="email" required placeholder="you@company.com" />
        </label>
        {optionalFields.length ? (
          <details className="d360-disclosure">
            <summary className="flex items-center justify-between gap-3 px-3 py-3 text-sm font-semibold text-white">
              Add workflow details (optional)<ChevronDown className="size-4 shrink-0 text-sky-200" aria-hidden="true" />
            </summary>
            <div className="grid gap-3 border-t border-white/10 p-3">
              {optionalFields.map(field => <LeadField key={field} field={field} />)}
            </div>
          </details>
        ) : null}
        <label className="flex items-start gap-3 glass-inset p-inset text-sm leading-6 text-slate-300">
          <input name="contact_consent" value="yes" required type="checkbox" className="mt-1 size-4 shrink-0 rounded border-white/20 bg-slate-950 accent-sky-300" />
          {walkthrough
            ? <span>I agree BrunerDigital may contact me about this walkthrough request. <Link href="/legal/privacy" className="underline">Privacy policy</Link></span>
            : <span>I agree BrunerDigital may contact me about Digital360 using the information I submit. I can opt out of marketing messages at any time.</span>}
        </label>
      </div>
      <Button type="submit" disabled={walkthrough} className="mt-5 min-h-11 w-full rounded-full bg-sky-400 text-slate-950 hover:bg-sky-300">{cta}<ArrowRight className="size-4" aria-hidden="true" /></Button>
      {walkthrough ? <noscript><p className="mt-3 text-sm text-slate-300">Enable JavaScript to use this form or <Link href="/contact" className="underline">contact BrunerDigital</Link>.</p></noscript> : null}
      <div data-lead-status role="status" className="mt-4 min-h-5 text-sm font-semibold text-emerald-300" />
    </form>
  );
}

export function LibraryIndexPage() {
  return (
    <MarketingShell>
      <main>
        <section className="px-4 py-16 sm:px-6 md:py-24 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <SectionHeader title="Digital360 launch asset library" body="A screenshot-ready command center for copy, funnels, email, paid ads, sales enablement, visual direction, and launch checklists." />
            <div className="mt-10 grid gap-5 lg:grid-cols-3">
              <AssetPanel title="Copy hooks" icon={<Sparkles />} items={[...copyLibrary.headlines, ...copyLibrary.ctas]} />
              <AssetPanel title="Email sequences" icon={<Mail />} items={emailSequences.map((sequence) => `${sequence.name}: ${sequence.emails.length} emails`)} />
              <AssetPanel title="Paid ads" icon={<Megaphone />} items={[...adSystem.metaConcepts, ...adSystem.linkedInAds]} />
              <AssetPanel title="Sales enablement" icon={<Users />} items={[...salesEnablement.deckOutline, ...salesEnablement.discoveryQuestions.slice(0, 3)]} />
              <AssetPanel title="Visual assets" icon={<Building2 />} items={visualLibrary} />
              <AssetPanel title="Launch checklists" icon={<ShieldCheck />} items={Object.entries(launchChecklists).map(([key, value]) => `${key}: ${value.slice(0, 3).join(", ")}`)} />
            </div>
            <div className="mt-10 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {Object.values(allPages).map((page) => <LinkArrow key={page.slug} href={page.slug}>{page.slug}</LinkArrow>)}
              {funnelTemplates.map((funnel) => <LinkArrow key={funnel.slug} href={funnel.slug}>{funnel.slug}</LinkArrow>)}
              {flowSteps.map((flow) => <LinkArrow key={flow.slug} href={flow.slug}>{flow.slug}</LinkArrow>)}
            </div>
          </div>
        </section>
      </main>
    </MarketingShell>
  );
}

