// @vitest-environment jsdom

import type { CardStep } from '@mimik/core/capture/card-view';
import type { StepTextPosition } from '@mimik/core/guides/types';
import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TooltipProvider } from '../../../components/ui/tooltip';
import { CardStage } from '../CardStage';

const step: CardStep = {
  id: 's1',
  number: 1,
  title: 'Click "Save"',
  action: 'click',
  src: 'shot.png',
  source: 'heuristic',
  pending: false,
  app: 'Explorer',
};

function stage(textPosition?: StepTextPosition) {
  const { container } = render(
    <TooltipProvider>
      <CardStage
        stageRef={null}
        previewRef={null}
        titleRef={null}
        step={step}
        hidden={false}
        capturing={false}
        paused={false}
        armed={false}
        arrived={false}
        textPosition={textPosition}
        shotSrc="shot.png"
        onShotLoad={vi.fn()}
        onDelete={vi.fn()}
      >
        {null}
      </CardStage>
    </TooltipProvider>,
  );
  return {
    title: container.querySelector('#stepTitle')?.className ?? '',
    meta: container.querySelector('#stepMeta')?.className ?? '',
  };
}

describe('where the recording card puts its text', () => {
  it('leaves the title and the badge below the preview by default', () => {
    const { title, meta } = stage();
    expect(title).not.toContain('order-first');
    expect(title).toContain('mt-[11px]');
    expect(meta).not.toContain('order-first');
    expect(meta).toContain('mt-[5px]');
  });

  it('puts the title and the badge above the preview when asked', () => {
    const { title, meta } = stage('above');
    expect(title).toContain('order-first');
    expect(title).toContain('mb-[5px]');
    expect(meta).toContain('order-first');
    expect(meta).toContain('mb-[11px]');
  });
});
