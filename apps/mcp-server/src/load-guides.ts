import { readdir, readFile, stat } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { readBundle } from '@mimik/core/transfer/parse';
import type { GuideEntry, LoadedGuides, SkippedGuide } from './types';

async function bundleFiles(dir: string, root: string): Promise<string[]> {
  const found: string[] = [];
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) found.push(...(await bundleFiles(path, root)));
    else if (entry.isFile() && entry.name.toLowerCase().endsWith('.mimik')) found.push(relative(root, path));
  }
  return found.sort();
}

export async function loadGuides(dir: string): Promise<LoadedGuides> {
  const info = await stat(dir).catch(() => null);
  if (!info?.isDirectory()) {
    throw new Error(
      `guides directory not found: ${dir}. Point the server at a folder containing exported .mimik files.`,
    );
  }
  const entries: GuideEntry[] = [];
  const skipped: SkippedGuide[] = [];
  for (const file of await bundleFiles(dir, dir)) {
    try {
      const bytes = await readFile(join(dir, file));
      const parsed = await readBundle(new Blob([bytes as unknown as BlobPart]));
      entries.push({
        id: file.slice(0, -'.mimik'.length),
        file,
        manifest: parsed.manifest,
        images: parsed.images,
      });
    } catch (error) {
      skipped.push({ file, reason: error instanceof Error ? error.message : String(error) });
    }
  }
  return { dir, entries, skipped };
}
