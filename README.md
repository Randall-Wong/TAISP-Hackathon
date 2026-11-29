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
| taisp.committee@e.ntu.edu.sg | 4 | Moderator (can see the audit log) |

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
- **Dashboard:** Year 1–4 tabs. Year 1 has a preparation checklist (progress saved in the browser), Semester 1 module notes, senior tips, searchable FAQs, and recommended courses and reading. Years 2–4 show "coming soon".
- **TAISP Bot** (`/ask`): pick your year and ask a question. Keyword matches against the FAQs are suggested; if none match (or they didn't help), the question is posted anonymously to the community board.
- **Community board** (`/community`): anonymous questions and answers, filterable by year.
- **Audit log** (`/admin/audit`, moderators only): records who asked and answered each post, so abuse can be traced.

## Project structure

```
src/
  app/
    (app)/            signed-in pages: / (dashboard), /ask, /community, /admin/audit
    login/            sign-in page
    api/              mock backend (route handlers)
  components/         client UI components
  data/               content and mock data (FAQs, Year 1 guide, demo users)
  lib/                session tokens, FAQ matcher, mock database, auth helpers
  proxy.ts            redirects signed-out visitors to /login
tests/                unit tests for the FAQ matcher and session tokens
```

## API (mock)

All routes except login/logout need a session cookie.

| Method | Route | Purpose |
| --- | --- | --- |
| POST | `/api/auth/login` | `{ email, password }` → sets session cookie |
| POST | `/api/auth/logout` | Clears session cookie |
| GET | `/api/auth/me` | Current user |
| GET | `/api/guide/[year]` | Guide content for a year (`available: false` for Years 2–4) |
| POST | `/api/chat` | `{ year, question, postToCommunity? }` → `faq_matches` or `posted_to_community` |
| GET | `/api/community/questions` | Anonymous board (no user ids) |
| POST | `/api/community/questions/[id]/answers` | `{ text }` → anonymous answer |
| GET | `/api/admin/audit-log` | Moderators only: who posted what |
