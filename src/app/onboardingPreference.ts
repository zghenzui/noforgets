const ONBOARDING_KEY = 'noforgets:onboarding';
const CURRENT_VERSION = '1';

export function hasCompletedOnboarding(): boolean {
  try {
    return window.localStorage.getItem(ONBOARDING_KEY) === CURRENT_VERSION;
  } catch {
    return false;
  }
}

export function completeOnboarding(): void {
  try {
    window.localStorage.setItem(ONBOARDING_KEY, CURRENT_VERSION);
  } catch {
    // The app remains usable when storage is unavailable.
  }
}

export function clearOnboardingForTests(): void {
  try {
    window.localStorage.removeItem(ONBOARDING_KEY);
  } catch {
    // Test cleanup should tolerate unavailable storage.
  }
}
