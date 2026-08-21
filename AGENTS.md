# NoForgets - Product and Delivery Instructions

This file is the source of truth for human and AI contributors. Keep it current as decisions change. Build the product as small, demonstrable user stories; do not expand scope implicitly.

## 1. Product intent

NoForgets is a calm, friendly web application for recurring household and personal tasks such as watering plants, taking vitamins, and changing sheets.

The core promise is: **create a repeating task in seconds, see what is due today, and mark it done without friction.**

### Product principles

- Fast: useful on first load, with no account or permission prompt.
- Calm: inform rather than shame; no punitive streak language in the MVP.
- Forgiving: completion can be undone and destructive actions are confirmed.
- Local-first: core behavior works offline and survives reloads.
- Responsive: excellent on phones first, then tablets and desktops.
- Lightweight: ship little JavaScript and avoid heavy UI frameworks.
- Accessible: keyboard use, screen readers, visible focus, contrast, reduced motion, and 44px targets are requirements.
- Trustworthy with dates: recurrence is deterministic and tested around locale, midnight, DST, and timezones.

## 2. MVP scope

### In scope

- Responsive, installable progressive web app.
- Lightweight first-run introduction and useful empty states.
- Create, view, edit, pause/resume, and delete a routine.
- Daily, selected-weekday, and every-N-days recurrence.
- Today list with incomplete and completed groups.
- Complete and undo one occurrence.
- Durable browser storage and completion history.
- Offline app shell and local data access after the first successful load.
- Light/dark themes, polished transitions, and accessibility.
- Static production deployment with preview builds.

### Explicitly deferred

- Accounts, backend, cloud sync, sharing, collaboration, or cross-device restore.
- Push notifications, email reminders, or scheduled server jobs.
- Native mobile apps, widgets, wearables, or app-store distribution.
- AI-generated routines, templates, gamification, rich analytics, or social features.
- Complex monthly/RRULE recurrence and task dependencies.

Do not add a deferred capability without an approved product decision in `docs/adr/`.

## 3. Technology stack

Use stable versions available when scaffolding and pin exact versions in `pnpm-lock.yaml`.

- Runtime/build: Vite + React + TypeScript.
- Package manager: pnpm.
- Routing: React Router with route-level lazy loading.
- UI: semantic HTML, CSS Modules, CSS custom-property design tokens, and a small set of reusable primitives. Avoid a general-purpose component library.
- Icons: a tree-shakeable icon set; icons are decorative unless they add information not present in text.
- Motion: CSS transitions first. Add Motion only if a required interaction cannot be expressed accessibly with CSS.
- Forms and validation: React Hook Form + Zod.
- Persistence: IndexedDB through Dexie behind repository interfaces. Use `localStorage` only for small preferences such as theme and onboarding state.
- PWA: manifest and service worker through `vite-plugin-pwa`; updates must be explicit and must not risk data loss.
- State: component/context state and repository-backed hooks. Add Zustand only for shared ephemeral UI state. Do not duplicate IndexedDB entities in a global store.
- Dates: pure domain functions using local calendar-date strings and injected clock/timezone context. Add a date library only when native APIs are insufficient and document its bundle impact.
- Tests: Vitest, React Testing Library, `fake-indexeddb`, axe accessibility checks, and Playwright for critical browser journeys.
- Quality: ESLint, Prettier, strict TypeScript, bundle and Lighthouse budgets, GitHub Actions, and static preview/production deploys.

Vite and React provide a mature ecosystem, fast development, static hosting, and broad contributor familiarity. IndexedDB keeps the MVP private, offline, and backend-free. Record a new ADR before adopting SSR, a server framework, a backend, or a large runtime dependency. The MVP has no SEO or server-rendering requirement.

## 4. Architecture

Use a feature-first modular single-page application.

```text
src/
  app/                      Router, providers, composition, app lifecycle
  domain/                   Entities, recurrence rules, use cases, interfaces
  data/                     IndexedDB schema, migrations, repository adapters
  features/
    onboarding/
    routines/
    today/
    history/
    settings/
  services/                 Clock, IDs, PWA update handling
  ui/                       Tokens, primitives, shared components
  test/                     Shared test setup and fakes
tests/e2e/                  Playwright journeys
docs/
  adr/                      Architecture decision records
  product/                  Flows and UX notes
  plans/                    Active implementation and QA plans
public/                     Manifest icons and static assets
```

