import { test } from "node:test";
import assert from "node:assert/strict";
import { canReviewContribution, effectiveRole, signInError } from "../src/lib/roles.ts";

test("scholars can only use the scholar sign-in", () => {
  const scholar = { role: "scholar", year: 1 } as const;
  assert.equal(signInError(scholar, "scholar"), null);
  assert.ok(signInError(scholar, "moderator"));
});

test("moderators who are scholars can use either sign-in with the same account", () => {
  const mod = { role: "moderator", year: 4 } as const;
  assert.equal(signInError(mod, "scholar"), null);
  assert.equal(signInError(mod, "moderator"), null);
});

test("staff without a year of study can only use the moderator sign-in", () => {
  const office = { role: "office", year: null } as const;
  assert.ok(signInError(office, "scholar"));
  assert.equal(signInError(office, "moderator"), null);
});

test("moderator powers only apply in the moderator view", () => {
  assert.equal(effectiveRole("moderator", "scholar"), "scholar");
  assert.equal(effectiveRole("moderator", "moderator"), "moderator");
  assert.equal(effectiveRole("office", "moderator"), "office");
  assert.equal(effectiveRole("scholar", "moderator"), "scholar");
});

test("reviewers can't review their own contributions", () => {
  assert.equal(canReviewContribution("u-9001", "u-9001"), false);
  assert.equal(canReviewContribution("u-9001", "u-1002"), true);
});
