import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from './App';
import {
  clearOnboardingForTests,
  completeOnboarding,
} from './onboardingPreference';

function renderApp(route = '/') {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <App />
    </MemoryRouter>,
  );
}

describe('NoForgets app foundation', () => {
  beforeEach(clearOnboardingForTests);
  afterEach(clearOnboardingForTests);

  it('introduces first-time visitors and continues to Today', async () => {
    const user = userEvent.setup();
    renderApp();
    expect(
      screen.getByRole('heading', {
        name: 'Small routines, gently remembered.',
      }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Get started' }));
    expect(
      await screen.findByRole('heading', { name: 'Today' }),
    ).toBeInTheDocument();
    expect(
      screen.getAllByRole('link', { name: 'Create a routine' }),
    ).not.toHaveLength(0);
  });

  it('lets visitors skip and persists the decision', async () => {
    const user = userEvent.setup();
    const { unmount } = renderApp('/welcome');
    await user.click(screen.getByRole('button', { name: 'Skip introduction' }));
    expect(
      await screen.findByRole('heading', { name: 'Today' }),
    ).toBeInTheDocument();
    unmount();
    renderApp();
    expect(screen.queryByText('Welcome to NoForgets')).not.toBeInTheDocument();
    expect(
      await screen.findByRole('heading', { name: 'Today' }),
    ).toBeInTheDocument();
  });

  it('provides accessible navigation and route content', async () => {
    const user = userEvent.setup();
    completeOnboarding();
    renderApp('/today');
    const nav = screen.getByRole('navigation', { name: 'Primary' });
    expect(nav).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Today' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await user.click(screen.getByRole('link', { name: 'Routines' }));
    expect(
      await screen.findByRole('heading', { name: 'No routines yet' }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Settings' }));
    expect(
      await screen.findByText(/nothing is sent to a server/i),
    ).toBeInTheDocument();
  });

  it('has no automatically detectable accessibility violations on Today', async () => {
    completeOnboarding();
    const { container } = renderApp('/today');
    await screen.findByRole('heading', { name: 'Today' });
    const results = await axe.run(container, {
      runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'],
      rules: { 'color-contrast': { enabled: false } },
    });
    expect(results.violations).toEqual([]);
  });

  it('lazy loads Settings without losing a useful loading boundary', async () => {
    completeOnboarding();
    renderApp('/settings');
    expect(
      await screen.findByRole('heading', { name: 'Settings' }),
    ).toBeInTheDocument();
    await waitFor(() => expect(document.title).toBe('Settings | NoForgets'));
  });
});
