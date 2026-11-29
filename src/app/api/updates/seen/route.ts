import { NextResponse, type NextRequest } from "next/server";
import { getUserFromRequest, unauthorized } from "@/lib/auth";
import { markUpdatesSeen } from "@/lib/mock-db";

export async function POST(request: NextRequest) {
  const user = getUserFromRequest(request);
  if (!user) return unauthorized();
  markUpdatesSeen(user.id);
  return NextResponse.json({ ok: true });
}
