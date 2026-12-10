import type { Instrumentation } from "next";

export const onRequestError: Instrumentation.onRequestError = async (error, _request, context) => {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { captureServerError } = await import("@/lib/server/diagnostics");
    await captureServerError(error, context.routePath);
  }
};
