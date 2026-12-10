import assert from "node:assert/strict";
import test from "node:test";
import { agentOperations, isAgentOperation, pagination, taskInput } from "../lib/agents/catalog";
import { browserRoute, diagnosticFrame, externalReport } from "../lib/diagnostics/format";
import { readBoundedJson } from "../lib/server/bounded-json";

test("agent operations use an explicit catalog and bounded inputs", () => {
  assert.equal(isAgentOperation("contacts"), true);
  assert.equal(isAgentOperation("constructor"), false);
  assert.equal(isAgentOperation("send-message"), false);
  assert.equal(agentOperations["create-task"].scope, "tasks:write");
  assert.equal(pagination.safeParse({ limit: "501" }).success, false);
  assert.equal(taskInput.safeParse({ title: "Follow up", workspaceId: "another-workspace" }).success, false);
});

test("diagnostics strip route identifiers and only extract code locations from stack frames", () => {
  assert.equal(browserRoute("/crm/contacts/customer@example.com"), "/crm/contacts/[item]");
  assert.equal(browserRoute("/private-visitor-detail"), "/[page]");
  assert.equal(diagnosticFrame("Error: lib/customer-token:1:2\n  at retrieve (C:\\digital360\\lib\\server\\api.ts:22:9)"), "lib/server/api.ts:22:9");
  assert.equal(externalReport.safeParse({ app: "portal", code: "LoadFailed", route: "/orders?session=abc" }).success, false);
  assert.equal(externalReport.safeParse({ app: "portal", code: "LoadFailed", message: "raw message" }).success, false);
});

test("bounded JSON rejects streamed bodies beyond the configured limit", async () => {
  const headers = { "content-type": "application/json" };
  assert.deepEqual(await readBoundedJson(new Request("https://example.test", { method: "POST", headers, body: "{}" }), 4), {});
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(new TextEncoder().encode('{"payload":'));
      controller.enqueue(new TextEncoder().encode('"too long"}'));
      controller.close();
    }
  });
  const streamed = new Request("https://example.test", { method: "POST", body: stream, headers, duplex: "half" } as RequestInit);
  assert.equal(await readBoundedJson(streamed, 12), undefined);
});
