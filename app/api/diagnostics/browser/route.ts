import { browserReport, browserRoute } from "@/lib/diagnostics/format";
import { readBoundedJson } from "@/lib/server/bounded-json";
import { recordDiagnostic } from "@/lib/server/diagnostics";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  if (request.headers.get("sec-fetch-site") !== "same-origin") return new Response(null, { status: 403 });
  const parsed = browserReport.safeParse(await readBoundedJson(request));
  if (!parsed.success) return new Response(null, { status: 400 });
  try {
    const db = await createClient();
    const { data: { user } } = await db.auth.getUser();
    if (!user) return new Response(null, { status: 401 });
    const adminDb = createAdminClient();
    const { data: profile } = await adminDb.from("profiles").select("tenant_id,role").eq("id", user.id).maybeSingle();
    if (!profile) return new Response(null, { status: 403 });
    // The existing session selects the first workspace only for tenant admins.
    // A client user must never be assigned to another workspace by this collector.
    const admin = profile.role === "agency_owner" || profile.role === "agency_admin";
    const { data: workspace } = admin ? await adminDb.from("workspaces").select("id").eq("tenant_id", profile.tenant_id)
      .order("created_at", { ascending: true }).order("id").limit(1).maybeSingle() : { data: null };
    const id = await recordDiagnostic({
      workspaceId: workspace?.id ?? null,
      source: "browser",
      app: "digital360",
      code: parsed.data.code,
      route: browserRoute(parsed.data.route),
      frame: parsed.data.frame
    });
    return new Response(null, { status: id ? 204 : 429 });
  } catch {
    return new Response(null, { status: 503 });
  }
}
