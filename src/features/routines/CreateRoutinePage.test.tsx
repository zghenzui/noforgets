import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { RoutineProvider } from '../../application/RoutineProvider';
import { StorageError } from '../../data/storageError';
import type {
  RoutineRepository,
  RoutineWithSchedule,
} from '../../domain/routines/types';
import CreateRoutinePage from './CreateRoutinePage';

function renderPage(repository: RoutineRepository) {
  return render(
    <RoutineProvider repository={repository}>
      <MemoryRouter initialEntries={['/create']}>
        <Routes>
          <Route path="create" element={<CreateRoutinePage />} />
          <Route path="today" element={<h1>Today</h1>} />
        </Routes>
      </MemoryRouter>
    </RoutineProvider>,
  );
}

function repository(
  create = vi
    .fn<(value: RoutineWithSchedule) => Promise<void>>()
    .mockResolvedValue(undefined),
): RoutineRepository {
  return {
    create,
    list: vi.fn().mockResolvedValue([]),
    listCompletions: vi.fn().mockResolvedValue([]),
    complete: vi.fn().mockResolvedValue(undefined),
    undoCompletion: vi.fn().mockResolvedValue(undefined),
  };
}

describe('CreateRoutinePage', () => {
  it('validates, trims, saves once, and navigates to Today', async () => {
    const user = userEvent.setup();
    let finishSave: (() => void) | undefined;
    const pendingSave = new Promise<void>((resolve) => {
      finishSave = resolve;
    });
    const create = vi
      .fn<(value: RoutineWithSchedule) => Promise<void>>()
      .mockReturnValue(pendingSave);
    renderPage(repository(create));
    const save = screen.getByRole('button', { name: 'Save routine' });
    expect(save).toBeDisabled();
    await user.type(
      screen.getByLabelText('Routine name'),
      '  Water the plants  ',
    );
    expect(save).toBeEnabled();
    await user.dblClick(save);
    expect(screen.getByRole('button', { name: 'Saving…' })).toBeDisabled();
    expect(create).toHaveBeenCalledTimes(1);
    finishSave?.();
    expect(
      await screen.findByRole('heading', { name: 'Today' }),
    ).toBeInTheDocument();
    expect(create.mock.calls[0]?.[0].routine.title).toBe('Water the plants');
  });

  it('warns before discarding a dirty form', async () => {
    const user = userEvent.setup();
    renderPage(repository());
    await user.type(screen.getByLabelText('Routine name'), 'Read');
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(
      screen.getByRole('dialog', { name: 'Discard this routine?' }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Keep editing' }));
    expect(screen.getByLabelText('Routine name')).toHaveValue('Read');
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus();
  });

  it('cancels pristine forms directly and can confirm dirty discard', async () => {
    const user = userEvent.setup();
    const create = vi.fn<(value: RoutineWithSchedule) => Promise<void>>();
    const { unmount } = renderPage(repository(create));
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(
      await screen.findByRole('heading', { name: 'Today' }),
    ).toBeInTheDocument();
    expect(create).not.toHaveBeenCalled();

    unmount();
    renderPage(repository(create));
    await user.type(screen.getByLabelText('Routine name'), 'Discard me');
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    await user.click(screen.getByRole('button', { name: 'Discard changes' }));
    expect(
      await screen.findByRole('heading', { name: 'Today' }),
    ).toBeInTheDocument();
    expect(create).not.toHaveBeenCalled();
  });

  it('retains input and announces storage failures', async () => {
    const user = userEvent.setup();
    const create = vi
      .fn<(value: RoutineWithSchedule) => Promise<void>>()
      .mockRejectedValue(new StorageError('quota-exceeded', 'full'));
    renderPage(repository(create));
    const input = screen.getByLabelText('Routine name');
    await user.type(input, 'Take vitamins');
    await user.click(screen.getByRole('button', { name: 'Save routine' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Browser storage is full',
    );
    expect(input).toHaveValue('Take vitamins');
  });
});
