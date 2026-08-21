import { afterEach, describe, expect, it, vi } from 'vitest';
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
    expect(await database.tables.map(({ name }) => name).sort()).toEqual([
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
});
