# ADR-004: PWA lifecycle and cache boundaries

- Status: Accepted
- Date: 2026-08-21

## Decision

NoForgets uses a small generated service worker with an explicit application-controlled update flow. The production build derives a finite precache list from Vite's hashed asset manifest plus the application shell, web manifest, and icons. Navigation requests fall back to the cached shell. Same-origin scripts, styles, images, and fonts may be cached on first use; API responses, exports, cross-origin requests, and IndexedDB data are never cached.

Each build has one cache name. Activation deletes older NoForgets caches, bounding growth. The browser owns storage eviction, so the UI does not promise permanent retention.

The worker does not call `skipWaiting` automatically. The app shows a polite update prompt and activates only after the user chooses Refresh. Refresh is disabled while a routine form reports unsaved changes. Connectivity is advisory only: offline status never disables local workflows.

## Hosting contract

Production hosting must provide HTTPS, SPA fallback to `/index.html`, immutable caching for hashed `/assets/`, revalidation for the shell, manifest, and service worker, and the security headers committed in `public/_headers`. Provider selection and credentials remain deployment decisions rather than application architecture.
