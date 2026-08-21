import { Link } from 'react-router-dom';
import { useRoutines } from '../../application/RoutineProvider';
import { useDocumentTitle } from '../../app/useDocumentTitle';
import { scheduleSummary } from '../../domain/routines/schedulePresentation';
import { formatLocalDate } from '../../services/date';

export default function RoutinesPage() {
  useDocumentTitle('Routines');
  const { routines, loading, loadError } = useRoutines();
  return (
    <main className="content-page" id="main-content">
      <header className="page-heading">
        <p className="eyebrow">Your rhythm</p>
        <h1>Routines</h1>
        <p>Everything you want to remember, in one place.</p>
      </header>
      {loadError && (
        <div className="form-alert" role="alert">
          <strong>We couldn’t load your routines</strong>
          <p>Refresh the page to try again.</p>
        </div>
      )}
      {loading ? (
        <p role="status">Loading routines…</p>
      ) : routines.length ? (
        <section
          className="routine-section"
          aria-labelledby="all-routines-title"
        >
          <div className="section-heading">
            <h2 id="all-routines-title">All routines</h2>
            <span>{routines.length}</span>
          </div>
          <ul className="routine-list">
            {routines.map(({ routine, schedule }) => (
              <li className="routine-card" key={routine.id}>
                <span className="routine-dot" aria-hidden="true" />
                <div>
                  <h3>
                    <Link to={`/routines/${routine.id}`}>{routine.title}</Link>
                  </h3>
                  <p>
                    {scheduleSummary(schedule)} · Started{' '}
                    {formatLocalDate(schedule.startLocalDate)}
                  </p>
                  {routine.status === 'paused' && (
                    <span className="status-badge">Paused</span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <section className="empty-card" aria-labelledby="routines-empty-title">
          <div className="empty-symbol empty-symbol--sprout" aria-hidden="true">
            <span>⌁</span>
          </div>
          <h2 id="routines-empty-title">No routines yet</h2>
          <p>Add something you’d like to remember regularly.</p>
          <Link className="button button--primary" to="/create">
            Create a routine
          </Link>
        </section>
      )}
    </main>
  );
}
