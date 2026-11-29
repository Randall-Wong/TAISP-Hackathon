import { NextResponse, type NextRequest } from "next/server";
import { badRequest, getUserFromRequest, parseYear, unauthorized } from "@/lib/auth";
import { getGuide } from "@/lib/mock-db";

// MOCK: content comes from the in-memory store (seeded from src/data, then
// changed by approved contributions). Years 2-4 stay "coming soon" until
// something is approved for them.
export async function GET(request: NextRequest, { params }: { params: Promise<{ year: string }> }) {
  if (!getUserFromRequest(request)) return unauthorized();
  const year = parseYear((await params).year);
  if (!year) return badRequest("Year must be 1, 2, 3 or 4.");
  return NextResponse.json({ guide: getGuide(year) });
}
