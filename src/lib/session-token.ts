// Signed, stateless session tokens: base64url(payload).base64url(hmac).
// Stateless so sessions work across Vercel serverless instances.
// No Next.js imports, so it can be used from proxy.ts, route handlers and tests.
import { createHmac, timingSafeEqual } from "node:crypto";

import type { SessionView } from "./roles";

export type { SessionView };

export type SessionPayload = {
  /** User id. */
  uid: string;
  view: SessionView;
  /** Expiry, in milliseconds since epoch. */
  exp: number;
};

export const SESSION_COOKIE = "taisp_session";
export const SESSION_TTL_MS = 1000 * 60 * 60 * 8; // 8 hours

const DEV_FALLBACK_SECRET = "dev-only-insecure-secret-change-me";

export function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (secret && secret.length >= 32) return secret;
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET must be set (32+ characters) in production.");
  }
  return DEV_FALLBACK_SECRET;
}

function sign(data: string, secret: string): string {
  return createHmac("sha256", secret).update(data).digest("base64url");
}

export function createSessionToken(uid: string, view: SessionView, secret: string, now = Date.now()): string {
  const payload: SessionPayload = { uid, view, exp: now + SESSION_TTL_MS };
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${body}.${sign(body, secret)}`;
}

export function verifySessionToken(
  token: string | undefined,
  secret: string,
  now = Date.now(),
): SessionPayload | null {
  if (!token) return null;
  const [body, sig, ...rest] = token.split(".");
  if (!body || !sig || rest.length > 0) return null;

  const expected = Buffer.from(sign(body, secret));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;

  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as SessionPayload;
    if (typeof payload.uid !== "string" || typeof payload.exp !== "number") return null;
    if (payload.view !== "scholar" && payload.view !== "moderator") return null;
    if (payload.exp <= now) return null;
    return payload;
  } catch {
    return null;
  }
}
