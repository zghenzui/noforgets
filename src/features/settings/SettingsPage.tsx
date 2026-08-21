import { useDocumentTitle } from '../../app/useDocumentTitle';

export default function SettingsPage() {
  useDocumentTitle('Settings');
  return (
    <main className="content-page" id="main-content">
      <header className="page-heading">
        <p className="eyebrow">Make it yours</p>
        <h1>Settings</h1>
        <p>NoForgets follows your device preferences.</p>
      </header>
      <div className="settings-grid">
        <section className="settings-card" aria-labelledby="data-title">
          <span className="settings-kicker" aria-hidden="true">
            01
          </span>
          <div>
            <h2 id="data-title">Your data</h2>
            <p>
              Your routines stay in this browser. No account is required, and
              nothing is sent to a server. Clearing this site’s data may remove
              your routines.
            </p>
          </div>
        </section>
        <section className="settings-card" aria-labelledby="appearance-title">
          <span className="settings-kicker" aria-hidden="true">
            02
          </span>
          <div>
            <h2 id="appearance-title">Appearance</h2>
            <p>
              Colors follow your device’s light or dark theme. Motion is reduced
              automatically when you request it.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
