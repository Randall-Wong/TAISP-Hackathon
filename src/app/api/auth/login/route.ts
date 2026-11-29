import { NextResponse, type NextRequest } from "next/server";
import { NTU_EMAIL_PATTERN, badRequest, readJson } from "@/lib/auth";
import { verifyCredentials } from "@/lib/mock-db";
import { signInError, type SessionView } from "@/lib/roles";
import { SESSION_COOKIE, SESSION_TTL_MS, createSessionToken, getSessionSecret } from "@/lib/session-token";

// One endpoint for both sign-in pages. `view` says which page was used
// (defaults to "scholar"); moderators use the same email and password for both.
export async function POST(request: NextRequest) {
  const body = await readJson(request);
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  const rawView = body?.view ?? "scholar";
  if (rawView !== "scholar" && rawView !== "moderator") return badRequest("Unknown sign-in type.");
  const view: SessionView = rawView;

  if (!NTU_EMAIL_PATTERN.test(email)) return badRequest("Use your NTU email address (ending in @e.ntu.edu.sg or @ntu.edu.sg).");
  if (!password) return badRequest("Enter your password.");

  const user = verifyCredentials(email, password);
  if (!user) return NextResponse.json({ error: "That email and password don't match a TAISP account." }, { status: 401 });

  // Checked after the password, so this doesn't reveal which emails are moderators.
  const wrongPage = signInError(user, view);
  if (wrongPage) return NextResponse.json({ error: wrongPage }, { status: 403 });

  const response = NextResponse.json({ user, view });
  response.cookies.set(SESSION_COOKIE, createSessionToken(user.id, view, getSessionSecret()), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_MS / 1000,
  });
  return response;
}
