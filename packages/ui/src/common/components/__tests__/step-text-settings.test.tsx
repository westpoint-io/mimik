// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { localStorage } from '@mimik/core/env';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { StepTextSettings } from '../StepTextSettings';

describe('StepTextSettings', () => {
  afterEach(async () => {
    await localStorage.set({ stepTextPosition: 'below' });
  });

  it('shows below as the choice when nothing is stored', async () => {
    render(<StepTextSettings />);
    expect(await screen.findByRole('button', { name: 'settings.stepTextBelow' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('button', { name: 'settings.stepTextAbove' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('shows the stored choice', async () => {
    await localStorage.set({ stepTextPosition: 'above' });
    render(<StepTextSettings />);
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'settings.stepTextAbove' })).toHaveAttribute('aria-pressed', 'true'),
    );
  });

  it('stores the new choice', async () => {
    render(<StepTextSettings />);
    fireEvent.click(screen.getByRole('button', { name: 'settings.stepTextAbove' }));
    await waitFor(async () => expect((await localStorage.get(['stepTextPosition'])).stepTextPosition).toBe('above'));
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'settings.stepTextAbove' })).toHaveAttribute('aria-pressed', 'true'),
    );
  });
});
