import { getGuides, getStarredGuides, getTrashedGuides, onGuidesChanged } from '@mimik/core/guides/service';
import { useEffect } from 'react';
import { useFullview } from '../../stores/use-fullview';

export function useGuideCounts(): { all: number; starred: number; trash: number } {
  const counts = useFullview((s) => s.counts);
  const setCounts = useFullview((s) => s.setCounts);

  useEffect(() => {
    let live = true;
    const read = async () => {
      const [all, starred, trashed] = await Promise.all([getGuides(), getStarredGuides(), getTrashedGuides()]);
      if (live) setCounts({ all: all.length, starred: starred.length, trash: trashed.length });
    };
    void read();
    const stop = onGuidesChanged(() => void read());
    return () => {
      live = false;
      stop();
    };
  }, [setCounts]);

  return counts;
}
