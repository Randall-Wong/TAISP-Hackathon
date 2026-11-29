import { NextResponse, type NextRequest } from "next/server";
import { forbidden, getUserFromRequest, unauthorized } from "@/lib/auth";
import { listAudit } from "@/lib/mock-db";

// Who asked and answered what. Moderators only.
export async function GET(request: NextRequest) {
  const user = getUserFromRequest(request);
  if (!user) return unauthorized();
  if (user.role !== "moderator") return forbidden();
  return NextResponse.json({ entries: listAudit() });
}
