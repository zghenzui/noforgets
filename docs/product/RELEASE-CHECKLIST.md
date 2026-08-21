# Web release checklist

## Automated

- [ ] Frozen-lockfile install and `pnpm check` pass in CI.
- [ ] Chromium, Firefox, WebKit, and mobile Chromium Playwright projects pass.
- [ ] Production PWA output check passes and a nested route refresh returns the shell.
- [ ] Lighthouse mobile: Performance >= 90, Accessibility 100, Best Practices >= 95, LCP <= 2.5s, CLS <= 0.10, TBT <= 200ms.

## Manual accessibility and resilience

- [ ] Keyboard-only flow, skip link, focus visibility, dialogs, and update prompt.
- [ ] VoiceOver or another screen reader on onboarding, Today, create, details, and Settings.
- [ ] Light/dark, reduced motion, 200% zoom, and 320/768/1280 widths.
- [ ] Install and standalone launch on supported Chromium and Safari/iOS.
- [ ] First online load, offline reload, and local create/complete/edit/delete.
- [ ] Waiting update never refreshes a dirty form; saved IndexedDB state survives activation.
- [ ] Private browsing, cleared storage, and storage eviction copy reviewed.

## Deployment

- [ ] Preview deploy uses HTTPS, fallback, cache rules, and security headers.
- [ ] Preview passes Firefox CI and real Safari 17+ review.
- [ ] Production promotion is manually approved; secrets remain environment-managed.
- [ ] Smoke test production install, offline reload, direct nested route, and rollback procedure.
