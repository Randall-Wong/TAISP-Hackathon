import "server-only";
import { MODULE_PLANS, findModuleDetails } from "@/data/module-plans";
import { MODULE_PARTS, displayedDetails, moduleFields, moduleSectionId, validateModuleFields } from "./module-sections";
import { randomUUID, timingSafeEqual } from "node:crypto";
import { MOCK_USERS, type MockUserRecord } from "@/data/mock-users";
import { FAQS } from "@/data/faqs";
import { YEAR1_CONTENT } from "@/data/year1";
import { YEAR2_CONTENT } from "@/data/year2";
import { type Faq, type YearContent, type YearGuide, type YearOfStudy } from "@/data/types";
import { canReviewContribution, isReviewer, type Role } from "./roles";
import {
  MAX_HEADING_LENGTH,
  MAX_NOTE_LENGTH,
  computeDiff,
  fromFields,
  itemLabel,
  listSections,
  normaliseFields,
  toFields,
  type FieldChange,
  type Fields,
  type SectionKind,
  type SectionView,
} from "./content-schema";

// MOCK database. Data lives in server memory, so it resets when the server
// restarts, and on Vercel each serverless instance has its own copy. Replace
// with a real database before launch (see HANDOFF.md).

export type PublicUser = Omit<MockUserRecord, "demoPassword">;

export type CommunityQuestion = {
  id: string;
  year: YearOfStudy;
  text: string;
  createdAt: string;
  askerId: string; // private: never sent to non-reviewers
};

export type CommunityAnswer = {
  id: string;
  questionId: string;
  text: string;
  createdAt: string;
  answererId: string; // private: never sent to non-reviewers
};

export type AuditAction =
  | "question.create"
  | "answer.create"
  | "contribution.submit"
  | "contribution.approve"
  | "contribution.reject"
  | "moderator.invite"
  | "moderator.invite.revoke"
  | "moderator.invite.accept"
  | "moderator.invite.decline";

export type AuditEntry = {
  id: string;
  action: AuditAction;
  userId: string;
  userEmail: string;
  targetId: string;
  excerpt: string;
  createdAt: string;
};

export type ContributionStatus = "pending" | "approved" | "rejected";

export type Contribution = {
  id: string;
  action: "add" | "edit";
  year: YearOfStudy;
  /** Null when the contributor asked for a new section. */
  sectionId: string | null;
  sectionHeading: string;
  sectionKind: SectionKind;
  newSection: boolean;
  itemId: string | null;
  /** The item as it was when the change was submitted (edits only). */
  before: Fields | null;
  proposed: Fields;
  note: string;
  submitterId: string; // private: reviewers only
  status: ContributionStatus;
  reviewerId: string | null; // private: reviewers only
  reviewNote: string;
  createdAt: string;
  reviewedAt: string | null;
};

/** A published change, shown to everyone without any identities. */
export type GuideUpdate = {
  id: string;
  action: "added" | "edited";
  year: YearOfStudy;
  sectionHeading: string;
  newSection: boolean;
  itemLabel: string;
  changes: FieldChange[];
  publishedAt: string;
};

export type InviteStatus = "pending" | "accepted" | "declined" | "revoked";

/** An invitation for an existing account to become a moderator. */
export type ModeratorInvite = {
  id: string;
  /** The invited account's email (lowercase). */
  email: string;
  invitedById: string;
  status: InviteStatus;
  createdAt: string;
  respondedAt: string | null;
};

type Store = {
  moduleEdits?: Record<string, Fields>;
  faqs: Faq[];
  years: Record<YearOfStudy, YearContent>;
  year1ModuleSeed?: YearContent["modules"];
  questions: CommunityQuestion[];
  answers: CommunityAnswer[];
  contributions: Contribution[];
  updates: GuideUpdate[];
  /** When each user last opened Updates. */
  updatesSeenAt: Record<string, string>;
  audit: AuditEntry[];
  /** Roles granted in the app (accepted invitations), overriding the user directory. */
  roleGrants: Record<string, Role>;
  invites: ModeratorInvite[];
};

