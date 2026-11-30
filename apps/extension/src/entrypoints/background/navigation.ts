import { logger } from '@mimik/core/logger';
import { isRecordableUrl } from '@/capture/recordable-tabs';
import { isLive } from '@/core/capture/is-live';
import { getTab } from '@/lib/browser-api/get-tab';
import { onHistoryStateUpdated } from '@/lib/browser-api/on-history-state-updated';
import { onNavigationCompleted } from '@/lib/browser-api/on-navigation-completed';
import { onTabActivated } from '@/lib/browser-api/on-tab-activated';
import { onTabUpdated } from '@/lib/browser-api/on-tab-updated';
import { sendMessageToTab } from '@/lib/browser-api/send-message-to-tab';
import { TabMessage } from '@/lib/tab-messages';
import { getActor, waitUntilReady } from './actor';
import { injectContentScript, isInjectableTab } from './tab-manager';

async function inForegroundTab(tabId: number): Promise<boolean> {
  const tab = await getTab(tabId).catch(() => undefined);
  return tab?.active === true;
}

export function registerNavigationListeners() {
  onNavigationCompleted(async (details) => {
    if (details.frameId !== 0) return;
    await waitUntilReady();
    const state = getActor().getSnapshot();
    if (!isLive(state.value)) return;
    if (!(await inForegroundTab(details.tabId))) return;
    logger.debug('URL changed (navigation) →', details.url);
    getActor().send({ type: 'URL_CHANGED', url: details.url });
  });

  onHistoryStateUpdated(async (details) => {
    if (details.frameId !== 0) return;
    await waitUntilReady();
    const state = getActor().getSnapshot();
    if (!isLive(state.value)) return;
    if (!(await inForegroundTab(details.tabId))) return;
    logger.debug('URL changed (SPA pushState) →', details.url);
    getActor().send({ type: 'URL_CHANGED', url: details.url });
  });

  onTabActivated(async (activeInfo) => {
    await waitUntilReady();
    const state = getActor().getSnapshot();
    if (!isLive(state.value)) return;
    if (!state.context.currentGuideId) return;

    const tab = await getTab(activeInfo.tabId).catch(() => undefined);
    if (tab?.url && isRecordableUrl(tab.url)) {
      logger.debug('URL changed (tab switch) →', tab.url);
      getActor().send({ type: 'URL_CHANGED', url: tab.url });
    }

    try {
      await sendMessageToTab(activeInfo.tabId, { type: TabMessage.PING });
      logger.debug('Tab switched → content script alive on tab', activeInfo.tabId);
    } catch {
      logger.debug('Tab switched → injecting content script on tab', activeInfo.tabId);
      try {
        if (tab && isInjectableTab(tab)) {
          await injectContentScript(activeInfo.tabId);
        }
      } catch {}
    }
  });

  onTabUpdated(async (tabId, changeInfo, tab) => {
    if (changeInfo.status !== 'complete') return;
    await waitUntilReady();
    const state = getActor().getSnapshot();
    if (!isLive(state.value)) return;
    if (!isInjectableTab(tab)) return;

    try {
      await sendMessageToTab(tabId, { type: TabMessage.PING });
    } catch {
      logger.debug('Tab loaded → injecting content script on tab', tabId);
      try {
        await injectContentScript(tabId);
      } catch {}
    }
  });
}
