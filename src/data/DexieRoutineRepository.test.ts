import { afterEach, describe, expect, it, vi } from 'vitest';
import Dexie from 'dexie';
import type {
  LocalDate,
  RoutineId,
  RoutineWithSchedule,
} from '../domain/routines/types';
import { NoForgetsDatabase, DATABASE_VERSION } from './database';
import { DexieRoutineRepository } from './DexieRoutineRepository';
import { StorageError } from './storageError';

const databases: NoForgetsDatabase[] = [];
function createDatabase(name = `noforgets-test-${crypto.randomUUID()}`) {
  const database = new NoForgetsDatabase(name);
  databases.push(database);
  return database;
}
function aggregate(
  id: string,
  createdAt = '2026-08-21T08:00:00.000Z',
): RoutineWithSchedule {
  return {
    routine: {
      id: id as RoutineId,
      title: `Routine ${id}`,
      status: 'active',
      createdAt,
      updatedAt: createdAt,
    },
    schedule: {
      routineId: id as RoutineId,
      kind: 'daily',
      startLocalDate: '2026-08-21' as LocalDate,
      timeZone: 'Europe/Kyiv',
    },
  };
}

afterEach(async () => {
  await Promise.all(databases.splice(0).map((database) => database.delete()));
});

describe('DexieRoutineRepository', () => {
  it('creates the v1 stores atomically and returns stable creation order', async () => {
    const database = createDatabase();
    const repository = new DexieRoutineRepository(database);
    await repository.create(aggregate('later', '2026-08-22T08:00:00.000Z'));
    await repository.create(aggregate('first'));
    expect(database.verno).toBe(DATABASE_VERSION);
    expect((await repository.list()).map(({ routine }) => routine.id)).toEqual([
      'first',
      'later',
    ]);
    expect(database.tables.map(({ name }) => name).sort()).toEqual([
      'completions',
      'routines',
      'schedules',
    ]);
  });

  it('survives closing and reopening the database', async () => {
    const database = createDatabase();
    const databaseName = database.name;
    const repository = new DexieRoutineRepository(database);
    await repository.create(aggregate('persisted'));
    database.close();
    const reopenedRepository = new DexieRoutineRepository(
      createDatabase(databaseName),
    );
    expect((await reopenedRepository.list())[0]?.routine.title).toBe(
      'Routine persisted',
    );
  });

  it('maps duplicate identifiers to a typed conflict error', async () => {
    const repository = new DexieRoutineRepository(createDatabase());
    await repository.create(aggregate('same'));
    await expect(repository.create(aggregate('same'))).rejects.toMatchObject({
      code: 'conflict',
    } satisfies Partial<StorageError>);
  });

  it('rolls back the routine when its schedule cannot be written', async () => {
    const database = createDatabase();
    const repository = new DexieRoutineRepository(database);
    vi.spyOn(database.schedules, 'add').mockRejectedValueOnce(
      new DOMException('Schedule failed', 'QuotaExceededError'),
    );
    await expect(
      repository.create(aggregate('rollback')),
    ).rejects.toMatchObject({
      code: 'quota-exceeded',
    });
    expect(await database.routines.count()).toBe(0);
    expect(await database.schedules.count()).toBe(0);
  });

  it('migrates a populated v1 database without losing routines', async () => {
    const name = `noforgets-v1-${crypto.randomUUID()}`;
    const legacy = new Dexie(name);
    legacy.version(1).stores({
      routines: '&id, status, createdAt, updatedAt, [status+createdAt]',
      schedules: '&routineId, kind, startLocalDate, [kind+startLocalDate]',
    });
    const value = aggregate('legacy');
    await legacy.table('routines').add(value.routine);
    await legacy.table('schedules').add(value.schedule);
    legacy.close();

    const database = createDatabase(name);
    const repository = new DexieRoutineRepository(database);
    expect((await repository.list())[0]?.routine.id).toBe('legacy');
    expect(await repository.listCompletions('2026-08-21' as LocalDate)).toEqual(
      [],
    );
  });

  it('persists completion idempotently and undoes only its local date', async () => {
    const database = createDatabase();
    const repository = new DexieRoutineRepository(database);
    const first = {
      id: 'same:2026-08-21',
      routineId: 'same' as RoutineId,
      occurrenceLocalDate: '2026-08-21' as LocalDate,
      completedAt: '2026-08-21T08:00:00.000Z',
    };
    await repository.complete(first);
    await repository.complete({
      ...first,
      completedAt: '2026-08-21T09:00:00.000Z',
    });
    await repository.complete({
      ...first,
      id: 'same:2026-08-22',
      occurrenceLocalDate: '2026-08-22' as LocalDate,
    });
    expect(await database.completions.count()).toBe(2);
    expect(
      (await repository.listCompletions(first.occurrenceLocalDate))[0]
        ?.completedAt,
    ).toBe(first.completedAt);
    await repository.undoCompletion(first.routineId, first.occurrenceLocalDate);
    await repository.undoCompletion(first.routineId, first.occurrenceLocalDate);
    expect(await database.completions.count()).toBe(1);
  });

  it('updates schedules, retains history, and cascades deletion', async () => {
    const database = createDatabase();
    const repository = new DexieRoutineRepository(database);
    const value = aggregate('managed');
    await repository.create(value);
    await repository.complete({
      id: 'managed:2026-08-21',
      routineId: value.routine.id,
      occurrenceLocalDate: '2026-08-21' as LocalDate,
      completedAt: '2026-08-21T09:00:00.000Z',
    });
    await repository.update({
      ...value,
      routine: { ...value.routine, status: 'paused' },
      schedule: {
        routineId: value.routine.id,
        kind: 'interval',
        startLocalDate: '2026-08-21' as LocalDate,
        timeZone: 'Europe/Kyiv',
        intervalDays: 3,
      },
    });
    expect((await repository.list())[0]).toMatchObject({
      routine: { status: 'paused' },
      schedule: { kind: 'interval', intervalDays: 3 },
    });
    expect(await repository.listHistory(value.routine.id)).toHaveLength(1);
    await repository.delete(value.routine.id);
    expect(await repository.list()).toEqual([]);
    expect(await repository.listHistory(value.routine.id)).toEqual([]);
  });
});
