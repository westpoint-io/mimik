import { actionSteps } from '@mimik/core/guides/blocks';
import { getMostCommonDomain } from '@mimik/core/guides/domain';
import { getMostCommonApp } from '@mimik/core/guides/most-common-app';
import { getFirstScreenshot, getStepsForGuide } from '@mimik/core/guides/service';
import type { Guide, Screenshot, Step } from '@mimik/core/guides/types';
import type { GuidePlace } from '../types';

function placeOf(steps: Step[]): GuidePlace | null {
  const domain = getMostCommonDomain(steps);
  if (domain) return { kind: 'site', name: domain };
  const app = getMostCommonApp(steps);
  return app ? { kind: 'app', name: app.name, id: app.id } : null;
}

export async function loadCardData(
  guides: Guide[],
): Promise<{ thumbnails: Map<string, Screenshot>; places: Map<string, GuidePlace>; stepCounts: Map<string, number> }> {
  const thumbnails = new Map<string, Screenshot>();
  const places = new Map<string, GuidePlace>();
  const stepCounts = new Map<string, number>();
  for (const guide of guides) {
    const [screenshot, steps] = await Promise.all([getFirstScreenshot(guide.id), getStepsForGuide(guide.id)]);
    if (screenshot) thumbnails.set(guide.id, screenshot);
    const place = placeOf(steps);
    if (place) places.set(guide.id, place);
    stepCounts.set(guide.id, actionSteps(steps).length);
  }
  return { thumbnails, places, stepCounts };
}
