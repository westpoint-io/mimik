import { localStorage } from '@/core/env';
import type { StepTextPosition } from '@/core/guides/types';

export async function loadStepTextPosition(): Promise<StepTextPosition> {
  const { stepTextPosition } = await localStorage.get(['stepTextPosition']);
  return stepTextPosition === 'below' ? 'below' : 'above';
}
