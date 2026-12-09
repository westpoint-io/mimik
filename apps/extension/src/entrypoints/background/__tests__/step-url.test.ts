import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CaptureState } from '@/core/capture/machine';
import type { ElementMeta } from '@/core/guides/types';
import { handleCaptureStep } from '../step-pipeline';

const writeStep = vi.fn();
const cardAdd = vi.fn();

vi.mock('../actor', () => ({
  getActor: () => ({
    getSnapshot: () => ({
      value: CaptureState.RECORDING,
      context: { stepCount: 0, currentGuideId: 'guide-1', currentUrl: 'https://first.test/a' },
    }),
    send: vi.fn(),
  }),
}));

vi.mock('@/core/capture/write-step', () => ({
  writeStep: (...args: unknown[]) => {
    writeStep(...args);
    return Promise.resolve({ description: 'Clicked', pending: false });
  },
}));

vi.mock('../card-feed', () => ({
  cardFeed: {
    add: (...args: unknown[]) => cardAdd(...args),
    setBusy: vi.fn(),
    setProgress: vi.fn(),
    setPrint: vi.fn(),
  },
}));

vi.mock('../card', () => ({ withCardHidden: () => Promise.reject(new Error('no tab in this harness')) }));
vi.mock('@/core/guides/service', () => ({
  getStep: vi.fn(),
  saveScreenshot: vi.fn(),
  updateStepCapture: vi.fn(),
  updateStepDescription: vi.fn(),
  updateStepInputValue: vi.fn(),
}));
vi.mock('@/lib/browser-api/capture-visible-tab', () => ({ captureVisibleTab: vi.fn() }));
vi.mock('@/lib/browser-api/local-storage', () => ({ localStorage: { get: vi.fn().mockResolvedValue({}) } }));
vi.mock('@mimik/core/logger', () => ({ logger: { info: vi.fn(), debug: vi.fn(), warn: vi.fn(), error: vi.fn() } }));
vi.mock('../voice', () => ({ getVoiceUpdate: () => ({ phase: 'idle' }), flushNarrationForStep: vi.fn() }));
vi.mock('../describe-dom-step', () => ({ describeDomStep: vi.fn() }));
vi.mock('@/core/capture/ai/description-queue', () => ({ queueDescription: vi.fn() }));
vi.mock('@/core/capture/voice/deferred-descriptions', () => ({
  deferDescription: vi.fn(),
  shouldQueueAiDescription: () => false,
}));

const meta = { rect: { x: 0, y: 0, width: 10, height: 10 }, devicePixelRatio: 1 } as ElementMeta;

function capture(tabUrl?: string) {
  return handleCaptureStep({ guideId: 'guide-1', action: 'click', elementMeta: meta }, 7, tabUrl);
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('the URL a step is saved with', () => {
  it('is the URL of the tab the action happened in, not the last navigation', async () => {
    await capture('https://second.test/b');

    expect(writeStep).toHaveBeenCalledWith(expect.objectContaining({ place: { url: 'https://second.test/b' } }));
  });

  it('shows that same URL on the card', async () => {
    await capture('https://second.test/b');

    expect(cardAdd).toHaveBeenCalledWith(expect.objectContaining({ url: 'https://second.test/b' }));
  });

  it('falls back to the tracked URL when the sender has no tab URL', async () => {
    await capture(undefined);

    expect(writeStep).toHaveBeenCalledWith(expect.objectContaining({ place: { url: 'https://first.test/a' } }));
  });
});
