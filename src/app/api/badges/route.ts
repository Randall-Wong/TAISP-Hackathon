import { NextResponse, type NextRequest } from "next/server";
import { getUserFromRequest, unauthorized } from "@/lib/auth";
import { isReviewer } from "@/lib/roles";
import { countPendingContributions, countUnreadUpdates, listMyInvites } from "@/lib/mock-db";

// Counts for the nav: unread updates, pending reviews (reviewers only, excluding
// their own submissions) and moderator invitations waiting for this account.
export async function GET(request: NextRequest) {
  const user = getUserFromRequest(request);
  if (!user) return unauthorized();
  return NextResponse.json({
    unreadUpdates: countUnreadUpdates(user.id),
    pendingReviews: isReviewer(user.role) ? countPendingContributions(user.id) : 0,
    pendingInvites: listMyInvites(user.id).length,
  });
}