Dependency direction is `app/features -> domain interfaces -> data/service adapters`. Domain code must not import React, browser storage, or UI modules. Inject the clock, calendar/timezone context, and ID generator.

### Domain model

- `Routine`: id, title, optional note/icon/color, active/paused state, created/updated timestamps.
- `Schedule`: routine id, kind (`daily`, `weekdays`, `interval`), start local date, timezone identifier, weekday mask or interval count.
- `Completion`: id, routine id, occurrence local date, completion UTC timestamp. Enforce uniqueness on `(routineId, occurrenceLocalDate)`.

Do not store future occurrences. Derive them over a bounded range and persist completion history only.

### Date and recurrence semantics

- An occurrence belongs to a local calendar date, not a floating 24-hour duration.
- `daily` is due on every local date on or after its start date.
- `weekdays` uses stable weekday identifiers; display order follows locale.
- `interval` is due every N calendar days from its anchor start date.
- Completion is idempotent and never changes recurrence; undo removes only that completion.
- Schedule edits recalculate current/future dates while retaining history.
- Pausing removes a routine from Today immediately. Resuming preserves the original cadence.
- Refresh Today on visibility regain, timezone change detection, and local date rollover.

## 5. Experience and visual direction

The visual concept is **Quiet Garden**: warm, spacious, tactile, and restrained.

- Warm off-white and charcoal surfaces rather than pure white/black.
- Muted sage accent; coral is reserved for destructive actions.
- System font stack with strong hierarchy and comfortable line lengths.
- Rounded cards, thin semantic borders, restrained shadows, and generous space.
- Short, functional motion that respects `prefers-reduced-motion`.
- Never use color alone for state; preserve WCAG AA contrast.
- Mobile bottom navigation may become a compact left rail on wide screens.
- Use one labeled `New routine` action consistently instead of an unexplained floating plus.

### Navigation and flow

- **Today:** due routines grouped into To do and Done.
- **Routines:** all active, future-start, and paused routines.
- **Settings:** theme, local-data/privacy explanation, and PWA information.

First visit explains the value without sign-in. The user creates a routine, sees it when due, completes today's occurrence, and may undo, inspect history, edit, pause, or delete it.

## 6. Ordered user stories

Implement stories in order unless shared contracts are stable enough for parallel work. Every story must end in a deployable state.

### US-001 - Web foundation and accessible empty Today

As a new user, I can open the website, understand its purpose, and start creating my first routine.

Acceptance criteria:

- The app builds and runs locally in current Chromium, Firefox, and WebKit engines.
- Responsive Today, Routines, and Settings navigation exists.
- First visit shows concise onboarding that can be completed or dismissed; returning users land on Today without an onboarding flash.
- Empty Today and Routines contain a visible `Create a routine` action.
- Settings explains that data stays in this browser; no permissions are requested.
- Screens are keyboard usable and have logical landmarks/headings, visible focus, and useful accessible names.
- Layout works from 320px width through desktop and at 200% zoom.
- Light/dark themes and reduced-motion behavior follow system preferences.
- Design tokens, error boundary, loading shell, dependency composition, formatting, lint, strict typecheck, baseline tests, and CI are present.
- Initial production JavaScript stays inside the budget recorded in ADR-002; regressions require an ADR.

### US-002 - Create and persist a daily routine

As a user, I can create a daily routine and find it after reopening the browser.

Acceptance criteria:

- Title is required, trimmed, Unicode-safe, and limited to a documented length.
- Save is disabled for invalid input and duplicate submissions cannot create duplicates.
- A daily routine defaults to today and appears immediately when due.
- Cancel does not persist changes; unsaved changes receive an appropriate warning.
- IndexedDB schema, migration, repository, quota/error state, and blocked-upgrade behavior have tests.
- Data survives reload and browser restart in normal browsing mode.

### US-003 - See routines due today

As a user, I see routines scheduled for my current local date.

Acceptance criteria:

- Only active routines due today appear; paused and future-start routines do not.
- To do and Done are visually and semantically distinct.
- Completed routines remain visible for the rest of the local day.
- Stable ordering is creation order for the MVP.
- Today refreshes after visibility changes, date rollover, and timezone change detection.
- Empty states distinguish `no routines exist` from `nothing due today`.

### US-004 - Complete and undo today's occurrence

