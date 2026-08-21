import { useLayoutEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useRoutines } from '../../application/RoutineProvider';
import { scheduleSummary } from '../../domain/routines/schedulePresentation';
import { useDocumentTitle } from '../../app/useDocumentTitle';
import { isDueOn } from '../../domain/routines/occurrences';
import type {
  LocalDate,
  RoutineWithSchedule,
} from '../../domain/routines/types';

function displayDate(value: LocalDate): string {
  const [year, month, day] = value.split('-').map(Number);
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(new Date(year ?? 1970, (month ?? 1) - 1, day ?? 1));
}

function RoutineSection({
  id,
  title,
  routines,
  completed,
  onToggle,
}: {
  id: string;
  title: string;
  routines: readonly RoutineWithSchedule[];
  completed: boolean;
  onToggle: (
    routineId: RoutineWithSchedule['routine']['id'],
    completed: boolean,
  ) => void;
}) {
  const { pendingRoutineIds } = useRoutines();
  if (routines.length === 0) return null;

  return (
    <section className="routine-section" aria-labelledby={id}>
      <div className="section-heading">
        <h2 id={id}>{title}</h2>
        <span aria-hidden="true">{routines.length}</span>
      </div>
      <ul className="routine-list">
        {routines.map(({ routine, schedule }) => {
          const pending = pendingRoutineIds.has(routine.id);
          return (
            <li
              className={`routine-card${completed ? ' routine-card--done' : ''}`}
              key={routine.id}
            >
              <button
                className="completion-button"
                type="button"
                aria-label={
                  completed
                    ? `Undo completion for ${routine.title}`
                    : `Mark ${routine.title} done`
                }
                aria-pressed={completed}
                disabled={pending}
                data-routine-id={routine.id}
                onClick={() => onToggle(routine.id, completed)}
              >
                <span aria-hidden="true">{completed ? '✓' : ''}</span>
              </button>
              <div className="routine-card-copy">
                <h3>{routine.title}</h3>
                <p>
                  {completed ? 'Completed today' : scheduleSummary(schedule)}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function TodayPage() {
  useDocumentTitle('Today');
  const {
    routines,
    completions,
    currentLocalDate,
    loading,
    loadError,
    mutationError,
    mutationNotice,
    pendingRoutineIds,
    completeToday,
    undoToday,
  } = useRoutines();
  const focusRoutineId = useRef<string | undefined>(undefined);
  const location = useLocation();
  const routeNotice = (location.state as { notice?: string } | null)?.notice;
  const dueRoutines = routines.filter((routine) =>
    isDueOn(routine, currentLocalDate),
  );
  const completedIds = new Set(completions.map(({ routineId }) => routineId));
  const toDo = dueRoutines.filter(
    ({ routine }) => !completedIds.has(routine.id),
  );
  const done = dueRoutines.filter(({ routine }) =>
    completedIds.has(routine.id),
  );

  useLayoutEffect(() => {
    if (!focusRoutineId.current) return;
    const matchingButton = [
      ...document.querySelectorAll<HTMLButtonElement>('[data-routine-id]'),
    ].find((button) => button.dataset.routineId === focusRoutineId.current);
    if (matchingButton && !matchingButton.disabled) {
      matchingButton.focus();
      focusRoutineId.current = undefined;
    }
  }, [completions, pendingRoutineIds]);

  const toggleRoutine = (
    routineId: RoutineWithSchedule['routine']['id'],
    completed: boolean,
  ) => {
    focusRoutineId.current = routineId;
    void (completed ? undoToday(routineId) : completeToday(routineId));
  };

  return (
    <main className="content-page" id="main-content">
      <header className="page-heading">
        <p className="eyebrow">{displayDate(currentLocalDate)}</p>
        <h1 tabIndex={-1}>Today</h1>
        <p>What needs a little attention?</p>
      </header>
      <p
        className="visually-hidden"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {mutationNotice ?? routeNotice ?? ''}
      </p>
      {routeNotice && <p className="status-banner">{routeNotice}</p>}
      {mutationError && (
        <div className="form-alert" role="alert">
          <strong>That update didn’t stick</strong>
          <p>{mutationError}</p>
        </div>
      )}
      {loadError && (
        <div className="form-alert" role="alert">
          <strong>We couldn’t load your routines</strong>
          <p>
            Refresh the page to try again. Your browser data has not been
            changed.
          </p>
        </div>
      )}
      {loading ? (
        <p role="status">Loading routines…</p>
      ) : dueRoutines.length > 0 ? (
        <div className="today-groups">
          {toDo.length === 0 && (
            <p className="all-done-message">All cared for today.</p>
          )}
          <RoutineSection
            id="todo-title"
            title="To do"
            routines={toDo}
            completed={false}
            onToggle={toggleRoutine}
          />
          <RoutineSection
            id="done-title"
            title="Done"
            routines={done}
            completed
            onToggle={toggleRoutine}
          />
        </div>
      ) : routines.length > 0 ? (
        <section className="empty-card" aria-labelledby="nothing-due-title">
          <div className="empty-symbol" aria-hidden="true">
            <span>○</span>
          </div>
          <h2 id="nothing-due-title">Nothing due today</h2>
          <p>
            Your routines are resting today. See everything in Routines or
            create another.
          </p>
          <div className="empty-actions">
            <Link className="button button--secondary" to="/routines">
              View routines
            </Link>
            <Link className="button button--primary" to="/create">
              Create a routine
            </Link>
          </div>
        </section>
      ) : (
        <section className="empty-card" aria-labelledby="today-empty-title">
          <div className="empty-symbol" aria-hidden="true">
            <span>✓</span>
          </div>
          <h2 id="today-empty-title">A quiet day</h2>
          <p>Create a routine and it’ll appear here whenever it’s due.</p>
          <Link className="button button--primary" to="/create">
            Create a routine
          </Link>
        </section>
      )}
    </main>
  );
}
