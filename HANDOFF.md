# Handoff notes

Record incomplete work and integration requirements here. Newest first.

## 2026-11-29: Year 2 guide (branch `taisp-guide-mvp-Y2-features`)

**What's there:** Year 2 now has seed content (`src/data/year2.ts`), so its
tab is available without an approved contribution (`getGuide` treats Years 1
and 2 as seeded).
- **Modules:** same design as Year 1 (cards with Major and Semester filters,
  each linking to `/modules/<semester>/<id>`). Placement per major follows
  the AY2025-26 TAISP curricula for CSC, DSAI and AISC (the cohort in Year 2
  during AY2026/27); summaries and links come from NTUMods. Majors take some
  modules in different semesters (e.g. CC0007 is Y2S1 for CSC/DSAI, Y2S2 for
  AISC), so a module can have a card in each semester. Deliberate deviation
  from the AISC PDF: SC2301/SC2302 are placed in Y2S1 and SC2300 in Y2S2 for
  all majors, matching NTUMods' AY2026/27 offerings. Ethical AI and AI for
  Society have no course code in the plan yet ("SCxxxx").
- **URECA:** key deliverable deadlines from the NTU URECA "Current Students"
  page, as a seeded section (contributed-section shape, so it's editable
  through Contribute). The dates recur yearly; the page was read through a
  summary, so they're worth re-checking against the live page.
- **CCDS professors:** 121 faculty with emails, research keywords and profile
  links, parsed from the NTU "Faculty at CCDS" page into
  `src/data/ccds-faculty.ts`. Shown as a searchable list inside the URECA
  section. 7 entries list a school other than CCDS (joint appointments) and
  show it under their name.

**Module plans:** `src/data/module-plans.ts` maps each year to its study plan
(`MODULE_PLANS`: semester keys and per-semester details, reusing Year 1's
`Year1ModuleDetails` shape, which gains the "CSL" course type). The dashboard
Modules card and the module page route (`/modules/[semester]/[id]`) read
from it, so Year 1 and Year 2 share one implementation; adding Year 3 means
adding its data and one entry there. `ModuleDetails` now takes the year and
fetches `/api/guide/<year>`. No API or `ModuleInfo` changes.

**Known limitations:**
- Study-plan details (majors, AU, assessment, links) aren't editable through
  Contribute; a module added through Contribute shows under "Other modules".
- Assessment breakdowns exist only for SC2301 and SC2006 so far.
- Year 2 data is reloaded only on a dev server restart (Year 1 has a
  hot-reload refresh in `mock-db.ts`; Year 2 doesn't).
- `tests/module-plans.test.mts` mirrors `MODULE_PLANS` rather than importing
  it, because the Node test runner can't resolve extensionless value imports.
- The CCDS directory is a static file imported by the dashboard, not part of
  the guide API, so it can't be edited through Contribute. Update it by
  re-parsing the faculty page.
- Not yet added: the module resources from the shared OneDrive folder (needs
  NTU sign-in) and the WIS URECA supervisor list (needs a WIS session).
- Contributed sections no longer show the "Added by TAISP contributors."
  subtitle, since seeded sections use the same component.
- `next dev` (Next.js 16) appends a "nextjs-agent-rules" block to AGENTS.md
  on startup. It's committed so the tree stays clean; set
  `agentRules: false` in `next.config.ts` to stop it.

## 2026-11-29: Moderator sign-in, invitations, no self-review (branch `feat/taisp-guide-mvp`)

**Sign-in views:** `/login` (scholars) and `/login/moderator` (moderators and
TAISP Office) are separate pages that post to the same `/api/auth/login` with
`view: "scholar" | "moderator"`. Credentials are the same for both. The session
cookie now records the view, and `getUserFromRequest` returns `role` as the
role for this session (always `"scholar"` in the scholar view), plus
`accountRole` and `view`. So the existing `isReviewer(user.role)` checks
automatically deny moderator tools in the scholar view. Rules are in
`src/lib/roles.ts` (`signInError`, `effectiveRole`, `canReviewContribution`).
Staff accounts with no year (TAISP Office) can only use the moderator sign-in.
A "Switch to … view" link signs you out and opens the other sign-in page.

**Breaking:** session cookies from before this change are rejected, so
everyone has to sign in again once.

**Invitations:** reviewers (moderator or Office, in the moderator view) can
invite an existing TAISP account by email from `/moderators`. The invitee sees
a banner in either view and accepts or declines; accepting gives the account
the `moderator` role (stored as a role grant in the mock DB) and they then use
the moderator sign-in. Invites can be withdrawn while pending. Invite, accept,
decline and withdraw are in the audit log.

**No self-review:** reviewers can't approve or reject contributions they
submitted (API returns 403; the Review card explains why). Their own pending
items don't count towards their Review badge. The seed data includes one
pending tip from `taisp.committee` to demo this.

**API changes (additive):** `view` on login; `accountRole`/`view` on
`/api/auth/me`; `pendingInvites` on `/api/badges`; `ownSubmission` on review
items; new `/api/moderators`, `/api/moderators/invites[/id]`, `/api/invites[/id]`.

**Known limitations / for a real backend:**
- No email is sent: the invitee only sees the invite in the app. A real version
  would email them (e.g. via Resend) with a link.
- Invites only work for accounts that already exist in the user directory.
- There's no way to remove a moderator yet.
- Role grants are in memory like everything else, so on Vercel an accepted
  invite may not apply on every instance until there's a real database.
- With SSO, the "view" would become a choice after sign-in rather than two
  password forms.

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