const emptyYear = (): YearContent => ({ checklist: [], tips: [], modules: [], resources: [], customSections: [] });

function seed(): Store {
  const store: Store = {
    faqs: structuredClone(FAQS),
    years: { 1: structuredClone(YEAR1_CONTENT), 2: structuredClone(YEAR2_CONTENT), 3: emptyYear(), 4: emptyYear() },
    year1ModuleSeed: YEAR1_CONTENT.modules,
    questions: [],
    answers: [],
    contributions: [],
    updates: [],
    updatesSeenAt: {},
    audit: [],
    roleGrants: {},
    invites: [],
  };
  const q1 = addQuestionTo(store, "u-1002", 1, "Is it worth joining a hall CCA in Year 1, or should I focus on settling in first?", "2026-07-24T09:15:00.000Z");
  addAnswerTo(store, "u-3001", q1.id, "Join one you're genuinely interested in. It's a good way to make friends outside TAISP, just don't overcommit before you know your quiz load.", "2026-07-24T12:40:00.000Z");
  addQuestionTo(store, "u-2001", 2, "Any tips for picking a final year project supervisor early?", "2026-07-25T03:05:00.000Z");

  // One pending suggestion so the review queue isn't empty in the demo.
  submitTo(store, "u-1002", {
    action: "edit",
    year: 1,
    sectionId: "checklist",
    itemId: "orientation-bag",
    fields: { ...toFields("checklist", YEAR1_CONTENT.checklist.find((c) => c.id === "orientation-bag")!), detail: "Water bottle, medication, phone and a power bank." },
    note: "Our phones died by day 2 of TTOP.",
    createdAt: "2026-07-23T14:00:00.000Z",
  });
  // A suggestion from the moderator account, to show that reviewers can't
  // approve their own changes.
  submitTo(store, "u-9001", {
    action: "add",
    year: 1,
    sectionId: "tips",
    fields: { title: "Say hi to your seniors", body: "Most of us remember being lost in Year 1. Message the committee if you're stuck on anything." },
    note: "Adding this as a scholar.",
    createdAt: "2026-07-24T08:30:00.000Z",
  });
  return store;
}

const globalForDb = globalThis as unknown as { __taispMockDb?: Store };
const db: Store = (globalForDb.__taispMockDb ??= seed());
// A store kept across dev hot reloads may predate these fields.
db.roleGrants ??= {};
db.invites ??= [];

// Refresh built-in checklist and FAQ entries when the dev server keeps an
// older store, preserving published edits and entries added by scholars.
function refreshGuideEntries<T extends { id: string }>(items: T[], defaults: T[], kind: "checklist" | "faqs") {
  for (const entry of defaults) {
    const index = items.findIndex(({ id }) => id === entry.id);
    if (index < 0) items.push(structuredClone(entry));
    else if (!db.contributions.some((c) => c.sectionKind === kind && c.status === "approved" && c.itemId === entry.id)) {
      items[index] = structuredClone(entry);
    }
  }
}

refreshGuideEntries(db.years[1].checklist, YEAR1_CONTENT.checklist, "checklist");
refreshGuideEntries(db.faqs, FAQS, "faqs");

// Hot reload retains the store. Refresh the curriculum while keeping approved
// edits to retained modules and modules added through Contribute.
if (JSON.stringify(db.year1ModuleSeed) !== JSON.stringify(YEAR1_CONTENT.modules)) {
  const previousSeedIds = new Set(db.year1ModuleSeed?.map((module) => module.id) ?? ["sc1303", "sc1006"]);
  const currentModules = new Map(db.years[1].modules.map((module) => [module.id, module]));
  const editedModuleIds = new Set(db.contributions
    .filter((entry) => entry.year === 1 && (entry.sectionKind === "modules" || (entry.sectionKind === "modulePage" && ["overview", "tools", "preparation"].includes(entry.itemId ?? ""))) && entry.action === "edit" && entry.status === "approved")
    .map((entry) => entry.sectionKind === "modulePage" ? entry.sectionId?.split(":")[2] : entry.itemId));

  const seedModules = YEAR1_CONTENT.modules.map((module) =>
    (editedModuleIds.has(module.id) ? currentModules.get(module.id) : undefined) ?? structuredClone(module)
  );
  const seedIds = new Set(seedModules.map((module) => module.id));
  const contributedModules = db.years[1].modules.filter((module) => !previousSeedIds.has(module.id) && !seedIds.has(module.id));
  db.years[1].modules = [...seedModules, ...contributedModules];
  db.year1ModuleSeed = YEAR1_CONTENT.modules;
}

