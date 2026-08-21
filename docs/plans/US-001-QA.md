# US-001 manual verification

- [x] Chromium: onboarding complete and skip paths work.
- [ ] Firefox: onboarding, navigation, and reload persistence work.
- [x] Playwright WebKit: onboarding, navigation, and reload persistence work.
- [x] Automated 320px viewport has no horizontal overflow in Chromium and WebKit.
- [ ] Verify 768x1024 and 1280x800 visually.
- [ ] Browser zoom at 200% keeps navigation and creation actions reachable.
- [ ] Keyboard-only flow reaches skip link, onboarding actions, navigation, and create actions with visible focus.
- [ ] Screen reader announces one page heading, navigation, active destination, and actions clearly.
- [ ] Light and dark themes retain readable contrast.
- [ ] Reduced-motion mode removes transforms and nonessential motion.
- [ ] Production Lighthouse meets ADR-002 targets.

Automated checks cover formatting, lint, strict types, component behavior, axe, production build, bundle budgets, and multi-engine Playwright smoke tests.

## Local verification note

On 2026-08-21, Chromium and WebKit passed locally. The installed Firefox engine hung during process startup on the Windows development host before executing a test; it remains enabled in CI and must pass there before production promotion. The in-app browser was not connected, so visual and assistive-technology checklist items remain for review.
