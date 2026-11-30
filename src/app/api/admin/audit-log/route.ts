import { NextResponse, type NextRequest } from "next/server";
import { forbidden, getUserFromRequest, unauthorized } from "@/lib/auth";
import { isReviewer } from "@/lib/roles";
import { listAudit } from "@/lib/mock-db";

// Who asked, answered, contributed and reviewed what.
// Reviewers (moderators and TAISP Office) only.
export async function GET(request: NextRequest) {
  const user = getUserFromRequest(request);
  if (!user) return unauthorized();
  if (!isReviewer(user.role)) return forbidden();
  return NextResponse.json({ entries: listAudit() });
}