function toPublicUser(u: MockUserRecord): PublicUser {
  return { id: u.id, name: u.name, email: u.email, year: u.year, role: db.roleGrants[u.id] ?? u.role };
}

function excerpt(text: string) {
  return text.length > 80 ? `${text.slice(0, 77)}...` : text;
}

function emailFor(userId: string) {
  return MOCK_USERS.find((u) => u.id === userId)?.email ?? "unknown";
}

function audit(store: Store, action: AuditAction, userId: string, targetId: string, text: string, createdAt = new Date().toISOString()) {
  store.audit.unshift({ id: randomUUID(), action, userId, userEmail: emailFor(userId), targetId, excerpt: excerpt(text), createdAt });
}

function addQuestionTo(store: Store, userId: string, year: YearOfStudy, text: string, createdAt = new Date().toISOString()) {
  const q: CommunityQuestion = { id: `q-${randomUUID()}`, year, text, createdAt, askerId: userId };
  store.questions.unshift(q);
  audit(store, "question.create", userId, q.id, text, createdAt);
  return q;
}

function addAnswerTo(store: Store, userId: string, questionId: string, text: string, createdAt = new Date().toISOString()) {
  const a: CommunityAnswer = { id: `a-${randomUUID()}`, questionId, text, createdAt, answererId: userId };
  store.answers.push(a);
  audit(store, "answer.create", userId, a.id, text, createdAt);
  return a;
}

// ---- Users ----

export function findUserById(id: string): PublicUser | null {
  const u = MOCK_USERS.find((x) => x.id === id);
  return u ? toPublicUser(u) : null;
}

export function verifyCredentials(email: string, password: string): PublicUser | null {
  const u = MOCK_USERS.find((x) => x.email.toLowerCase() === email.trim().toLowerCase());
  const given = Buffer.from(password);
  const expected = Buffer.from(u?.demoPassword ?? "");
  const ok = u !== undefined && given.length === expected.length && timingSafeEqual(given, expected);
  return ok && u ? toPublicUser(u) : null;
}

// ---- Guide content ----
const practiceUrl = "https://kurumiwalnut.github.io/sc1303-practice/#/";
const practiceSection = moduleSectionId("y1s1", "sc1303");
if (!db.contributions.some((c) => c.sectionId === practiceSection && c.itemId === "resources" && c.proposed.links?.includes(practiceUrl))) {
  const resources = sectionsOf(db, 1).find((s) => s.id === practiceSection)?.items.find((i) => i.id === "resources");
  if (resources) {
    submitTo(db, "u-1002", {
      action: "edit", year: 1, sectionId: practiceSection, itemId: "resources",
      fields: { links: [resources.fields.links, `SC1303 final exam practice\t${practiceUrl}`].filter(Boolean).join("\n") },
      note: "Add a practice site for the SC1303 final exam.",
    });
  }
}

export function getModuleDetails(year: YearOfStudy, semester: string, id: string) {
  const found = findModuleDetails(semester, id);
  const moduleInfo = db.years[year].modules.find((m) => m.id === id);
  if (!moduleInfo || !found || found.plan.year !== year) return undefined;
  const edits = db.moduleEdits?.[moduleSectionId(semester, id)];
  return edits ? displayedDetails(found.details, { ...moduleFields(moduleInfo, found.details), ...edits }) : found.details;
}


function faqsForYear(store: Store, year: YearOfStudy) {
  return store.faqs.filter((f) => f.years.includes(year));
}

