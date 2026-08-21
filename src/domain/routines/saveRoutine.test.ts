import { describe, expect, it } from 'vitest';
import { validateSchedule } from './saveRoutine';
import type { LocalDate } from './types';

describe('schedule validation', () => {
  const startLocalDate = '2026-08-21' as LocalDate;
  it('requires weekdays and validates whole-number interval bounds', () => {
    expect(
      validateSchedule({ kind: 'weekdays', startLocalDate, weekdays: [] }),
    ).toMatch('weekday');
    expect(
      validateSchedule({ kind: 'interval', startLocalDate, intervalDays: 1 }),
    ).toMatch('2 to 365');
    expect(
      validateSchedule({ kind: 'interval', startLocalDate, intervalDays: 2.5 }),
    ).toMatch('whole number');
    expect(
      validateSchedule({ kind: 'interval', startLocalDate, intervalDays: 365 }),
    ).toBeUndefined();
  });
});
