import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createActor } from 'xstate';
import { captureMachine } from '@/core/capture/machine';

let actor: ReturnType<typeof createActor<typeof captureMachine>>;

const { listeners, capture, tabs } = vi.hoisted(() => {
  const map = new Map<string, (...args: unknown[]) => unknown>();
  return {
    listeners: map,
    capture: (name: string) => (fn: (...args: unknown[]) => unknown) => map.set(name, fn),
    tabs: { activeId: 1 as number | undefined, urls: new Map<number, string>() },
  };
});

const injectContentScript = vi.fn();
const sendMessageToTab = vi.fn();

vi.mock('@/lib/browser-api/on-navigation-completed', () => ({ onNavigationCompleted: capture('navigated') }));
vi.mock('@/lib/browser-api/on-history-state-updated', () => ({ onHistoryStateUpdated: capture('pushState') }));
vi.mock('@/lib/browser-api/on-tab-activated', () => ({ onTabActivated: capture('tabActivated') }));
vi.mock('@/lib/browser-api/on-tab-updated', () => ({ onTabUpdated: capture('tabUpdated') }));
vi.mock('@/lib/browser-api/get-tab', () => ({
  getTab: (id: number) =>
    Promise.resolve({ id, url: tabs.urls.get(id) ?? 'https://app.test', active: id === tabs.activeId }),
}));
vi.mock('@/lib/browser-api/send-message-to-tab', () => ({
  sendMessageToTab: (...args: unknown[]) => sendMessageToTab(...args),
}));

vi.mock('../actor', () => ({ getActor: () => actor, waitUntilReady: () => Promise.resolve() }));
vi.mock('../tab-manager', () => ({
  injectContentScript: (id: number) => injectContentScript(id),
  isInjectableTab: () => true,
}));
vi.mock('@mimik/core/logger', () => ({ logger: { info: vi.fn(), debug: vi.fn(), warn: vi.fn(), error: vi.fn() } }));

import { registerNavigationListeners } from '../navigation';

beforeEach(() => {
  vi.clearAllMocks();
  listeners.clear();
  tabs.activeId = 1;
  tabs.urls.clear();
  actor = createActor(captureMachine);
  actor.start();
  actor.send({ type: 'START_RECORDING', url: 'https://app.test/a' });
  registerNavigationListeners();
});

function url() {
  return actor.getSnapshot().context.currentUrl;
}

describe('URL tracking', () => {
  it('follows a navigation while recording', async () => {
    await listeners.get('navigated')?.({ frameId: 0, tabId: 1, url: 'https://app.test/b' });
    expect(url()).toBe('https://app.test/b');
  });

  it('follows a navigation while paused', async () => {
    actor.send({ type: 'PAUSE_CAPTURE', reason: 'blur' });

    await listeners.get('navigated')?.({ frameId: 0, tabId: 1, url: 'https://app.test/b' });

    expect(url()).toBe('https://app.test/b');
  });

  it('follows an SPA route change while paused', async () => {
    actor.send({ type: 'PAUSE_CAPTURE', reason: 'manual' });

    await listeners.get('pushState')?.({ frameId: 0, tabId: 1, url: 'https://app.test/c' });

    expect(url()).toBe('https://app.test/c');
  });

  it('ignores a subframe navigation', async () => {
    await listeners.get('navigated')?.({ frameId: 3, tabId: 1, url: 'https://ads.test' });
    expect(url()).toBe('https://app.test/a');
  });

  it('ignores a page finishing in a background tab', async () => {
    tabs.activeId = 1;

    await listeners.get('navigated')?.({ frameId: 0, tabId: 2, url: 'https://ads.test/loaded' });

    expect(url()).toBe('https://app.test/a');
  });

  it('ignores an SPA route change in a background tab', async () => {
    tabs.activeId = 1;

    await listeners.get('pushState')?.({ frameId: 0, tabId: 2, url: 'https://ads.test/route' });

    expect(url()).toBe('https://app.test/a');
  });

  it('follows a navigation in the tab the user is looking at', async () => {
    tabs.activeId = 2;

    await listeners.get('navigated')?.({ frameId: 0, tabId: 2, url: 'https://app.test/b' });

    expect(url()).toBe('https://app.test/b');
  });

  it('takes the new tab address as soon as the user switches tabs', async () => {
    tabs.urls.set(9, 'https://other.test/page');

    await listeners.get('tabActivated')?.({ tabId: 9 });

    expect(url()).toBe('https://other.test/page');
  });

  it('keeps the last page address when the user switches to a browser page', async () => {
    tabs.urls.set(9, 'chrome://settings/');

    await listeners.get('tabActivated')?.({ tabId: 9 });

    expect(url()).toBe('https://app.test/a');
  });

  it('leaves the address alone when a tab is activated after recording ends', async () => {
    actor.send({ type: 'STOP_RECORDING' });
    tabs.urls.set(9, 'https://other.test/page');

    await listeners.get('tabActivated')?.({ tabId: 9 });

    expect(url()).toBe('');
  });

  it('ignores navigation once the recording has ended', async () => {
    actor.send({ type: 'STOP_RECORDING' });

    await listeners.get('navigated')?.({ frameId: 0, tabId: 1, url: 'https://app.test/b' });

    expect(url()).toBe('');
  });
});

describe('content script injection', () => {
  it('injects into a tab activated while paused', async () => {
    actor.send({ type: 'PAUSE_CAPTURE', reason: 'manual' });
    sendMessageToTab.mockRejectedValue(new Error('no receiving end'));

    await listeners.get('tabActivated')?.({ tabId: 4 });

    expect(injectContentScript).toHaveBeenCalledWith(4);
  });

  it('injects into a tab that finishes loading while paused', async () => {
    actor.send({ type: 'PAUSE_CAPTURE', reason: 'blur' });
    sendMessageToTab.mockRejectedValue(new Error('no receiving end'));

    await listeners.get('tabUpdated')?.(5, { status: 'complete' }, { id: 5, url: 'https://app.test' });

    expect(injectContentScript).toHaveBeenCalledWith(5);
  });

  it('does not inject once the recording has ended', async () => {
    actor.send({ type: 'STOP_RECORDING' });
    sendMessageToTab.mockRejectedValue(new Error('no receiving end'));

    await listeners.get('tabActivated')?.({ tabId: 4 });

    expect(injectContentScript).not.toHaveBeenCalled();
  });
});
