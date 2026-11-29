import { NextResponse, type NextRequest } from "next/server";
import { badRequest, getUserFromRequest, parseYear, readJson, unauthorized } from "@/lib/auth";
import { FAQS } from "@/data/faqs";
import { matchFaqs } from "@/lib/faq-matcher";
import { createQuestion } from "@/lib/mock-db";

const MAX_QUESTION_LENGTH = 500;

// The chatbot: recommend matching FAQs, otherwise post the question
// anonymously to the community board. `postToCommunity: true` skips matching
// (used when the suggested FAQs didn't help).
export async function POST(request: NextRequest) {
  const user = getUserFromRequest(request);
  if (!user) return unauthorized();

  const body = await readJson(request);
  const year = parseYear(body?.year);
  const question = typeof body?.question === "string" ? body.question.trim() : "";
  if (!year) return badRequest("Choose your year of study.");
  if (question.length < 5) return badRequest("Type a question (at least 5 characters).");
  if (question.length > MAX_QUESTION_LENGTH) return badRequest(`Keep questions under ${MAX_QUESTION_LENGTH} characters.`);

  if (body?.postToCommunity !== true) {
    const matches = matchFaqs(question, year, FAQS);
    if (matches.length > 0) {
      return NextResponse.json({ type: "faq_matches", matches: matches.map((m) => m.faq) });
    }
  }

  const posted = createQuestion(user.id, year, question);
  return NextResponse.json({ type: "posted_to_community", questionId: posted.id });
}
