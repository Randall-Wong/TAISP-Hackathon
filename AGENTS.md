# Shared Project Instructions

## Collaboration
- This is a two-person hackathon project.
- Developers use both Codex and Claude Code.
- GitHub is the shared source of truth.
- Respect the other developer's implementation.
- Do not modify unrelated components.

## Git Rules
- Never work directly on main.
- Check the current branch before making changes.
- Never force push.
- Do not commit, push or merge without approval.
- Preserve existing uncommitted changes.

## Architecture
- Follow the existing project structure.
- Do not introduce new frameworks without approval.
- Do not change API contracts or database schemas
  without discussing them with both developers.
- Avoid unnecessary dependencies and refactoring.

## Quality
- Run relevant tests after making changes.
- Do not remove tests merely to make them pass.
- Report changed files, dependencies and known issues.
- Prioritise working features over overengineering.

## Security
- Never commit credentials or API keys.
- Store secrets in environment variables.
- Maintain an updated .env.example file.

## Documentation
- Update README.md when setup instructions change.
- Document important architectural decisions.
- Record incomplete work and integration requirements.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
