import type { GuideEntry } from './types';

export interface SearchHit {
  guideId: string;
  guideTitle: string;
  stepPosition: number;
  stepId: string;
  description: string;
  matchedIn: string;
}

export function searchGuides(entries: GuideEntry[], query: string): SearchHit[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return [];
  const hits: SearchHit[] = [];
  for (const entry of entries) {
    const { manifest } = entry;
    const inGuide = `${manifest.guide.title} ${manifest.guide.description ?? ''}`.toLowerCase().includes(needle);
    manifest.steps.forEach((step, index) => {
      const meta = step.elementMeta;
      const fields: [string, string][] = [
        ['step description', step.description],
        ['element text', meta?.textContent ?? ''],
        ['element label', `${meta?.ariaLabel ?? ''} ${meta?.label ?? ''} ${meta?.placeholder ?? ''}`],
        ['guide title', inGuide ? manifest.guide.title : ''],
      ];
      const matched = fields.find(([, value]) => value.toLowerCase().includes(needle));
      if (matched) {
        hits.push({
          guideId: entry.id,
          guideTitle: manifest.guide.title,
          stepPosition: index + 1,
          stepId: step.id,
          description: step.description,
          matchedIn: matched[0] ?? 'step description',
        });
      }
    });
  }
  return hits.slice(0, 50);
}
