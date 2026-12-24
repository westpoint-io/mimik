import type { BundleStep } from '@mimik/core/transfer/schema';
import { elementLabel } from './element-label';
import type { GuideEntry } from './types';

function stepLines(entry: GuideEntry, step: BundleStep, number: number): string[] {
  const lines = [`## Step ${number}: ${step.description}`, ''];
  const meta = step.elementMeta;
  const details = [
    `Action: ${step.action}`,
    step.app ? `App: ${step.app.name}` : undefined,
    step.url ? `Page: ${step.url}` : undefined,
    meta ? `Element: ${elementLabel(meta)}` : undefined,
  ].filter((line): line is string => Boolean(line));
  lines.push(...details.map((line) => `- ${line}`));
  const shot = entry.manifest.screenshots.find((candidate) => candidate.stepId === step.id);
  if (shot) lines.push(`- Screenshot: ${shot.file} (${shot.width}x${shot.height})`);
  lines.push('');
  return lines;
}

export function guideMarkdown(entry: GuideEntry, fromStep?: number, toStep?: number): string {
  const { manifest } = entry;
  const actionCount = manifest.steps.filter((step) => !step.blockType).length;
  const meta = [
    `${actionCount} steps`,
    manifest.sourceDomain ? `Source: ${manifest.sourceDomain}` : undefined,
    `Exported: ${new Date(manifest.exportedAt).toISOString()}`,
  ].filter((line): line is string => Boolean(line));
  const lines = [`# ${manifest.guide.title}`, ''];
  if (manifest.guide.description) lines.push(manifest.guide.description, '');
  lines.push(`_${meta.join(' · ')}_`, '');
  let number = 0;
  manifest.steps.forEach((step, index) => {
    const position = index + 1;
    if (position < (fromStep ?? 1) || position > (toStep ?? manifest.steps.length)) {
      if (!step.blockType) number += 1;
      return;
    }
    if (step.blockType === 'heading') {
      lines.push(`## ${step.description}`, '');
      return;
    }
    if (step.blockType === 'callout') {
      lines.push(`> **${step.calloutVariant ?? 'info'}**`);
      for (const line of step.description.split('\n')) lines.push(line ? `> ${line}` : '>');
      lines.push('');
      return;
    }
    number += 1;
    lines.push(...stepLines(entry, step, number));
  });
  return lines.join('\n');
}
