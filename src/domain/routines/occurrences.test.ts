import { describe, expect, it } from 'vitest';
import type { LocalDate, RoutineId, RoutineWithSchedule } from './types';
import { completionId, createCompletion, isDueOn } from './occurrences';

function routine(
  startLocalDate: string,
  status: 'active' | 'paused' = 'active',
): RoutineWithSchedule {
  return {
    routine: {
      id: 'routine-1' as RoutineId,
      title: 'Water',
      status,
      createdAt: '2026-08-20T00:00:00Z',
      updatedAt: '2026-08-20T00:00:00Z',
    },
    schedule: {
      routineId: 'routine-1' as RoutineId,
      kind: 'daily',
      startLocalDate: startLocalDate as LocalDate,
      timeZone: 'Europe/Kyiv',
    },
  };
}

describe('routine occurrences', () => {
  it('is due on and after its start date only while active', () => {
    expect(isDueOn(routine('2026-08-21'), '2026-08-20' as LocalDate)).toBe(
      false,
    );
    expect(isDueOn(routine('2026-08-21'), '2026-08-21' as LocalDate)).toBe(
      true,
    );
    expect(isDueOn(routine('2026-08-21'), '2026-08-22' as LocalDate)).toBe(
      true,
    );
    expect(
      isDueOn(routine('2026-08-21', 'paused'), '2026-08-22' as LocalDate),
    ).toBe(false);
  });

  it('builds one stable completion key per routine and local date', () => {
    const id = 'routine-1' as RoutineId;
    const date = '2026-08-21' as LocalDate;
    expect(completionId(id, date)).toBe('routine-1:2026-08-21');
    expect(
      createCompletion(id, date, new Date('2026-08-21T20:00:00Z')),
    ).toEqual({
      id: 'routine-1:2026-08-21',
      routineId: id,
      occurrenceLocalDate: date,
      completedAt: '2026-08-21T20:00:00.000Z',
    });
  });

  it('uses stable weekday identifiers and never schedules before the anchor', () => {
    const value = routine('2024-03-10');
    value.schedule = {
      routineId: value.routine.id,
      kind: 'weekdays',
      startLocalDate: '2024-03-10' as LocalDate,
      timeZone: 'America/New_York',
      weekdays: [1, 3],
    };
    expect(isDueOn(value, '2024-03-11' as LocalDate)).toBe(true);
    expect(isDueOn(value, '2024-03-12' as LocalDate)).toBe(false);
    expect(isDueOn(value, '2024-03-06' as LocalDate)).toBe(false);
  });

  it('uses calendar days for intervals across leap day and DST', () => {
    const value = routine('2024-02-29');
    value.schedule = {
      routineId: value.routine.id,
      kind: 'interval',
      startLocalDate: '2024-02-29' as LocalDate,
      timeZone: 'America/New_York',
      intervalDays: 2,
    };
    expect(isDueOn(value, '2024-03-02' as LocalDate)).toBe(true);
    expect(isDueOn(value, '2024-03-10' as LocalDate)).toBe(true);
    expect(isDueOn(value, '2024-03-11' as LocalDate)).toBe(false);
  });
});
