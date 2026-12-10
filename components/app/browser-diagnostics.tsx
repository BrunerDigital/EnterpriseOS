"use client";

import { useEffect } from "react";
import { browserRoute, diagnosticFrame } from "@/lib/diagnostics/format";

const reported = new Map<string, number>();

export function reportBrowserError(code: "BrowserError" | "UnhandledRejection" | "RenderError", error: unknown) {
  const route = browserRoute(window.location.pathname);
  const frame = diagnosticFrame(error instanceof Error ? error.stack : undefined);
  const signature = [code, route, frame].join("|");
  const now = Date.now();
  if ((reported.get(signature) ?? 0) > now - 5000) return;
  if (reported.size >= 50) reported.delete(reported.keys().next().value ?? "");
  reported.set(signature, now);
  void fetch("/api/diagnostics/browser", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ code, route, frame: frame || undefined }),
    keepalive: true
  }).catch(() => {});
}

export function BrowserDiagnostics() {
  useEffect(() => {
    const onError = (event: ErrorEvent) => reportBrowserError("BrowserError", event.error);
    const onRejection = (event: PromiseRejectionEvent) => reportBrowserError("UnhandledRejection", event.reason);
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);
  return null;
}
