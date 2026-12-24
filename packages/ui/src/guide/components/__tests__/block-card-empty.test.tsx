// @vitest-environment jsdom

import type { Step } from '@mimik/core/guides/types';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TooltipProvider } from '../../../components/ui/tooltip';

vi.mock('@mimik/core/guides/service', () => ({ updateCallout: vi.fn() }));

import { BlockCard } from '../BlockCard';

function block(overrides: Partial<Step> = {}): Step {
  return {
    id: 'b1',
    guideId: 'g1',
    index: 0,
    description: '',
    action: 'heading',
    url: '',
    timestamp: 1,
    blockType: 'heading',
    ...overrides,
  };
}

function renderCard(step: Step, onDelete = vi.fn(), onDescriptionChange = vi.fn()) {
  render(
    <TooltipProvider>
      <BlockCard step={step} onDelete={onDelete} onDescriptionChange={onDescriptionChange} />
    </TooltipProvider>,
  );
  return { onDelete, onDescriptionChange, input: screen.getByRole('textbox') };
}

describe('BlockCard blank handling', () => {
  it('focuses a freshly inserted blank block and removes it when focus leaves', () => {
    const { onDelete, onDescriptionChange, input } = renderCard(block());

    expect(input).toHaveFocus();
    fireEvent.blur(input);

    expect(onDelete).toHaveBeenCalledWith('b1');
    expect(onDescriptionChange).not.toHaveBeenCalled();
  });

  it('removes an existing block when its text is cleared', () => {
    const { onDelete, onDescriptionChange, input } = renderCard(block({ description: 'Old title' }));

    fireEvent.change(input, { target: { value: '   ' } });
    fireEvent.blur(input);

    expect(onDelete).toHaveBeenCalledWith('b1');
    expect(onDescriptionChange).not.toHaveBeenCalled();
  });

  it('keeps a block with text and reports the edit', () => {
    const { onDelete, onDescriptionChange, input } = renderCard(block());

    fireEvent.change(input, { target: { value: 'Set up billing' } });
    fireEvent.blur(input);

    expect(onDelete).not.toHaveBeenCalled();
    expect(onDescriptionChange).toHaveBeenCalledWith('b1', 'Set up billing');
  });

  it('keeps an existing non-empty block unchanged', () => {
    const { onDelete, onDescriptionChange, input } = renderCard(block({ description: 'Existing title' }));

    fireEvent.blur(input);

    expect(onDelete).not.toHaveBeenCalled();
    expect(onDescriptionChange).not.toHaveBeenCalled();
  });
});
