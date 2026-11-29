import type { YearOfStudy } from "./types";
import { YEAR1_MODULE_DETAILS, YEAR1_SEMESTERS, type Year1ModuleDetails } from "./year1";
import { YEAR2_MODULE_DETAILS, YEAR2_SEMESTERS } from "./year2";

// Study-plan details (majors, AU, assessment, links) for each year that has
// them, keyed by semester ("y1s1", "y2s2", ...) and then by module ID. The
// dashboard's module cards and filters and the /modules/[semester]/[id] pages
// read from here.

export type ModuleDetails = Year1ModuleDetails;
export type StudySemester = string;

export type ModulePlan = {
  year: YearOfStudy;
  /** Shown under the Modules heading. */
  source: string;
  semesters: readonly StudySemester[];
  details: Record<StudySemester, Partial<Record<string, ModuleDetails>>>;
};

export const MODULE_PLANS: Partial<Record<YearOfStudy, ModulePlan>> = {
  1: { year: 1, source: "AY2026/27 TAISP study plans", semesters: YEAR1_SEMESTERS, details: YEAR1_MODULE_DETAILS },
  2: { year: 2, source: "AY2025-26 cohort TAISP study plans, AY2026/27 classes", semesters: YEAR2_SEMESTERS, details: YEAR2_MODULE_DETAILS },
};

/** "y2s1" -> "Semester 1". */
export function semesterLabel(semester: StudySemester): string {
  return `Semester ${semester.slice(-1)}`;
}

/** The plan and details for a module page URL, or undefined if there are none. */
export function findModuleDetails(semester: string, id: string): { plan: ModulePlan; details: ModuleDetails } | undefined {
  for (const plan of Object.values(MODULE_PLANS)) {
    if (!plan || !plan.semesters.includes(semester)) continue;
    const modules = plan.details[semester];
    const details = Object.hasOwn(modules, id) ? modules[id] : undefined;
    return details ? { plan, details } : undefined;
  }
  return undefined;
}
