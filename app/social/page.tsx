import Link from "next/link";
import { ArrowLeft, ArrowRight, BarChart3, CalendarDays, CircleAlert, ExternalLink, PenLine } from "lucide-react";
import { AppShellClient } from "@/components/app/app-shell-client";
import { SocialSchedule } from "@/components/app/social-schedule";
import { Button } from "@/components/ui/button";
import { requireAdmin } from "@/lib/auth/guards";
import { facebookConnection, facebookPostPerformance } from "@/lib/server/social-facebook";
import { socialPosts, socialScope } from "@/lib/server/social-store";
import type { SocialPostRow } from "@/lib/supabase/database.types";
import { socialStates } from "@/lib/social/workflow";
import { moveSocialPost, saveSocialDraft } from "./actions";

export const dynamic = "force-dynamic";

const notices: Record<string, string> = {
  saved: "Draft saved.", updated: "Post updated.", content: "Enter a caption. Use either an HTTPS link or an HTTPS photo with alternative text.",
  stale: "The post changed or is no longer available. Review the current version.", storage: "The post could not be saved.",
  workspace: "An agency workspace is required.", connection: "Check the Facebook Page connection and publishing settings.",
  schedule: "Choose a valid local time within the next 90 days.", reconcile: "The published post could not be verified on this Page."
};
const field = "mt-1 min-h-11 w-full rounded-lg border border-white/15 bg-background px-3 py-2 text-sm text-white";
const dateTime = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" });
const dateOnly = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", weekday: "short", timeZone: "UTC" });

