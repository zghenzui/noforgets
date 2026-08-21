import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../../app/useDocumentTitle';

export default function CreateRoutinePlaceholder() {
  useDocumentTitle('Create a routine');
  return (
    <main className="content-page" id="main-content">
      <section className="message-card">
        <p className="eyebrow">Coming in the next story</p>
        <h1>Create a routine</h1>
        <p>The foundation is ready. Routine creation arrives in US-002.</p>
        <Link className="button button--secondary" to="/today">
          Back to Today
        </Link>
      </section>
    </main>
  );
}
