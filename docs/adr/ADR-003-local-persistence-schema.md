# ADR-003: Local routine persistence schema

- Status: Accepted
- Date: 2026-08-21

## Decision

Use Dexie over IndexedDB. Schema version 1 introduced:

- `routines`: `&id, status, createdAt, updatedAt, [status+createdAt]`
- `schedules`: `&routineId, kind, startLocalDate, [kind+startLocalDate]`

A routine and its one-to-one schedule are written in one transaction. Domain code depends only on `RoutineRepository`; browser and Dexie errors are mapped to typed storage errors at the adapter boundary. Duplicate titles are allowed. IDs, not titles, enforce identity.

Schema version 2 adds `completions`: `&id, &[routineId+occurrenceLocalDate], routineId, occurrenceLocalDate, completedAt`. The new store needs no record transformation; a fixture test verifies that v1 routine and schedule records survive opening v2.

Every later schema change must increment the Dexie version, include a forward upgrade function when stored records need transformation, and add a fixture test that opens the previous version and verifies the upgrade. Never silently fall back to localStorage when IndexedDB fails.

## Consequences

- Routine records survive reloads and browser restarts in normal browsing mode.
- Schedule writes cannot leave orphan routines because the aggregate is transactional.
- Data remains local to one browser profile and may be lost if site data is cleared or evicted.
- Blocked cross-tab upgrades are surfaced to the application and require closing or refreshing the other tab.
