// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { getRecordableTabsMock } = vi.hoisted(() => ({ getRecordableTabsMock: vi.fn() }));

vi.mock('@/capture/recordable-tabs', () => ({ getRecordableTabs: getRecordableTabsMock }));

import { fakeBrowser } from 'wxt/testing/fake-browser';
import { CaptureTabDialog } from '@/ui/shared/CaptureTabDialog';

const tab = (id: number, title: string, active = false) => ({ id, title, url: `https://e.test/${id}`, active });

const noop = () => {};

describe('CaptureTabDialog', () => {
  beforeEach(() => {
    fakeBrowser.reset();
    getRecordableTabsMock.mockReset();
  });

  it('drops a tab from the list once it is closed', async () => {
    getRecordableTabsMock.mockResolvedValue([tab(1, 'Wikipedia', true), tab(2, 'Search')]);
    render(<CaptureTabDialog open inserting={false} onCancel={noop} onStart={noop} />);
    await screen.findByText('Search');

    getRecordableTabsMock.mockResolvedValue([tab(1, 'Wikipedia', true)]);
    await act(async () => {
      fakeBrowser.tabs.onRemoved.trigger(2, { windowId: 1, isWindowClosing: false });
    });

    await waitFor(() => expect(screen.queryByText('Search')).not.toBeInTheDocument());
    expect(screen.getByText('Wikipedia')).toBeInTheDocument();
  });

  it('shows a tab opened while the dialog is up', async () => {
    getRecordableTabsMock.mockResolvedValue([tab(1, 'Wikipedia', true)]);
    render(<CaptureTabDialog open inserting={false} onCancel={noop} onStart={noop} />);
    await screen.findByText('Wikipedia');

    getRecordableTabsMock.mockResolvedValue([tab(1, 'Wikipedia', true), tab(3, 'Docs')]);
    await act(async () => {
      fakeBrowser.tabs.onCreated.trigger({
        id: 3,
        index: 2,
        highlighted: false,
        active: false,
        pinned: false,
        incognito: false,
        windowId: 1,
        discarded: false,
        autoDiscardable: true,
        groupId: -1,
        frozen: false,
        selected: false,
        lastAccessed: 0,
      });
    });

    expect(await screen.findByText('Docs')).toBeInTheDocument();
  });

  it('stops asking once the dialog closes', async () => {
    getRecordableTabsMock.mockResolvedValue([tab(1, 'Wikipedia', true)]);
    const { rerender } = render(<CaptureTabDialog open inserting={false} onCancel={noop} onStart={noop} />);
    await screen.findByText('Wikipedia');

    rerender(<CaptureTabDialog open={false} inserting={false} onCancel={noop} onStart={noop} />);
    getRecordableTabsMock.mockClear();
    await act(async () => {
      fakeBrowser.tabs.onRemoved.trigger(1, { windowId: 1, isWindowClosing: false });
    });

    expect(getRecordableTabsMock).not.toHaveBeenCalled();
  });

  it('does not carry a stale selection into the next open', async () => {
    getRecordableTabsMock.mockResolvedValue([tab(1, 'Wikipedia', true), tab(2, 'Search')]);
    const { rerender } = render(<CaptureTabDialog open inserting={false} onCancel={noop} onStart={noop} />);
    fireEvent.click(await screen.findByText('Search'));
    expect(screen.getByRole('button', { name: 'capture.startCapture' })).toBeEnabled();

    rerender(<CaptureTabDialog open={false} inserting={false} onCancel={noop} onStart={noop} />);
    let release: (value: unknown) => void = noop;
    getRecordableTabsMock.mockReturnValue(new Promise((resolve) => (release = resolve)));
    rerender(<CaptureTabDialog open inserting={false} onCancel={noop} onStart={noop} />);

    expect(screen.getByRole('button', { name: 'capture.startCapture' })).toBeDisabled();
    await act(async () => release([tab(1, 'Wikipedia', true)]));
  });
});
