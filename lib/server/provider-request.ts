import "server-only";
import { z } from "zod";

export async function providerJson<T>(url: URL | string, schema: z.ZodType<T>, token?: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set("accept", "application/json");
  if (token) headers.set("authorization", "Bearer " + token);
  const response = await fetch(url, {
    ...init, headers, cache: "no-store", redirect: "error", signal: AbortSignal.timeout(6000)
  });
  if (!response.ok) throw new Error("Provider request failed");
  return schema.parse(await response.json());
}
