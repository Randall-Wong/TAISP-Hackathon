// Shared content types for the TAISP guide. Mock data in this folder follows
// these shapes; a real backend should return the same shapes from the API.

export type YearOfStudy = 1 | 2 | 3 | 4;

export const YEARS: YearOfStudy[] = [1, 2, 3, 4];

export type Link = { label: string; href: string };

export type ChecklistItem = {
  id: string;
  title: string;
  detail: string;
  category: "Before school" | "Orientation" | "Apps & accounts" | "Tools" | "Getting around";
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
  code: string;
  name: string;
  summary: string;
  tools: string[];
  prep: string[];
  /** True when the semester placement hasn't been confirmed against the official curriculum. */
  needsVerification: boolean;
};

export type Resource = {
  id: string;
  title: string;
  description: string;
  link?: Link;
};

export type YearGuide =
  | { year: YearOfStudy; available: false }
  | {
      year: YearOfStudy;
      available: true;
      checklist: ChecklistItem[];
      faqs: Faq[];
      tips: SeniorTip[];
      modules: ModuleInfo[];
      resources: Resource[];
    };
