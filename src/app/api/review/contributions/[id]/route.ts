import { NextResponse, type NextRequest } from "next/server";
import { badRequest, forbidden, getUserFromRequest, readJson, unauthorized } from "@/lib/auth";
import { isReviewer } from "@/lib/roles";
import { reviewContribution } from "@/lib/mock-db";

// Approve (publishes the change and notifies everyone) or reject.
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = getUserFromRequest(request);
  if (!user) return unauthorized();
  if (!isReviewer(user.role)) return forbidden();

  const body = await readJson(request);
  const decision = body?.decision;
  if (decision !== "approve" && decision !== "reject") return badRequest("Decision must be approve or reject.");
  const note = typeof body?.note === "string" ? body.note.trim() : "";

  const result = reviewContribution(user.id, (await params).id, decision, note);
  if ("error" in result) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json({ ok: true, status: result.contribution.status });
}
