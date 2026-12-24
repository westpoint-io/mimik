import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { findGuide } from './find-guide';
import { guideMarkdown } from './guide-markdown';
import { guideSummary } from './guide-summary';
import { searchGuides } from './search-guides';
import { stepDetail } from './step-detail';
import type { LoadedGuides } from './types';

function textResult(text: string): CallToolResult {
  return { content: [{ type: 'text', text }] };
}

function errorResult(message: string): CallToolResult {
  return { content: [{ type: 'text', text: message }], isError: true };
}

function stringArg(args: Record<string, unknown>, key: string): string {
  const value = args[key];
  if (typeof value !== 'string' || value.length === 0) throw new Error(`missing or invalid "${key}" argument`);
  return value;
}

function intArg(args: Record<string, unknown>, key: string): number | undefined {
  const value = args[key];
  if (value === undefined) return undefined;
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 1) {
    throw new Error(`invalid "${key}" argument: expected a positive integer`);
  }
  return value;
}

function stepArg(args: Record<string, unknown>): number {
  const step = intArg(args, 'step');
  if (step === undefined) throw new Error('missing or invalid "step" argument');
  return step;
}

export async function callTool(
  loaded: LoadedGuides,
  name: string,
  args: Record<string, unknown>,
): Promise<CallToolResult> {
  try {
    if (name === 'list_guides') {
      const query = typeof args.query === 'string' ? args.query.toLowerCase() : '';
      const guides = loaded.entries
        .filter((entry) => {
          if (!query) return true;
          const { manifest } = entry;
          return `${entry.id} ${manifest.guide.title} ${manifest.guide.description ?? ''}`
            .toLowerCase()
            .includes(query);
        })
        .map((entry) => ({
          id: entry.id,
          title: entry.manifest.guide.title,
          description: entry.manifest.guide.description,
          steps: entry.manifest.steps.filter((step) => !step.blockType).length,
          totalSteps: entry.manifest.steps.length,
          sourceDomain: entry.manifest.sourceDomain,
          exportedAt: new Date(entry.manifest.exportedAt).toISOString(),
        }));
      return textResult(JSON.stringify({ guides, skippedFiles: loaded.skipped }, null, 2));
    }
    if (name === 'get_guide') {
      const entry = findGuide(loaded.entries, stringArg(args, 'id'));
      const fromStep = intArg(args, 'fromStep');
      const toStep = intArg(args, 'toStep');
      const format = typeof args.format === 'string' ? args.format : 'markdown';
      if (format === 'summary') return textResult(guideSummary(entry));
      if (format === 'json') {
        const steps = entry.manifest.steps
          .map((step, index) => ({
            position: index + 1,
            id: step.id,
            description: step.description,
            action: step.action,
            type: step.blockType,
            variant: step.calloutVariant,
            url: step.url || undefined,
            app: step.app?.name,
            element: step.elementMeta,
          }))
          .filter(
            (step) => step.position >= (fromStep ?? 1) && step.position <= (toStep ?? entry.manifest.steps.length),
          );
        return textResult(
          JSON.stringify(
            {
              id: entry.id,
              title: entry.manifest.guide.title,
              description: entry.manifest.guide.description,
              sourceDomain: entry.manifest.sourceDomain,
              exportedAt: new Date(entry.manifest.exportedAt).toISOString(),
              redacted: entry.manifest.redacted,
              steps,
              screenshots: entry.manifest.screenshots,
            },
            null,
            2,
          ),
        );
      }
      if (format !== 'markdown') throw new Error(`unknown format "${format}"; use markdown, summary or json`);
      return textResult(guideMarkdown(entry, fromStep, toStep));
    }
    if (name === 'search_guides') {
      return textResult(JSON.stringify({ hits: searchGuides(loaded.entries, stringArg(args, 'query')) }, null, 2));
    }
    if (name === 'get_step') {
      const entry = findGuide(loaded.entries, stringArg(args, 'id'));
      return textResult(stepDetail(entry, stepArg(args)));
    }
    if (name === 'get_step_screenshot') {
      const entry = findGuide(loaded.entries, stringArg(args, 'id'));
      const position = stepArg(args);
      const step = entry.manifest.steps[position - 1];
      if (!step)
        throw new Error(
          `guide "${entry.id}" has ${entry.manifest.steps.length} steps; step ${position} does not exist.`,
        );
      const shot = entry.manifest.screenshots.find((candidate) => candidate.stepId === step.id);
      if (!shot) return errorResult(`step ${position} of guide "${entry.id}" has no screenshot.`);
      const blob = entry.images.get(shot.file);
      if (!blob) return errorResult(`screenshot ${shot.file} is missing from guide "${entry.id}".`);
      const data = Buffer.from(await blob.arrayBuffer()).toString('base64');
      return {
        content: [
          {
            type: 'text',
            text: `Screenshot for step ${position} of "${entry.manifest.guide.title}": ${step.description}`,
          },
          { type: 'image', data, mimeType: shot.mimeType },
        ],
      };
    }
    return errorResult(
      `unknown tool "${name}". Available tools: list_guides, get_guide, search_guides, get_step, get_step_screenshot.`,
    );
  } catch (error) {
    return errorResult(error instanceof Error ? error.message : String(error));
  }
}
