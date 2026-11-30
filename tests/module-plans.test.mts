import { test } from "node:test";
import assert from "node:assert/strict";
import { YEAR1_CONTENT, YEAR1_MODULE_DETAILS, YEAR1_SEMESTERS } from "../src/data/year1.ts";
import { YEAR2_CONTENT, YEAR2_MODULE_DETAILS, YEAR2_SEMESTERS } from "../src/data/year2.ts";

// Mirrors MODULE_PLANS in src/data/module-plans.ts (which the Node test runner
// can't load, as it imports values across files without extensions).
const MODULE_PLANS = {
  1: { semesters: YEAR1_SEMESTERS, details: YEAR1_MODULE_DETAILS as Record<string, Record<string, { majors: readonly string[]; academicUnits: number }>> },
  2: { semesters: YEAR2_SEMESTERS, details: YEAR2_MODULE_DETAILS as Record<string, Record<string, { majors: readonly string[]; academicUnits: number }>> },
};
const CONTENT = { 1: YEAR1_CONTENT, 2: YEAR2_CONTENT } as const;

test("every study-plan entry points at a module in that year's guide, and every module has a plan entry", () => {
  for (const year of [1, 2] as const) {
    const plan = MODULE_PLANS[year];
    const ids = new Set(CONTENT[year].modules.map((m) => m.id));
    const planned = new Set<string>();
    for (const term of plan.semesters) {
      for (const id of Object.keys(plan.details[term])) {
        assert.ok(ids.has(id), `${term}/${id} has no module in Year ${year}`);
        planned.add(id);
      }
    }
    assert.deepEqual([...ids].filter((id) => !planned.has(id)), [], `Year ${year} modules missing from the study plan`);
  }
});

test("each major's Year 2 plan matches the curriculum AU totals", () => {
  // AY2025-26 TAISP curricula: Year 2 totals (URECA Part 1 is IP, so 0 AU in Semester 1).
  const expected = { CSC: 39, DSAI: 43, AISC: 39 };
  const plan = MODULE_PLANS[2];
  for (const [major, total] of Object.entries(expected)) {
    let sum = 0;
    for (const term of plan.semesters) {
      for (const [id, details] of Object.entries(plan.details[term])) {
        if (!details.majors.includes(major)) continue;
        sum += id === "sc5915" && term === "y2s1" ? 0 : details.academicUnits;
      }
    }
    assert.equal(sum, total, major);
  }
});