function sectionsOf(store: Store, year: YearOfStudy): SectionView[] {
  const content = store.years[year];
  const sections = listSections(content, faqsForYear(store, year));
  const plan = MODULE_PLANS[year];
  for (const semester of plan?.semesters ?? []) {
    for (const [id, details] of Object.entries(plan!.details[semester])) {
      const moduleInfo = content.modules.find((m) => m.id === id);
      if (!moduleInfo || !details) continue;
      const key = moduleSectionId(semester, id);
      const values = { ...moduleFields(moduleInfo, details), ...store.moduleEdits?.[key] };
      sections.push({
        id: key, heading: `${moduleInfo.code} (${semester.toUpperCase()})`, kind: "modulePage",
        items: MODULE_PARTS.map((part) => ({
          id: part.id, label: part.label,
          fields: Object.fromEntries(part.fields.map((field) => [field, values[field]])),
        })),
      });
    }
  }
  return sections;
}

export function getFaqs(): Faq[] {
  return db.faqs;
}

export function getGuide(year: YearOfStudy): YearGuide {
  const content = db.years[year];
  const faqs = faqsForYear(db, year);
  // Years 1 and 2 have seed content; other years appear once a change for them
  // is approved. (Shared FAQs alone don't count, or every year would show.)
  const hasContent = year === 1 || year === 2 || db.updates.some((u) => u.year === year);
  return hasContent ? { year, available: true, faqs, ...structuredClone(content) } : { year, available: false };
}

export function getSections(year: YearOfStudy): SectionView[] {
  return sectionsOf(db, year);
}

// ---- Community ----

export function listQuestions() {
  return db.questions.map((q) => ({ ...q, answers: db.answers.filter((a) => a.questionId === q.id) }));
}

export function getQuestion(id: string) {
  return db.questions.find((q) => q.id === id) ?? null;
}

export function createQuestion(userId: string, year: YearOfStudy, text: string) {
  return addQuestionTo(db, userId, year, text);
}

export function createAnswer(userId: string, questionId: string, text: string) {
  return addAnswerTo(db, userId, questionId, text);
}

// ---- Contributions ----

export type ContributionInput = {
  action: "add" | "edit";
  year: YearOfStudy;
  sectionId?: string | null;
  newSectionHeading?: string | null;
  itemId?: string | null;
  fields: unknown;
  baseline?: unknown;
  note?: string;
  createdAt?: string;
};

function submitTo(store: Store, userId: string, input: ContributionInput): { contribution: Contribution } | { error: string } {
  const sections = sectionsOf(store, input.year);
  const note = (input.note ?? "").trim();
  if (note.length > MAX_NOTE_LENGTH) return { error: `Keep the note under ${MAX_NOTE_LENGTH} characters.` };

  let sectionId: string | null = null;
  let heading: string;
  let kind: SectionKind;
  let newSection = false;
  let itemId: string | null = null;
  let before: Fields | null = null;

  const requestedHeading = (input.newSectionHeading ?? "").trim();
  if (input.action === "add" && requestedHeading) {
    if (requestedHeading.length > MAX_HEADING_LENGTH) return { error: `Keep the section heading under ${MAX_HEADING_LENGTH} characters.` };
    const existing = sections.find((s) => s.heading.toLowerCase() === requestedHeading.toLowerCase());
    if (existing) return { error: `"${existing.heading}" already exists. Choose it from the section list instead.` };
    heading = requestedHeading;
    kind = "custom";
    newSection = true;
  } else {
    const section = sections.find((s) => s.id === input.sectionId);
    if (!section) return { error: "Choose a section." };
    if (section.kind === "modulePage" && input.action !== "edit") return { error: "Choose a module section to edit." };
    sectionId = section.id;
    heading = section.heading;
    kind = section.kind;
    if (input.action === "edit") {
      const item = section.items.find((i) => i.id === input.itemId);
      if (!item) return { error: "Choose the item to change." };
      itemId = item.id;
      before = item.fields;
    }
  }

  // For edits, fields left out keep their current value.
  const raw = before && input.fields && typeof input.fields === "object" ? { ...before, ...(input.fields as Fields) } : input.fields;
  const result = normaliseFields(kind, raw);
  if ("error" in result) return result;
  if (kind === "modulePage" && before) {
    const part = MODULE_PARTS.find((p) => p.id === itemId)!;
    result.fields = Object.fromEntries(part.fields.map((key) => [key, result.fields[key]]));
    result.fields.title = part.label;
    if (input.baseline !== undefined && (!input.baseline || typeof input.baseline !== "object" ||
      part.fields.some((key) => Reflect.get(input.baseline as object, key) !== before[key]))) return { error: "This section has changed. Reload the form to see its latest version." };
    const error = validateModuleFields(part.id, result.fields);
    if (error) return { error };
  }
  if (before && computeDiff(kind, before, result.fields).length === 0) return { error: "You haven't changed anything yet." };

  const contribution: Contribution = {
    id: `c-${randomUUID()}`,
    action: input.action,
    year: input.year,
    sectionId,
    sectionHeading: heading,
    sectionKind: kind,
    newSection,
    itemId,
    before,
    proposed: result.fields,
    note,
    submitterId: userId,
    status: "pending",
    reviewerId: null,
    reviewNote: "",
    createdAt: input.createdAt ?? new Date().toISOString(),
    reviewedAt: null,
  };
  store.contributions.unshift(contribution);
  audit(store, "contribution.submit", userId, contribution.id, `${heading}: ${itemLabel(kind, result.fields)}`, contribution.createdAt);
  return { contribution };
}

