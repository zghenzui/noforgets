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

export interface CreateDailyRoutineInput {
  title: string;
  startLocalDate?: LocalDate;
}

export interface RoutineRepository {
  create(value: RoutineWithSchedule): Promise<void>;
  list(): Promise<readonly RoutineWithSchedule[]>;
  subscribeStorageError?(listener: (error: Error) => void): () => void;
}
