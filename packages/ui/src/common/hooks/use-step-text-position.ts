import { loadStepTextPosition } from '@mimik/core/export/load-step-text-position';
import type { StepTextPosition } from '@mimik/core/guides/types';
import { useEffect, useState } from 'react';

export function useStepTextPosition(): StepTextPosition {
  const [position, setPosition] = useState<StepTextPosition>('above');

  useEffect(() => {
    void loadStepTextPosition().then(setPosition);
  }, []);

  return position;
}
