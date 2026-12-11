import { localStorage } from '@mimik/core/env';
import type { StepTextPosition } from '@mimik/core/guides/types';
import { useEffect, useState } from 'react';

export function useStepTextPosition(): StepTextPosition {
  const [position, setPosition] = useState<StepTextPosition>('above');

  useEffect(() => {
    void localStorage.get(['stepTextPosition']).then(({ stepTextPosition }) => {
      if (stepTextPosition === 'below') setPosition('below');
    });
  }, []);

  return position;
}
