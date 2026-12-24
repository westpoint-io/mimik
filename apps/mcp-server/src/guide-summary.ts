import type { GuideEntry } from './types';

export function guideSummary(entry: GuideEntry): string {
  const { manifest } = entry;
  const lines = [`# ${manifest.guide.title}`, ''];
  if (manifest.guide.description) lines.push(manifest.guide.description, '');
  let number = 0;
  for (const step of manifest.steps) {
    if (step.blockType === 'heading') {
      lines.push('', `## ${step.description}`);
    } else if (step.blockType === 'callout') {
      lines.push(`> ${step.description}`);
    } else {
      number += 1;
      lines.push(`${number}. ${step.description}`);
    }
  }
  return lines.join('\n');
}
