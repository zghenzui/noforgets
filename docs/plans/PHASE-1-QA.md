# Phase 1 verification - US-002 through US-004

## Automated evidence

- [x] Daily routines validate, trim, save atomically, and survive database reopen.
- [x] IndexedDB v1 data migrates to v2 with routines and schedules intact.
- [x] Completion keys are unique by routine and local date; repeated completion is idempotent.
- [x] Undo removes only the selected local-date completion and is idempotent when repeated.
- [x] Active daily routines are due on and after their start date; paused and future routines are excluded.
- [x] Today distinguishes no routines from routines that are not due.
- [x] Completed routines remain visible under Done for the rest of the local day.
- [x] Optimistic complete/undo preserves focus, locks rapid duplicate input, and rolls back on failure.
- [x] Visibility refresh recomputes the authoritative injected local date.
- [x] The next refresh is scheduled just after local midnight rather than by adding 24 hours.
- [x] Chromium, WebKit, and 320px mobile Chromium pass create -> complete -> reload -> undo -> reload.
- [x] Formatting, lint, strict types, 33 automated tests, production build, and bundle budgets pass.

## Manual/release review

- [ ] Run the critical journey in Firefox CI; the local Firefox engine hangs during startup on this Windows host.
- [ ] Verify keyboard-only completion and undo in a connected browser.
- [ ] Verify live announcements and focus continuity with a screen reader.
- [ ] Review light/dark contrast, reduced motion, 200% zoom, and 768px/1280px layouts.
- [ ] Exercise a real two-tab blocked IndexedDB upgrade before production promotion.

The unchecked items are environment/manual release-review items, not known implementation failures.
