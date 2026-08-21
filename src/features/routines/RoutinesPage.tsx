import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../../app/useDocumentTitle';

export default function RoutinesPage() {
  useDocumentTitle('Routines');
  return (
    <main className="content-page" id="main-content">
      <header className="page-heading">
        <p className="eyebrow">Your rhythm</p>
        <h1>Routines</h1>
        <p>Everything you want to remember, in one place.</p>
      </header>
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
    </main>
  );
}
