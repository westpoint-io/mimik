import { browser, i18n } from '#imports';
import { configureCore } from '@/core/env';
import { getExtensionURL } from '@/lib/browser-api/get-extension-url';
import { localStorage } from '@/lib/browser-api/local-storage';

configureCore({
  client: 'extension',
  t: (key, substitutions) => i18n.t(key as never, substitutions as never),
  assetUrl: (path) => getExtensionURL(path as never),
  storage: {
    ...localStorage,
    subscribe: (keys, listener) => {
      const onChanged = (changes: Record<string, unknown>, area: string) => {
        if (area === 'local' && keys.some((key) => key in changes)) listener();
      };
      browser.storage.onChanged.addListener(onChanged);
      return () => browser.storage.onChanged.removeListener(onChanged);
    },
  },
});

if (globalThis.document && location.href.startsWith(getExtensionURL('/' as never))) {
  document.documentElement.lang = i18n.t('meta.locale' as never);
}