export default async function SocialPage({ searchParams }: { searchParams: Promise<{ view?: string; days?: string; week?: string; notice?: string }> }) {
  const session = await requireAdmin();
  const query = await searchParams;
  const analytics = query.view === "analytics";
  const days = query.days === "7" ? 7 : query.days === "90" ? 90 : 30;
  const week = Math.min(52, Math.max(-52, Number.parseInt(query.week ?? "", 10) || 0));
  const dates = weekDates(week);
  const scope = await socialScope(session).catch(() => null);
  const connection = scope ? await facebookConnection(scope.tenant_id).catch(() => null) : null;
  const publishReady = connection?.publishing === true && process.env.SOCIAL_PUBLISH_ENABLED === "true";
  const list = scope && !analytics ? await socialPosts(scope).order("updated_at", { ascending: false }).limit(50) : null;
  const calendar = scope && !analytics ? await socialPosts(scope)
    .in("state", ["scheduled", "publishing", "published", "held", "unknown"])
    .gte("scheduled_for", dates[0].toISOString())
    .lt("scheduled_for", new Date(dates[6].valueOf() + 86400000).toISOString()).order("scheduled_for").limit(70) : null;
  const performance = analytics && connection ? await facebookPostPerformance(connection, days).catch(() => null) : null;
  const notice = query.notice && Object.hasOwn(notices, query.notice) ? notices[query.notice] : null;

  return (
    <AppShellClient session={session}>
      <div className="grid gap-layout">
        <header className="glass-panel d360-wave-panel flex flex-wrap items-end justify-between gap-4 p-panel">
          <div>
            <CalendarDays className="mb-3 size-6 text-sky-300" aria-hidden="true" />
            <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">Social workspace</h1>
            <p className="mt-2 text-sm text-slate-300">Plan posts, review drafts, and see how published content performs.</p>
            {scope ? <p className="mt-1 text-xs font-semibold text-sky-200">{scope.name} · Facebook Pages</p> : null}
          </div>
          <Button asChild variant="outline"><Link href="/settings/config">Manage channel connection</Link></Button>
        </header>

        <nav aria-label="Social workspace views" className="flex flex-wrap items-center gap-2">
          <Button asChild variant={analytics ? "outline" : "default"}><Link aria-current={analytics ? undefined : "page"} href="/social"><CalendarDays size={16} aria-hidden="true" /> Publishing</Link></Button>
          <Button asChild variant={analytics ? "default" : "outline"}><Link aria-current={analytics ? "page" : undefined} href="/social?view=analytics"><BarChart3 size={16} aria-hidden="true" /> Analytics</Link></Button>
        </nav>
        {notice ? <p role="status" className="glass-inset p-inset text-sm">{notice}</p> : null}
        {!scope ? <p className="glass-panel p-panel text-sm">An agency workspace is needed before you can use social publishing.</p> : null}
        {scope && !analytics ? (
          <>
            <div className="glass-inset flex flex-wrap items-center gap-2 p-inset text-sm text-slate-200">
              <CircleAlert className="size-4 shrink-0 text-sky-300" aria-hidden="true" />
              {publishReady ? "Publishing is enabled for Facebook Page " + connection.pageId + "." :
                connection ? "Facebook Page " + connection.pageId + " is configured. Publishing is paused." : "Connect a Facebook Page to approve posts for a destination and read analytics. You can save drafts now."}
            </div>
            {calendar?.error ? <p role="status" className="glass-panel p-panel">Publishing calendar unavailable.</p> : <PublishingCalendar dates={dates} week={week} posts={calendar?.data ?? []} />}
            <div className="grid items-start gap-layout xl:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)]">
              <section className="glass-panel p-panel" aria-label="Compose post">
                <h2 className="flex items-center gap-2 text-xl font-semibold"><PenLine className="size-5 text-sky-300" aria-hidden="true" /> Compose a post</h2>
                <p className="mt-2 text-sm text-slate-300">Write a text, link, or single-photo post for Facebook.</p>
                <DraftForm />
              </section>
              <section className="glass-panel min-w-0 p-panel" aria-label="Post queue">
                <h2 className="text-xl font-semibold">Post queue</h2>
                <p className="mt-1 text-sm text-slate-300">Showing up to 50 recently updated posts.</p>
                {list?.error ? <p role="status" className="mt-3 text-amber-200">Post storage is unavailable. Check that the social database migration is installed.</p> : null}
                {!list?.error && !list?.data?.length ? <p className="mt-3 text-sm text-slate-300">No posts yet. Save a draft to get started.</p> : null}
                <div className="mt-4 grid gap-2">
                  {list?.data?.map(post => <PostCard key={post.id} post={post} canSchedule={publishReady && connection.pageId === post.page_id} connected={Boolean(connection)} />)}
                </div>
              </section>
            </div>
          </>
        ) : null}
        {scope && analytics ? (
          <section className="glass-panel min-w-0 p-panel">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div><h2 className="text-2xl font-semibold">Post performance</h2><p className="mt-1 text-sm text-slate-300">{performance?.pageName ?? "Facebook Pages"} · Published posts over {days} days</p></div>
              <nav aria-label="Performance date range" className="flex flex-wrap gap-2">
                {[7, 30, 90].map(option => <Button key={option} asChild variant={days === option ? "default" : "outline"}><Link aria-current={days === option ? "page" : undefined} href={"/social?view=analytics&days=" + option}>{option} days</Link></Button>)}
              </nav>
            </div>
            {!connection ? <p className="mt-5 text-sm text-slate-300">Connect a Facebook Page to see its published posts.</p> : null}
            {connection && !performance ? <p role="status" className="mt-5 text-sm text-amber-200">Facebook performance data is unavailable. Check the Page token and its read permissions.</p> : null}
            {performance && <>
              <Button asChild variant="outline" className="mt-4"><a href={"/social/export?days=" + days}>Export post metrics CSV</a></Button>
              <Performance data={performance} />
            </>}
          </section>
        ) : null}
      </div>
    </AppShellClient>
  );
}

function weekDates(week: number) {
  const start = new Date();
  start.setUTCHours(0, 0, 0, 0);
  start.setUTCDate(start.getUTCDate() - (start.getUTCDay() + 6) % 7 + week * 7);
  return Array.from({ length: 7 }, (_, day) => new Date(start.valueOf() + day * 86400000));
}

