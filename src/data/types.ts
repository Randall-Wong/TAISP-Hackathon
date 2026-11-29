// Shared content types for the TAISP guide. Mock data in this folder follows
// these shapes; a real backend should return the same shapes from the API.

export type YearOfStudy = 1 | 2 | 3 | 4;

export const YEARS: YearOfStudy[] = [1, 2, 3, 4];

export type Link = { label: string; href: string };

export type ChecklistItem = {
  id: string;
  title: string;
  detail: string;
  /** Group heading inside the checklist, e.g. "Before school". */
  category: string;
  link?: Link;
};

export type Faq = {
  id: string;
  question: string;
  answer: string;
  /** Years this FAQ is relevant to. */
  years: YearOfStudy[];
  /** Words or short phrases the chatbot matches against. Lowercase. */
  keywords: string[];
  link?: Link;
};

export type SeniorTip = {
  id: string;
  title: string;
  body: string;
  source: string;
};

export type ModuleInfo = {
  id: string;
  code: string;
  name: string;
  summary: string;
  tools: string[];
  prep: string[];
  /** True when the semester placement hasn't been confirmed against the official curriculum. */
  needsVerification: boolean;
  /** Semester the module is taken in. When set, modules are grouped by semester. */
  semester?: 1 | 2;
  /** Graded components, shown as a table. Weights are percentages. */
  assessment?: AssessmentComponent[];
};

export type AssessmentComponent = { component: string; weight: number };

export type Resource = {
  id: string;
  title: string;
  description: string;
  link?: Link;
};

/** A faculty member in the static CCDS directory (shown under URECA). */
export type FacultyMember = {
  /** Name with title prefix, as listed by NTU, e.g. "Assoc Prof A S Madhukumar". */
  name: string;
  email: string;
  /** Only set when NTU lists a school other than CCDS (joint appointments). */
  school?: string;
  profile: string;
  keywords: string[];
};

/** An item in a section created through Contribute. */
export type CustomItem = {
  id: string;
  title: string;
  body: string;
  link?: Link;
};

export type CustomSection = {
  id: string;
  heading: string;
  items: CustomItem[];
};

/** Per-year content (FAQs are stored globally and filtered by year). */
export type YearContent = {
  checklist: ChecklistItem[];
  tips: SeniorTip[];
  modules: ModuleInfo[];
  resources: Resource[];
  customSections: CustomSection[];
};

export type YearGuide =
  | { year: YearOfStudy; available: false }
  | ({ year: YearOfStudy; available: true; faqs: Faq[] } & YearContent);
