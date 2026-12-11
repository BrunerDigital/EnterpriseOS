"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { agentScope } from "@/lib/agents/catalog";
import { requireAdmin } from "@/lib/auth/guards";
import { agentDigest, makeAgentKey } from "@/lib/server/agent-access";
import { createAdminClient } from "@/lib/supabase/admin";

export type AgentKeyFormState = { error?: string; key?: string };

const input = z.object({
  label: z.string().trim().min(1).max(80),
  workspace: z.string().uuid(),
  scopes: z.array(agentScope).nonempty(),
  days: z.enum(["7", "30", "90"])
});

export async function issueAgentKey(_previous: AgentKeyFormState, form: FormData): Promise<AgentKeyFormState> {
  const session = await requireAdmin();
  const parsed = input.safeParse({
    label: form.get("label"), workspace: form.get("workspace"), scopes: form.getAll("scope"), days: form.get("days")
  });
  if (!parsed.success) return { error: "Enter a name and select a workspace, an expiration, and at least one permission." };
  const key = makeAgentKey();
  try {
    const { error } = await createAdminClient().from("d360_agent_keys").insert({
      tenant_id: session.profile.tenantId,
      workspace_id: parsed.data.workspace,
      label: parsed.data.label,
      scopes: [...new Set(parsed.data.scopes)],
      expires_at: new Date(Date.now() + Number(parsed.data.days) * 86_400_000).toISOString(),
      secret_hash: agentDigest(key),
      key_hint: key.slice(0, 13),
      created_by: session.user.id
    });
    // The composite workspace/tenant foreign key also protects this action against stale or forged workspace IDs.
    if (error) return { error: "The key could not be issued for this workspace." };
  } catch {
    return { error: "Key storage is unavailable." };
  }
  revalidatePath("/settings/agent-access");
  return { key };
}

export async function revokeAgentKey(_previous: AgentKeyFormState, form: FormData): Promise<AgentKeyFormState> {
  const session = await requireAdmin();
  const id = z.string().uuid().safeParse(form.get("id"));
  if (!id.success) return { error: "This key could not be identified." };
  try {
    const { error } = await createAdminClient().from("d360_agent_keys")
      .update({ revoked_at: new Date().toISOString() }).eq("id", id.data)
      .eq("tenant_id", session.profile.tenantId).is("revoked_at", null);
    if (error) return { error: "The key could not be revoked." };
  } catch {
    return { error: "Key storage is unavailable." };
  }
  revalidatePath("/settings/agent-access");
  return {};
}
