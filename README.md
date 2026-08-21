# NoForgets

A calm, local-first web app for recurring routines. The project is currently implementing the ordered stories in [AGENTS.md](./AGENTS.md).

## Requirements

- Node.js 22 or newer
- pnpm 11.22.0 (Corepack can provide the pinned version)

## Setup

```bash
corepack enable
pnpm install
pnpm dev
```

Open the URL printed by Vite, normally `http://localhost:5173`.

## Quality commands

```bash
pnpm format:check  # formatting
pnpm lint          # static analysis
pnpm typecheck     # strict TypeScript
pnpm test:ci       # component tests and coverage
pnpm build         # production build
pnpm budget        # gzip bundle budgets (run after build)
pnpm check         # all non-browser checks above
```

For browser tests:

```bash
pnpm exec playwright install chromium firefox webkit
pnpm build
pnpm test:e2e
```

## Architecture

This is a static Vite/React application. Domain code remains independent of React and storage. Routine and schedule aggregates are stored transactionally in IndexedDB through a repository boundary. Small preferences such as onboarding completion remain in localStorage.

The production host must rewrite unknown application paths to `/index.html`. The PWA build precaches the complete application shell so every local workflow is available after one online load. Architecture decisions and measurable quality budgets are in [`docs/adr`](./docs/adr).

## Current story

Phase 3 implementation is in review. The production build is installable, precaches a bounded offline shell, communicates connectivity, defers updates around unsaved forms, and includes provider-neutral SPA/security/cache configuration. Local automated gates pass; production deployment, Lighthouse, CI Firefox, and real Safari evidence remain release approvals documented in the checklist.
