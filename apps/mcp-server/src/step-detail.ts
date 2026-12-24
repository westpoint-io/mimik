import { elementLabel } from './element-label';
import type { GuideEntry } from './types';

export function stepDetail(entry: GuideEntry, position: number): string {
  const step = entry.manifest.steps[position - 1];
  if (!step) {
    throw new Error(`guide "${entry.id}" has ${entry.manifest.steps.length} steps; step ${position} does not exist.`);
  }
  const lines = [`# ${entry.manifest.guide.title}`, '', `Step position: ${position} of ${entry.manifest.steps.length}`];
  lines.push(`Description: ${step.description}`);
  lines.push(`Action: ${step.action}`);
  if (step.blockType) lines.push(`Type: ${step.blockType}${step.calloutVariant ? ` (${step.calloutVariant})` : ''}`);
  if (step.url) lines.push(`Page: ${step.url}`);
  if (step.app) lines.push(`App: ${step.app.name}`);
  if (step.timestamp > 0) lines.push(`Recorded at: ${new Date(step.timestamp).toISOString()}`);
  const meta = step.elementMeta;
  if (meta) {
    lines.push(`Element: ${elementLabel(meta)}`);
    if (meta.cssSelector) lines.push(`CSS selector: ${meta.cssSelector}`);
    if (meta.role) lines.push(`Role: ${meta.role}`);
    if (meta.href) lines.push(`Link target: ${meta.href}`);
    if (meta.dataTestId) lines.push(`Test id: ${meta.dataTestId}`);
  }
  const shot = entry.manifest.screenshots.find((candidate) => candidate.stepId === step.id);
  if (shot) {
    lines.push(`Screenshot: ${shot.file} (${shot.width}x${shot.height}, ${shot.mimeType})`);
    lines.push('Call get_step_screenshot for the image itself.');
  } else {
    lines.push('Screenshot: none for this step.');
  }
  return lines.join('\n');
}
