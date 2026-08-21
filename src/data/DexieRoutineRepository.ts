import type {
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

  subscribeStorageError(listener: (error: Error) => void): () => void {
    return this.database.subscribeStorageError(listener);
  }
}
