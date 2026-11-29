import { NextResponse, type NextRequest } from "next/server";
import { getUserFromRequest, unauthorized } from "@/lib/auth";
import { listMyInvites } from "@/lib/mock-db";

// Moderator invitations waiting for the signed-in account (either view).
export async function GET(request: NextRequest) {
  const user = getUserFromRequest(request);
  if (!user) return unauthorized();
  return NextResponse.json({ invites: listMyInvites(user.id) });
}
