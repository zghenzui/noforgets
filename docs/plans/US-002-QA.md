# US-002 verification

- [x] Blank and over-80-grapheme names cannot be saved.
- [x] Unicode and emoji titles are preserved; surrounding whitespace is trimmed.
- [x] Duplicate submission is locked while persistence is pending.
- [x] Daily schedule defaults to the current local date and timezone.
- [x] Routine and schedule are written atomically to IndexedDB.
- [x] Data survives closing and reopening the database.
- [x] Quota and common browser storage failures map to useful errors while retaining input.
- [x] Pristine cancel, keep editing, and confirmed discard paths are covered.
- [x] Today and Routines render saved data immediately.
- [x] Production build and bundle budgets pass.
- [ ] Verify the full create/reload journey in Firefox CI; local Firefox startup is unavailable on this Windows host.
- [ ] Complete manual screen-reader, 200% zoom, and cross-tab blocked-upgrade review before production promotion.
