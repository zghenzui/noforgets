import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import type {
  LocalDate,
  RoutineId,
  RoutineRepository,
} from '../domain/routines/types';
import { TodayPage } from '../features/today/TodayPage';
import { RoutineProvider } from './RoutineProvider';

describe('RoutineProvider lifecycle', () => {
  it('refreshes the authoritative local date when the page becomes visible', async () => {
    let now = new Date(2026, 7, 21, 12);
    const repository: RoutineRepository = {
      create: vi.fn().mockResolvedValue(undefined),
      list: vi.fn().mockResolvedValue([
        {
          routine: {
            id: 'future' as RoutineId,
            title: 'Future routine',
            status: 'active',
            createdAt: '2026-08-21T00:00:00Z',
            updatedAt: '2026-08-21T00:00:00Z',
          },
          schedule: {
            routineId: 'future' as RoutineId,
            kind: 'daily',
            startLocalDate: '2026-08-22' as LocalDate,
            timeZone: 'Europe/Kyiv',
          },
        },
      ]),
      listCompletions: vi.fn().mockResolvedValue([]),
      complete: vi.fn().mockResolvedValue(undefined),
      undoCompletion: vi.fn().mockResolvedValue(undefined),
    };
    render(
      <RoutineProvider repository={repository} clock={() => now}>
        <MemoryRouter>
          <TodayPage />
        </MemoryRouter>
      </RoutineProvider>,
    );
    expect(
      await screen.findByRole('heading', { name: 'Nothing due today' }),
    ).toBeInTheDocument();
    now = new Date(2026, 7, 22, 0, 1);
    fireEvent(document, new Event('visibilitychange'));
    expect(
      await screen.findByRole('button', { name: 'Mark Future routine done' }),
    ).toBeInTheDocument();
    expect(repository.listCompletions).toHaveBeenLastCalledWith('2026-08-22');
  });
});
