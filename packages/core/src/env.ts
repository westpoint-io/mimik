import type { OcrTextBox } from './blur/ocr-redact';
import type { Settings, SettingsKey } from './guides/types';

export type ClientType = 'extension' | 'desktop';

export interface CoreEnv {
  client: ClientType;
  t: (key: string, substitutions?: string[]) => string;
  assetUrl: (path: string) => string;
  fetch?: typeof globalThis.fetch;
  recognizeText?: (blob: Blob) => Promise<OcrTextBox[]>;
  storage: {
    get<K extends SettingsKey>(keys: readonly K[]): Promise<Partial<Pick<Settings, K>>>;
    set(items: Partial<Settings>): Promise<void>;
  };
}

let current: CoreEnv | null = null;

export function configureCore(env: CoreEnv): void {
  current = env;
}

function env(): CoreEnv {
  if (!current) {
    throw new Error('@mimik/core is not configured — call configureCore() at the surface entry point');
  }
  return current;
}

export const i18n = {
  t: (key: string, substitutions?: string[]) => env().t(key, substitutions),
};

export const assetUrl = (path: string) => env().assetUrl(path);

export const client = (): ClientType => env().client;

export const coreFetch: typeof globalThis.fetch = (input, init) => (env().fetch ?? globalThis.fetch)(input, init);

export const recognizeImageText = async (blob: Blob): Promise<OcrTextBox[]> => {
  const fn = env().recognizeText;
  if (!fn) return [];
  return fn(blob);
};

export const localStorage = {
  get: <K extends SettingsKey>(keys: readonly K[]) => env().storage.get(keys),
  set: (items: Partial<Settings>) => env().storage.set(items),
};
