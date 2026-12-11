// @vitest-environment jsdom

import type { Step } from '@mimik/core/guides/types';
import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TooltipProvider } from '../../../components/ui/tooltip';

vi.mock('@mimik/core/guides/service', () => ({ replaceScreenshot: vi.fn(), restoreNarratedDescription: vi.fn() }));
vi.mock('@mimik/core/screenshot/render', () => ({ imageDimensions: vi.fn(), renderScreenshot: vi.fn() }));

import { StepCard } from '../StepCard';

const step: Step = {
  id: 's1',
  guideId: 'g1',
  index: 0,
  description: 'Click Save',
  action: 'click',
  url: 'https://a.test',
  timestamp: 1,
};

function textBlock(textPosition?: 'above' | 'below') {
  const { container } = render(
    <TooltipProvider>
      <StepCard
        step={step}
        number={1}
        screenshot={undefined}
        textPosition={textPosition}
        onDescriptionChange={vi.fn()}
        onDelete={vi.fn()}
        onChanged={vi.fn()}
      />
    </TooltipProvider>,
  );
  return container.querySelector('textarea')?.closest('div.px-3');
}

describe('where the step card puts its text', () => {
  it('puts the text above the screenshot by default', () => {
    expect(textBlock()?.className).toContain('order-first');
  });

  it('puts the text above the screenshot when asked', () => {
    expect(textBlock('above')?.className).toContain('order-first');
  });

  it('leaves the text below the screenshot when asked', () => {
    expect(textBlock('below')?.className).not.toContain('order-first');
  });
});
