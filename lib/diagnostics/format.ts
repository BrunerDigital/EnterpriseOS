import { z } from "zod";

const code = /^[A-Za-z][A-Za-z0-9_.-]{0,47}$/;
const routeTemplate = /^\/[A-Za-z0-9_/:.[\]-]{0,179}$/;
const frame = /^(?:(?:app|lib|components|\.next\/server)\/[\w./[\]-]+|\/_next\/static\/[\w./-]+):\d{1,7}:\d{1,6}$/;
const errorTypes = new Set(["Error", "TypeError", "ReferenceError", "RangeError", "SyntaxError", "URIError", "AggregateError", "AbortError", "TimeoutError"]);

export const externalReport = z.object({
  app: z.string().regex(code),
  code: z.string().regex(code),
  route: z.string().regex(routeTemplate).default("/"),
  release: z.string().regex(code).optional()
}).strict();

export const browserReport = z.object({
  code: z.enum(["BrowserError", "UnhandledRejection", "RenderError"]),
  route: z.string().regex(routeTemplate),
  frame: z.string().max(240).regex(frame).optional()
}).strict();

const topLevelRoutes = new Set([
  "about", "agency", "ai", "automations", "billing", "calendar", "campaigns", "companies", "contact",
  "conversations", "crm", "dashboard", "deals", "demo", "features", "forms", "funnels", "help",
  "integrations", "login", "monitoring", "payments", "portal", "pricing", "reporting", "reputation",
  "resources", "settings", "setup", "signup", "social", "team", "white-label"
]);
const knownSubroutes = new Set(["/crm/contacts", "/crm/inquiries", "/settings/config", "/settings/diagnostics", "/settings/agent-access"]);

export function browserRoute(pathname: string) {
  const [, root, ...remaining] = pathname.split("/");
  if (!root) return "/";
  if (!topLevelRoutes.has(root)) return "/[page]";
  const base = "/" + root;
  if (!remaining.length) return base;
  const child = base + "/" + remaining[0];
  if (knownSubroutes.has(child)) return remaining.length > 1 ? child + "/[item]" : child;
  return base + "/[item]";
}

export function diagnosticFrame(stack: string | undefined) {
  if (!stack) return "";
  const candidates = stack.slice(0, 16000).split("\n");
  for (const line of candidates) {
    if (!/^\s*at\s/.test(line) && !/^[\w.$]*@https?:\/\//.test(line)) continue;
    const location = line.replaceAll("\\", "/").match(/(?:\/_next\/static\/[\w./-]+|(?:app|lib|components|\.next\/server)\/[\w./[\]-]+):\d{1,7}:\d{1,6}/)?.[0];
    if (location && location.length <= 240 && frame.test(location)) return location;
  }
  return "";
}

export function serverErrorCode(error: unknown) {
  return error instanceof Error && errorTypes.has(error.name) ? error.name : "ServerError";
}

export function serverRoute(path: string) {
  return routeTemplate.test(path) ? path : "/[unknown]";
}
