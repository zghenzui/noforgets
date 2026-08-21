import { describe, expect, it } from 'vitest';
import { orderedWeekdays, scheduleSummary } from './schedulePresentation';
import type { LocalDate, RoutineId } from './types';

describe('schedule presentation', () => {
  it('orders weekday controls for the locale without changing identifiers', () => {
    expect(orderedWeekdays('en-US')[0]).toBe(0);
    expect(orderedWeekdays('en-GB')[0]).toBe(1);
  });

  it('summarizes intervals and selected weekdays', () => {
    expect(
      scheduleSummary({
        routineId: 'r' as RoutineId,
        kind: 'interval',
        startLocalDate: '2026-08-21' as LocalDate,
        timeZone: 'UTC',
        intervalDays: 3,
      }),
    ).toBe('Every 3 days');
    expect(
      scheduleSummary(
        {
          routineId: 'r' as RoutineId,
          kind: 'weekdays',
          startLocalDate: '2026-08-21' as LocalDate,
          timeZone: 'UTC',
          weekdays: [1, 3],
        },
        'en-GB',
      ),
    ).toBe('Mon, Wed');
  });
});
