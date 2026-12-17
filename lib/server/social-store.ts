import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import type { AppSession } from "@/lib/auth/session";

export async function socialScope(session: AppSession) {
  const { data, error } = await createAdminClient().from("workspaces").select("id,name")
    .eq("tenant_id", session.profile.tenantId).eq("type", "agency").order("created_at").order("id").limit(1).maybeSingle();
  if (error) throw new Error("Unable to load social workspace");
  return data ? { tenant_id: session.profile.tenantId, workspace_id: data.id, name: data.name } : null;
}

export function socialPosts(scope: { tenant_id: string; workspace_id: string }) {
  return createAdminClient().from("social_posts").select("*").eq("tenant_id", scope.tenant_id).eq("workspace_id", scope.workspace_id);
}