export function submitContribution(userId: string, input: ContributionInput) {
  return submitTo(db, userId, input);
}

export function listContributionsBy(userId: string) {
  return db.contributions.filter((c) => c.submitterId === userId);
}

/** Pending contributions this reviewer can act on (not their own). */
export function countPendingContributions(reviewerId: string) {
  return db.contributions.filter((c) => c.status === "pending" && canReviewContribution(reviewerId, c.submitterId)).length;
}

/** The item's fields right now, or null if it no longer exists. */
function currentFields(c: Contribution): Fields | null {
  if (c.action !== "edit" || !c.sectionId) return null;
  const section = sectionsOf(db, c.year).find((s) => s.id === c.sectionId);
  return section?.items.find((i) => i.id === c.itemId)?.fields ?? null;
}

/** Reviewer view: includes who submitted it and the diff against the live content. */
export function listContributionsForReview(reviewerId: string) {
  return db.contributions.map((c) => {
    const current = currentFields(c);
    const base = c.action === "edit" ? (c.status === "pending" ? current : c.before) : null;
    return {
      ...c,
      submitter: findUserById(c.submitterId),
      reviewer: c.reviewerId ? findUserById(c.reviewerId) : null,
      itemLabel: itemLabel(c.sectionKind, c.proposed),
      changes: computeDiff(c.sectionKind, base, c.proposed),
      /** The item was edited by someone else after this was submitted. */
      stale: c.status === "pending" && c.action === "edit" && current !== null && computeDiff(c.sectionKind, c.before, current).length > 0,
      /** The item or section was removed, so the change can't be applied. */
      missing: c.status === "pending" && c.action === "edit" && current === null,
      /** Submitted by this reviewer, so someone else has to review it. */
      ownSubmission: !canReviewContribution(reviewerId, c.submitterId),
    };
  });
}

