import { Link, useLocation } from 'react-router-dom';
import { useRoutines } from '../../application/RoutineProvider';
import { useDocumentTitle } from '../../app/useDocumentTitle';
import { toLocalDate } from '../../services/date';

export function TodayPage() {
  useDocumentTitle('Today');
  const { routines, loading, loadError } = useRoutines();
  const location = useLocation();
  const notice = (location.state as { notice?: string } | null)?.notice;
  const today = new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(new Date());
  const todayKey = toLocalDate(new Date());
  const dueRoutines = routines.filter(
    ({ routine, schedule }) =>
      routine.status === 'active' && schedule.startLocalDate <= todayKey,
  );

  return (
    <main className="content-page" id="main-content">
      <header className="page-heading">
        <p className="eyebrow">{today}</p>
        <h1 tabIndex={-1}>Today</h1>
        <p>What needs a little attention?</p>
      </header>
      {notice && (
        <p className="status-banner" role="status">
          {notice}
        </p>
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
        <section className="routine-section" aria-labelledby="todo-title">
          <div className="section-heading">
            <h2 id="todo-title">To do</h2>
            <span>{dueRoutines.length}</span>
          </div>
          <ul className="routine-list">
            {dueRoutines.map(({ routine }) => (
              <li className="routine-card" key={routine.id}>
                <span className="routine-dot" aria-hidden="true" />
                <div>
                  <h3>{routine.title}</h3>
                  <p>Every day</p>
                </div>
              </li>
            ))}
          </ul>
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
