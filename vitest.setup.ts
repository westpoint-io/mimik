import { vi } from "vitest";
import { configureCore } from "@/core/env";
import { fakeBrowser } from "wxt/testing/fake-browser";
import "@testing-library/jest-dom";

console.log = () => {};
console.info = () => {};
console.warn = () => {};
console.error = () => {};

class MemoryStorage implements Storage {
  #store = new Map<string, string>();

  get length() {
    return this.#store.size;
  }

  clear() {
    this.#store.clear();
  }

  getItem(key: string) {
    return this.#store.get(key) ?? null;
  }

  key(index: number) {
    return [...this.#store.keys()][index] ?? null;
  }

  removeItem(key: string) {
    this.#store.delete(key);
  }

  setItem(key: string, value: string) {
    this.#store.set(key, value);
  }
}

Object.defineProperty(globalThis, "localStorage", {
  configurable: true,
  value: new MemoryStorage(),
});

Object.defineProperty(globalThis, "sessionStorage", {
  configurable: true,
  value: new MemoryStorage(),
});

if (typeof window !== "undefined" && !window.matchMedia) {
  window.matchMedia = (query: string) =>
    ({
      matches: true,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList;
}

const mockI18n = {
  i18n: {
    t: (key: string, subs?: string[]) => {
      if (subs?.length) return `${key}[${subs.join(",")}]`;
      return key;
    },
  },
};

vi.mock("#i18n", () => mockI18n);

configureCore({
  t: mockI18n.i18n.t,
  assetUrl: (path: string) => `chrome-extension://mimik-test/${path}`,
  storage: {
    get: async (keys) => (await fakeBrowser.storage.local.get(keys as never)) as never,
    set: async (items) => {
      await fakeBrowser.storage.local.set(items);
    },
    subscribe: (keys, listener) => {
      const onChanged = (changes: Record<string, unknown>, area: string) => {
        if (area === 'local' && keys.some((key) => key in changes)) listener();
      };
      fakeBrowser.storage.onChanged.addListener(onChanged as never);
      return () => fakeBrowser.storage.onChanged.removeListener(onChanged as never);
    },
  },
});

vi.mock("#imports", () => ({
  ...mockI18n,
  browser: {
    i18n: {
      getMessage: (key: string) => key.replaceAll("_", "."),
      getUILanguage: () => "en-US",
    },
    storage: { local: { get: vi.fn(), set: vi.fn(), onChanged: { addListener: vi.fn(), removeListener: vi.fn() } } },
    runtime: { getManifest: () => ({ manifest_version: 3, name: "Mimik", version: "1.0.0" }) },
    tabs: {},
  },
  defineBackground: vi.fn(),
  defineContentScript: vi.fn(),
}));

vi.mock("wxt/testing/fake-browser", async () => {
  const actual = await vi.importActual<any>("wxt/testing/fake-browser");
  return {
    ...actual,
    fakeBrowser: {
      ...actual.fakeBrowser,
      i18n: {
        ...actual.fakeBrowser.i18n,
        getMessage: (key: string) => key.replaceAll("_", "."),
        getUILanguage: () => "en-US",
      },
      runtime: {
        ...actual.fakeBrowser.runtime,
        getManifest: () => ({
          manifest_version: 3,
          name: "Mimik",
          version: "1.0.0",
          description: "Test manifest",
        }),
      },
    },
  };
});

class ESBuildAndJSDOMCompatibleTextEncoder extends TextEncoder {
  constructor() {
    super();
  }

  encode(input: string) {
    if (typeof input !== "string") {
      throw new TypeError("`input` must be a string");
    }
    const utf8 = Buffer.from(input, "utf8");
    const arr = new Uint8Array(utf8.length);
    arr.set(utf8);
    return arr;
  }
}

globalThis.TextEncoder = ESBuildAndJSDOMCompatibleTextEncoder;
