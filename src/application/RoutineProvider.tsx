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
import { createRoutine, updateRoutine } from '../domain/routines/saveRoutine';
import { createCompletion } from '../domain/routines/occurrences';
import type {
  Completion,
  LocalDate,
  RoutineId,
  RoutineRepository,
  RoutineWithSchedule,
  SaveRoutineInput,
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
  createRoutine: (input: SaveRoutineInput) => Promise<RoutineWithSchedule>;
  updateRoutine: (
    routineId: RoutineId,
    input: SaveRoutineInput,
  ) => Promise<void>;
  setRoutineStatus: (
    routineId: RoutineId,
    status: 'active' | 'paused',
  ) => Promise<void>;
  deleteRoutine: (routineId: RoutineId) => Promise<void>;
  getHistory: (routineId: RoutineId) => Promise<readonly Completion[]>;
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

  const dependencies = useMemo(
    () => ({
      repository,
      now: clock,
      id: () => crypto.randomUUID(),
      localDate: toLocalDate,
      timeZone: currentTimeZone,
    }),
    [clock, repository],
  );

  const createValue = useCallback(
    async (input: SaveRoutineInput) => {
      const routine = await createRoutine(input, dependencies);
      setRoutines((current) => [...current, routine]);
      return routine;
    },
    [dependencies],
  );

  const createDaily = useCallback(
    (title: string) =>
      createValue({
        title,
        schedule: { kind: 'daily', startLocalDate: toLocalDate(clock()) },
      }),
    [clock, createValue],
  );

  const updateValue = useCallback(
    async (routineId: RoutineId, input: SaveRoutineInput) => {
      const current = routines.find(({ routine }) => routine.id === routineId);
      if (!current) throw new Error('Routine not found.');
      const value = await updateRoutine(current, input, dependencies);
      setRoutines((items) =>
        items.map((item) => (item.routine.id === routineId ? value : item)),
      );
    },
    [dependencies, routines],
  );

  const setRoutineStatus = useCallback(
    async (routineId: RoutineId, status: 'active' | 'paused') => {
      const current = routines.find(({ routine }) => routine.id === routineId);
      if (!current) return;
      const value = {
        ...current,
        routine: {
          ...current.routine,
          status,
          updatedAt: clock().toISOString(),
        },
      };
      if (!repository.update)
        throw new Error('Routine updates are unavailable.');
      await repository.update(value);
      setRoutines((items) =>
        items.map((item) => (item.routine.id === routineId ? value : item)),
      );
    },
    [clock, repository, routines],
  );

  const deleteRoutine = useCallback(
    async (routineId: RoutineId) => {
      if (!repository.delete)
        throw new Error('Routine deletion is unavailable.');
      await repository.delete(routineId);
      setRoutines((items) =>
        items.filter(({ routine }) => routine.id !== routineId),
      );
      setCompletions((items) =>
        items.filter((item) => item.routineId !== routineId),
      );
    },
    [repository],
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
      createRoutine: createValue,
      updateRoutine: updateValue,
      setRoutineStatus,
      deleteRoutine,
      getHistory: (routineId: RoutineId) =>
        repository.listHistory?.(routineId) ?? Promise.resolve([]),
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
      createValue,
      updateValue,
      setRoutineStatus,
      deleteRoutine,
      repository,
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
