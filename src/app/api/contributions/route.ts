import { NextResponse, type NextRequest } from "next/server";
import { badRequest, getUserFromRequest, parseYear, readJson, unauthorized } from "@/lib/auth";
import { listContributionsBy, submitContribution, type Contribution } from "@/lib/mock-db";
import { computeDiff, itemLabel } from "@/lib/content-schema";

// The submitter's own view: no reviewer identity.
function toOwnView(c: Contribution) {
  return {
    id: c.id,
    action: c.action,
    year: c.year,
    sectionHeading: c.sectionHeading,
    newSection: c.newSection,
    itemLabel: itemLabel(c.sectionKind, c.proposed),
    changes: computeDiff(c.sectionKind, c.before, c.proposed),
    status: c.status,
    reviewNote: c.reviewNote,
    createdAt: c.createdAt,
    reviewedAt: c.reviewedAt,
  };
}

export async function GET(request: NextRequest) {
  const user = getUserFromRequest(request);
  if (!user) return unauthorized();
  return NextResponse.json({ contributions: listContributionsBy(user.id).map(toOwnView) });
}

export async function POST(request: NextRequest) {
  const user = getUserFromRequest(request);
  if (!user) return unauthorized();

  const body = await readJson(request);
  const action = body?.action;
  const year = parseYear(body?.year);
  if (action !== "add" && action !== "edit") return badRequest("Choose whether you're adding or changing information.");
  if (!year) return badRequest("Choose a year.");

  const result = submitContribution(user.id, {
    action,
    year,
    sectionId: typeof body?.sectionId === "string" ? body.sectionId : null,
    newSectionHeading: typeof body?.newSectionHeading === "string" ? body.newSectionHeading : null,
    itemId: typeof body?.itemId === "string" ? body.itemId : null,
    fields: body?.fields,
    baseline: body?.baseline,
    note: typeof body?.note === "string" ? body.note : "",
  });
  if ("error" in result) return badRequest(result.error);
  return NextResponse.json({ contribution: toOwnView(result.contribution) }, { status: 201 });
}
