import { timingSafeEqual } from "node:crypto";
import { runSocialQueue } from "@/lib/server/social-worker";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const authorization = request.headers.get("authorization") ?? "";
  const expected = Buffer.from("Bearer " + (secret ?? ""));
  const actual = Buffer.from(authorization);
  if (!secret || actual.length !== expected.length || !timingSafeEqual(expected, actual)) {
    return Response.json({ status: "unauthorized" }, { status: 401 });
  }
  if (process.env.SOCIAL_PUBLISH_ENABLED !== "true") return Response.json({ status: "disabled" });
  try {
    return Response.json(await runSocialQueue(), { headers: { "cache-control": "no-store" } });
  } catch {
    return Response.json({ status: "queue_unavailable" }, { status: 503 });
  }
}
