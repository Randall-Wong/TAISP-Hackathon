import { NextResponse, type NextRequest } from "next/server";
import { getUserFromRequest, unauthorized } from "@/lib/auth";
import { listUpdates } from "@/lib/mock-db";

// Published guide changes. Contains no submitter or reviewer identities.
export async function GET(request: NextRequest) {
  const user = getUserFromRequest(request);
  if (!user) return unauthorized();
  return NextResponse.json({ updates: listUpdates(user.id) });
}
