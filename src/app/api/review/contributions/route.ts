import { NextResponse, type NextRequest } from "next/server";
import { forbidden, getUserFromRequest, unauthorized } from "@/lib/auth";
import { isReviewer } from "@/lib/roles";
import { listContributionsForReview } from "@/lib/mock-db";

// Review queue with submitter identities. Reviewers (moderators, TAISP Office) only.
export async function GET(request: NextRequest) {
  const user = getUserFromRequest(request);
  if (!user) return unauthorized();
  if (!isReviewer(user.role)) return forbidden();
  return NextResponse.json({ contributions: listContributionsForReview(user.id) });
}
