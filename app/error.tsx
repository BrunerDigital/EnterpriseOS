"use client";

import { useEffect } from "react";
import { reportBrowserError } from "@/components/app/browser-diagnostics";
import { Button } from "@/components/ui/button";

export default function ErrorBoundary({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    if (!error.digest) reportBrowserError("RenderError", error);
  }, [error]);

  return (
    <main className="mx-auto max-w-lg p-8">
      <h1 className="text-2xl font-semibold">This page couldn’t load</h1>
      <p className="mt-2 text-sm text-muted-foreground">Try again to reload this part of Digital360.</p>
      <Button className="mt-5" onClick={reset}>Try again</Button>
    </main>
  );
}
