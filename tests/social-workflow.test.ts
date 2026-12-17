import assert from "node:assert/strict";
import test from "node:test";
import { nextSocialState, publicLink, publishAt, socialStates, type SocialState } from "../lib/social/workflow";

test("only approved posts can be scheduled, and uncertain publishing cannot be repeated", () => {
  for (const state of Object.keys(socialStates) as SocialState[]) {
    assert.equal(nextSocialState(state, "schedule"), state === "approved" ? "scheduled" : undefined);
  }
  for (const state of ["publishing", "unknown", "published"] as const) {
    for (const action of ["submit", "approve", "revise", "schedule", "cancel", "__proto__"]) {
      assert.equal(nextSocialState(state, action), undefined);
    }
  }
  assert.equal(nextSocialState("draft", "submit"), "review");
  assert.equal(nextSocialState("review", "approve"), "approved");
  assert.equal(nextSocialState("scheduled", "revise"), "draft");
});

test("schedule conversion validates local wall time, offset, and horizon", () => {
  const now = Date.parse("2026-12-10T12:00:00Z");
  assert.equal(publishAt("2026-12-10", "16:00", 300, now), "2026-12-10T21:00:00.000Z");
  assert.equal(publishAt("2026-12-10", "19:00", -330, now), "2026-12-10T13:30:00.000Z");
  assert.equal(publishAt("2027-02-30", "16:00", 300, now), null);
  assert.equal(publishAt("2026-12-10", "24:00", 300, now), null);
  assert.equal(publishAt("2026-12-10", "16:00", NaN, now), null);
  assert.equal(publishAt("2026-12-10", "16:00", 1000, now), null);
  assert.equal(publishAt("2027-05-10", "16:00", 300, now), null);
  assert.equal(publishAt("2026-12-10", "06:00", 300, now), null);
});

test("social attachment URLs accept HTTPS and reject embedded credentials", () => {
  assert.equal(publicLink("https://example.com/article"), "https://example.com/article");
  assert.equal(publicLink("http://example.com"), null);
  assert.equal(publicLink("https://user:secret@example.com"), null);
  assert.equal(publicLink("javascript:alert(1)"), null);
});
