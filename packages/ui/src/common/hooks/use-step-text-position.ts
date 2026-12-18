import { localStorage } from '@mimik/core/env';
import { DEFAULT_STEP_TEXT_POSITION } from '@mimik/core/guides/default-step-text-position';
import type { StepTextPosition } from '@mimik/core/guides/types';
import { useEffect, useState } from 'react';

let known: StepTextPosition = DEFAULT_STEP_TEXT_POSITION;

export function useStepTextPosition(): StepTextPosition {
  const [position, setPosition] = useState<StepTextPosition>(known);

  useEffect(() => {
    const read = () =>
      void localStorage.get(['stepTextPosition']).then(({ stepTextPosition }) => {
        known = stepTextPosition ?? DEFAULT_STEP_TEXT_POSITION;
        setPosition(known);
      });
    read();
    return localStorage.subscribe(['stepTextPosition'], read);
  }, []);

  return position;
}
