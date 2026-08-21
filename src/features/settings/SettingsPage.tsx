import { usePwa } from '../../application/PwaProvider';
import { useDocumentTitle } from '../../app/useDocumentTitle';

export default function SettingsPage() {
  useDocumentTitle('Settings');
  const { online } = usePwa();
  return (
    <main className="content-page" id="main-content">
      <header className="page-heading">
        <p className="eyebrow">Make it yours</p>
        <h1>Settings</h1>
        <p>
          NoForgets follows your device preferences and keeps routines local.
        </p>
      </header>
      <div className="settings-grid">
        <section className="settings-card" aria-labelledby="data-title">
          <span className="settings-kicker" aria-hidden="true">
            01
          </span>
          <div>
            <h2 id="data-title">Your local data</h2>
            <p>
              Routines stay in this browser profile. Nothing is sent to a
              server; there is no account, sync, cloud backup, or analytics.
              Clearing site data, using private browsing, browser storage
              eviction, or switching browsers or devices can remove or hide your
              routines.
            </p>
          </div>
        </section>
        <section className="settings-card" aria-labelledby="offline-title">
          <span className="settings-kicker" aria-hidden="true">
            02
          </span>
          <div>
            <h2 id="offline-title">Offline and install</h2>
            <p>
              {online ? 'You’re online.' : 'You’re currently offline.'} After
              the first successful load, installed app screens and local routine
              actions work without a connection. Installation availability and
              steps vary by browser; use your browser’s Install or Add to Home
              Screen command when offered.
            </p>
          </div>
        </section>
        <section className="settings-card" aria-labelledby="updates-title">
          <span className="settings-kicker" aria-hidden="true">
            03
          </span>
          <div>
            <h2 id="updates-title">Safe updates</h2>
            <p>
              Updates are downloaded in the background. NoForgets asks before
              refreshing and waits while a routine has unsaved changes. Saved
              IndexedDB data is not placed in the app cache.
            </p>
          </div>
        </section>
        <section className="settings-card" aria-labelledby="appearance-title">
          <span className="settings-kicker" aria-hidden="true">
            04
          </span>
          <div>
            <h2 id="appearance-title">Appearance and support</h2>
            <p>
              Colors follow your light or dark device theme, and motion follows
              reduced-motion preferences. For support, report an issue through
              the project repository and include your browser version—never
              include private routine names.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
