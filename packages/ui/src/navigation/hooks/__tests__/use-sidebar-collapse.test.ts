// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useSidebarCollapse } from '../use-sidebar-collapse';

function setNarrow(narrow: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({ matches: narrow, addEventListener: vi.fn(), removeEventListener: vi.fn() })),
  );
}

beforeEach(() => {
  localStorage.clear();
  setNarrow(true);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('useSidebarCollapse', () => {
  it('keeps a sidebar expanded on a narrow window across reloads', () => {
    const first = renderHook(() => useSidebarCollapse());
    expect(first.result.current.collapsed).toBe(true);

    act(() => first.result.current.toggle());
    expect(first.result.current.collapsed).toBe(false);

    const reloaded = renderHook(() => useSidebarCollapse());
    expect(reloaded.result.current.collapsed).toBe(false);
  });

  it('keeps a collapsed sidebar collapsed on a wide window across reloads', () => {
    setNarrow(false);
    const first = renderHook(() => useSidebarCollapse());
    expect(first.result.current.collapsed).toBe(false);

    act(() => first.result.current.toggle());

    const reloaded = renderHook(() => useSidebarCollapse());
    expect(reloaded.result.current.collapsed).toBe(true);
  });

  it('follows the window width until the user chooses', () => {
    expect(renderHook(() => useSidebarCollapse()).result.current.collapsed).toBe(true);
    setNarrow(false);
    expect(renderHook(() => useSidebarCollapse()).result.current.collapsed).toBe(false);
  });
});
