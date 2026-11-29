# Handoff notes

Record incomplete work and integration requirements here. Newest first.

## 2026-11-29: Contribute, Review and Updates (branch `feat/taisp-guide-mvp`)

**How it works:** guide content now lives in the mock database (seeded from
`src/data/`), so approved contributions can change it. `src/lib/content-schema.ts`
defines the editable fields for each section kind (checklist, FAQs, tips,
modules, resources, contributed sections), validation (links must be http/https),
conversion between items and form fields, and the field-by-field diff used in
the Contribute preview, the Review queue and Updates.

**Roles:** new `office` role (TAISP Office) alongside `moderator`; both are
"reviewers" (`src/lib/roles.ts`) and can review contributions and see the
audit log. Staff accounts can have no year of study (`year: null`).

**Privacy:** reviewers see who submitted each change. `/api/updates` and the
contributor's own `/api/contributions` view contain no submitter or reviewer
identities. Every submit, approve and reject is in the audit log.

**API change:** `/api/guide/[year]` now includes `customSections`, and Years 2–4
switch to `available: true` once a change for that year is approved.

**Known limitations:**
- Same in-memory caveat as below, now worse: an approval on one Vercel
  instance may not show on another until the data moves to a real database.
- No deleting items or sections, and no renaming contributed sections.
- Editing an FAQ changes it in every year it appears in (FAQs are shared).
- If an item changes after a contribution is submitted, reviewers get a
  warning and the comparison is against the current version; approving
  overwrites it.

**Vercel:** the project's Framework Preset was changed to Next.js in the
Vercel dashboard (Settings → Build and Deployment). It isn't in the repo.

## 2026-11-29: Prototype app with mock data (branch `feat/taisp-guide-mvp`)

**Decision:** Next.js 16 + Tailwind CSS 4, approved by Randall. Next 16 renames
Middleware to Proxy (`src/proxy.ts`), and Cache Components is on, so pages are
static shells and data comes from client-side calls to `/api/*`. Next's bundled
docs are in `node_modules/next/dist/docs/`.

**Heads-up:** `next dev` appends a "Next.js agent rules" block to `AGENTS.md`.
That's expected; commit it or discard it, but keep the shared rules above it.

### What's mocked and needs a real backend

- **Users / sign-in** (`src/data/mock-users.ts`, `src/lib/mock-db.ts`): demo
  accounts with one shared demo password, which is shown on the login page.
  For production, use NTU's SSO (e.g. Microsoft Entra ID) instead of collecting
  NTU passwords, then look the user up in the scholar database.
- **Community questions, answers and audit log** (`src/lib/mock-db.ts`): kept
  in server memory. Lost on restart, and on Vercel each serverless instance
  has its own copy, so posts may "disappear" between requests. Needs a
  database (e.g. Postgres via the Vercel Marketplace). Keep the API response
  shapes in `src/app/api/` so the UI doesn't change.
- **Checklist progress**: saved in the browser's localStorage only.
- **Guide content** (`src/data/`): static TypeScript files. Could move to a CMS
  or database later.

### Content to verify

- Semester 1 modules (SC1303, SC1006) come from the welcome pack; their
  semester placement isn't confirmed. They're flagged in the UI.
- Years 2–4 have no content yet (intentionally left for later).

### Deployment

- Set `SESSION_SECRET` (32+ chars) in Vercel for Production and Preview
  before deploying, or every page returns an error.

### Not done yet

- Moderation actions (hiding posts, banning users), rate limiting, reporting
  a post.
- The chatbot is keyword matching only, with no LLM.
