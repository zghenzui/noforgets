import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useRoutines } from '../../application/RoutineProvider';
import { useDocumentTitle } from '../../app/useDocumentTitle';
import type { Completion, SaveRoutineInput } from '../../domain/routines/types';
import { formatLocalDate } from '../../services/date';
import { RoutineForm } from './RoutineForm';

export default function RoutineDetailsPage() {
  const { routineId } = useParams();
  const navigate = useNavigate();
  const context = useRoutines();
  const value = context.routines.find(
    ({ routine }) => routine.id === routineId,
  );
  const [editing, setEditing] = useState(false);
  const [history, setHistory] = useState<readonly Completion[]>([]);
  const [confirming, setConfirming] = useState(false);
  const [notice, setNotice] = useState<string>();
  useDocumentTitle(value?.routine.title ?? 'Routine details');
  useEffect(() => {
    if (value) void context.getHistory(value.routine.id).then(setHistory);
  }, [context, value]);
  if (context.loading)
    return (
      <main className="content-page" id="main-content">
        <p role="status">Loading routine…</p>
      </main>
    );
  if (!value)
    return (
      <main className="content-page" id="main-content">
        <h1>Routine not found</h1>
        <p>It may have been removed.</p>
        <Link to="/routines">Back to routines</Link>
      </main>
    );
  const s = value.schedule;
  const initial: SaveRoutineInput = {
    title: value.routine.title,
    schedule:
      s.kind === 'daily'
        ? { kind: s.kind, startLocalDate: s.startLocalDate }
        : s.kind === 'weekdays'
          ? {
              kind: s.kind,
              startLocalDate: s.startLocalDate,
              weekdays: s.weekdays,
            }
          : {
              kind: s.kind,
              startLocalDate: s.startLocalDate,
              intervalDays: s.intervalDays,
            },
  };
  return (
    <main className="content-page" id="main-content">
      <header className="page-heading page-heading--compact">
        <p className="eyebrow">Routine details</p>
        <h1>{value.routine.title}</h1>
        {value.routine.status === 'paused' && (
          <span className="status-badge">Paused</span>
        )}
      </header>
      {notice && <p role="status">{notice}</p>}
      {editing ? (
        <RoutineForm
          initial={initial}
          submitLabel="Save changes"
          onSave={async (input) => {
            await context.updateRoutine(value.routine.id, input);
            setEditing(false);
            setNotice('Changes saved.');
          }}
          onCancel={() => setEditing(false)}
        />
      ) : (
        <>
          <div className="detail-actions">
            <button
              className="button button--primary"
              onClick={() => setEditing(true)}
            >
              Edit routine
            </button>
            <button
              className="button button--secondary"
              onClick={async () => {
                const status =
                  value.routine.status === 'active' ? 'paused' : 'active';
                await context.setRoutineStatus(value.routine.id, status);
                setNotice(
                  status === 'paused' ? 'Routine paused.' : 'Routine resumed.',
                );
              }}
            >
              {value.routine.status === 'active'
                ? 'Pause routine'
                : 'Resume routine'}
            </button>
          </div>
          <section className="history-section">
            <h2>Recent history</h2>
            {history.length ? (
              <ul className="history-list">
                {history.map((item) => (
                  <li key={item.id}>
                    <time dateTime={item.occurrenceLocalDate}>
                      {formatLocalDate(item.occurrenceLocalDate)}
                    </time>
                    <span>Completed</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p>No completions yet. Completed days will appear here.</p>
            )}
          </section>
          <section className="danger-zone">
            <h2>Danger zone</h2>
            <button
              className="button button--danger"
              onClick={() => setConfirming(true)}
            >
              Delete routine
            </button>
          </section>
        </>
      )}
      {confirming && (
        <div className="dialog-backdrop">
          <section
            className="confirm-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-title"
          >
            <h2 id="delete-title">Delete “{value.routine.title}”?</h2>
            <p>This removes the routine and its completion history.</p>
            <div className="dialog-actions">
              <button
                className="button button--secondary"
                autoFocus
                onClick={() => setConfirming(false)}
              >
                Keep routine
              </button>
              <button
                className="button button--danger"
                onClick={async () => {
                  await context.deleteRoutine(value.routine.id);
                  navigate('/routines', { replace: true });
                }}
              >
                Delete permanently
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
