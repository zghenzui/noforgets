import { usePwa } from '../application/PwaProvider';

export function PwaStatus() {
  const { online, updateAvailable, unsavedChanges, refresh, dismissUpdate } =
    usePwa();
  return (
    <>
      {!online && (
        <div className="connection-banner" role="status">
          You’re offline. Your local routines still work.
        </div>
      )}
      {updateAvailable && (
        <aside className="update-banner" aria-labelledby="update-title">
          <div>
            <strong id="update-title">A fresh version is ready</strong>
            <p>
              {unsavedChanges
                ? 'Finish or discard your unsaved changes before refreshing.'
                : 'Refresh when you’re ready. Your saved routines stay on this device.'}
            </p>
          </div>
          <div className="update-actions">
            <button
              className="button button--primary"
              onClick={refresh}
              disabled={unsavedChanges}
            >
              Refresh
            </button>
            <button className="button button--quiet" onClick={dismissUpdate}>
              Later
            </button>
          </div>
        </aside>
      )}
    </>
  );
}
