import { NextResponse, type NextRequest } from "next/server";
import { badRequest, getUserFromRequest, readJson, unauthorized } from "@/lib/auth";
import { respondToInvite } from "@/lib/mock-db";

// Accept or decline your own moderator invitation.
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = getUserFromRequest(request);
  if (!user) return unauthorized();

  const body = await readJson(request);
  const decision = body?.decision;
  if (decision !== "accept" && decision !== "decline") return badRequest("Decision must be accept or decline.");

  const result = respondToInvite(user.id, (await params).id, decision);
  if ("error" in result) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json({ ok: true, status: result.invite.status });
}
