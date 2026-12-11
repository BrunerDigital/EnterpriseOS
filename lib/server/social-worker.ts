import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import type { SocialPostRow } from "@/lib/supabase/database.types";
import { facebookConnection, publishFacebookPost, verifyFacebookPage } from "@/lib/server/social-facebook";

export async function runSocialQueue() {
  const admin = createAdminClient();
  const { error: staleError } = await admin.from("social_posts")
    .update({ state: "unknown", issue: "The publishing worker did not record a result. Verify the Page before taking action.", updated_by: null, updated_at: new Date().toISOString() })
    .eq("state", "publishing").lt("updated_at", new Date(Date.now() - 15 * 60000).toISOString());
  if (staleError) throw new Error("Queue reconciliation failed");

  const { error, data } = await admin.rpc("claim_social_posts", { batch_size: 5 });
  if (error) throw new Error("Unable to claim social queue");
  const results = await Promise.allSettled((data ?? []).map(deliver));
  return { claimed: results.length, needsAttention: results.filter(result => result.status === "rejected" || result.value !== "published").length };
}

async function deliver(post: SocialPostRow) {
  let state: SocialPostRow["state"] = "held";
  let issue: string | null = "Publishing is disabled or the connected Facebook Page changed. Check the connection before scheduling again.";
  let providerPostId: string | null = null;
  let publishedAt: string | null = null;
  let attempted = false;

  try {
    const connection = await facebookConnection(post.tenant_id);
    if (connection?.publishing && connection.pageId === post.page_id) {
      await verifyFacebookPage(connection);
      attempted = true;
      const result = await publishFacebookPost(connection, post);
      state = "published";
      providerPostId = result.id;
      publishedAt = new Date().toISOString();
      issue = null;
    }
  } catch {
    state = attempted ? "unknown" : "held";
    issue = attempted ? "Facebook did not confirm the result. Check the Page before creating another post." : "Facebook could not verify the connected Page.";
  }

  const { error } = await createAdminClient().from("social_posts")
    .update({ state, issue, provider_post_id: providerPostId, published_at: publishedAt, updated_by: null, updated_at: new Date().toISOString() })
    .eq("id", post.id).eq("tenant_id", post.tenant_id).eq("workspace_id", post.workspace_id)
    .eq("state", "publishing").eq("revision", post.revision);
  if (error) throw new Error("Unable to record publishing result");
  return state;
}
