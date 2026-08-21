# ADR-001: Web-first local application stack

- Status: Accepted
- Date: 2026-08-21

## Context

NoForgets needs a fast, attractive first release for phones and desktops. Its core workflow is private, single-user, and useful without a network connection. It has no current SEO, account, collaboration, or server-rendering requirement.

## Decision

Build a static single-page application with Vite, React, strict TypeScript, React Router, CSS Modules/design tokens, and pnpm. Store future domain data in IndexedDB through repositories. Use localStorage only for small preferences. Add PWA caching in US-010 rather than the foundation story.

Prefer semantic browser APIs and CSS over runtime packages. Lazy-load secondary routes. A backend, SSR framework, large UI system, or native wrapper requires a follow-up ADR.

## Consequences

- Static hosting and previews are simple and inexpensive.
- The app remains responsive and useful offline after PWA delivery.
- MVP data stays private to one browser but has no automatic backup or cross-device sync.
- IndexedDB migrations and browser storage eviction must be handled explicitly.
- Client-side routing requires a static-host fallback to `index.html`.
- React adds runtime weight, controlled by ADR-002 budgets.
