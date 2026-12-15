import { useState, useSyncExternalStore } from 'react';
import { useFullview } from '../../stores/use-fullview';

const COLLAPSED_KEY = 'mimik-sidebar-collapsed';
const NARROW = '(max-width: 1099px)';

function watchNarrow(notify: () => void): () => void {
  const query = matchMedia(NARROW);
  query.addEventListener('change', notify);
  return () => query.removeEventListener('change', notify);
}

export function useSidebarCollapse(): { collapsed: boolean; toggle: () => void } {
  const historyOpen = useFullview((s) => s.historyOpen);
  const narrow = useSyncExternalStore(watchNarrow, () => matchMedia(NARROW).matches);
  const [choice, setChoice] = useState<'open' | 'collapsed' | null>(() => {
    const stored = localStorage.getItem(COLLAPSED_KEY);
    return stored === '1' ? 'collapsed' : stored === '0' ? 'open' : null;
  });
  const collapsed = choice === 'collapsed' || (choice !== 'open' && (historyOpen || narrow));

  const toggle = () => {
    const next = collapsed ? 'open' : 'collapsed';
    localStorage.setItem(COLLAPSED_KEY, next === 'collapsed' ? '1' : '0');
    setChoice(next);
  };

  return { collapsed, toggle };
}
