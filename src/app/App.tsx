import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './ErrorBoundary';
import { AppShell } from './AppShell';
import { LoadingShell } from './LoadingShell';
import { hasCompletedOnboarding } from './onboardingPreference';
import { WelcomePage } from '../features/onboarding/WelcomePage';
import { TodayPage } from '../features/today/TodayPage';
import { RoutineProvider } from '../application/RoutineProvider';

const RoutinesPage = lazy(() => import('../features/routines/RoutinesPage'));
const SettingsPage = lazy(() => import('../features/settings/SettingsPage'));
const CreateRoutinePage = lazy(
  () => import('../features/routines/CreateRoutinePage'),
);
const RoutineDetailsPage = lazy(
  () => import('../features/routines/RoutineDetailsPage'),
);

function InitialRoute() {
  return (
    <Navigate replace to={hasCompletedOnboarding() ? '/today' : '/welcome'} />
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <RoutineProvider>
        <Suspense fallback={<LoadingShell />}>
          <Routes>
            <Route index element={<InitialRoute />} />
            <Route path="welcome" element={<WelcomePage />} />
            <Route element={<AppShell />}>
              <Route path="today" element={<TodayPage />} />
              <Route path="routines" element={<RoutinesPage />} />
              <Route
                path="routines/:routineId"
                element={<RoutineDetailsPage />}
              />
              <Route path="settings" element={<SettingsPage />} />
              <Route path="create" element={<CreateRoutinePage />} />
            </Route>
            <Route path="*" element={<Navigate replace to="/" />} />
          </Routes>
        </Suspense>
      </RoutineProvider>
    </ErrorBoundary>
  );
}
