import { afterEach, describe, expect, it } from 'vitest';
import { localStorage } from '@/core/env';
import { loadStepTextPosition } from '@/core/export/load-step-text-position';

afterEach(async () => {
  await localStorage.set({ stepTextPosition: 'below' });
});

describe('loadStepTextPosition', () => {
  it('is below when nothing is stored', async () => {
    expect(await loadStepTextPosition()).toBe('below');
  });

  it('is above when above is stored', async () => {
    await localStorage.set({ stepTextPosition: 'above' });
    expect(await loadStepTextPosition()).toBe('above');
  });

  it('falls back to below for a value it does not know', async () => {
    await localStorage.set({ stepTextPosition: 'sideways' as never });
    expect(await loadStepTextPosition()).toBe('below');
  });
});
