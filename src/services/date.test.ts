import { describe, expect, it } from 'vitest';
import { millisecondsUntilNextLocalDay, toLocalDate } from './date';

describe('local date services', () => {
  it('derives a calendar key without UTC conversion', () => {
    expect(toLocalDate(new Date(2026, 7, 21, 23, 59))).toBe('2026-08-21');
  });

  it('schedules just after the next local midnight', () => {
    expect(
      millisecondsUntilNextLocalDay(new Date(2026, 7, 21, 23, 59, 59, 900)),
    ).toBe(150);
  });
});
