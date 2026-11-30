// What can be contributed to each guide section, and how items convert to
// and from editable form fields. Shared by the server and the UI.
// No Next.js imports, so it can be unit tested with `node --test`.
import type {
  ChecklistItem,
  CustomItem,
  Faq,
  Link,
  ModuleInfo,
  Resource,
  SeniorTip,
  YearContent,
  YearOfStudy,
} from "../data/types";

export type SectionKind = "checklist" | "faqs" | "tips" | "modules" | "resources" | "custom" | "modulePage";

/** Built-in sections every year has. Custom sections get ids starting "sec-". */
export const BUILTIN_SECTIONS: { id: Exclude<SectionKind, "custom" | "modulePage">; heading: string }[] = [
  { id: "checklist", heading: "Preparation checklist" },
  { id: "modules", heading: "Modules" },
  { id: "tips", heading: "Senior tips" },
  { id: "faqs", heading: "FAQs" },
  { id: "resources", heading: "Courses & reading" },
];

export function sectionKind(sectionId: string): SectionKind {
  return BUILTIN_SECTIONS.some((s) => s.id === sectionId) ? (sectionId as SectionKind) : "custom";
}

/** Form values. Lists are stored one entry per line. */
export type Fields = Record<string, string>;

export type FieldDef = {
  name: string;
  label: string;
  type: "text" | "textarea" | "list" | "url";
  required?: boolean;
  max: number;
  help?: string;
};

const linkFields: FieldDef[] = [
  { name: "linkLabel", label: "Link text", type: "text", max: 80, help: "Optional. Defaults to the link's address." },
  { name: "linkUrl", label: "Link URL", type: "url", max: 300, help: "Optional. Must start with https:// or http://" },
];

export const FIELD_SCHEMAS: Record<SectionKind, FieldDef[]> = {
  modulePage: [
    { name: "summary", label: "Overview", type: "textarea", max: 2000 },
    { name: "tools", label: "Tools", type: "list", max: 1000 },
    { name: "prep", label: "Preparation", type: "list", max: 3000 },
    { name: "components", label: "Assessment components", type: "list", max: 8000 },
    { name: "assessmentNote", label: "Assessment note", type: "textarea", max: 1500 },
    { name: "comments", label: "Seniors' comments", type: "list", max: 4000 },
    { name: "links", label: "Resource links", type: "list", max: 8000 },
    { name: "revisionFolder", label: "Revision folder URL", type: "url", max: 1500 },
  ],
  checklist: [
    { name: "title", label: "Task", type: "text", required: true, max: 120 },
    { name: "detail", label: "Details", type: "textarea", required: true, max: 600 },
    { name: "category", label: "Group", type: "text", required: true, max: 40, help: "e.g. Before school, Orientation, Tools" },
    ...linkFields,
  ],
  faqs: [
    { name: "question", label: "Question", type: "text", required: true, max: 200 },
    { name: "answer", label: "Answer", type: "textarea", required: true, max: 2000 },
    { name: "keywords", label: "Keywords", type: "list", max: 600, help: "Optional. One per line. Helps the TAISP Bot find this FAQ." },
    ...linkFields,
  ],
  tips: [
    { name: "title", label: "Tip", type: "text", required: true, max: 120 },
    { name: "body", label: "Details", type: "textarea", required: true, max: 1000 },
  ],
  modules: [
    { name: "code", label: "Module code", type: "text", required: true, max: 12 },
    { name: "name", label: "Module name", type: "text", required: true, max: 120 },
    { name: "summary", label: "Summary", type: "textarea", required: true, max: 600 },
    { name: "tools", label: "Tools", type: "list", max: 300, help: "Optional. One per line." },
    { name: "prep", label: "How to prepare", type: "list", max: 1000, help: "Optional. One tip per line." },
  ],
  resources: [
    { name: "title", label: "Title", type: "text", required: true, max: 120 },
    { name: "description", label: "Description", type: "textarea", required: true, max: 600 },
    ...linkFields,
  ],
  custom: [
    { name: "title", label: "Title", type: "text", required: true, max: 120 },
    { name: "body", label: "Information", type: "textarea", required: true, max: 2000 },
    ...linkFields,
  ],
};

export const MAX_HEADING_LENGTH = 60;
export const MAX_NOTE_LENGTH = 500;

// ---- Validation ----

export function isSafeUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

/** Trims, keeps only known fields, and checks required/length/URL rules. */
export function normaliseFields(kind: SectionKind, raw: unknown): { fields: Fields } | { error: string } {
  const input = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const fields: Fields = {};
  for (const def of FIELD_SCHEMAS[kind]) {
    const value = typeof input[def.name] === "string" ? (input[def.name] as string) : "";
    const clean =
      def.type === "list"
        ? value
            .split("\n")
            .map((l) => l.trim())
            .filter(Boolean)
            .join("\n")
        : value.trim();
    if (def.required && !clean) return { error: `${def.label} is required.` };
    if (clean.length > def.max) return { error: `${def.label} must be ${def.max} characters or fewer.` };
    if (def.type === "url" && clean && !isSafeUrl(clean)) return { error: `${def.label} must start with https:// or http://` };
    fields[def.name] = clean;
  }
  if (fields.linkLabel && !fields.linkUrl) return { error: "Add a link URL, or remove the link text." };
  return { fields };
}

