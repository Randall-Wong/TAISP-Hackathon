# TAISP Interactive Guide

An interactive guide for TAISP scholars of all years: a year-by-year dashboard,
FAQs, senior tips, and a TAISP Bot that answers from the FAQs or posts the
question anonymously to a community board.

Built with Next.js 16 (App Router, TypeScript, Cache Components) and Tailwind CSS 4.
Deployed on Vercel (project `taisp-interactive-guide`).

> **Prototype:** all data is mock data held in server memory. See
> [HANDOFF.md](HANDOFF.md) for what's mocked and what a real backend needs.

## Getting started

Requires Node.js 20+.

```bash
npm install
cp .env.example .env.local   # optional locally: a dev-only secret is used if unset
npm run dev
```

Open http://localhost:3000 and sign in with a demo account
(password `taisp-demo-2026` for all):

| Email | Year | Role |
| --- | --- | --- |
| alex.tan@e.ntu.edu.sg | 1 | Scholar |
| jordan.lim@e.ntu.edu.sg | 1 | Scholar |
| sam.wee@e.ntu.edu.sg | 2 | Scholar |
| priya.raman@e.ntu.edu.sg | 3 | Scholar |
| taisp.committee@e.ntu.edu.sg | 4 | Moderator (reviews contributions, sees the audit log) |
| taisp.office@ntu.edu.sg | – | TAISP Office (reviews contributions, sees the audit log) |

On Windows PowerShell, if `npm`/`vercel` scripts are blocked, use `npm.cmd` / `vercel.cmd`.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build (also type-checks) |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm test` | Unit tests (Node's built-in test runner) |

## Environment variables

| Name | Required | Purpose |
| --- | --- | --- |
| `SESSION_SECRET` | In production | Signs session cookies (32+ characters). Set it in Vercel → Project → Settings → Environment Variables. |

## Features

- **Sign-in:** NTU email (`@e.ntu.edu.sg` / `@ntu.edu.sg`) and password, checked against the mock user database. Sessions are signed, HttpOnly cookies.
- **Dashboard:** Year 1–4 tabs. Year 1 has a preparation checklist (progress saved in the browser), Semester 1 module notes, senior tips, searchable FAQs, recommended courses and reading, plus any sections added through Contribute. Years 2–4 show "coming soon" until a contribution for that year is approved.
- **TAISP Bot** (`/ask`): pick your year and ask a question. Keyword matches against the FAQs are suggested; if none match (or they didn't help), the question is posted anonymously to the community board.
- **Community board** (`/community`): anonymous questions and answers, filterable by year.
- **Contribute** (`/contribute`): add information to a section (or create a new section), or change an existing item. Changes go to reviewers first; contributors can track the status of their submissions.
- **Review** (`/review`, moderators and TAISP Office): pending contributions with the submitter's identity and a before/after comparison against the live guide. Approving publishes the change.
- **Updates** (`/updates`): every approved change, showing what changed and where, without the contributor's name. Unread updates show as a count on the nav tab.
- **Audit log** (`/admin/audit`, moderators and TAISP Office): records who asked, answered, contributed and reviewed what, so abuse can be traced.

## Project structure

```
src/
  app/
    (app)/            signed-in pages: / (dashboard), /ask, /community, /contribute,
                      /updates, /review, /admin/audit
    login/            sign-in page
    api/              mock backend (route handlers)
  components/         client UI components
  data/               content and mock data (FAQs, Year 1 guide, demo users)
  lib/                session tokens, FAQ matcher, content schema (editable fields,
                      validation, diffs), mock database, auth and role helpers
  proxy.ts            redirects signed-out visitors to /login
tests/                unit tests for the FAQ matcher, session tokens and content schema
```

## API (mock)

All routes except login/logout need a session cookie.

| Method | Route | Purpose |
| --- | --- | --- |
| POST | `/api/auth/login` | `{ email, password }` → sets session cookie |
| POST | `/api/auth/logout` | Clears session cookie |
| GET | `/api/auth/me` | Current user |
| GET | `/api/guide/[year]` | Guide content for a year (`available: false` until a year has content) |
| POST | `/api/chat` | `{ year, question, postToCommunity? }` → `faq_matches` or `posted_to_community` |
| GET | `/api/community/questions` | Anonymous board (no user ids) |
| POST | `/api/community/questions/[id]/answers` | `{ text }` → anonymous answer |
| GET | `/api/contributions/sections?year=` | Sections and items of a year as editable fields |
| GET | `/api/contributions` | Your own submissions and their status |
| POST | `/api/contributions` | `{ action: "add" | "edit", year, sectionId | newSectionHeading, itemId?, fields, note? }` |
| GET | `/api/review/contributions` | Reviewers only: all contributions, with submitter and diff |
| POST | `/api/review/contributions/[id]` | Reviewers only: `{ decision: "approve" | "reject", note? }` |
| GET | `/api/updates` | Approved changes (no identities), with `unread` flags |
| POST | `/api/updates/seen` | Marks updates as read |
| GET | `/api/badges` | Nav counts: unread updates, pending reviews |
| GET | `/api/admin/audit-log` | Reviewers only: who did what |
