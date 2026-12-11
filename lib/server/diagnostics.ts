import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { diagnosticFrame, serverErrorCode, serverRoute } from "@/lib/diagnostics/format";

type DiagnosticEvent = {
  workspaceId: string | null;
  source: "server" | "browser" | "external";
  app: string;
  code: string;
  route: string;
  frame?: string;
  release?: string;
  requestRef?: string;
};

export async function recordDiagnostic(event: DiagnosticEvent) {
  const release = event.release ?? appRelease();
  const frame = event.frame ?? "";
  const signature = JSON.stringify([event.source, event.app, event.code, event.route, frame, release]);
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(signature));
  const fingerprint = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
  const { data, error } = await createAdminClient().rpc("d360_record_error", {
    p_workspace_id: event.workspaceId,
    p_source: event.source,
    p_app: event.app,
    p_error_code: event.code,
    p_route: event.route,
    p_frame: frame,
    p_release: release,
    p_request_ref: event.requestRef ?? "",
    p_fingerprint: fingerprint
  }).abortSignal(AbortSignal.timeout(3000));
  if (error) throw new Error("Diagnostic storage unavailable");
  return data;
}

function appRelease() {
  const sha = process.env.VERCEL_GIT_COMMIT_SHA;
  return sha && /^[a-f0-9]{40}$/.test(sha) ? sha.slice(0, 12) : "";
}

export async function captureServerError(error: unknown, route: string, options?: { workspaceId?: string; requestRef?: string; code?: string }) {
  try {
    const digest = error instanceof Error ? (error as Error & { digest?: string }).digest : undefined;
    await recordDiagnostic({
      workspaceId: options?.workspaceId ?? null,
      source: "server",
      app: "digital360",
      code: options?.code ?? serverErrorCode(error),
      route: serverRoute(route),
      frame: diagnosticFrame(error instanceof Error ? error.stack : undefined),
      requestRef: options?.requestRef ?? (typeof digest === "string" && /^\d{1,20}$/.test(digest) ? digest : "")
    });
  } catch {
    console.warn("[digital360] Diagnostic storage unavailable");
  }
}

export function withRouteDiagnostics(route: string, handler: (request: Request) => Promise<Response>) {
  return async (request: Request) => {
    // Next.js instruments thrown errors. Record explicit failure responses here.
    const response = await handler(request);
    if (response.status < 500) return response;
    const requestRef = crypto.randomUUID();
    await captureServerError(undefined, route, { requestRef, code: "HTTP_" + response.status });
    const headers = new Headers(response.headers);
    headers.set("X-Digital360-Error-Ref", requestRef);
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
  };
}