function PublishingCalendar({ dates, week, posts }: { dates: Date[]; week: number; posts: SocialPostRow[] }) {
  return (
    <section className="glass-panel min-w-0 p-panel" aria-label="Publishing calendar">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="text-xl font-semibold">Publishing calendar</h2><p className="mt-1 text-sm text-slate-300">{dateOnly.format(dates[0])} – {dateOnly.format(dates[6])} · UTC</p></div>
        <nav aria-label="Calendar weeks" className="flex flex-wrap gap-2">
          {week > -52 && <Button asChild size="icon" variant="outline"><Link aria-label="Previous week" href={"/social?week=" + (week - 1)}><ArrowLeft size={17} /></Link></Button>}
          <Button asChild variant="outline"><Link href="/social">This week</Link></Button>
          {week < 52 && <Button asChild size="icon" variant="outline"><Link aria-label="Next week" href={"/social?week=" + (week + 1)}><ArrowRight size={17} /></Link></Button>}
        </nav>
      </div>
      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
        {dates.map(day => {
          const key = day.toISOString().slice(0, 10);
          const items = posts.filter(post => post.scheduled_for?.slice(0, 10) === key);
          return (
            <div key={key} className="glass-inset min-w-0 p-3">
              <h3 className="text-sm font-semibold">{dateOnly.format(day)}</h3>
              {items.length ? <ul className="mt-2 grid gap-2">{items.map(post => (
                <li key={post.id} className="rounded-lg border border-sky-300/25 bg-sky-400/10 p-2 text-xs">
                  <p className="font-semibold text-sky-200">{socialStates[post.state]}</p><p className="mt-1 break-words">{post.caption.slice(0, 72)}{post.caption.length > 72 ? "…" : ""}</p>
                </li>
              ))}</ul> : <p className="mt-2 text-xs text-slate-400">No posts</p>}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function PostIdentity({ post }: { post: SocialPostRow }) {
  return <><input type="hidden" name="id" value={post.id} /><input type="hidden" name="revision" value={post.revision} /></>;
}

function DraftForm({ post }: { post?: SocialPostRow }) {
  return (
    <form action={saveSocialDraft} className="mt-4 grid gap-3">
      {post && <PostIdentity post={post} />}
      <label className="text-sm font-medium">Caption<textarea className={field} name="caption" defaultValue={post?.caption} required maxLength={5000} rows={4} /></label>
      <label className="text-sm font-medium">Link (optional)<input className={field} type="url" name="link" placeholder="https://example.com" maxLength={2048} defaultValue={post?.link_url ?? ""} /></label>
      <details open={Boolean(post?.photo_url)} className="rounded-lg border border-white/15 p-3">
        <summary className="cursor-pointer text-sm font-semibold">Add a photo</summary>
        <div className="mt-3 grid gap-3">
          <label className="text-sm font-medium">Public photo URL<input className={field} type="url" name="photo" placeholder="https://example.com/photo.jpg" maxLength={2048} defaultValue={post?.photo_url ?? ""} /></label>
          <label className="text-sm font-medium">Photo alternative text<input className={field} name="alt" maxLength={500} defaultValue={post?.photo_alt ?? ""} /></label>
          <p className="text-xs text-slate-300">Use a permanent public image URL that Facebook can fetch. A photo replaces the optional link attachment.</p>
        </div>
      </details>
      <Button type="submit" className="w-fit">Save draft</Button>
    </form>
  );
}

function PostAction({ post, action, label }: { post: SocialPostRow; action: string; label: string }) {
  return (
    <form action={moveSocialPost}><PostIdentity post={post} /><input type="hidden" name="action" value={action} />
      <Button type="submit" variant="outline">{label}</Button>
    </form>
  );
}

function PostCard({ post, canSchedule, connected }: { post: SocialPostRow; canSchedule: boolean; connected: boolean }) {
  return (
    <details className="glass-inset group min-w-0">
      <summary className="cursor-pointer break-words rounded-lg p-inset text-sm">
        <span className="mr-3 font-semibold text-sky-200">{socialStates[post.state]}</span>
        {post.caption.length > 80 ? post.caption.slice(0, 80) + "…" : post.caption}
      </summary>
      <div className="grid gap-3 border-t border-white/10 p-inset">
        <p className="whitespace-pre-wrap break-words text-sm">{post.caption}</p>
        {post.photo_url && <p className="break-all text-xs text-slate-300">Photo: {post.photo_url} · {post.photo_alt}</p>}
        {post.link_url && <p className="break-all text-xs text-slate-300">{post.link_url}</p>}
        {post.page_id && <p className="text-xs text-slate-300">Facebook Page {post.page_id}</p>}
        {post.scheduled_for && <p className="text-xs text-slate-300">Scheduled {dateTime.format(new Date(post.scheduled_for))} UTC</p>}
        {post.published_at && <p className="text-xs text-emerald-200">Published {dateTime.format(new Date(post.published_at))} UTC</p>}
        {post.provider_post_id && <p className="text-xs text-slate-300">Facebook post {post.provider_post_id}</p>}
        {post.issue && <p className="text-sm text-amber-200">{post.issue}</p>}
        {post.state === "draft" && <DraftForm post={post} />}
        <div className="flex flex-wrap gap-2">
          {post.state === "draft" && <PostAction post={post} action="submit" label="Submit for review" />}
          {post.state === "review" && connected && <PostAction post={post} action="approve" label="Approve for connected Page" />}
          {["review", "approved", "scheduled", "held"].includes(post.state) && <PostAction post={post} action="revise" label="Return to draft" />}
          {["draft", "review", "approved", "scheduled", "held"].includes(post.state) && <PostAction post={post} action="cancel" label="Cancel post" />}
        </div>
        {post.state === "approved" && canSchedule && <>
          <p className="text-xs text-slate-300">Scheduling authorizes delivery to the Page above. The queue runs every five minutes.</p>
          <SocialSchedule id={post.id} revision={post.revision} />
          <PostAction post={post} action="publish_now" label="Queue for next run" />
        </>}
        {post.state === "unknown" && connected && <form action={moveSocialPost} className="grid gap-2">
          <PostIdentity post={post} /><input type="hidden" name="action" value="reconcile" />
          <label className="text-sm">Existing Facebook post ID<input className={field} name="provider_post_id" required placeholder="pageID_postID" /></label>
          <Button type="submit" variant="outline" className="w-fit">Verify published post</Button>
        </form>}
      </div>
    </details>
  );
}

type PerformanceData = Awaited<ReturnType<typeof facebookPostPerformance>>;

function Performance({ data }: { data: PerformanceData }) {
  return (
    <div className="mt-5 grid gap-4">
      <div className="grid gap-2 sm:grid-cols-4">
        <div className="glass-inset p-inset"><p className="text-sm text-slate-300">Posts returned</p><p className="text-2xl font-semibold">{data.posts.length}</p></div>
        {(["reactions", "comments", "shares"] as const).map(metric => {
          const counts = data.posts.flatMap(post => post[metric] === null ? [] : [post[metric]]);
          return <div key={metric} className="glass-inset p-inset"><p className="text-sm capitalize text-slate-300">{metric}</p><p className="text-2xl font-semibold">{counts.length ? counts.reduce((sum, value) => sum + value, 0).toLocaleString() : "—"}</p><p className="text-xs text-slate-400">{counts.length} posts reporting</p></div>;
        })}
      </div>
      <p className="text-sm text-slate-300">{data.limited ? "Showing the latest 50 posts returned by Facebook. Totals cover these posts." : "Totals cover posts returned in this date range."}</p>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead><tr className="border-b border-white/15"><th className="p-2" scope="col">Post</th><th className="p-2" scope="col">Reactions</th><th className="p-2" scope="col">Comments</th><th className="p-2" scope="col">Shares</th></tr></thead>
          <tbody>{data.posts.map(post => <tr key={post.id} className="border-b border-white/10">
            <th className="max-w-sm break-words p-2 font-medium" scope="row">{post.url ? <a href={post.url} target="_blank" rel="noreferrer" className="text-sky-200 hover:underline">{post.caption.slice(0, 100)} <ExternalLink className="inline size-3" aria-hidden="true" /></a> : post.caption.slice(0, 100)}<span className="mt-1 block text-xs text-slate-400">{Number.isFinite(Date.parse(post.createdAt)) ? dateTime.format(new Date(post.createdAt)) + " UTC" : "Date unavailable"}</span></th>
            <td className="p-2">{post.reactions ?? "—"}</td><td className="p-2">{post.comments ?? "—"}</td><td className="p-2">{post.shares ?? "—"}</td>
          </tr>)}</tbody>
        </table>
      </div>
      {!data.posts.length && <p className="text-sm text-slate-300">Facebook returned no published posts in this date range.</p>}
    </div>
  );
}
