# Phase 3 verification - US-010 and US-011

Implementation reviewed locally on 2026-08-21. Stories remain in **Review** until external release evidence is available.

## Delivered locally

- Standalone web manifest, scalable any-purpose and maskable icons, theme metadata, and generated service worker.
- Finite build-derived precache, navigation fallback, same-origin static runtime cache, and old-cache cleanup.
- Non-blocking accessible offline banner and an explicit update prompt that disables refresh around dirty routine forms.
- Production-output assertions for manifest, icons, worker, SPA fallback, and security/cache headers.
- Expanded privacy, install, offline, eviction, update, appearance, and support copy.
- Provider-neutral deployment artifacts, ADR-004, and a manual release checklist.
- Production Playwright journey proving offline reload plus local create and completion after one online load.

## Local automated evidence

- `pnpm check`: passed; 13 Vitest files and 40 tests passed.
- Chromium, WebKit, and 320px mobile Chromium: 14 journeys passed; the WebKit-only offline-emulation journey is skipped because core persistence already runs there and service-worker offline behavior is exercised in Chromium/mobile Chromium.
- Build output remains within ADR-002 budgets: initial JavaScript 110.3 KiB gzip and CSS 3.5 KiB gzip.
- PWA output validation passed for the manifest, icons, generated worker, fallback, and headers.

## Required before Done

- Successful CI run of Chromium, Firefox, and WebKit; the local Windows Firefox engine stalls before executing tests.
- Lighthouse production-preview evidence against ADR-002 thresholds.
- HTTPS preview and production deployments proving fallback, headers, installability, and rollback.
- Real Safari/iOS Safari 17+ install/offline review.
- Manual accessibility matrix: keyboard and screen reader, both themes, reduced motion, 200% zoom, contrast, and 320/768/1280 widths.

These checks require CI, a selected deployment environment, or physical/browser environments not configured in the local repository. See `docs/product/RELEASE-CHECKLIST.md`.
