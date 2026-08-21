import { normalizeRoutineTitle, validateRoutineTitle } from './title';
import type { RoutineDependencies } from './createDailyRoutine';
import type {
  RoutineId,
  RoutineWithSchedule,
  SaveRoutineInput,
  Schedule,
} from './types';

export function validateSchedule(
  input: SaveRoutineInput['schedule'],
): string | undefined {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.startLocalDate))
    return 'Choose a valid start date.';
  if (input.kind === 'weekdays' && input.weekdays.length === 0)
    return 'Choose at least one weekday.';
  if (
    input.kind === 'weekdays' &&
    new Set(input.weekdays).size !== input.weekdays.length
  )
    return 'Choose each weekday only once.';
  if (
    input.kind === 'interval' &&
    (!Number.isInteger(input.intervalDays) ||
      input.intervalDays < 2 ||
      input.intervalDays > 365)
  )
    return 'Interval must be a whole number from 2 to 365.';
}

function scheduleFor(
  id: RoutineId,
  input: SaveRoutineInput['schedule'],
  timeZone: string,
): Schedule {
  return { routineId: id, timeZone, ...input } as Schedule;
}

export async function createRoutine(
  input: SaveRoutineInput,
  dependencies: RoutineDependencies,
): Promise<RoutineWithSchedule> {
  const error =
    validateRoutineTitle(input.title) ?? validateSchedule(input.schedule);
  if (error) throw new Error(error);
  const now = dependencies.now();
  const id = dependencies.id() as RoutineId;
  const value: RoutineWithSchedule = {
    routine: {
      id,
      title: normalizeRoutineTitle(input.title),
      status: 'active',
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    },
    schedule: scheduleFor(id, input.schedule, dependencies.timeZone()),
  };
  await dependencies.repository.create(value);
  return value;
}

export async function updateRoutine(
  current: RoutineWithSchedule,
  input: SaveRoutineInput,
  dependencies: RoutineDependencies,
): Promise<RoutineWithSchedule> {
  const error =
    validateRoutineTitle(input.title) ?? validateSchedule(input.schedule);
  if (error) throw new Error(error);
  const value: RoutineWithSchedule = {
    routine: {
      ...current.routine,
      title: normalizeRoutineTitle(input.title),
      updatedAt: dependencies.now().toISOString(),
    },
    schedule: scheduleFor(
      current.routine.id,
      input.schedule,
      current.schedule.timeZone,
    ),
  };
  if (!dependencies.repository.update)
    throw new Error('Routine updates are unavailable.');
  await dependencies.repository.update(value);
  return value;
}
