/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

interface PwaContextValue {
  online: boolean;
  updateAvailable: boolean;
  unsavedChanges: boolean;
  refresh: () => void;
  dismissUpdate: () => void;
}
const PwaContext = createContext<PwaContextValue | undefined>(undefined);

export function PwaProvider({ children }: { children: ReactNode }) {
  const [online, setOnline] = useState(navigator.onLine);
  const [waiting, setWaiting] = useState<ServiceWorker | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [unsavedChanges, setUnsavedChanges] = useState(false);
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    const dirty = (event: Event) =>
      setUnsavedChanges((event as CustomEvent<boolean>).detail);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    window.addEventListener('noforgets:dirty', dirty);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
      window.removeEventListener('noforgets:dirty', dirty);
    };
  }, []);
  useEffect(() => {
    if (!('serviceWorker' in navigator) || !import.meta.env.PROD) return;
    let active = true;
    navigator.serviceWorker
      .register('/sw.js')
      .then((registration) => {
        if (!active) return;
        if (registration.waiting) setWaiting(registration.waiting);
        registration.addEventListener('updatefound', () => {
          const worker = registration.installing;
          worker?.addEventListener('statechange', () => {
            if (
              worker.state === 'installed' &&
              navigator.serviceWorker.controller
            )
              setWaiting(worker);
          });
        });
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);
  const value = useMemo(
    () => ({
      online,
      updateAvailable: Boolean(waiting) && !dismissed,
      unsavedChanges,
      refresh: () => {
        if (!unsavedChanges && waiting) {
          navigator.serviceWorker.addEventListener(
            'controllerchange',
            () => window.location.reload(),
            { once: true },
          );
          waiting.postMessage('SKIP_WAITING');
        }
      },
      dismissUpdate: () => setDismissed(true),
    }),
    [dismissed, online, unsavedChanges, waiting],
  );
  return <PwaContext.Provider value={value}>{children}</PwaContext.Provider>;
}

export function usePwa() {
  const value = useContext(PwaContext);
  if (!value) throw new Error('usePwa must be used inside PwaProvider.');
  return value;
}