// ---- Item <-> fields ----

type AnyItem = ChecklistItem | Faq | SeniorTip | ModuleInfo | Resource | CustomItem;

const lines = (items: string[] | undefined) => (items ?? []).join("\n");
const splitLines = (value: string | undefined) => (value ? value.split("\n").filter(Boolean) : []);
const linkToFields = (link?: Link): Fields => ({ linkLabel: link?.label ?? "", linkUrl: link?.href ?? "" });

function fieldsToLink(f: Fields): Link | undefined {
  if (!f.linkUrl) return undefined;
  let label = f.linkLabel;
  if (!label) {
    try {
      label = new URL(f.linkUrl).host;
    } catch {
      label = f.linkUrl;
    }
  }
  return { label, href: f.linkUrl };
}

export function toFields(kind: SectionKind, item: AnyItem): Fields {
  switch (kind) {
    case "modulePage": throw new Error("Module sections use their own field mapping.");
    case "checklist": {
      const i = item as ChecklistItem;
      return { title: i.title, detail: i.detail, category: i.category, ...linkToFields(i.link) };
    }
    case "faqs": {
      const i = item as Faq;
      return { question: i.question, answer: i.answer, keywords: lines(i.keywords), ...linkToFields(i.link) };
    }
    case "tips": {
      const i = item as SeniorTip;
      return { title: i.title, body: i.body };
    }
    case "modules": {
      const i = item as ModuleInfo;
      return { code: i.code, name: i.name, summary: i.summary, tools: lines(i.tools), prep: lines(i.prep) };
    }
    case "resources": {
      const i = item as Resource;
      return { title: i.title, description: i.description, ...linkToFields(i.link) };
    }
    case "custom": {
      const i = item as CustomItem;
      return { title: i.title, body: i.body, ...linkToFields(i.link) };
    }
  }
}

/** Builds the stored item from validated fields, keeping fields that aren't editable. */
export function fromFields(kind: SectionKind, f: Fields, id: string, year: YearOfStudy, existing?: AnyItem): AnyItem {
  switch (kind) {
    case "modulePage": throw new Error("Module sections use their own field mapping.");
    case "checklist":
      return { id, title: f.title, detail: f.detail, category: f.category, link: fieldsToLink(f) } satisfies ChecklistItem;
    case "faqs":
      return {
        id,
        question: f.question,
        answer: f.answer,
        keywords: splitLines(f.keywords).map((k) => k.toLowerCase()),
        years: (existing as Faq | undefined)?.years ?? [year],
        link: fieldsToLink(f),
      } satisfies Faq;
    case "tips":
      return { id, title: f.title, body: f.body, source: (existing as SeniorTip | undefined)?.source ?? "TAISP community" } satisfies SeniorTip;
    case "modules":
      return {
        id,
        code: f.code.toUpperCase(),
        name: f.name,
        summary: f.summary,
        tools: splitLines(f.tools),
        prep: splitLines(f.prep),
        needsVerification: (existing as ModuleInfo | undefined)?.needsVerification ?? false,
      } satisfies ModuleInfo;
    case "resources":
      return { id, title: f.title, description: f.description, link: fieldsToLink(f) } satisfies Resource;
    case "custom":
      return { id, title: f.title, body: f.body, link: fieldsToLink(f) } satisfies CustomItem;
  }
}

/** Short name for an item, used in lists and update notices. */
export function itemLabel(kind: SectionKind, f: Fields): string {
  if (kind === "modulePage") return f.title;
  if (kind === "faqs") return f.question;
  if (kind === "modules") return `${f.code} ${f.name}`;
  return f.title;
}

// ---- Sections of a year ----

export type SectionView = {
  id: string;
  heading: string;
  kind: SectionKind;
  items: { id: string; label: string; fields: Fields }[];
};

/** Every section of a year (built-in, then custom) with its items as form fields. */
export function listSections(content: YearContent, faqs: Faq[]): SectionView[] {
  const builtinItems: Record<Exclude<SectionKind, "custom" | "modulePage">, AnyItem[]> = {
    checklist: content.checklist,
    modules: content.modules,
    tips: content.tips,
    faqs,
    resources: content.resources,
  };
  const view = (id: string, heading: string, kind: SectionKind, items: AnyItem[]): SectionView => ({
    id,
    heading,
    kind,
    items: items.map((item) => {
      const fields = toFields(kind, item);
      return { id: item.id, label: itemLabel(kind, fields), fields };
    }),
  });
  return [
    ...BUILTIN_SECTIONS.map((s) => view(s.id, s.heading, s.id, builtinItems[s.id])),
    ...content.customSections.map((s) => view(s.id, s.heading, "custom", s.items)),
  ];
}

// ---- Diff ----

export type FieldChange = { field: string; label: string; before: string; after: string };

/** Field-by-field changes. `before` is null when the item is new. */
export function computeDiff(kind: SectionKind, before: Fields | null, after: Fields): FieldChange[] {
  const changes: FieldChange[] = [];
  for (const def of FIELD_SCHEMAS[kind]) {
    const b = before?.[def.name] ?? "";
    const a = after[def.name] ?? "";
    if (a !== b) changes.push({ field: def.name, label: def.label, before: b, after: a });
  }
  return changes;
}
