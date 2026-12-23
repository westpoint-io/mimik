// @vitest-environment jsdom

import { updateStepUrl } from '@mimik/core/guides/service';
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { EditStepLinkDialog } from '../EditStepLinkDialog';

vi.mock('@mimik/core/guides/service', () => ({ updateStepUrl: vi.fn() }));

const URL_BEFORE = 'http://localhost:3000/orders';

function renderDialog() {
  const onSaved = vi.fn();
  const onCancel = vi.fn();
  render(<EditStepLinkDialog stepId="s1" url={URL_BEFORE} onSaved={onSaved} onCancel={onCancel} />);
  const input = screen.getByRole('textbox') as HTMLInputElement;
  const save = screen.getByRole('button', { name: 'common.save' }) as HTMLButtonElement;
  return { input, save, onSaved, onCancel };
}

describe('EditStepLinkDialog', () => {
  afterEach(() => vi.mocked(updateStepUrl).mockReset());

  it('saves the trimmed address on Enter', async () => {
    vi.mocked(updateStepUrl).mockResolvedValueOnce();
    const { input, onSaved } = renderDialog();
    fireEvent.change(input, { target: { value: '  https://app.example.com/orders  ' } });
    fireEvent.submit(input);

    await vi.waitFor(() => expect(onSaved).toHaveBeenCalledOnce());
    expect(updateStepUrl).toHaveBeenCalledWith('s1', 'https://app.example.com/orders');
  });

  it('only lets a changed, non-empty address be saved', () => {
    const { input, save } = renderDialog();
    expect(save.disabled).toBe(true);

    fireEvent.change(input, { target: { value: '   ' } });
    expect(save.disabled).toBe(true);
    fireEvent.submit(input);
    expect(updateStepUrl).not.toHaveBeenCalled();

    fireEvent.change(input, { target: { value: 'app.example.com' } });
    expect(save.disabled).toBe(false);
  });

  it('writes once while a save is still in flight', async () => {
    let settle = () => {};
    vi.mocked(updateStepUrl).mockReturnValueOnce(
      new Promise<void>((resolve) => {
        settle = resolve;
      }),
    );
    const { input, save, onSaved } = renderDialog();
    fireEvent.change(input, { target: { value: 'orders/7' } });
    fireEvent.submit(input);

    expect(save.disabled).toBe(true);
    fireEvent.submit(input);
    expect(updateStepUrl).toHaveBeenCalledOnce();

    settle();
    await vi.waitFor(() => expect(onSaved).toHaveBeenCalledOnce());
  });

  it('closes without saving on Cancel and Escape', () => {
    const { input, onCancel } = renderDialog();
    fireEvent.change(input, { target: { value: 'app.example.com' } });
    fireEvent.click(screen.getByRole('button', { name: 'common.cancel' }));
    fireEvent.keyDown(input, { key: 'Escape' });

    expect(onCancel).toHaveBeenCalledTimes(2);
    expect(updateStepUrl).not.toHaveBeenCalled();
  });

  it('keeps the dialog open with an error until the address is edited', async () => {
    vi.mocked(updateStepUrl).mockRejectedValueOnce(new TypeError('Invalid URL'));
    const { input, onSaved } = renderDialog();
    fireEvent.change(input, { target: { value: 'not a host' } });
    fireEvent.submit(input);

    expect((await screen.findByRole('alert')).textContent).toBe('editor.editStepLinkInvalid');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.value).toBe('not a host');
    expect(onSaved).not.toHaveBeenCalled();

    fireEvent.change(input, { target: { value: 'app.example.com' } });
    expect(screen.queryByRole('alert')).toBeNull();
  });
});
