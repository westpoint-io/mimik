// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeBrowser } from 'wxt/testing/fake-browser';
import { findElement } from '@/core/guideme/finder';
import { MANUAL_KEY, SESSION_KEY, STEP_KEY } from '@/core/guideme/session';
import type { ElementMeta, Step } from '@/core/guides/types';
import { sendMessage } from '@/lib/messaging';
import { GuideMeController } from '../content';

const { showSpy } = vi.hoisted(() => ({ showSpy: vi.fn() }));

vi.mock('@/lib/messaging', () => ({ sendMessage: vi.fn().mockResolvedValue(undefined) }));
vi.mock('@/core/guideme/finder', () => ({ findElement: vi.fn() }));
vi.mock('../guide-me-overlay', () => ({
  GuideMeOverlay: class {
    show = showSpy;
    destroy() {}
  },
}));

const meta: ElementMeta = {
  textContent: null,
  ariaLabel: null,
  placeholder: 'Full name',
  altText: null,
  name: null,
  role: null,
  rect: { x: 0, y: 0, width: 100, height: 20 },
  devicePixelRatio: 1,
};

function inputStep(overrides: Partial<Step> = {}): Step {
  return {
    id: 'step-1',
    guideId: 'guide-1',
    index: 0,
    description: 'Type your name',
    action: 'input',
    url: 'https://example.com/form',
    timestamp: 0,
    elementMeta: meta,
    ...overrides,
  };
}

const advanced = () => vi.mocked(sendMessage).mock.calls.some(([name]) => name === 'guideMeStepCompleted');

async function startOn(step: Step, target: HTMLElement) {
  vi.mocked(findElement).mockReturnValue({ element: target } as ReturnType<typeof findElement>);
  await fakeBrowser.storage.local.set({
    [SESSION_KEY]: { guideId: 'guide-1', activeStepIndex: 0, totalSteps: 2, active: true },
    [STEP_KEY]: step,
    [MANUAL_KEY]: false,
  });
  const controller = new GuideMeController();
  await vi.waitFor(() => expect(showSpy).toHaveBeenCalled());
  return controller;
}

describe('GuideMeController typing steps', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    await fakeBrowser.storage.local.clear();
    document.body.innerHTML = '';
  });

  it('leaves the field alone on a step that recorded typed text', async () => {
    const field = document.createElement('input');
    field.value = 'already here';
    document.body.append(field);

    await startOn(inputStep({ inputValue: 'Ada Lovelace' }), field);
    await new Promise((resolve) => setTimeout(resolve, 700));

    expect(field.value).toBe('already here');
    expect(advanced()).toBe(false);
  });

  it('advances once the user types and leaves the field', async () => {
    const field = document.createElement('input');
    document.body.append(field);

    await startOn(inputStep({ inputValue: 'Ada Lovelace' }), field);

    field.value = 'Ada Lovelace';
    field.dispatchEvent(new Event('change', { bubbles: true }));

    expect(sendMessage).toHaveBeenCalledWith('guideMeStepCompleted', { stepIndex: 0 });
  });

  it('still advances on change when the step recorded no text', async () => {
    const field = document.createElement('input');
    document.body.append(field);

    await startOn(inputStep(), field);

    field.dispatchEvent(new Event('change', { bubbles: true }));

    expect(sendMessage).toHaveBeenCalledWith('guideMeStepCompleted', { stepIndex: 0 });
  });

  it('tells the user what to type', async () => {
    const field = document.createElement('input');
    document.body.append(field);

    await startOn(inputStep({ inputValue: 'Ada Lovelace' }), field);

    expect(showSpy).toHaveBeenCalledWith('Type your name', 1, field);
  });

  it('waits for a real edit on a contenteditable field', async () => {
    const field = document.createElement('div');
    field.setAttribute('contenteditable', '');
    field.textContent = 'draft';
    document.body.append(field);

    await startOn(inputStep({ inputValue: 'Ada Lovelace' }), field);

    expect(field.textContent).toBe('draft');

    field.dispatchEvent(new Event('focusout', { bubbles: true }));
    expect(advanced()).toBe(false);

    field.textContent = 'Ada Lovelace';
    field.dispatchEvent(new Event('focusout', { bubbles: true }));
    expect(sendMessage).toHaveBeenCalledWith('guideMeStepCompleted', { stepIndex: 0 });
  });

  it('advances when the matched element sits inside the editable host', async () => {
    const host = document.createElement('div');
    host.setAttribute('contenteditable', '');
    const line = document.createElement('p');
    line.textContent = 'draft';
    host.append(line);
    document.body.append(host);

    await startOn(inputStep({ inputValue: 'Ada Lovelace' }), line);

    line.textContent = 'Ada Lovelace';
    line.dispatchEvent(new Event('focusout', { bubbles: true }));

    expect(sendMessage).toHaveBeenCalledWith('guideMeStepCompleted', { stepIndex: 0 });
  });

  it('treats a contenteditable="false" element as an ordinary field', async () => {
    const field = document.createElement('div');
    field.setAttribute('contenteditable', 'false');
    document.body.append(field);

    await startOn(inputStep({ inputValue: 'Ada Lovelace' }), field);

    field.dispatchEvent(new Event('change', { bubbles: true }));

    expect(sendMessage).toHaveBeenCalledWith('guideMeStepCompleted', { stepIndex: 0 });
  });

  it('advances on click for a step that is not typing', async () => {
    const button = document.createElement('button');
    document.body.append(button);

    await startOn(inputStep({ action: 'click', inputValue: undefined }), button);

    button.dispatchEvent(new Event('click', { bubbles: true }));

    expect(sendMessage).toHaveBeenCalledWith('guideMeStepCompleted', { stepIndex: 0 });
  });
});
