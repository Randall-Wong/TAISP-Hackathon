import { NextResponse, type NextRequest } from "next/server";
import { getUserFromRequest, unauthorized } from "@/lib/auth";
import { listQuestions } from "@/lib/mock-db";

// Anonymous view of the board: asker/answerer ids are stripped. Identities
// are only in the moderator audit log.
export async function GET(request: NextRequest) {
  const user = getUserFromRequest(request);
  if (!user) return unauthorized();

  const questions = listQuestions().map((q) => ({
    id: q.id,
    year: q.year,
    text: q.text,
    createdAt: q.createdAt,
    askedByYou: q.askerId === user.id,
    answers: q.answers.map((a) => ({
      id: a.id,
      text: a.text,
      createdAt: a.createdAt,
      answeredByYou: a.answererId === user.id,
    })),
  }));
  return NextResponse.json({ questions });
}
