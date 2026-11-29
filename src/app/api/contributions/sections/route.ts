import { NextResponse, type NextRequest } from "next/server";
import { badRequest, getUserFromRequest, parseYear, unauthorized } from "@/lib/auth";
import { getSections } from "@/lib/mock-db";

// Sections of a year with their items as editable fields, for the Contribute form.
export async function GET(request: NextRequest) {
  if (!getUserFromRequest(request)) return unauthorized();
  const year = parseYear(request.nextUrl.searchParams.get("year"));
  if (!year) return badRequest("Year must be 1, 2, 3 or 4.");
  return NextResponse.json({ sections: getSections(year) });
}
