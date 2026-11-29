import { NextResponse, type NextRequest } from "next/server";
import { badRequest, getUserFromRequest, parseYear, unauthorized } from "@/lib/auth";
import { YEAR1_GUIDE } from "@/data/year1";
import type { YearGuide } from "@/data/types";

// MOCK: serves static content. Years 2-4 are not written yet.
export async function GET(request: NextRequest, { params }: { params: Promise<{ year: string }> }) {
  if (!getUserFromRequest(request)) return unauthorized();
  const year = parseYear((await params).year);
  if (!year) return badRequest("Year must be 1, 2, 3 or 4.");

  const guide: YearGuide = year === 1 ? YEAR1_GUIDE : { year, available: false };
  return NextResponse.json({ guide });
}
