import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, getSessionSecret, verifySessionToken } from "@/lib/session-token";

// Optimistic page guard: signed-out visitors go to /login. API routes
// check the session themselves, so they are excluded here.
export function proxy(request: NextRequest) {
  const signedIn = verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value, getSessionSecret()) !== null;
  const { pathname } = request.nextUrl;
  const onLogin = pathname === "/login" || pathname === "/login/moderator";

  if (!signedIn && !onLogin) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  if (signedIn && onLogin) {
    return NextResponse.redirect(new URL("/", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\.(?:svg|png|jpg|jpeg|ico|webp)$).*)"],
};
