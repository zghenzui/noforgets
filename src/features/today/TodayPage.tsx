import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../../app/useDocumentTitle';

export function TodayPage() {
  useDocumentTitle('Today');
  const today = new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(new Date());

  return (
    <main className="content-page" id="main-content">
      <header className="page-heading">
        <p className="eyebrow">{today}</p>
        <h1 tabIndex={-1}>Today</h1>
        <p>What needs a little attention?</p>
      </header>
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
    </main>
  );
}
