# ADR-002: Web quality budgets

- Status: Accepted
- Date: 2026-08-21

## Performance and bundle budgets

Measured from the production Vite output with gzip compression:

- Initial JavaScript: at most 150 KiB.
- Initial CSS: at most 30 KiB.
- Any single lazy JavaScript route: at most 60 KiB.
- Total emitted JavaScript: at most 250 KiB.

The bundle checker is a required CI gate. Intentional increases require amending this ADR.

Lighthouse mobile targets on a production preview are Performance >= 90, Accessibility = 100, Best Practices >= 95, LCP <= 2.5 seconds, CLS <= 0.10, and TBT <= 200 ms. Lighthouse is initially a documented local/release check because shared-runner variance makes hard per-commit timing gates noisy.

## Compatibility and accessibility budgets

- Support the latest two stable Chrome/Edge/Firefox releases and Safari/iOS Safari 17+.
- Playwright Chromium, Firefox, and WebKit are required CI proxies; WebKit does not replace final real-Safari review.
- Conform to WCAG 2.2 AA.
- Core views must have zero automated axe WCAG A/AA violations.
- Manually verify keyboard flow, focus visibility, landmarks/headings, names, contrast, 44px targets, reduced motion, 320px layout, and 200% zoom.

## Responsive checkpoints

Review at 320x640, 768x1024, and 1280x800, plus 200% desktop zoom. No core control may be clipped, obscured by navigation, or require horizontal page scrolling.
