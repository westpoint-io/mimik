import { CaptureState, type CaptureStateValue } from '@mimik/core/capture/machine';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const DISPLAY = { x: 0, y: 0, width: 1920, height: 1080 };
const DISPLAY_INFO = { id: 1, bounds: DISPLAY, workArea: DISPLAY, scaleFactor: 1 };

let failIntro = false;
const created: ReturnType<typeof fakeWindow>[] = [];

function fakeWindow(bounds: { x: number; y: number; width: number; height: number }) {
  let visible = true;
  const base: Record<string, unknown> = {
    bounds,
    isDestroyed: () => false,
    isVisible: () => visible,
    getBounds: () => bounds,
    hide: vi.fn(() => {
      visible = false;
    }),
    showInactive: vi.fn(() => {
      visible = true;
    }),
    loadURL: () => Promise.resolve(),
    loadFile: () => Promise.resolve(),
    webContents: { send: vi.fn(), executeJavaScript: () => Promise.resolve('') },
  };
  return new Proxy(base, {
    get(target, key: string) {
      if (!(key in target)) target[key] = vi.fn();
      return target[key];
    },
  }) as unknown as FakeWindow;
}

interface FakeWindow {
  bounds: { x: number; y: number; width: number; height: number };
  isVisible: () => boolean;
  [key: string]: unknown;
}

function makeWindow(options: { x?: number; y?: number; width: number; height: number }) {
  if (failIntro && options.width === DISPLAY.width) throw new Error('display vanished');
  const win = fakeWindow({
    x: options.x ?? 0,
    y: options.y ?? 0,
    width: options.width,
    height: options.height,
  });
  created.push(win);
  return win;
}

vi.mock('electron', () => ({
  app: { getPath: () => '/tmp', dock: undefined },
  BrowserWindow: makeWindow,
  ipcMain: { handle: vi.fn(), on: vi.fn(), removeHandler: vi.fn(), removeAllListeners: vi.fn() },
  screen: {
    getDisplayNearestPoint: () => DISPLAY_INFO,
    getDisplayMatching: () => DISPLAY_INFO,
    getCursorScreenPoint: () => ({ x: 0, y: 0 }),
    getAllDisplays: () => [DISPLAY_INFO],
    getPrimaryDisplay: () => DISPLAY_INFO,
  },
}));
vi.mock('../capture/region', () => ({
  loadRegion: () => ({ x: 0, y: 0, width: 800, height: 600 }),
  saveRegion: (region: unknown) => region,
}));
vi.mock('../capture/native', () => ({ loadNative: () => Promise.resolve(null) }));

import { CaptureOverlay } from '../overlay';

function harness(state: { value: CaptureStateValue }) {
  const sent: string[] = [];
  let listener: (() => void) | null = null;
  const capture = {
    getSnapshot: () => ({ value: state.value, context: {} }),
    send: vi.fn(),
    subscribe: vi.fn((cb: () => void) => {
      listener = cb;
    }),
  };
  const overlay = new CaptureOverlay(
    capture as never,
    (command) => sent.push(command),
    () => 'screen',
  );
  return { overlay, sent, capture, render: () => listener?.() };
}

beforeEach(() => {
  failIntro = false;
  created.length = 0;
});

describe('finishing a recording', () => {
  it('survives a start that throws, so Finish still works', async () => {
    failIntro = true;
    const state = { value: CaptureState.ARMED as CaptureStateValue };
    const { overlay, sent, capture } = harness(state);

    const stderr = vi.spyOn(process.stderr, 'write').mockImplementation(() => true);
    overlay.run('start');
    await new Promise((resolve) => setTimeout(resolve, 0));
    await new Promise((resolve) => setTimeout(resolve, 0));
    stderr.mockRestore();

    expect(capture.send).not.toHaveBeenCalledWith(expect.objectContaining({ type: 'START_RECORDING' }));

    const views = created.flatMap(
      (win) => (win.webContents as { send: { mock: { calls: unknown[][] } } }).send.mock.calls,
    );
    const last = views.at(-1)?.[1] as { starting: boolean } | undefined;
    expect(last?.starting).toBe(false);

    state.value = CaptureState.RECORDING;
    sent.length = 0;
    overlay.run('stop');

    expect(sent).toContain('stop');
  });

  it.skipIf(process.platform !== 'linux')('still owns the card while it is hidden for a grab', async () => {
    const state = { value: CaptureState.RECORDING as CaptureStateValue };
    const { overlay, render } = harness(state);
    render();

    const card = created.at(-1);
    if (!card) throw new Error('no overlay window was created');
    const onCard = { x: card.bounds.x + 10, y: card.bounds.y + 10 };
    expect(overlay.ignores(onCard)).toBe(true);

    let duringGrab: boolean | null = null;
    await overlay.withHidden(async () => {
      expect(card.isVisible()).toBe(false);
      duringGrab = overlay.ignores(onCard);
    });

    expect(duringGrab).toBe(true);
  });
});
