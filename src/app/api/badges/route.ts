import { NextResponse, type NextRequest } from "next/server";
import { getUserFromRequest, unauthorized } from "@/lib/auth";
import { isReviewer } from "@/lib/roles";
import { countPendingContributions, countUnreadUpdates } from "@/lib/mock-db";

// Counts for the nav: unread updates, and pending reviews for reviewers.
export async function GET(request: NextRequest) {
  const user = getUserFromRequest(request);
  if (!user) return unauthorized();
  return NextResponse.json({
    unreadUpdates: countUnreadUpdates(user.id),
    pendingReviews: isReviewer(user.role) ? countPendingContributions() : 0,
  });
}
