import { describe, expect, it, vi } from 'vitest';
import type {
  LocalDate,
  RoutineRepository,
  RoutineWithSchedule,
} from './types';
import { createDailyRoutine } from './createDailyRoutine';

describe('createDailyRoutine', () => {
  it('creates an active daily aggregate with injected date, timezone, and id', async () => {
    const create = vi
      .fn<(value: RoutineWithSchedule) => Promise<void>>()
      .mockResolvedValue(undefined);
    const repository: RoutineRepository = {
      create,
      list: vi.fn().mockResolvedValue([]),
      listCompletions: vi.fn().mockResolvedValue([]),
      complete: vi.fn().mockResolvedValue(undefined),
      undoCompletion: vi.fn().mockResolvedValue(undefined),
    };
    const result = await createDailyRoutine(
      { title: '  Water flowers  ' },
      {
        repository,
        now: () => new Date('2026-08-21T12:00:00.000Z'),
        id: () => 'routine-1',
        localDate: () => '2026-08-21' as LocalDate,
        timeZone: () => 'Europe/Kyiv',
      },
    );

    expect(result.routine).toMatchObject({
      id: 'routine-1',
      title: 'Water flowers',
      status: 'active',
    });
    expect(result.schedule).toEqual({
      routineId: 'routine-1',
      kind: 'daily',
      startLocalDate: '2026-08-21',
      timeZone: 'Europe/Kyiv',
    });
    expect(create).toHaveBeenCalledWith(result);
  });

  it('rejects invalid input before persistence', async () => {
    const create = vi.fn();
    const repository: RoutineRepository = {
      create,
      list: vi.fn().mockResolvedValue([]),
      listCompletions: vi.fn().mockResolvedValue([]),
      complete: vi.fn().mockResolvedValue(undefined),
      undoCompletion: vi.fn().mockResolvedValue(undefined),
    };
    await expect(
      createDailyRoutine(
        { title: ' ' },
        {
          repository,
          now: () => new Date(),
          id: () => 'id',
          localDate: () => '2026-08-21' as LocalDate,
          timeZone: () => 'UTC',
        },
      ),
    ).rejects.toThrow('Enter a routine name.');
    expect(create).not.toHaveBeenCalled();
  });
});
