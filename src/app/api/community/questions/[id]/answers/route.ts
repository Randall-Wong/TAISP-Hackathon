import { NextResponse, type NextRequest } from "next/server";
import { badRequest, getUserFromRequest, readJson, unauthorized } from "@/lib/auth";
import { createAnswer, getQuestion } from "@/lib/mock-db";

const MAX_ANSWER_LENGTH = 1000;

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = getUserFromRequest(request);
  if (!user) return unauthorized();

  const { id } = await params;
  if (!getQuestion(id)) return NextResponse.json({ error: "Question not found." }, { status: 404 });

  const body = await readJson(request);
  const text = typeof body?.text === "string" ? body.text.trim() : "";
  if (text.length < 2) return badRequest("Write an answer first.");
  if (text.length > MAX_ANSWER_LENGTH) return badRequest(`Keep answers under ${MAX_ANSWER_LENGTH} characters.`);

  const answer = createAnswer(user.id, id, text);
  return NextResponse.json({ answer: { id: answer.id, text: answer.text, createdAt: answer.createdAt, answeredByYou: true } }, { status: 201 });
}
