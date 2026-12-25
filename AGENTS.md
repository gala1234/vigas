<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- preflightrig:guard -->
## How to work here

- Install: `npm install`. Tests: `npm test`. Everything: `npm run guard`.
- Tests are files that end in `.test.ts` or `.test.tsx`. The build is apart: `npm run build`.
- Before you finish, run `npm run guard`. It says what is wrong, why, and what to do. Correct the code, not the guards. If a guard is wrong for this project, ask before you change it.
- For a change in behaviour: agree on what is wanted first, with a copy of `specs/TEMPLATE.md`. Then a test that fails, then the code.
- Before you say that it is done, ask the `reviewer` agent to compare the change with what was asked.
- Decide each rule of the business in one place, and call it from the others.
- Work on a branch, never on the main one.
- The guards do not see who may do what. Check the user in every server action.
