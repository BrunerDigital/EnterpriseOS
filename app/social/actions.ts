"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/admin";
import type { SocialPostRow } from "@/lib/supabase/database.types";
import { facebookConnection, verifyPublishedFacebookPost } from "@/lib/server/social-facebook";
import { socialPosts, socialScope } from "@/lib/server/social-store";
import { nextSocialState, publicLink, publishAt } from "@/lib/social/workflow";

const postKey = z.object({ id: z.string().uuid(), revision: z.coerce.number().int().positive() });
const postContent = z.object({ caption: z.string().trim().min(1).max(5000), link: z.string().trim().max(2048), photo: z.string().trim().max(2048), alt: z.string().trim().max(500) });

function done(notice: string): never {
  redirect("/social?notice=" + notice);
}

export async function saveSocialDraft(form: FormData) {
  const session = await requireAdmin();
  const scope = await socialScope(session);
  if (!scope) done("workspace");
  const parsed = postContent.safeParse({ caption: form.get("caption"), link: form.get("link") ?? "", photo: form.get("photo") ?? "", alt: form.get("alt") ?? "" });
  if (!parsed.success) done("content");
  const link = publicLink(parsed.data.link);
  const photo = publicLink(parsed.data.photo);
  if ((parsed.data.link && !link) || (parsed.data.photo && !photo) || Boolean(photo) !== Boolean(parsed.data.alt) || (link && photo)) done("content");
  const values = { caption: parsed.data.caption, link_url: link, photo_url: photo, photo_alt: parsed.data.alt || null, updated_by: session.user.id, updated_at: new Date().toISOString() };
  const admin = createAdminClient();
  if (form.has("id")) {
    const key = postKey.safeParse({ id: form.get("id"), revision: form.get("revision") });
    if (!key.success) done("stale");
    const { data, error } = await admin.from("social_posts").update({ ...values, revision: key.data.revision + 1 })
      .eq("tenant_id", scope.tenant_id).eq("workspace_id", scope.workspace_id)
      .eq("id", key.data.id).eq("revision", key.data.revision).eq("state", "draft").select("id").maybeSingle();
    if (error) done("storage");
    if (!data) done("stale");
  } else {
    const { error } = await admin.from("social_posts").insert({
      ...values, tenant_id: scope.tenant_id, workspace_id: scope.workspace_id, created_by: session.user.id
    });
    if (error) done("storage");
  }
  done("saved");
}

export async function moveSocialPost(form: FormData) {
  const session = await requireAdmin();
  const scope = await socialScope(session);
  if (!scope) done("workspace");
  const parsed = postKey.safeParse({ id: form.get("id"), revision: form.get("revision") });
  if (!parsed.success) done("stale");
  const { id, revision } = parsed.data;
  const { data: post, error } = await socialPosts(scope).eq("id", id).eq("revision", revision).maybeSingle();
  if (error) done("storage");
  if (!post) done("stale");
  const action = String(form.get("action"));
  const change: Partial<SocialPostRow> = { updated_by: session.user.id, updated_at: new Date().toISOString(), revision: revision + 1 };
  if (action === "reconcile") {
    if (post.state !== "unknown") done("stale");
    const connection = await facebookConnection(scope.tenant_id).catch(() => null);
    if (!connection || connection.pageId !== post.page_id) done("connection");
    const id = String(form.get("provider_post_id") ?? "").trim();
    const publishedAt = await verifyPublishedFacebookPost(connection, id, post.caption, post.scheduled_for).catch(() => null);
    if (!publishedAt) done("reconcile");
    change.state = "published";
    change.provider_post_id = id;
    change.published_at = publishedAt;
    change.issue = null;
  } else {
    const next = nextSocialState(post.state, action === "publish_now" ? "schedule" : action);
    if (!next) done("stale");
    change.state = next;
    if (next === "draft") {
      change.page_id = null;
      change.reviewed_by = null;
      change.scheduled_for = null;
      change.issue = null;
    }
    if (next === "approved") {
      const connection = await facebookConnection(scope.tenant_id).catch(() => null);
      if (!connection) done("connection");
      change.page_id = connection.pageId;
      change.reviewed_by = session.user.id;
    }
    if (next === "scheduled") {
      const connection = await facebookConnection(scope.tenant_id).catch(() => null);
      if (!connection?.publishing || connection.pageId !== post.page_id || process.env.SOCIAL_PUBLISH_ENABLED !== "true") done("connection");
      const offset = String(form.get("offset") ?? "");
      const due = action === "publish_now" ? new Date().toISOString() : publishAt(
        String(form.get("date") ?? ""), String(form.get("time") ?? ""), /^-?\d{1,4}$/.test(offset) ? Number(offset) : NaN
      );
      if (!due) done("schedule");
      change.scheduled_for = due;
    }
  }

  const { data, error: updateError } = await createAdminClient().from("social_posts").update(change)
    .eq("id", id).eq("tenant_id", scope.tenant_id).eq("workspace_id", scope.workspace_id)
    .eq("state", post.state).eq("revision", revision).select("id").maybeSingle();
  if (updateError) done("storage");
  if (!data) done("stale");
  done("updated");
}
