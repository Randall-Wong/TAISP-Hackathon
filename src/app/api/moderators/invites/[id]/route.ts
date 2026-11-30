import { NextResponse, type NextRequest } from "next/server";
import { forbidden, getUserFromRequest, unauthorized } from "@/lib/auth";
import { isReviewer } from "@/lib/roles";
import { revokeInvite } from "@/lib/mock-db";

// Withdraw a pending invitation.
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = getUserFromRequest(request);
  if (!user) return unauthorized();
  if (!isReviewer(user.role)) return forbidden();

  const result = revokeInvite(user.id, (await params).id);
  if ("error" in result) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json({ ok: true });
}
