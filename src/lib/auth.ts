import "server-only";
import { NextResponse, type NextRequest } from "next/server";
import { findUserById, type PublicUser } from "./mock-db";
import { SESSION_COOKIE, getSessionSecret, verifySessionToken } from "./session-token";

export const NTU_EMAIL_PATTERN = /^[a-z0-9._%+-]+@(e\.)?ntu\.edu\.sg$/i;

/** Reads and verifies the session cookie on every call; never trust the client. */
export function getUserFromRequest(request: NextRequest): PublicUser | null {
  const session = verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value, getSessionSecret());
  return session ? findUserById(session.uid) : null;
}

export function unauthorized() {
  return NextResponse.json({ error: "Please sign in." }, { status: 401 });
}

export function forbidden() {
  return NextResponse.json({ error: "You don't have access to this." }, { status: 403 });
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
