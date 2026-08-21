import type {
  Completion,
  LocalDate,
  RoutineId,
  RoutineWithSchedule,
} from './types';

export function isDueOn(
  value: RoutineWithSchedule,
  localDate: LocalDate,
): boolean {
  return (
    value.routine.status === 'active' &&
    value.schedule.startLocalDate <= localDate
  );
}

export function completionId(
  routineId: RoutineId,
  localDate: LocalDate,
): string {
  return `${routineId}:${localDate}`;
}

export function createCompletion(
  routineId: RoutineId,
  localDate: LocalDate,
  completedAt: Date,
): Completion {
  return {
    id: completionId(routineId, localDate),
    routineId,
    occurrenceLocalDate: localDate,
    completedAt: completedAt.toISOString(),
  };
}
