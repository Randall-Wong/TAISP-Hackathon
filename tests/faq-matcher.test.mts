import { test } from "node:test";
import assert from "node:assert/strict";
import { matchFaqs, tokenise } from "../src/lib/faq-matcher.ts";
import { FAQS } from "../src/data/faqs.ts";

test("matches transport questions to the getting-to-NTU FAQ", () => {
  const [top] = matchFaqs("How do I get to campus from Pioneer MRT?", 1, FAQS);
  assert.equal(top?.faq.id, "faq-getting-to-ntu");
});

test("matches orientation timing questions", () => {
  const [top] = matchFaqs("When is TTOP?", 1, FAQS);
  assert.equal(top?.faq.id, "faq-ttop-dates");
});

test("matches plural and case variants", () => {
  const ids = matchFaqs("Which APPS should I download?", 1, FAQS).map((m) => m.faq.id);
  assert.ok(ids.includes("faq-essential-apps"));
});

test("returns no matches for unrelated questions, so they go to the community", () => {
  assert.deepEqual(matchFaqs("Which hall has the best supper spots?", 1, FAQS), []);
});

test("only matches FAQs for the asker's year", () => {
  const ids = matchFaqs("When is TTOP orientation?", 3, FAQS).map((m) => m.faq.id);
  assert.ok(!ids.includes("faq-ttop-dates"));
});

test("returns at most three matches, best first", () => {
  const matches = matchFaqs("free github student tools apps git ide pycharm math course", 1, FAQS);
  assert.ok(matches.length <= 3);
  for (let i = 1; i < matches.length; i++) assert.ok(matches[i - 1].score >= matches[i].score);
});

test("empty or stopword-only input matches nothing", () => {
  assert.deepEqual(matchFaqs("", 1, FAQS), []);
  assert.deepEqual(matchFaqs("what is the", 1, FAQS), []);
  assert.deepEqual(tokenise("what is the"), []);
});
