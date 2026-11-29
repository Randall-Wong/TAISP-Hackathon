# Handoff notes

Record incomplete work and integration requirements here. Newest first.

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
