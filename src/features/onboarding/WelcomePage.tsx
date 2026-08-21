import { useNavigate } from 'react-router-dom';
import { completeOnboarding } from '../../app/onboardingPreference';
import { useDocumentTitle } from '../../app/useDocumentTitle';

export function WelcomePage() {
  const navigate = useNavigate();
  useDocumentTitle('Welcome');

  const finish = () => {
    completeOnboarding();
    navigate('/today', { replace: true });
  };

  return (
    <main className="welcome-page" id="main-content">
      <div className="welcome-visual" aria-hidden="true">
        <span className="orbit orbit--one" />
        <span className="orbit orbit--two" />
        <span className="leaf leaf--one" />
        <span className="leaf leaf--two" />
        <span className="welcome-mark">N</span>
      </div>
      <section className="welcome-copy" aria-labelledby="welcome-title">
        <p className="eyebrow">Welcome to NoForgets</p>
        <h1 id="welcome-title">Small routines, gently remembered.</h1>
        <p className="welcome-lead">
          Keep everyday tasks in one calm place. No account needed—your routines
          stay in this browser.
        </p>
        <div className="welcome-actions">
          <button
            className="button button--primary button--large"
            type="button"
            onClick={finish}
          >
            Get started
          </button>
          <button
            className="button button--quiet button--large"
            type="button"
            onClick={finish}
          >
            Skip introduction
          </button>
        </div>
      </section>
    </main>
  );
}
