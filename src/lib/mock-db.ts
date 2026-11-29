import "server-only";
import { randomUUID, timingSafeEqual } from "node:crypto";
import { MOCK_USERS, type MockUserRecord } from "@/data/mock-users";
import type { YearOfStudy } from "@/data/types";

// MOCK database. Data lives in server memory, so it resets when the server
// restarts, and on Vercel each serverless instance has its own copy. Replace
// with a real database before launch (see HANDOFF.md).

export type PublicUser = Omit<MockUserRecord, "demoPassword">;

export type CommunityQuestion = {
  id: string;
  year: YearOfStudy;
  text: string;
  createdAt: string;
  askerId: string; // private: never sent to non-moderators
};

export type CommunityAnswer = {
  id: string;
  questionId: string;
  text: string;
  createdAt: string;
  answererId: string; // private: never sent to non-moderators
};

export type AuditEntry = {
  id: string;
  action: "question.create" | "answer.create";
  userId: string;
  userEmail: string;
  targetId: string;
  excerpt: string;
  createdAt: string;
};

type Store = {
  questions: CommunityQuestion[];
  answers: CommunityAnswer[];
  audit: AuditEntry[];
};

function seed(): Store {
  const store: Store = { questions: [], answers: [], audit: [] };
  const q1 = addQuestionTo(store, "u-1002", 1, "Is it worth joining a hall CCA in Year 1, or should I focus on settling in first?", "2026-07-24T09:15:00.000Z");
  addAnswerTo(store, "u-3001", q1.id, "Join one you're genuinely interested in. It's a good way to make friends outside TAISP, just don't overcommit before you know your quiz load.", "2026-07-24T12:40:00.000Z");
  addQuestionTo(store, "u-2001", 2, "Any tips for picking a final year project supervisor early?", "2026-07-25T03:05:00.000Z");
  return store;
}

const globalForDb = globalThis as unknown as { __taispMockDb?: Store };
const db: Store = (globalForDb.__taispMockDb ??= seed());

function toPublicUser(u: MockUserRecord): PublicUser {
  return { id: u.id, name: u.name, email: u.email, year: u.year, role: u.role };
}

function excerpt(text: string) {
  return text.length > 80 ? `${text.slice(0, 77)}...` : text;
}

function emailFor(userId: string) {
  return MOCK_USERS.find((u) => u.id === userId)?.email ?? "unknown";
}

function addQuestionTo(store: Store, userId: string, year: YearOfStudy, text: string, createdAt = new Date().toISOString()) {
  const q: CommunityQuestion = { id: `q-${randomUUID()}`, year, text, createdAt, askerId: userId };
  store.questions.unshift(q);
  store.audit.unshift({ id: randomUUID(), action: "question.create", userId, userEmail: emailFor(userId), targetId: q.id, excerpt: excerpt(text), createdAt });
  return q;
}

function addAnswerTo(store: Store, userId: string, questionId: string, text: string, createdAt = new Date().toISOString()) {
  const a: CommunityAnswer = { id: `a-${randomUUID()}`, questionId, text, createdAt, answererId: userId };
  store.answers.push(a);
  store.audit.unshift({ id: randomUUID(), action: "answer.create", userId, userEmail: emailFor(userId), targetId: a.id, excerpt: excerpt(text), createdAt });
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

// ---- Audit log (moderators only) ----

export function listAudit() {
  return [...db.audit];
}
