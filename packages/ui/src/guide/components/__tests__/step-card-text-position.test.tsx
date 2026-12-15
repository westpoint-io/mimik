// @vitest-environment jsdom

import { localStorage } from '@mimik/core/env';
import type { Step, StepTextPosition } from '@mimik/core/guides/types';
import { render, waitFor } from '@testing-library/react';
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

function textBlock() {
  const { container } = render(
    <TooltipProvider>
      <StepCard
        step={step}
        number={1}
        screenshot={undefined}
        onDescriptionChange={vi.fn()}
        onDelete={vi.fn()}
        onChanged={vi.fn()}
      />
    </TooltipProvider>,
  );
  return container.querySelector('textarea')?.closest('div.px-3');
}

async function blockAfterStoring(position: StepTextPosition) {
  await localStorage.set({ stepTextPosition: position });
  const block = textBlock();
  await waitFor(() => expect(block?.className.includes('order-first')).toBe(position === 'above'));
  return block;
}

describe('where the step card puts its text', () => {
  it('leaves the text below the screenshot by default', () => {
    expect(textBlock()?.className).not.toContain('order-first');
  });

  it('puts the text above the screenshot when the setting says so', async () => {
    expect((await blockAfterStoring('above'))?.className).toContain('order-first');
  });

  it('follows the setting while it is open', async () => {
    await localStorage.set({ stepTextPosition: 'below' });
    const block = textBlock();
    await localStorage.set({ stepTextPosition: 'above' });
    await waitFor(() => expect(block?.className).toContain('order-first'));
  });
});
