import Dexie, { type Table } from 'dexie';
import type {
  Completion,
  DailySchedule,
  Routine,
} from '../domain/routines/types';
import { StorageError } from './storageError';

export const DATABASE_VERSION = 2;

export class NoForgetsDatabase extends Dexie {
  routines!: Table<Routine, string>;
  schedules!: Table<DailySchedule, string>;
  completions!: Table<Completion, string>;

  private readonly storageErrorListeners = new Set<
    (error: StorageError) => void
  >();

  constructor(name = 'noforgets') {
    super(name);
    this.version(1).stores({
      routines: '&id, status, createdAt, updatedAt, [status+createdAt]',
      schedules: '&routineId, kind, startLocalDate, [kind+startLocalDate]',
    });
    this.version(DATABASE_VERSION).stores({
      routines: '&id, status, createdAt, updatedAt, [status+createdAt]',
      schedules: '&routineId, kind, startLocalDate, [kind+startLocalDate]',
      completions:
        '&id, &[routineId+occurrenceLocalDate], routineId, occurrenceLocalDate, completedAt',
    });
    this.on('blocked', () => {
      const error = new StorageError(
        'blocked-upgrade',
        'A database upgrade is blocked by another NoForgets tab.',
      );
      this.storageErrorListeners.forEach((listener) => listener(error));
      this.close();
    });
    this.on('versionchange', () => this.close());
  }

  subscribeStorageError(listener: (error: StorageError) => void): () => void {
    this.storageErrorListeners.add(listener);
    return () => this.storageErrorListeners.delete(listener);
  }
}
