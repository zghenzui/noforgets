import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { RoutineProvider } from '../../application/RoutineProvider';
import type {
  Completion,
  LocalDate,
  RoutineId,
  RoutineRepository,
  RoutineWithSchedule,
} from '../../domain/routines/types';
import { TodayPage } from './TodayPage';

const date = '2026-08-21' as LocalDate;
function aggregate(
  id: string,
  title: string,
  start = date,
  status: 'active' | 'paused' = 'active',
): RoutineWithSchedule {
  return {
    routine: {
      id: id as RoutineId,
      title,
      status,
      createdAt: `2026-08-20T00:00:0${id}.000Z`,
      updatedAt: '2026-08-20T00:00:00.000Z',
    },
    schedule: {
      routineId: id as RoutineId,
      kind: 'daily',
      startLocalDate: start,
      timeZone: 'Europe/Kyiv',
    },
  };
}
function fakeRepository({
  routines = [],
  completions = [],
  complete = vi.fn().mockResolvedValue(undefined),
  undoCompletion = vi.fn().mockResolvedValue(undefined),
}: {
  routines?: RoutineWithSchedule[];
  completions?: Completion[];
  complete?: RoutineRepository['complete'];
  undoCompletion?: RoutineRepository['undoCompletion'];
} = {}): RoutineRepository {
  return {
    create: vi.fn().mockResolvedValue(undefined),
    list: vi.fn().mockResolvedValue(routines),
    listCompletions: vi.fn().mockResolvedValue(completions),
    complete,
    undoCompletion,
  };
}
function renderToday(repository: RoutineRepository) {
  return render(
    <RoutineProvider
      repository={repository}
      clock={() => new Date(2026, 7, 21, 12)}
    >
      <MemoryRouter>
        <TodayPage />
      </MemoryRouter>
    </RoutineProvider>,
  );
}

describe('TodayPage', () => {
  it('distinguishes no routines from routines not due today', async () => {
    const first = renderToday(fakeRepository());
    expect(
      await screen.findByRole('heading', { name: 'A quiet day' }),
    ).toBeInTheDocument();
    first.unmount();
    renderToday(
      fakeRepository({
        routines: [aggregate('1', 'Future', '2026-08-22' as LocalDate)],
      }),
    );
    expect(
      await screen.findByRole('heading', { name: 'Nothing due today' }),
    ).toBeInTheDocument();
  });

  it('shows active due routines in stable To do and Done groups', async () => {
    const completed: Completion = {
      id: '2:2026-08-21',
      routineId: '2' as RoutineId,
      occurrenceLocalDate: date,
      completedAt: '2026-08-21T09:00:00Z',
    };
    renderToday(
      fakeRepository({
        routines: [
          aggregate('1', 'Water'),
          aggregate('2', 'Read'),
          aggregate('3', 'Paused', date, 'paused'),
          aggregate('4', 'Future', '2026-08-22' as LocalDate),
        ],
        completions: [completed],
      }),
    );
    expect(
      await screen.findByRole('button', { name: 'Mark Water done' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Undo completion for Read' }),
    ).toBeInTheDocument();
    expect(screen.queryByText('Paused')).not.toBeInTheDocument();
    expect(screen.queryByText('Future')).not.toBeInTheDocument();
  });

  it('optimistically completes once, preserves focus, and can undo', async () => {
    const user = userEvent.setup();
    let finish: (() => void) | undefined;
    const complete = vi.fn<() => Promise<void>>().mockReturnValue(
      new Promise<void>((resolve) => {
        finish = resolve;
      }),
    );
    const undo = vi.fn().mockResolvedValue(undefined);
    renderToday(
      fakeRepository({
        routines: [aggregate('1', 'Water')],
        complete,
        undoCompletion: undo,
      }),
    );
    const button = await screen.findByRole('button', {
      name: 'Mark Water done',
    });
    await user.dblClick(button);
    const undoButton = await screen.findByRole('button', {
      name: 'Undo completion for Water',
    });
    expect(complete).toHaveBeenCalledTimes(1);
    finish?.();
    await waitFor(() => expect(undoButton).toHaveFocus());
    await user.click(undoButton);
    expect(
      await screen.findByRole('button', { name: 'Mark Water done' }),
    ).toBeInTheDocument();
    expect(undo).toHaveBeenCalledTimes(1);
  });

  it('rolls back and announces completion persistence failures', async () => {
    const user = userEvent.setup();
    const complete = vi.fn().mockRejectedValue(new Error('offline'));
    renderToday(
      fakeRepository({ routines: [aggregate('1', 'Water')], complete }),
    );
    await user.click(
      await screen.findByRole('button', { name: 'Mark Water done' }),
    );
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'still in To do',
    );
    expect(
      screen.getByRole('button', { name: 'Mark Water done' }),
    ).toBeInTheDocument();
  });
});
