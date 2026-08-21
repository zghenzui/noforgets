import { render, screen } from '@testing-library/react';
import { act } from 'react';
import { describe, expect, it } from 'vitest';
import { PwaProvider } from '../application/PwaProvider';
import { PwaStatus } from './PwaStatus';

describe('PwaStatus', () => {
  it('announces offline state without presenting a blocker', () => {
    render(
      <PwaProvider>
        <PwaStatus />
        <button>Local action</button>
      </PwaProvider>,
    );
    act(() => window.dispatchEvent(new Event('offline')));
    expect(screen.getByRole('status')).toHaveTextContent(
      'local routines still work',
    );
    expect(screen.getByRole('button', { name: 'Local action' })).toBeEnabled();
    act(() => window.dispatchEvent(new Event('online')));
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
