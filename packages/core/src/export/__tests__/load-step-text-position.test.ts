import { afterEach, describe, expect, it } from 'vitest';
import { localStorage } from '@/core/env';
import { loadStepTextPosition } from '@/core/export/load-step-text-position';

afterEach(async () => {
  await localStorage.set({ stepTextPosition: 'above' });
});

describe('loadStepTextPosition', () => {
  it('is above when nothing is stored', async () => {
    expect(await loadStepTextPosition()).toBe('above');
  });

  it('is below only when below is stored', async () => {
    await localStorage.set({ stepTextPosition: 'below' });
    expect(await loadStepTextPosition()).toBe('below');
  });

  it('falls back to above for a value it does not know', async () => {
    await localStorage.set({ stepTextPosition: 'sideways' as never });
    expect(await loadStepTextPosition()).toBe('above');
  });
});
