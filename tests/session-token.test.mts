import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { SESSION_TTL_MS, createSessionToken, verifySessionToken } from "../src/lib/session-token.ts";

const SECRET = "test-secret-that-is-at-least-32-characters";

test("round-trips a valid token", () => {
  const token = createSessionToken("u-1001", "scholar", SECRET, 1_000);
  assert.equal(verifySessionToken(token, SECRET, 2_000)?.uid, "u-1001");
});

test("rejects expired tokens", () => {
  const token = createSessionToken("u-1001", "scholar", SECRET, 1_000);
  assert.equal(verifySessionToken(token, SECRET, 1_000 + SESSION_TTL_MS), null);
});

test("rejects tokens signed with another secret", () => {
  const token = createSessionToken("u-1001", "scholar", "another-secret-that-is-32-characters-long", 1_000);
  assert.equal(verifySessionToken(token, SECRET, 2_000), null);
});

test("rejects tampered payloads", () => {
  const [, sig] = createSessionToken("u-1001", "scholar", SECRET, 1_000).split(".");
  const forged = Buffer.from(JSON.stringify({ uid: "u-9001", view: "moderator", exp: Date.now() + 1e9 })).toString("base64url");
  assert.equal(verifySessionToken(`${forged}.${sig}`, SECRET, 2_000), null);
});

test("rejects missing and malformed tokens", () => {
  assert.equal(verifySessionToken(undefined, SECRET), null);
  assert.equal(verifySessionToken("garbage", SECRET), null);
  assert.equal(verifySessionToken("a.b.c", SECRET), null);
});

test("keeps the sign-in view", () => {
  const token = createSessionToken("u-9001", "moderator", SECRET, 1_000);
  assert.equal(verifySessionToken(token, SECRET, 2_000)?.view, "moderator");
});

test("rejects tokens without a valid view, such as old-format cookies", () => {
  const body = Buffer.from(JSON.stringify({ uid: "u-1001", exp: 10_000 })).toString("base64url");
  const sig = createHmac("sha256", SECRET).update(body).digest("base64url");
  assert.equal(verifySessionToken(`${body}.${sig}`, SECRET, 2_000), null);
});
