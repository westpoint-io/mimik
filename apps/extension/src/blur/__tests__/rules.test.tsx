// @vitest-environment happy-dom
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeBrowser } from 'wxt/testing/fake-browser';
import type { BlurDetector } from '@/core/blur/detector';
import type { BlurRule } from '@/core/blur/rules';
import { PICKED_CLASS } from '@/core/blur/styles';
import { BlurPanel } from '../BlurPanel';
import { BlurManager } from '../manager';

vi.mock('@/lib/messaging', () => ({ sendMessage: vi.fn(async () => undefined) }));

vi.mock('../mount-blur-panel', () => ({
  mountBlurPanel: () => () => {},
}));

beforeEach(async () => {
  document.body.innerHTML = '';
  await fakeBrowser.storage.local.clear();
  (window as unknown as { happyDOM: { setURL: (url: string) => void } }).happyDOM.setURL(
    'https://app.example.com/settings',
  );
});

afterEach(() => {
  vi.clearAllMocks();
});

describe('BlurManager persistent rules', () => {
  it('loads blurRules and passes only URL-matching enabled rules to detector.start', async () => {
    const matching: BlurRule = {
      id: 'r1',
      hostPattern: '*.example.com',
      selector: '#secret',
      enabled: true,
      createdAt: 100,
    };
    const other: BlurRule = {
      id: 'r2',
      hostPattern: 'other.com',
      selector: '#other',
      enabled: true,
      createdAt: 100,
    };
    await fakeBrowser.storage.local.set({ blurRules: [matching, other] });

    const start = vi.fn();
    const detector: BlurDetector = {
      start,
      updatePresets: vi.fn(),
      unblurAll: vi.fn(),
      detach: vi.fn(),
      stop: vi.fn(),
    };

    const manager = new BlurManager(detector);
    await manager.start();

    expect(start).toHaveBeenCalledWith(['email', 'phone'], [matching]);
    manager.stop();
  });

  it('persists manually picked elements as domain rules on mimik-blur:save-rules', async () => {
    document.body.innerHTML = '<div id="api-secret">sk-live</div>';
    const picked = document.getElementById('api-secret')!;
    picked.classList.add(PICKED_CLASS);
    picked.setAttribute('data-mimik-redact', 'manual');

    const updateRules = vi.fn();
    const detector: BlurDetector = {
      start: vi.fn(),
      updatePresets: vi.fn(),
      updateRules,
      unblurAll: vi.fn(),
      detach: vi.fn(),
      stop: vi.fn(),
    };

    const manager = new BlurManager(detector);
    await manager.start();

    document.dispatchEvent(new CustomEvent('mimik-blur:save-rules'));
    await vi.waitFor(async () => {
      const saved = (await fakeBrowser.storage.local.get('blurRules')).blurRules as BlurRule[] | undefined;
      expect(saved).toHaveLength(1);
    });

    const saved = (await fakeBrowser.storage.local.get('blurRules')).blurRules as BlurRule[];
    expect(saved[0]).toMatchObject({
      hostPattern: 'app.example.com',
      selector: '#api-secret',
      enabled: true,
    });
    expect(picked.getAttribute('data-mimik-redact')).toBe('rule');
    expect(updateRules).toHaveBeenCalledWith(saved);
    manager.stop();
  });
});

describe('BlurPanel save button', () => {
  it('dispatches mimik-blur:save-rules when clicked', () => {
    const onSave = vi.fn();
    document.addEventListener('mimik-blur:save-rules', onSave);

    render(
      <BlurPanel
        initial={{ email: true, phone: false, ssn: false, creditCard: false, ipAddress: false, macAddress: false }}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: /save/i }));

    expect(onSave).toHaveBeenCalledTimes(1);
    document.removeEventListener('mimik-blur:save-rules', onSave);
  });
});