function applyContribution(store: Store, c: Contribution): { update: GuideUpdate | null } | { error: string } {
  const year = store.years[c.year];
  const kind = c.sectionKind;
  let before: Fields | null = null;
  let heading = c.sectionHeading;
  let newSection = false;

  if (kind === "modulePage") {
    before = currentFields(c);
    if (!before || !c.sectionId) return { error: "This module section is no longer available." };
    if (computeDiff(kind, c.before, before).length) return { error: "This section has changed. Request a fresh suggestion against the current version." };
    const changes = computeDiff(kind, before, c.proposed);
    const moduleInfo = year.modules.find((m) => m.id === c.sectionId!.split(":")[2])!;
    const edits = (store.moduleEdits ??= {});
    const overrides = (edits[c.sectionId] ??= {});
    for (const { field, after } of changes) {
      if (field === "summary") moduleInfo.summary = after;
      else if (field === "tools" || field === "prep") moduleInfo[field] = after ? after.split("\n") : [];
      else overrides[field] = after;
    }
  } else if (c.action === "add") {
    const id = `${kind}-${randomUUID().slice(0, 8)}`;
    if (c.newSection) {
      // Reuse a section with the same heading if one was approved meanwhile.
      let section = year.customSections.find((s) => s.heading.toLowerCase() === c.sectionHeading.toLowerCase());
      if (!section) {
        section = { id: `sec-${randomUUID().slice(0, 8)}`, heading: c.sectionHeading, items: [] };
        year.customSections.push(section);
        newSection = true;
      }
      heading = section.heading;
      section.items.push(fromFields("custom", c.proposed, id, c.year) as never);
    } else if (kind === "faqs") {
      store.faqs.push(fromFields(kind, c.proposed, id, c.year) as Faq);
    } else if (kind === "custom") {
      const section = year.customSections.find((s) => s.id === c.sectionId);
      if (!section) return { error: "That section no longer exists." };
      section.items.push(fromFields(kind, c.proposed, id, c.year) as never);
    } else {
      (year[kind] as unknown[]).push(fromFields(kind, c.proposed, id, c.year));
    }
  } else {
    before = currentFields(c);
    if (!before) return { error: "The item no longer exists, so this change can't be applied." };
    const list: { id: string }[] =
      kind === "faqs" ? store.faqs : kind === "custom" ? year.customSections.find((s) => s.id === c.sectionId)!.items : (year[kind] as { id: string }[]);
    const index = list.findIndex((i) => i.id === c.itemId);
    list[index] = fromFields(kind, c.proposed, c.itemId!, c.year, list[index] as never);
  }

  const changes = computeDiff(kind, before, c.proposed);
  if (changes.length === 0) return { update: null };
  const update: GuideUpdate = {
    id: `up-${randomUUID()}`,
    action: c.action === "add" ? "added" : "edited",
    year: c.year,
    sectionHeading: heading,
    newSection,
    itemLabel: itemLabel(kind, c.proposed),
    changes,
    publishedAt: new Date().toISOString(),
  };
  store.updates.unshift(update);
  return { update };
}

export function reviewContribution(reviewerId: string, id: string, decision: "approve" | "reject", reviewNote: string) {
  const c = db.contributions.find((x) => x.id === id);
  if (!c) return { error: "Contribution not found.", status: 404 } as const;
  if (c.status !== "pending") return { error: "This contribution has already been reviewed.", status: 409 } as const;
  if (!canReviewContribution(reviewerId, c.submitterId)) {
    return { error: "You can't review your own contribution. Another moderator or the TAISP Office has to review it.", status: 403 } as const;
  }
  if (reviewNote.length > MAX_NOTE_LENGTH) return { error: `Keep the note under ${MAX_NOTE_LENGTH} characters.`, status: 400 } as const;

  if (decision === "approve") {
    const result = applyContribution(db, c);
    if ("error" in result) return { error: result.error, status: 409 } as const;
  }
  c.status = decision === "approve" ? "approved" : "rejected";
  c.reviewerId = reviewerId;
  c.reviewNote = reviewNote;
  c.reviewedAt = new Date().toISOString();
  audit(db, decision === "approve" ? "contribution.approve" : "contribution.reject", reviewerId, c.id, `${c.sectionHeading}: ${itemLabel(c.sectionKind, c.proposed)}`);
  return { contribution: c } as const;
}

// ---- Updates & notifications ----

export function listUpdates(userId: string) {
  const seenAt = db.updatesSeenAt[userId] ?? "";
  return db.updates.map((u) => ({ ...u, unread: u.publishedAt > seenAt }));
}

