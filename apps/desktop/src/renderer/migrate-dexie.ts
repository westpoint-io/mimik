import { MimikDB } from '@mimik/core/guides/db';
import { logger } from '@mimik/core/logger';
import Dexie from 'dexie';
import type { SqliteScreenshot } from '../main/storage/sqlite-store';

const MIGRATED_KEY = 'mimik:sqliteMigrated';

export async function migrateDexieToSqlite(): Promise<void> {
  if (!window.mimik?.db) return;
  if (window.localStorage.getItem(MIGRATED_KEY)) return;

  try {
    if (!(await window.mimik.db.isEmpty())) {
      window.localStorage.setItem(MIGRATED_KEY, '1');
      return;
    }

    if (!(await Dexie.exists('mimik'))) {
      window.localStorage.setItem(MIGRATED_KEY, '1');
      return;
    }

    const dexie = new MimikDB();
    try {
      await dexie.open();
      const [guides, steps, rawShots, snapshots, transcripts, guideMerges, rawClips] = await Promise.all([
        dexie.guides.toArray(),
        dexie.steps.toArray(),
        dexie.screenshots.toArray(),
        dexie.snapshots.toArray(),
        dexie.transcripts.toArray(),
        dexie.guideMerges.toArray(),
        dexie.voiceClips.toArray(),
      ]);

      const total =
        guides.length +
        steps.length +
        rawShots.length +
        snapshots.length +
        transcripts.length +
        guideMerges.length +
        rawClips.length;

      if (total > 0) {
        const screenshots: SqliteScreenshot[] = await Promise.all(
          rawShots.map(async (shot) => {
            const { blob, ...rest } = shot;
            const bytes = blob ? new Uint8Array(await blob.arrayBuffer()) : undefined;
            return { ...rest, ...(bytes ? { bytes } : {}) };
          }),
        );
        const voiceClips = rawClips.map((clip) => ({
          id: clip.id,
          bytes: new Uint8Array(clip.bytes),
          createdAt: clip.createdAt,
        }));

        await window.mimik.db.importMigrationData({
          guides,
          steps,
          screenshots,
          snapshots,
          transcripts,
          guideMerges,
          voiceClips,
        });

        if (guides.length > 0 && typeof BroadcastChannel !== 'undefined') {
          const channel = new BroadcastChannel('mimik-guides');
          channel.postMessage({ type: 'mutated' });
          channel.close();
        }
      }

      window.localStorage.setItem(MIGRATED_KEY, '1');
    } finally {
      dexie.close();
    }
  } catch (error) {
    logger.error('Failed to migrate Dexie data to SQLite', error);
  }
}
