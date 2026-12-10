import { z } from "zod";

export const agentScopes = ["crm:read", "operations:read", "tasks:write", "errors:read", "errors:write"] as const;
export const agentScope = z.enum(agentScopes);
export type AgentScope = z.infer<typeof agentScope>;

export const scopeLabels: Record<AgentScope, string> = {
  "crm:read": "Read contacts, companies, deals, inquiries, and CRM tasks",
  "operations:read": "Read operational records for forms, funnels, calendars, campaigns, workflows, and reviews",
  "tasks:write": "Create internal follow-up tasks for existing contacts",
  "errors:read": "Read workspace error reports",
  "errors:write": "Submit error reports from a trusted application backend"
};

type Operation = { method: "GET" | "POST"; scope: AgentScope | null; summary: string; paginated?: true };

export const agentOperations = {
  capabilities: { method: "GET", scope: null, summary: "Identify the current workspace and discover permitted operations" },
  contacts: { method: "GET", scope: "crm:read", summary: "List contacts", paginated: true },
  companies: { method: "GET", scope: "crm:read", summary: "List companies", paginated: true },
  deals: { method: "GET", scope: "crm:read", summary: "List pipeline deals", paginated: true },
  inquiries: { method: "GET", scope: "crm:read", summary: "List inquiry records", paginated: true },
  tasks: { method: "GET", scope: "crm:read", summary: "List contact-linked follow-up tasks", paginated: true },
  calendars: { method: "GET", scope: "operations:read", summary: "List calendars", paginated: true },
  appointments: { method: "GET", scope: "operations:read", summary: "List appointments", paginated: true },
  campaigns: { method: "GET", scope: "operations:read", summary: "List campaign metadata", paginated: true },
  workflows: { method: "GET", scope: "operations:read", summary: "List automation metadata", paginated: true },
  forms: { method: "GET", scope: "operations:read", summary: "List lead forms", paginated: true },
  funnels: { method: "GET", scope: "operations:read", summary: "List funnel pages", paginated: true },
  reviews: { method: "GET", scope: "operations:read", summary: "List review ratings and sources", paginated: true },
  reports: { method: "GET", scope: "operations:read", summary: "List reporting records", paginated: true },
  "create-task": { method: "POST", scope: "tasks:write", summary: "Create one contact-linked internal task" },
  errors: { method: "GET", scope: "errors:read", summary: "List recent workspace error groups", paginated: true },
  "report-error": { method: "POST", scope: "errors:write", summary: "Record an error from an application backend" }
} as const satisfies Record<string, Operation>;

export type OperationName = keyof typeof agentOperations;

export function isAgentOperation(value: string): value is OperationName {
  return Object.hasOwn(agentOperations, value);
}

export const pagination = z.object({
  limit: z.coerce.number().int().min(1).max(50).default(25),
  offset: z.coerce.number().int().min(0).max(5000).default(0)
});

export const taskInput = z.object({
  requestId: z.string().uuid(),
  contactId: z.string().uuid(),
  title: z.string().trim().min(1).max(160),
  priority: z.number().int().min(1).max(5).default(3),
  dueAt: z.string().datetime({ offset: true }).optional()
}).strict();