As a user, I can mark one occurrence done and undo a mistake.

Acceptance criteria:

- One action completes only today's occurrence and updates UI immediately.
- Completion survives reload and remains idempotent under rapid input.
- Undo is available on the same local day and removes only that completion.
- Feedback is perceivable by screen readers and does not steal focus unexpectedly.
- Animation honors reduced motion.
- Tests cover midnight proximity, clock movement, rapid toggles, and persistence uniqueness.

### US-005 - Selected-weekday recurrence

As a user, I can repeat a routine on one or more weekdays.

Acceptance criteria:

- At least one weekday is required and display follows locale order.
- Due dates use stable weekday identifiers and never precede the start date.
- Edits recalculate current/future occurrences without removing history.
- Tests cover Sunday-first/Monday-first locales and editing today's schedule.

### US-006 - Every-N-days recurrence

As a user, I can repeat a routine every N days from a chosen start date.

Acceptance criteria:

- Whole-number intervals from 2 through 365 are supported.
- A human-readable recurrence preview appears before saving.
- The start date remains the recurrence anchor unless explicitly edited.
- Tests cover invalid input, leap day, month/year boundaries, DST, and timezone travel.

### US-007 - Browse, view, and edit routines

As a user, I can manage routines even when they are not due today.

Acceptance criteria:

- Routines lists active, paused, and future-start routines with schedule summaries.
- Details allow editing title, recurrence, and start date.
- Save applies immediately; cancel leaves persisted values unchanged.
- Completion history is retained through edits.
- Direct URLs work after a static-host refresh through documented fallback routing.

### US-008 - Pause, resume, and delete a routine

As a user, I can take a break from a routine or remove it safely.

Acceptance criteria:

- Pausing removes it from Today immediately and labels it in Routines.
- Resuming preserves schedule/history and recalculates from the original anchor.
- Delete uses an accessible confirmation dialog and removes associated local history.
- Cancel changes nothing; deleting the final routine restores empty states.

### US-009 - View recent completion history

As a user, I can inspect recent completions for a routine.

Acceptance criteria:

- Details show recent occurrence dates in locale-appropriate form.
- History remains correct after edits, pause/resume, reload, and timezone changes.
- Empty history is explained without implying failure.
- No streak or score is required in the MVP.

### US-010 - Installable and resilient PWA

As a user, I can install NoForgets and keep using local routines offline.

Acceptance criteria:

- Manifest, icons, theme colors, and standalone metadata pass installability checks.
- After one online load, the shell and local workflows operate offline.
- Offline status is communicated without blocking local actions.
- Service-worker updates use an accessible refresh prompt and never discard unsaved input.
- Cache policy avoids private exports and unbounded growth.
- Browser limitations, private browsing, storage eviction risk, and local-only data are explained.

### US-011 - Release quality and production readiness

As a user, I receive a fast, accessible, privacy-respecting web release.

Acceptance criteria:

- Empty, populated, completed, validation, offline, storage-error, and update states are polished in both themes.
- Keyboard navigation, landmarks/names, contrast, touch targets, 200% zoom, reduced motion, and responsive layouts pass review.
- Playwright passes in Chromium, Firefox, and WebKit: onboard -> create daily routine -> see Today -> complete -> reload -> verify persistence.
- Lighthouse meets recorded performance, accessibility, and PWA budgets.
- Preview and production static deployments succeed with SPA fallback and security headers.
- Privacy copy, local-data limitations, support information, and release checklist are complete.

## 7. Multi-agent operating model

Use parallel agents only for bounded work with stable interfaces. Every story has one implementation owner and one reviewer. Announce shared-file changes before editing them.

### Roles

1. **Product/Architecture agent** - requirements, domain contracts, ADRs, and integration decisions.
2. **Web UI/UX agent** - routes, responsive design system, components, interaction, and accessibility.
3. **Domain/Data agent** - models, recurrence logic, IndexedDB schema/migrations, repositories, and PWA data integrity.
4. **Quality/Integration agent** - CI, tests, performance budgets, cross-browser checks, and release review.

Feature owners write focused tests; Quality audits coverage and owns end-to-end verification. Product/Architecture owns shared project configuration, root routing/composition, dependency versions, and ADR acceptance.

### Safe parallelization

