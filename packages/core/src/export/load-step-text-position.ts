import { localStorage } from '@/core/env';
import { DEFAULT_STEP_TEXT_POSITION } from '@/core/guides/default-step-text-position';
import type { StepTextPosition } from '@/core/guides/types';

export async function loadStepTextPosition(): Promise<StepTextPosition> {
  const { stepTextPosition } = await localStorage.get(['stepTextPosition']);
  return stepTextPosition === 'above' || stepTextPosition === 'below' ? stepTextPosition : DEFAULT_STEP_TEXT_POSITION;
}
