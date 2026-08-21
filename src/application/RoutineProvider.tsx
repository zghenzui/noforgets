/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createDailyRoutine } from '../domain/routines/createDailyRoutine';
import { createCompletion } from '../domain/routines/occurrences';
import type {
  Completion,
  LocalDate,
  RoutineId,
  RoutineRepository,
  RoutineWithSchedule,
} from '../domain/routines/types';
import {
  currentTimeZone,
  millisecondsUntilNextLocalDay,
  toLocalDate,
} from '../services/date';
import { routineRepository } from './routines';

interface RoutineContextValue {
  routines: readonly RoutineWithSchedule[];
  completions: readonly Completion[];
  currentLocalDate: LocalDate;
  pendingRoutineIds: ReadonlySet<RoutineId>;
  loading: boolean;
  loadError?: Error;
  mutationError?: string;
  mutationNotice?: string;
  createDaily: (title: string) => Promise<RoutineWithSchedule>;
  completeToday: (routineId: RoutineId) => Promise<void>;
  undoToday: (routineId: RoutineId) => Promise<void>;
  clearMutationError: () => void;
  reload: () => Promise<void>;
}

const RoutineContext = createContext<RoutineContextValue | undefined>(
  undefined,
);

export function RoutineProvider({
  children,
  repository = routineRepository,
  clock = () => new Date(),
}: {
  children: ReactNode;
  repository?: RoutineRepository;
  clock?: () => Date;
}) {
  const [routines, setRoutines] = useState<readonly RoutineWithSchedule[]>([]);
  const [currentLocalDate, setCurrentLocalDate] = useState(() =>
    toLocalDate(clock()),
  );
  const [completions, setCompletions] = useState<readonly Completion[]>([]);
  const [pendingRoutineIds, setPendingRoutineIds] = useState<
    ReadonlySet<RoutineId>
  >(() => new Set());
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<Error>();
  const [mutationError, setMutationError] = useState<string>();
  const [mutationNotice, setMutationNotice] = useState<string>();
  const pendingRef = useRef(new Set<RoutineId>());

  const reload = useCallback(async () => {
    try {
      const localDate = toLocalDate(clock());
      const [storedRoutines, storedCompletions] = await Promise.all([
        repository.list(),
        repository.listCompletions(localDate),
      ]);
      setLoadError(undefined);
      setCurrentLocalDate(localDate);
      setRoutines(storedRoutines);
      setCompletions(storedCompletions);
    } catch (error) {
      setLoadError(
        error instanceof Error ? error : new Error('Unable to load routines.'),
      );
    } finally {
      setLoading(false);
    }
  }, [clock, repository]);

  // Repository hydration synchronizes this provider with external browser storage.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => void reload(), [reload]);

  useEffect(() => {
    return repository.subscribeStorageError?.((error) => {
      setLoadError(error);
      setLoading(false);
    });
  }, [repository]);

  useEffect(() => {
    const refreshWhenVisible = () => {
      if (document.visibilityState === 'visible') void reload();
    };
    document.addEventListener('visibilitychange', refreshWhenVisible);
    window.addEventListener('focus', refreshWhenVisible);
    const now = clock();
    const timeout = window.setTimeout(
      () => void reload(),
      millisecondsUntilNextLocalDay(now),
    );
    return () => {
      document.removeEventListener('visibilitychange', refreshWhenVisible);
      window.removeEventListener('focus', refreshWhenVisible);
      window.clearTimeout(timeout);
    };
  }, [clock, currentLocalDate, reload]);

  const createDaily = useCallback(
    async (title: string) => {
      const routine = await createDailyRoutine(
        { title },
        {
          repository,
          now: clock,
          id: () => crypto.randomUUID(),
          localDate: toLocalDate,
          timeZone: currentTimeZone,
        },
      );
      setRoutines((current) => [...current, routine]);
      return routine;
    },
    [clock, repository],
  );

  const setPending = useCallback((routineId: RoutineId, pending: boolean) => {
    if (pending) pendingRef.current.add(routineId);
    else pendingRef.current.delete(routineId);
    setPendingRoutineIds((current) => {
      const next = new Set(current);
      if (pending) next.add(routineId);
      else next.delete(routineId);
      return next;
    });
  }, []);

  const completeToday = useCallback(
    async (routineId: RoutineId) => {
      if (pendingRef.current.has(routineId)) return;
      const localDate = currentLocalDate;
      const completion = createCompletion(routineId, localDate, clock());
      setMutationError(undefined);
      const routineTitle =
        routines.find(({ routine }) => routine.id === routineId)?.routine
          .title ?? 'Routine';
      setMutationNotice(`${routineTitle} completed for today.`);
      setPending(routineId, true);
      setCompletions((current) =>
        current.some(({ id }) => id === completion.id)
          ? current
          : [...current, completion],
      );
      try {
        await repository.complete(completion);
      } catch {
        setCompletions((current) =>
          current.filter(({ id }) => id !== completion.id),
        );
        setMutationError(
          'We couldn’t save that completion. Your routine is still in To do.',
        );
        setMutationNotice(undefined);
      } finally {
        setPending(routineId, false);
      }
    },
    [clock, currentLocalDate, repository, routines, setPending],
  );

  const undoToday = useCallback(
    async (routineId: RoutineId) => {
      if (pendingRef.current.has(routineId)) return;
      const localDate = currentLocalDate;
      const existing = completions.find(
        (item) =>
          item.routineId === routineId &&
          item.occurrenceLocalDate === localDate,
      );
      if (!existing) return;
      setMutationError(undefined);
      const routineTitle =
        routines.find(({ routine }) => routine.id === routineId)?.routine
          .title ?? 'Routine';
      setMutationNotice(`${routineTitle} moved back to To do.`);
      setPending(routineId, true);
      setCompletions((current) =>
        current.filter(({ id }) => id !== existing.id),
      );
      try {
        await repository.undoCompletion(routineId, localDate);
      } catch {
        setCompletions((current) =>
          current.some(({ id }) => id === existing.id)
            ? current
            : [...current, existing],
        );
        setMutationError(
          'We couldn’t undo that completion. It remains done for today.',
        );
        setMutationNotice(undefined);
      } finally {
        setPending(routineId, false);
      }
    },
    [completions, currentLocalDate, repository, routines, setPending],
  );

  const value = useMemo(
    () => ({
      routines,
      completions,
      currentLocalDate,
      pendingRoutineIds,
      loading,
      loadError,
      mutationError,
      mutationNotice,
      createDaily,
      completeToday,
      undoToday,
      clearMutationError: () => setMutationError(undefined),
      reload,
    }),
    [
      routines,
      completions,
      currentLocalDate,
      pendingRoutineIds,
      loading,
      loadError,
      mutationError,
      mutationNotice,
      createDaily,
      completeToday,
      undoToday,
      reload,
    ],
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