- Merge domain interfaces before UI and IndexedDB implementations begin in parallel.
- UI may work against in-memory repository and clock implementations.
- Recurrence semantics must be accepted before schedule UI and Today queries proceed independently.
- Avoid concurrent edits to the lockfile, app composition, database schema/migrations, global tokens, and CI.
- Isolate work by story, rebase before review, prefer squash merges, and run the complete gate after integration.

Maintain this ledger whenever multiple agents are active:

| Story  | Owner         | Reviewer                   | Dependencies | Shared files                      | Status |
| ------ | ------------- | -------------------------- | ------------ | --------------------------------- | ------ |
| US-002 | Primary agent | Quality/Integration agent  | US-001       | Domain, IndexedDB, provider, form | Done   |
| US-003 | Primary agent | Quality/Integration agent  | US-002       | Today projection, lifecycle       | Done   |
| US-004 | Primary agent | Quality/Integration agent  | US-003       | Completions, migration, UI        | Done   |
| US-005 | Primary agent | Domain/Data + UI/UX agents | US-004       | Recurrence contracts and form     | Done   |
| US-006 | Primary agent | Domain/Data agent          | US-005       | Calendar arithmetic and preview   | Done   |
| US-007 | Primary agent | UI/UX agent                | US-006       | Details route, edit, summaries    | Done   |
| US-008 | Primary agent | Quality/Integration agent  | US-007       | Status and transactional delete   | Done   |
| US-009 | Primary agent | Quality/Integration agent  | US-008       | Completion history                | Done   |
| US-010 | Primary agent | UI/UX + Quality agents     | US-009       | PWA shell, offline, safe updates  | Review |
| US-011 | Primary agent | Quality/Integration agent  | US-010       | Release checks and deployment     | Review |

Statuses are `Backlog`, `Ready`, `In progress`, `Review`, `Blocked`, or `Done`. Chat history is not a substitute for the ledger or an ADR.

## 8. Definition of done and quality gates

A story is Done only when:

- Acceptance criteria are demonstrably satisfied and the production build has no new warnings.
- Format, lint, strict typecheck, unit/integration, and relevant browser tests pass.
- New domain behavior and failure paths have focused tests; avoid snapshot-heavy coverage.
- Loading, empty, error, offline, and relevant theme states are handled.
- Keyboard flow, focus, semantics, accessible names, contrast, reduced motion, targets, zoom, and responsiveness are checked.
- Persistence changes include a forward migration and compatibility consideration.
- Date work covers relevant locale, calendar, midnight, leap day, DST, and timezone cases.
- Bundle size remains inside the recorded budget.
- No secrets, build output, browser profiles, or machine-local state are committed.
- Documentation and ADRs reflect changed contracts or decisions.

PR CI must use the frozen lockfile and run formatting, lint, typecheck, unit/integration tests, production build, bundle-budget checks, and critical Playwright tests. Deployment credentials belong in environment-managed secrets. Preview deployment is required before production promotion.

## 9. Delivery plan

### Phase completion protocol

After every phase is completed:

1. Run the full quality gate and resolve failures or record environment-only review items.
2. Update the coordination ledger, ADRs, README, and QA evidence for the delivered scope.
3. Review `git diff` and `git diff --check` to ensure only intended files are included.
4. Create one coherent Git commit describing the completed phase. Do not push it to a remote unless the user explicitly requests a push.

### Phase 0 - Foundation

Complete US-001 plus domain contracts, test clock/calendar, persistence interface, CI, and ADR-001/ADR-002.

### Phase 1 - Thin vertical slice

Complete US-002 through US-004 end to end: create a daily routine, persist it, show it Today, complete it, and verify after reload.

### Phase 2 - Flexible schedules and management

Complete US-005 through US-009. Parallelize UI and data only after recurrence contracts are merged.

### Phase 3 - PWA and release polish

Complete US-010 and US-011, including cross-browser, accessibility, performance, and deployment validation.

## 10. First implementation checkpoint

Before coding US-001:

1. Create ADR-001 confirming the web stack and static local-first architecture.
2. Create ADR-002 defining measurable bundle, Lighthouse, browser-support, and accessibility budgets.
3. Scaffold Vite/React with pnpm and strict TypeScript.
4. Record install, development, check, test, browser-test, and production-build commands in `README.md`.
5. Add CI and a behavioral smoke test before feature work.
6. Assign US-001 in the coordination ledger.

Local development and tests must not depend on deployment credentials or external services.
