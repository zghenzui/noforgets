import type {
  CreateDailyRoutineInput,
  LocalDate,
  RoutineId,
  RoutineRepository,
  RoutineWithSchedule,
} from './types';
import { normalizeRoutineTitle, validateRoutineTitle } from './title';

export interface RoutineDependencies {
  repository: RoutineRepository;
  now: () => Date;
  id: () => string;
  localDate: (date: Date) => LocalDate;
  timeZone: () => string;
}

export async function createDailyRoutine(
  input: CreateDailyRoutineInput,
  dependencies: RoutineDependencies,
): Promise<RoutineWithSchedule> {
  const validationError = validateRoutineTitle(input.title);
  if (validationError) throw new Error(validationError);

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
    schedule: {
      routineId: id,
      kind: 'daily',
      startLocalDate: input.startLocalDate ?? dependencies.localDate(now),
      timeZone: dependencies.timeZone(),
    },
  };

  await dependencies.repository.create(value);
  return value;
}
