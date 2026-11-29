import { NextResponse, type NextRequest } from "next/server";
import { NTU_EMAIL_PATTERN, badRequest, readJson } from "@/lib/auth";
import { verifyCredentials } from "@/lib/mock-db";
import { SESSION_COOKIE, SESSION_TTL_MS, createSessionToken, getSessionSecret } from "@/lib/session-token";

export async function POST(request: NextRequest) {
  const body = await readJson(request);
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";

  if (!NTU_EMAIL_PATTERN.test(email)) return badRequest("Use your NTU email address (ending in @e.ntu.edu.sg or @ntu.edu.sg).");
  if (!password) return badRequest("Enter your password.");

  const user = verifyCredentials(email, password);
  if (!user) return NextResponse.json({ error: "That email and password don't match a TAISP scholar account." }, { status: 401 });

  const response = NextResponse.json({ user });
  response.cookies.set(SESSION_COOKIE, createSessionToken(user.id, getSessionSecret()), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_MS / 1000,
  });
  return response;
}
