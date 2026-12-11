import { requireAdmin } from "@/lib/auth/guards";
import { facebookConnection, facebookPostPerformance } from "@/lib/server/social-facebook";
import { socialScope } from "@/lib/server/social-store";

export const dynamic = "force-dynamic";

function csvField(value: unknown) {
  const text = String(value ?? "");
  const safe = /^\s*[=+\-@]|^[\t\r\n]/.test(text) ? "'" + text : text;
  return '"' + safe.replaceAll('"', '""') + '"';
}

export async function GET(request: Request) {
  const session = await requireAdmin();
  try {
    const scope = await socialScope(session);
    const connection = scope && await facebookConnection(scope.tenant_id);
    if (!connection) return Response.json({ status: "connection_required" }, { status: 409 });
    const range = new URL(request.url).searchParams.get("days");
    const days = range === "7" ? 7 : range === "90" ? 90 : 30;
    const { posts } = await facebookPostPerformance(connection, days);
    const rows = [
      ["Facebook post ID", "Caption", "Created at", "Permalink", "Reactions", "Comments", "Shares"],
      ...posts.map(post => [post.id, post.caption, post.createdAt, post.url, post.reactions, post.comments, post.shares])
    ];
    return new Response(rows.map(row => row.map(csvField).join(",")).join("\r\n") + "\r\n", {
      headers: {
        "content-type": "text/csv; charset=utf-8",
        "content-disposition": 'attachment; filename="facebook-post-performance.csv"',
        "cache-control": "private, no-store",
        "x-content-type-options": "nosniff"
      }
    });
  } catch {
    return Response.json({ status: "analytics_unavailable" }, { status: 503 });
  }
}
