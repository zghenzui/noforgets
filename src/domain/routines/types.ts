export type RoutineId = string & { readonly __routineId: unique symbol };
export type LocalDate = string & { readonly __localDate: unique symbol };

export interface Routine {
  id: RoutineId;
  title: string;
  status: 'active' | 'paused';
  createdAt: string;
  updatedAt: string;
}

export interface DailySchedule {
  routineId: RoutineId;
  kind: 'daily';
  startLocalDate: LocalDate;
  timeZone: string;
}

export interface RoutineWithSchedule {
  routine: Routine;
  schedule: DailySchedule;
}

export interface Completion {
  id: string;
  routineId: RoutineId;
  occurrenceLocalDate: LocalDate;
  completedAt: string;
}

export interface CreateDailyRoutineInput {
  title: string;
  startLocalDate?: LocalDate;
}

export interface RoutineRepository {
  create(value: RoutineWithSchedule): Promise<void>;
  list(): Promise<readonly RoutineWithSchedule[]>;
  listCompletions(localDate: LocalDate): Promise<readonly Completion[]>;
  complete(value: Completion): Promise<void>;
  undoCompletion(routineId: RoutineId, localDate: LocalDate): Promise<void>;
  subscribeStorageError?(listener: (error: Error) => void): () => void;
}
