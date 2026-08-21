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

This is a static Vite/React application. Domain code remains independent of React and storage. Routine data will be local to IndexedDB beginning in US-002; the current story stores only the versioned onboarding preference in localStorage.

Secondary routes are lazy-loaded. The production host must rewrite unknown application paths to `/index.html`. Architecture decisions and measurable quality budgets are in [`docs/adr`](./docs/adr).

## Current story

US-001 establishes onboarding, Today/Routines/Settings navigation, accessible empty states, system-aware themes, quality tooling, and CI. The `Create a routine` destination is intentionally a useful placeholder until US-002.
