import type { ModuleDetails } from "../data/module-plans";
import type { ModuleInfo } from "../data/types";
import { isSafeUrl, type Fields } from "./content-schema";

export const MODULE_PARTS = [
  { id: "overview", label: "Overview", fields: ["summary"] },
  { id: "tools", label: "Tools", fields: ["tools"] },
  { id: "preparation", label: "Preparation", fields: ["prep"] },
  { id: "assessment", label: "Assessment", fields: ["components", "assessmentNote"] },
  { id: "comments", label: "Seniors' comments", fields: ["comments"] },
  { id: "resources", label: "Module resources", fields: ["links", "revisionFolder"] },
];

export function moduleSectionId(semester: string, id: string) {
  return `module:${semester}:${id}`;
}

export function moduleFields(module: ModuleInfo, details: ModuleDetails): Fields {
  return {
    summary: module.summary,
    tools: module.tools.join("\n"),
    prep: module.prep.join("\n"),
    comments: details.seniorComments?.join("\n") ?? "",
    components: details.assessment?.components.map((c) => [c.name, c.weight ?? "", c.detail ?? ""].join("\t").trimEnd()).join("\n") ?? "",
    assessmentNote: details.assessment?.note ?? "",
    links: details.links.map((link) => [link.label, link.href].join("\t")).join("\n"),
    revisionFolder: details.revisionFolder ?? "",
  };
}

export function rows(value: string) {
  return value ? value.split("\n").map((line) => line.split("\t")) : [];
}

export function validateModuleFields(partId: string, fields: Fields) {
  if (partId === "overview" && !fields.summary) return "Enter a module overview.";
  if (partId === "resources" && rows(fields.links).some(([label, href, ...extra]) => !label || !href || extra.length || !isSafeUrl(href))) {
    return "Each resource needs a label and an http or https URL.";
  }
  if (partId === "assessment") {
    if (fields.assessmentNote && !fields.components) return "Add an assessment component before adding a note.";
    for (const [name, weight, , ...extra] of rows(fields.components)) {
      if (!name || extra.length) return "Enter a name for each assessment component.";
      if (weight && (!/^\d+(\.\d+)?$/.test(weight) || Number(weight) > 100)) return "Enter a weight between 0 and 100 or leave it blank.";
    }
  }
}

export function displayedDetails(base: ModuleDetails, fields: Fields): ModuleDetails {
  const components = rows(fields.components).map(([name, weight, detail]) => ({
    name, weight: weight ? Number(weight) : undefined, detail,
  }));
  return {
    ...base,
    assessment: components.length ? { components, note: fields.assessmentNote } : undefined,
    seniorComments: fields.comments ? fields.comments.split("\n") : [],
    links: rows(fields.links).map(([label, href]) => ({ label, href })),
    revisionFolder: fields.revisionFolder || undefined,
  };
}
