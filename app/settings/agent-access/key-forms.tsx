"use client";

import { useActionState, useState } from "react";
import { agentScopes, scopeLabels } from "@/lib/agents/catalog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { issueAgentKey, revokeAgentKey } from "./actions";

export function IssueAgentKey({ workspaces }: { workspaces: { id: string; name: string }[] }) {
  const [state, action, pending] = useActionState(issueAgentKey, {});
  const [hiddenKey, setHiddenKey] = useState("");
  const visibleKey = state.key && state.key !== hiddenKey ? state.key : undefined;

  return (
    <form action={action} className="grid gap-4">
      <label className="grid gap-1 text-sm">Key name<Input name="label" required maxLength={80} placeholder="Reporting agent" /></label>
      <label className="grid gap-1 text-sm">Workspace
        <select name="workspace" required className="d360-field rounded-md border p-2" defaultValue="">
          <option value="" disabled>Select a workspace</option>
          {workspaces.map(workspace => <option key={workspace.id} value={workspace.id}>{workspace.name}</option>)}
        </select>
      </label>
      <label className="grid gap-1 text-sm">Expiration
        <select name="days" className="d360-field rounded-md border p-2" defaultValue="30">
          <option value="7">7 days</option><option value="30">30 days</option><option value="90">90 days</option>
        </select>
      </label>
      <fieldset className="space-y-2">
        <legend className="mb-2 text-sm font-semibold">Permissions</legend>
        {agentScopes.map(scope => (
          <label key={scope} className="flex items-start gap-2 text-sm"><input type="checkbox" name="scope" value={scope} className="mt-1" />{scopeLabels[scope]}</label>
        ))}
      </fieldset>
      <Button type="submit" disabled={pending || !workspaces.length} className="w-fit">{pending ? "Issuing…" : "Issue key"}</Button>
      {state.error && <p role="alert" className="text-sm text-amber-200">{state.error}</p>}
      {visibleKey && (
        <div className="glass-inset grid gap-2 p-3">
          <p role="status" className="text-sm">Copy this key now. It is shown only once.</p>
          <label className="grid gap-1 text-sm">New agent key<Input type="text" autoComplete="off" readOnly value={visibleKey} onFocus={event => event.target.select()} /></label>
          <Button type="button" variant="outline" size="sm" className="w-fit" onClick={() => setHiddenKey(visibleKey)}>Hide key</Button>
        </div>
      )}
    </form>
  );
}

export function RevokeAgentKey({ id, label }: { id: string; label: string }) {
  const [state, action, pending] = useActionState(revokeAgentKey, {});
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      <Button variant="outline" size="sm" disabled={pending} aria-label={"Revoke " + label}>{pending ? "Revoking…" : "Revoke"}</Button>
      {state.error && <p role="alert" className="mt-1 text-sm text-amber-200">{state.error}</p>}
    </form>
  );
}
