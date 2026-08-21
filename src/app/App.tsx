import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './ErrorBoundary';
import { AppShell } from './AppShell';
import { LoadingShell } from './LoadingShell';
import { hasCompletedOnboarding } from './onboardingPreference';
import { WelcomePage } from '../features/onboarding/WelcomePage';
import { TodayPage } from '../features/today/TodayPage';

const RoutinesPage = lazy(() => import('../features/routines/RoutinesPage'));
const SettingsPage = lazy(() => import('../features/settings/SettingsPage'));
const CreateRoutinePlaceholder = lazy(
  () => import('../features/routines/CreateRoutinePlaceholder'),
);

function InitialRoute() {
  return (
    <Navigate replace to={hasCompletedOnboarding() ? '/today' : '/welcome'} />
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<LoadingShell />}>
        <Routes>
          <Route index element={<InitialRoute />} />
          <Route path="welcome" element={<WelcomePage />} />
          <Route element={<AppShell />}>
            <Route path="today" element={<TodayPage />} />
            <Route path="routines" element={<RoutinesPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="create" element={<CreateRoutinePlaceholder />} />
          </Route>
          <Route path="*" element={<Navigate replace to="/" />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}
