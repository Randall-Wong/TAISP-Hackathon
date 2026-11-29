import "server-only";
import { NextResponse, type NextRequest } from "next/server";
import { findUserById, type PublicUser } from "./mock-db";
import { effectiveRole, signInError, type Role, type SessionView } from "./roles";
import { SESSION_COOKIE, getSessionSecret, verifySessionToken } from "./session-token";

export const NTU_EMAIL_PATTERN = /^[a-z0-9._%+-]+@(e\.)?ntu\.edu\.sg$/i;

/**
 * The signed-in user for this request.
 * `role` is the role that applies in this session (always "scholar" in the
 * scholar view), so permission checks on `role` respect the sign-in view.
 * `accountRole` is the account's actual role.
 */
export type SessionUser = PublicUser & { accountRole: Role; view: SessionView };

/** Reads and verifies the session cookie on every call; never trust the client. */
export function getUserFromRequest(request: NextRequest): SessionUser | null {
  const session = verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value, getSessionSecret());
  if (!session) return null;
  const user = findUserById(session.uid);
  // Re-checked on every request in case the account's role changed.
  if (!user || signInError(user, session.view)) return null;
  return { ...user, role: effectiveRole(user.role, session.view), accountRole: user.role, view: session.view };
}

export function unauthorized() {
  return NextResponse.json({ error: "Please sign in." }, { status: 401 });
}

export function forbidden(error = "You don't have access to this.") {
  return NextResponse.json({ error }, { status: 403 });
}

export function badRequest(error: string) {
  return NextResponse.json({ error }, { status: 400 });
}

export async function readJson(request: NextRequest): Promise<Record<string, unknown> | null> {
  try {
    const body = await request.json();
    return body && typeof body === "object" ? (body as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

export function parseYear(value: unknown): 1 | 2 | 3 | 4 | null {
  const n = Number(value);
  return n === 1 || n === 2 || n === 3 || n === 4 ? n : null;
}
