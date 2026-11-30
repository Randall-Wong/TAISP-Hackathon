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
(password `taisp-demo-2026` for all). Scholars sign in at `/login`;
moderators and the TAISP Office sign in at `/login/moderator`.

| Email | Year | Role | Sign-in pages |
| --- | --- | --- | --- |
| alex.tan@e.ntu.edu.sg | 1 | Scholar | Scholar |
| jordan.lim@e.ntu.edu.sg | 1 | Scholar | Scholar |
| sam.wee@e.ntu.edu.sg | 2 | Scholar | Scholar |
| sam.lee@e.ntu.edu.sg | 2 | Scholar | Scholar |
| priya.raman@e.ntu.edu.sg | 3 | Scholar | Scholar |
| taisp.committee@e.ntu.edu.sg | 4 | Moderator | Both (same password) |
| taisp.office@ntu.edu.sg | – | TAISP Office | Moderator only |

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

- **Sign-in:** separate scholar (`/login`) and moderator (`/login/moderator`) pages, both using the NTU email (`@e.ntu.edu.sg` / `@ntu.edu.sg`) and password from the mock user database. A moderator who is also a scholar uses the same credentials on both; moderator tools (Review, Moderators, Audit log) only appear after the moderator sign-in. Sessions are signed, HttpOnly cookies that record which page was used.
- **Dashboard:** Year 1–4 tabs. Year 1 has a preparation checklist (progress saved in the browser), Semester 1 module notes, senior tips, searchable FAQs, recommended courses and reading, plus any sections added through Contribute. Year 2 has the same module cards and Major/Semester filters as Year 1, each linking to a module page, following the AY2025-26 TAISP curricula for CSC, DSAI and AISC, plus a URECA section with key deliverable deadlines and a searchable directory of CCDS professors and their emails. Years 3–4 show "coming soon" until a contribution for that year is approved.
- **Module pages** (`/modules/[semester]/[id]`): overview, tools, preparation, assessment breakdown, seniors' comments and resource links for a Year 1 or Year 2 module, with a "Suggest an edit" link into Contribute.
- **TAISP Bot** (`/ask`): pick your year and ask a question. Keyword matches against the FAQs are suggested; if none match (or they didn't help), the question is posted anonymously to the community board.
- **Community board** (`/community`): anonymous questions and answers, filterable by year.
- **Contribute** (`/contribute`): add information to a section (or create a new section), or change an existing item. Module pages can be edited one part at a time (Overview, Tools, Preparation, Assessment, Seniors' comments, Module resources); if the module changed after the form was opened, the edit is refused and the form asks you to reload. Changes go to reviewers first; contributors can track the status of their submissions.
- **Review** (`/review`, moderator sign-in): pending contributions with the submitter's identity and a before/after comparison against the live guide. Approving publishes the change. Reviewers can't approve or reject their own contributions; another moderator or the TAISP Office has to.
- **Moderators** (`/moderators`, moderator sign-in): lists moderators and invitations. Invite an existing TAISP account by NTU email; the invitee sees a banner in the app, accepts or declines, then uses the moderator sign-in. Pending invitations can be withdrawn.
- **Updates** (`/updates`): every approved change, showing what changed and where, without the contributor's name. Unread updates show as a count on the nav tab.
- **Audit log** (`/admin/audit`, moderator sign-in): records who asked, answered, contributed, reviewed and invited moderators, so abuse can be traced.

## Project structure

```
src/
  app/
    (app)/            signed-in pages: / (dashboard), /ask, /community, /contribute,
                      /updates, /review, /moderators, /admin/audit,
                      /modules/[semester]/[id] (module pages)
    login/            scholar sign-in; login/moderator/ is the moderator sign-in
    api/              mock backend (route handlers)
  components/         client UI components
  data/               content and mock data (FAQs, Year 1 and Year 2 guides, module
                      plans and details, CCDS faculty directory, demo users)
  lib/                session tokens, FAQ matcher, content schema (editable fields,
                      validation, diffs), module-page sections, mock database,
                      auth and role helpers
  proxy.ts            redirects signed-out visitors to /login
tests/                unit tests for the FAQ matcher, session tokens, sign-in rules, content schema
                      and study-plan data
```

## API (mock)

All routes except login/logout need a session cookie. "Reviewers only" means a moderator or TAISP Office account signed in through the moderator sign-in.

| Method | Route | Purpose |
| --- | --- | --- |
| POST | `/api/auth/login` | `{ email, password, view? }` (`view`: `"scholar"` default, or `"moderator"`) → sets session cookie |
| POST | `/api/auth/logout` | Clears session cookie |
| GET | `/api/auth/me` | Current user: `role` is the role for this session (`"scholar"` in the scholar view), plus `accountRole` and `view` |
| GET | `/api/guide/[year]` | Guide content for a year (`available: false` until a year has content); add `?semester=&module=` to also get that module's `details` |
| POST | `/api/chat` | `{ year, question, postToCommunity? }` → `faq_matches` or `posted_to_community` |
| GET | `/api/community/questions` | Anonymous board (no user ids) |
| POST | `/api/community/questions/[id]/answers` | `{ text }` → anonymous answer |
| GET | `/api/contributions/sections?year=` | Sections and items of a year as editable fields |
| GET | `/api/contributions` | Your own submissions and their status |
| POST | `/api/contributions` | `{ action: "add" | "edit", year, sectionId | newSectionHeading, itemId?, fields, note?, baseline? }`; `baseline` (module-page edits) is the field values the form started from, used to reject stale edits |
| GET | `/api/review/contributions` | Reviewers only: all contributions, with submitter, diff and `ownSubmission` |
| POST | `/api/review/contributions/[id]` | Reviewers only: `{ decision: "approve" | "reject", note? }`; 403 for your own contribution |
| GET | `/api/updates` | Approved changes (no identities), with `unread` flags |
| POST | `/api/updates/seen` | Marks updates as read |
| GET | `/api/badges` | Nav counts: unread updates, pending reviews (excluding your own), pending invitations |
| GET | `/api/moderators` | Reviewers only: moderators and all invitations |
| POST | `/api/moderators/invites` | Reviewers only: `{ email }` → invites an existing account |
| DELETE | `/api/moderators/invites/[id]` | Reviewers only: withdraws a pending invitation |
| GET | `/api/invites` | Your pending moderator invitations |
| POST | `/api/invites/[id]` | `{ decision: "accept" | "decline" }` for your own invitation |
| GET | `/api/admin/audit-log` | Reviewers only: who did what |
