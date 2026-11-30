import { NextResponse, type NextRequest } from "next/server";
import { NTU_EMAIL_PATTERN, badRequest, forbidden, getUserFromRequest, readJson, unauthorized } from "@/lib/auth";
import { isReviewer } from "@/lib/roles";
import { createInvite } from "@/lib/mock-db";

// Invite an existing TAISP account to become a moderator.
export async function POST(request: NextRequest) {
  const user = getUserFromRequest(request);
  if (!user) return unauthorized();
  if (!isReviewer(user.role)) return forbidden();

  const body = await readJson(request);
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  if (!NTU_EMAIL_PATTERN.test(email)) return badRequest("Enter an NTU email address (ending in @e.ntu.edu.sg or @ntu.edu.sg).");

  const result = createInvite(user.id, email);
  if ("error" in result) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json({ invite: result.invite }, { status: 201 });
}
