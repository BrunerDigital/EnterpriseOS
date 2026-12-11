import "server-only";
import { z } from "zod";
import { readRuntimeIntegrationConfig } from "@/lib/server/integration-config-store";
import { providerJson } from "@/lib/server/provider-request";

type Connection = { pageId: string; version: string; token: string; publishing: boolean };
const graphId = z.object({ id: z.string() });
const pageSummary = graphId.extend({ name: z.string() });
const count = z.number().int().nonnegative();
const summary = z.object({ summary: z.object({ total_count: count }) });

export async function facebookConnection(tenantId: string): Promise<Connection | null> {
  const { values, secrets } = await readRuntimeIntegrationConfig(tenantId, "facebook_pages");
  const pageId = values.FACEBOOK_PAGE_ID;
  const version = values.FACEBOOK_GRAPH_VERSION;
  const token = secrets.FACEBOOK_PAGE_TOKEN;
  if (!pageId || !/^\d{1,32}$/.test(pageId) || !version || !/^v\d{1,2}\.\d$/.test(version) || !token) return null;
  return { pageId, version, token, publishing: values.FACEBOOK_PAGE_PUBLISHING === "enabled" };
}

function graph(connection: Connection, endpoint: string, fields?: string) {
  const url = new URL("https://graph.facebook.com/" + connection.version + "/" + endpoint);
  if (fields) url.searchParams.set("fields", fields);
  return url;
}

export async function verifyFacebookPage(connection: Connection) {
  const profile = await providerJson(graph(connection, "me", "id,name"), pageSummary, connection.token);
  if (profile.id !== connection.pageId) throw new Error("The token does not belong to the configured Page");
  return profile.name;
}

export async function publishFacebookPost(connection: Connection, post: { caption: string; link_url: string | null; photo_url: string | null; photo_alt: string | null }) {
  if (post.photo_url && post.photo_alt) {
    const body = new URLSearchParams({ url: post.photo_url, caption: post.caption, alt_text_custom: post.photo_alt, published: "true" });
    const result = await providerJson(graph(connection, connection.pageId + "/photos"), graphId.extend({ post_id: z.string() }), connection.token, { method: "POST", body });
    return { id: result.post_id };
  }
  const body = new URLSearchParams({ message: post.caption, published: "true" });
  if (post.link_url) body.set("link", post.link_url);
  return providerJson(graph(connection, connection.pageId + "/feed"), graphId, connection.token, { method: "POST", body });
}

export async function verifyPublishedFacebookPost(connection: Connection, id: string, caption: string, scheduledFor: string | null) {
  if (!/^\d{1,32}_\d{1,32}$/.test(id) || !id.startsWith(connection.pageId + "_")) throw new Error("Invalid Page post ID");
  const post = await providerJson(graph(connection, id, "id,message,created_time,is_published"), graphId.extend({
    message: z.string(),
    created_time: z.string().refine(value => Number.isFinite(Date.parse(value))),
    is_published: z.literal(true)
  }), connection.token);
  if (post.id !== id || post.message.trim() !== caption.trim() || !scheduledFor || Date.parse(post.created_time) < Date.parse(scheduledFor) - 60000) throw new Error("Unexpected Page post");
  return new Date(post.created_time).toISOString();
}

const recentPosts = z.object({ data: z.array(z.object({
  id: z.string(), message: z.string().optional(), created_time: z.string(), permalink_url: z.string().optional(),
  reactions: summary.optional(), comments: summary.optional(), shares: z.object({ count }).optional()
})), paging: z.object({ next: z.string().optional() }).optional() });

export async function facebookPostPerformance(connection: Connection, days: number) {
  const pageName = await verifyFacebookPage(connection);
  const url = graph(connection, connection.pageId + "/published_posts",
    "id,message,created_time,permalink_url,reactions.limit(0).summary(true),comments.limit(0).summary(true),shares");
  url.searchParams.set("limit", "50");
  url.searchParams.set("since", String(Math.floor(Date.now() / 1000) - days * 86400));
  const response = await providerJson(url, recentPosts, connection.token);
  return {
    pageName, limited: Boolean(response.paging?.next),
    posts: response.data.map(post => ({
      id: post.id, caption: post.message ?? "Media post", createdAt: post.created_time,
      url: safeFacebookLink(post.permalink_url),
      reactions: post.reactions?.summary.total_count ?? null,
      comments: post.comments?.summary.total_count ?? null, shares: post.shares?.count ?? null
    }))
  };
}

function safeFacebookLink(value?: string) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password &&
      (url.hostname === "facebook.com" || url.hostname.endsWith(".facebook.com")) ? url.href : null;
  } catch {
    return null;
  }
}
