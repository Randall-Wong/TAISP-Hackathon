import { test } from "node:test";
import assert from "node:assert/strict";
import { computeDiff, fromFields, listSections, normaliseFields, sectionKind, toFields } from "../src/lib/content-schema.ts";
import { YEAR1_CONTENT } from "../src/data/year1.ts";
import { YEAR2_CONTENT } from "../src/data/year2.ts";
import { FAQS } from "../src/data/faqs.ts";

test("rejects missing required fields", () => {
  const result = normaliseFields("faqs", { question: "  ", answer: "Yes" });
  assert.deepEqual(result, { error: "Question is required." });
});

test("rejects non-http links, such as javascript: URLs", () => {
  const result = normaliseFields("custom", { title: "Hi", body: "There", linkUrl: "javascript:alert(1)" });
  assert.ok("error" in result);
});

test("rejects link text without a URL", () => {
  const result = normaliseFields("custom", { title: "Hi", body: "There", linkLabel: "Click" });
  assert.ok("error" in result);
});

test("trims values, tidies list lines and drops unknown fields", () => {
  const result = normaliseFields("modules", { code: " sc1007 ", name: "Data Structures", summary: "x", tools: " VS Code \n\n Python ", extra: "nope" });
  assert.ok("fields" in result);
  assert.equal(result.fields.code, "sc1007");
  assert.equal(result.fields.tools, "VS Code\nPython");
  assert.equal("extra" in result.fields, false);
});

test("rejects values over the length limit", () => {
  const result = normaliseFields("tips", { title: "x".repeat(121), body: "y" });
  assert.ok("error" in result);
});

test("item -> fields -> item keeps the item unchanged", () => {
  const faq = FAQS.find((f) => f.id === "faq-free-tools")!;
  const rebuilt = fromFields("faqs", toFields("faqs", faq), faq.id, 1, faq);
  assert.deepEqual(rebuilt, faq);

  const mod = YEAR1_CONTENT.modules[0];
  assert.deepEqual(fromFields("modules", toFields("modules", mod), mod.id, 1, mod), mod);

  // The semester and assessment aren't editable fields, so an edit must keep them.
  const y2mod = YEAR2_CONTENT.modules.find((m) => m.code === "SC2301")!;
  assert.ok(y2mod.semester && y2mod.assessment);
  assert.deepEqual(fromFields("modules", { ...toFields("modules", y2mod), summary: "Changed" }, y2mod.id, 2, y2mod), { ...y2mod, summary: "Changed" });
});

test("new FAQs belong to the year they were added for, with lowercase keywords", () => {
  const faq = fromFields("faqs", { question: "Q?", answer: "A", keywords: "Hall\nSupper", linkLabel: "", linkUrl: "" }, "f1", 2);
  assert.deepEqual(faq, { id: "f1", question: "Q?", answer: "A", keywords: ["hall", "supper"], years: [2], link: undefined });
});

test("link label defaults to the URL's host", () => {
  const item = fromFields("custom", { title: "T", body: "B", linkLabel: "", linkUrl: "https://maps.ntu.edu.sg/x" }, "c1", 1);
  assert.deepEqual(item, { id: "c1", title: "T", body: "B", link: { label: "maps.ntu.edu.sg", href: "https://maps.ntu.edu.sg/x" } });
});

test("diff lists only changed fields, with labels", () => {
  const before = { title: "A", body: "Same", linkLabel: "", linkUrl: "" };
  const after = { title: "B", body: "Same", linkLabel: "", linkUrl: "" };
  assert.deepEqual(computeDiff("custom", before, after), [{ field: "title", label: "Title", before: "A", after: "B" }]);
});

test("diff for a new item lists every filled field", () => {
  const changes = computeDiff("tips", null, { title: "T", body: "B" });
  assert.deepEqual(
    changes.map((c) => [c.field, c.before, c.after]),
    [
      ["title", "", "T"],
      ["body", "", "B"],
    ],
  );
});

test("lists built-in then custom sections with item labels", () => {
  const content = { ...YEAR1_CONTENT, customSections: [{ id: "sec-1", heading: "Food", items: [{ id: "i1", title: "Canteen 2", body: "Late" }] }] };
  const sections = listSections(content, FAQS);
  assert.deepEqual(
    sections.map((s) => s.id),
    ["checklist", "modules", "tips", "faqs", "resources", "sec-1"],
  );
  const modules = sections.find((s) => s.id === "modules")!.items;
  assert.equal(modules.find((item) => item.id === "sc1303")?.label, "SC1303 Programming with Data Structures and Algorithms");
  assert.equal(sectionKind("sec-1"), "custom");
  assert.equal(sectionKind("faqs"), "faqs");
});
