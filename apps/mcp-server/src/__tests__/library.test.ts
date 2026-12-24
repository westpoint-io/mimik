import { rm } from 'node:fs/promises';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { callTool } from '../call-tool';
import { guidesDirFromArgs } from '../config';
import { guideMarkdown } from '../guide-markdown';
import { loadGuides } from '../load-guides';
import { searchGuides } from '../search-guides';
import type { LoadedGuides } from '../types';
import { makeGuidesDir, SCREENSHOT_BYTES, SECRET } from './fixtures';

let loaded: LoadedGuides;
let dir: string;

beforeAll(async () => {
  dir = await makeGuidesDir();
  loaded = await loadGuides(dir);
});

afterAll(async () => {
  await rm(dir, { recursive: true, force: true });
});

function textOf(result: Awaited<ReturnType<typeof callTool>>): string {
  const first = result.content[0];
  return first?.type === 'text' ? first.text : '';
}

describe('loadGuides', () => {
  it('loads nested bundles and skips unreadable ones', () => {
    expect(loaded.entries.map((entry) => entry.id)).toEqual(['password-reset', 'team/onboarding']);
    expect(loaded.skipped).toHaveLength(1);
    expect(loaded.skipped[0]?.file).toBe('broken.mimik');
  });

  it('throws for a missing directory', async () => {
    await expect(loadGuides('/no/such/dir/mimik-guides')).rejects.toThrow('guides directory not found');
  });
});

describe('guidesDirFromArgs', () => {
  it('prefers --dir over positional, env and cwd', () => {
    expect(guidesDirFromArgs(['--dir', 'a', 'b'], 'c', '/cwd')).toBe('/cwd/a');
    expect(guidesDirFromArgs(['--dir=d'], 'c', '/cwd')).toBe('/cwd/d');
    expect(guidesDirFromArgs(['pos'], 'env', '/cwd')).toBe('/cwd/pos');
    expect(guidesDirFromArgs([], 'env', '/cwd')).toBe('/cwd/env');
    expect(guidesDirFromArgs([], undefined, '/cwd')).toBe('/cwd');
  });
});

describe('guideMarkdown', () => {
  it('renders steps with element and screenshot references, without typed values', () => {
    const entry = loaded.entries.find((candidate) => candidate.id === 'password-reset');
    if (!entry) throw new Error('fixture guide missing');
    const markdown = guideMarkdown(entry);
    expect(markdown).toContain('# Reset a password');
    expect(markdown).toContain('## Before you start');
    expect(markdown).toContain('## Step 1: Click the Reset button');
    expect(markdown).toContain('Element: Reset password · <button> · #reset-submit');
    expect(markdown).toContain('Screenshot: screenshots/ss-1.webp (800x600)');
    expect(markdown).toContain('## Step 2: Type the new password');
    expect(markdown).toContain('> **warning**');
    expect(markdown).not.toContain(SECRET);
  });

  it('respects a step range while keeping original numbering', () => {
    const entry = loaded.entries.find((candidate) => candidate.id === 'password-reset');
    if (!entry) throw new Error('fixture guide missing');
    const markdown = guideMarkdown(entry, 3, 3);
    expect(markdown).toContain('## Step 2: Type the new password');
    expect(markdown).not.toContain('Click the Reset button');
  });
});

describe('searchGuides', () => {
  it('finds steps by element text', () => {
    const hits = searchGuides(loaded.entries, 'Reset password now');
    expect(hits).toHaveLength(1);
    expect(hits[0]?.guideId).toBe('password-reset');
    expect(hits[0]?.stepPosition).toBe(2);
  });

  it('returns nothing for an empty query', () => {
    expect(searchGuides(loaded.entries, '  ')).toEqual([]);
  });
});

describe('callTool', () => {
  it('lists guides as JSON and reports skipped files', async () => {
    const result = await callTool(loaded, 'list_guides', {});
    const parsed = JSON.parse(textOf(result)) as { guides: unknown[]; skippedFiles: unknown[] };
    expect(parsed.guides).toHaveLength(2);
    expect(parsed.skippedFiles).toHaveLength(1);
  });

  it('filters the guide list by query', async () => {
    const result = await callTool(loaded, 'list_guides', { query: 'onboarding' });
    const parsed = JSON.parse(textOf(result)) as { guides: { id: string }[] };
    expect(parsed.guides.map((guide) => guide.id)).toEqual(['team/onboarding']);
  });

  it('returns a guide as markdown, summary and json without typed values', async () => {
    const markdown = await callTool(loaded, 'get_guide', { id: 'password-reset' });
    expect(textOf(markdown)).toContain('## Step 1: Click the Reset button');
    const summary = await callTool(loaded, 'get_guide', { id: 'password-reset', format: 'summary' });
    expect(textOf(summary)).toContain('1. Click the Reset button');
    const json = await callTool(loaded, 'get_guide', { id: 'password-reset', format: 'json' });
    expect(textOf(json)).not.toContain(SECRET);
    const parsed = JSON.parse(textOf(json)) as { steps: Record<string, unknown>[] };
    for (const step of parsed.steps) expect(step).not.toHaveProperty('inputValue');
  });

  it('returns one step in detail', async () => {
    const result = await callTool(loaded, 'get_step', { id: 'password-reset', step: 2 });
    expect(textOf(result)).toContain('CSS selector: #reset-submit');
    expect(textOf(result)).not.toContain(SECRET);
  });

  it('returns the step screenshot as image content', async () => {
    const result = await callTool(loaded, 'get_step_screenshot', { id: 'password-reset', step: 2 });
    const image = result.content.find((content) => content.type === 'image');
    expect(image?.type).toBe('image');
    if (image?.type === 'image') {
      expect([...Buffer.from(image.data, 'base64')]).toEqual([...SCREENSHOT_BYTES]);
      expect(image.mimeType).toBe('image/webp');
    }
  });

  it('reports unknown guides, steps and tools as errors', async () => {
    const guide = await callTool(loaded, 'get_guide', { id: 'nope' });
    expect(guide.isError).toBe(true);
    expect(textOf(guide)).toContain('list_guides');
    const step = await callTool(loaded, 'get_step', { id: 'password-reset', step: 99 });
    expect(step.isError).toBe(true);
    const tool = await callTool(loaded, 'delete_everything', {});
    expect(tool.isError).toBe(true);
    expect(textOf(tool)).toContain('unknown tool');
  });

  it('cannot escape the guides directory with a crafted id', async () => {
    const result = await callTool(loaded, 'get_guide', { id: '../../etc/passwd' });
    expect(result.isError).toBe(true);
  });
});
