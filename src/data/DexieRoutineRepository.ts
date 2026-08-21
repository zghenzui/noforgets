import type {
  Completion,
  LocalDate,
  RoutineId,
  RoutineRepository,
  RoutineWithSchedule,
} from '../domain/routines/types';
import { NoForgetsDatabase } from './database';
import { mapStorageError } from './storageError';

export class DexieRoutineRepository implements RoutineRepository {
  constructor(private readonly database: NoForgetsDatabase) {}

  async create(value: RoutineWithSchedule): Promise<void> {
    try {
      await this.database.transaction(
        'rw',
        this.database.routines,
        this.database.schedules,
        async () => {
          await this.database.routines.add(value.routine);
          await this.database.schedules.add(value.schedule);
        },
      );
    } catch (error) {
      throw mapStorageError(error);
    }
  }

  async update(value: RoutineWithSchedule): Promise<void> {
    try {
      await this.database.transaction(
        'rw',
        this.database.routines,
        this.database.schedules,
        async () => {
          await this.database.routines.put(value.routine);
          await this.database.schedules.put(value.schedule);
        },
      );
    } catch (error) {
      throw mapStorageError(error);
    }
  }

  async delete(routineId: RoutineId): Promise<void> {
    try {
      await this.database.transaction(
        'rw',
        this.database.routines,
        this.database.schedules,
        this.database.completions,
        async () => {
          await this.database.routines.delete(routineId);
          await this.database.schedules.delete(routineId);
          await this.database.completions
            .where('routineId')
            .equals(routineId)
            .delete();
        },
      );
    } catch (error) {
      throw mapStorageError(error);
    }
  }

  async list(): Promise<readonly RoutineWithSchedule[]> {
    try {
      const routines = (await this.database.routines.toArray()).sort(
        (left, right) =>
          left.createdAt.localeCompare(right.createdAt) ||
          left.id.localeCompare(right.id),
      );
      const schedules = await this.database.schedules.bulkGet(
        routines.map(({ id }) => id),
      );
      return routines.flatMap((routine, index) => {
        const schedule = schedules[index];
        return schedule ? [{ routine, schedule }] : [];
      });
    } catch (error) {
      throw mapStorageError(error);
    }
  }

  async listCompletions(localDate: LocalDate): Promise<readonly Completion[]> {
    try {
      return await this.database.completions
        .where('occurrenceLocalDate')
        .equals(localDate)
        .toArray();
    } catch (error) {
      throw mapStorageError(error);
    }
  }

  async listHistory(routineId: RoutineId): Promise<readonly Completion[]> {
    try {
      return (
        await this.database.completions
          .where('routineId')
          .equals(routineId)
          .toArray()
      ).sort((left, right) =>
        right.occurrenceLocalDate.localeCompare(left.occurrenceLocalDate),
      );
    } catch (error) {
      throw mapStorageError(error);
    }
  }

  async complete(value: Completion): Promise<void> {
    try {
      await this.database.transaction(
        'rw',
        this.database.completions,
        async () => {
          const existing = await this.database.completions
            .where('[routineId+occurrenceLocalDate]')
            .equals([value.routineId, value.occurrenceLocalDate])
            .first();
          if (!existing) await this.database.completions.add(value);
        },
      );
    } catch (error) {
      if (error instanceof Error && error.name === 'ConstraintError') return;
      throw mapStorageError(error);
    }
  }

  async undoCompletion(
    routineId: RoutineId,
    localDate: LocalDate,
  ): Promise<void> {
    try {
      await this.database.completions.delete(`${routineId}:${localDate}`);
    } catch (error) {
      throw mapStorageError(error);
    }
  }

  subscribeStorageError(listener: (error: Error) => void): () => void {
    return this.database.subscribeStorageError(listener);
  }
}
