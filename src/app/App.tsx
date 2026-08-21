import { Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './ErrorBoundary';
import { AppShell } from './AppShell';
import { LoadingShell } from './LoadingShell';
import { hasCompletedOnboarding } from './onboardingPreference';
import { WelcomePage } from '../features/onboarding/WelcomePage';
import { TodayPage } from '../features/today/TodayPage';
import { RoutineProvider } from '../application/RoutineProvider';
import { PwaProvider } from '../application/PwaProvider';
import RoutinesPage from '../features/routines/RoutinesPage';
import SettingsPage from '../features/settings/SettingsPage';
import CreateRoutinePage from '../features/routines/CreateRoutinePage';
import RoutineDetailsPage from '../features/routines/RoutineDetailsPage';

function InitialRoute() {
  return (
    <Navigate replace to={hasCompletedOnboarding() ? '/today' : '/welcome'} />
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <PwaProvider>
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
      </PwaProvider>
    </ErrorBoundary>
  );
}
