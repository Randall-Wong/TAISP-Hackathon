import { NextResponse, type NextRequest } from "next/server";
import { forbidden, getUserFromRequest, unauthorized } from "@/lib/auth";
import { isReviewer } from "@/lib/roles";
import { listInvites, listModerators } from "@/lib/mock-db";

// Current moderators and invitations. Reviewers in the moderator view only.
export async function GET(request: NextRequest) {
  const user = getUserFromRequest(request);
  if (!user) return unauthorized();
  if (!isReviewer(user.role)) return forbidden();
  return NextResponse.json({ moderators: listModerators(), invites: listInvites() });
}
