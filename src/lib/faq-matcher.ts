// Keyword matcher for the TAISP chatbot. Pure function: no Next.js imports,
// so it can be unit tested with `node --test`.
import type { Faq, YearOfStudy } from "../data/types";

export type FaqMatch = { faq: Faq; score: number };

/** Minimum score for an FAQ to count as a match. */
export const MATCH_THRESHOLD = 2;
const MAX_MATCHES = 3;

const STOPWORDS = new Set(
  "a an and are as at be but by can do does for from how i if in into is it its me my of on or should so that the their there this to was we what when where which who why will with you your am have has get got any need".split(
    " ",
  ),
);

export function normalise(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function stem(word: string): string {
  return word.length > 3 && word.endsWith("s") && !word.endsWith("ss") ? word.slice(0, -1) : word;
}

export function tokenise(text: string): string[] {
  return normalise(text)
    .split(" ")
    .filter((w) => w && !STOPWORDS.has(w))
    .map(stem);
}

/**
 * Score each FAQ for the user's year against the question.
 * - A multi-word keyword phrase found in the question: +3
 * - A single-word keyword found among the question's words: +2
 * - A word shared with the FAQ's own question text: +1
 */
export function matchFaqs(question: string, year: YearOfStudy, faqs: Faq[]): FaqMatch[] {
  const text = ` ${normalise(question)} `;
  const words = new Set(tokenise(question));
  if (words.size === 0) return [];

  const results: FaqMatch[] = [];
  for (const faq of faqs) {
    if (!faq.years.includes(year)) continue;

    let score = 0;
    const counted = new Set<string>();
    for (const keyword of faq.keywords) {
      const k = normalise(keyword);
      if (k.includes(" ")) {
        if (text.includes(` ${k} `)) {
          score += 3;
          k.split(" ").map(stem).forEach((w) => counted.add(w));
        }
      } else {
        const w = stem(k);
        if (words.has(w) && !counted.has(w)) {
          score += 2;
          counted.add(w);
        }
      }
    }
    for (const w of tokenise(faq.question)) {
      if (words.has(w) && !counted.has(w)) {
        score += 1;
        counted.add(w);
      }
    }

    if (score >= MATCH_THRESHOLD) results.push({ faq, score });
  }

  return results.sort((a, b) => b.score - a.score).slice(0, MAX_MATCHES);
}
