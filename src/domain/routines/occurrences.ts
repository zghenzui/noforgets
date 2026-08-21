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
  if (
    value.routine.status !== 'active' ||
    value.schedule.startLocalDate > localDate
  )
    return false;
  if (value.schedule.kind === 'daily') return true;
  if (value.schedule.kind === 'weekdays') {
    return value.schedule.weekdays.includes(weekdayOf(localDate));
  }
  return (
    calendarDayDifference(value.schedule.startLocalDate, localDate) %
      value.schedule.intervalDays ===
    0
  );
}

function dateParts(value: LocalDate): [number, number, number] {
  const [year, month, day] = value.split('-').map(Number);
  return [year ?? 0, month ?? 0, day ?? 0];
}

export function calendarDayDifference(from: LocalDate, to: LocalDate): number {
  const [fromYear, fromMonth, fromDay] = dateParts(from);
  const [toYear, toMonth, toDay] = dateParts(to);
  return Math.round(
    (Date.UTC(toYear, toMonth - 1, toDay) -
      Date.UTC(fromYear, fromMonth - 1, fromDay)) /
      86_400_000,
  );
}

export function weekdayOf(localDate: LocalDate) {
  const [year, month, day] = dateParts(localDate);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay() as
    0 | 1 | 2 | 3 | 4 | 5 | 6;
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