export function countUnreadUpdates(userId: string) {
  const seenAt = db.updatesSeenAt[userId] ?? "";
  return db.updates.filter((u) => u.publishedAt > seenAt).length;
}

export function markUpdatesSeen(userId: string) {
  db.updatesSeenAt[userId] = new Date().toISOString();
}

// ---- Moderators & invitations ----

/** Everyone with moderator or TAISP Office access. */
export function listModerators(): PublicUser[] {
  return MOCK_USERS.map(toPublicUser).filter((u) => isReviewer(u.role));
}

/** Reviewer view of all invitations, with who invited whom. */
export function listInvites() {
  return db.invites.map((i) => {
    const invitee = MOCK_USERS.find((u) => u.email.toLowerCase() === i.email);
    return { ...i, invitee: invitee ? toPublicUser(invitee) : null, invitedBy: findUserById(i.invitedById) };
  });
}

export function createInvite(inviterId: string, rawEmail: string) {
  const email = rawEmail.trim().toLowerCase();
  const record = MOCK_USERS.find((u) => u.email.toLowerCase() === email);
  // Invitations attach to an existing TAISP account, which is what gets the role.
  if (!record) return { error: "No TAISP account uses that email. Check the spelling.", status: 404 } as const;
  const invitee = toPublicUser(record);
  if (invitee.id === inviterId) return { error: "You already have moderator access.", status: 409 } as const;
  if (isReviewer(invitee.role)) {
    return { error: `${invitee.name} already has ${invitee.role === "office" ? "TAISP Office" : "moderator"} access.`, status: 409 } as const;
  }
  if (db.invites.some((i) => i.email === email && i.status === "pending")) {
    return { error: `${invitee.name} already has a pending invitation.`, status: 409 } as const;
  }

  const invite: ModeratorInvite = {
    id: `inv-${randomUUID()}`,
    email,
    invitedById: inviterId,
    status: "pending",
    createdAt: new Date().toISOString(),
    respondedAt: null,
  };
  db.invites.unshift(invite);
  audit(db, "moderator.invite", inviterId, invite.id, `Invited ${email}`);
  return { invite } as const;
}

export function revokeInvite(reviewerId: string, id: string) {
  const invite = db.invites.find((i) => i.id === id);
  if (!invite) return { error: "Invitation not found.", status: 404 } as const;
  if (invite.status !== "pending") return { error: "This invitation has already been answered or withdrawn.", status: 409 } as const;
  invite.status = "revoked";
  invite.respondedAt = new Date().toISOString();
  audit(db, "moderator.invite.revoke", reviewerId, invite.id, `Withdrew invitation for ${invite.email}`);
  return { invite } as const;
}

/** Pending invitations for this account. */
export function listMyInvites(userId: string) {
  const user = findUserById(userId);
  if (!user) return [];
  return db.invites
    .filter((i) => i.status === "pending" && i.email === user.email.toLowerCase())
    .map((i) => ({ id: i.id, createdAt: i.createdAt, invitedBy: findUserById(i.invitedById)?.name ?? "A moderator" }));
}

export function respondToInvite(userId: string, id: string, decision: "accept" | "decline") {
  const user = findUserById(userId);
  const invite = db.invites.find((i) => i.id === id);
  // Only the invited account can answer; don't reveal other people's invitations.
  if (!user || !invite || invite.email !== user.email.toLowerCase()) return { error: "Invitation not found.", status: 404 } as const;
  if (invite.status !== "pending") return { error: "This invitation has already been answered or withdrawn.", status: 409 } as const;

  invite.status = decision === "accept" ? "accepted" : "declined";
  invite.respondedAt = new Date().toISOString();
  if (decision === "accept" && !isReviewer(user.role)) db.roleGrants[user.id] = "moderator";
  audit(
    db,
    decision === "accept" ? "moderator.invite.accept" : "moderator.invite.decline",
    userId,
    invite.id,
    `${decision === "accept" ? "Accepted" : "Declined"} moderator invitation`,
  );
  return { invite } as const;
}

// ---- Audit log (reviewers only) ----

export function listAudit() {
  return [...db.audit];
}
