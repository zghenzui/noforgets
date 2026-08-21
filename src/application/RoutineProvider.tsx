/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { createDailyRoutine } from '../domain/routines/createDailyRoutine';
import type {
  RoutineRepository,
  RoutineWithSchedule,
} from '../domain/routines/types';
import { currentTimeZone, toLocalDate } from '../services/date';
import { routineRepository } from './routines';

interface RoutineContextValue {
  routines: readonly RoutineWithSchedule[];
  loading: boolean;
  loadError?: Error;
  createDaily: (title: string) => Promise<RoutineWithSchedule>;
  reload: () => Promise<void>;
}

const RoutineContext = createContext<RoutineContextValue | undefined>(
  undefined,
);

export function RoutineProvider({
  children,
  repository = routineRepository,
}: {
  children: ReactNode;
  repository?: RoutineRepository;
}) {
  const [routines, setRoutines] = useState<readonly RoutineWithSchedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<Error>();

  const reload = useCallback(async () => {
    try {
      const storedRoutines = await repository.list();
      setLoadError(undefined);
      setRoutines(storedRoutines);
    } catch (error) {
      setLoadError(
        error instanceof Error ? error : new Error('Unable to load routines.'),
      );
    } finally {
      setLoading(false);
    }
  }, [repository]);

  // Repository hydration synchronizes this provider with external browser storage.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => void reload(), [reload]);

  useEffect(() => {
    return repository.subscribeStorageError?.((error) => {
      setLoadError(error);
      setLoading(false);
    });
  }, [repository]);

  const createDaily = useCallback(
    async (title: string) => {
      const routine = await createDailyRoutine(
        { title },
        {
          repository,
          now: () => new Date(),
          id: () => crypto.randomUUID(),
          localDate: toLocalDate,
          timeZone: currentTimeZone,
        },
      );
      setRoutines((current) => [...current, routine]);
      return routine;
    },
    [repository],
  );

  const value = useMemo(
    () => ({ routines, loading, loadError, createDaily, reload }),
    [routines, loading, loadError, createDaily, reload],
  );
  return (
    <RoutineContext.Provider value={value}>{children}</RoutineContext.Provider>
  );
}

export function useRoutines(): RoutineContextValue {
  const context = useContext(RoutineContext);
  if (!context)
    throw new Error('useRoutines must be used inside RoutineProvider.');
  return context;
}
