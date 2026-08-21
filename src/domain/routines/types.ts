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

export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface WeekdaySchedule {
  routineId: RoutineId;
  kind: 'weekdays';
  startLocalDate: LocalDate;
  timeZone: string;
  weekdays: readonly Weekday[];
}

export interface IntervalSchedule {
  routineId: RoutineId;
  kind: 'interval';
  startLocalDate: LocalDate;
  timeZone: string;
  intervalDays: number;
}

export type Schedule = DailySchedule | WeekdaySchedule | IntervalSchedule;

export interface RoutineWithSchedule {
  routine: Routine;
  schedule: Schedule;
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

export type ScheduleInput =
  | { kind: 'daily'; startLocalDate: LocalDate }
  | {
      kind: 'weekdays';
      startLocalDate: LocalDate;
      weekdays: readonly Weekday[];
    }
  | { kind: 'interval'; startLocalDate: LocalDate; intervalDays: number };

export interface SaveRoutineInput {
  title: string;
  schedule: ScheduleInput;
}

export interface RoutineRepository {
  create(value: RoutineWithSchedule): Promise<void>;
  update?(value: RoutineWithSchedule): Promise<void>;
  delete?(routineId: RoutineId): Promise<void>;
  list(): Promise<readonly RoutineWithSchedule[]>;
  listHistory?(routineId: RoutineId): Promise<readonly Completion[]>;
  listCompletions(localDate: LocalDate): Promise<readonly Completion[]>;
  complete(value: Completion): Promise<void>;
  undoCompletion(routineId: RoutineId, localDate: LocalDate): Promise<void>;
  subscribeStorageError?(listener: (error: Error) => void): () => void;
}
