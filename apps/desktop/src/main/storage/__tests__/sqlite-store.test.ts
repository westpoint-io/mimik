import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { ElementMeta, Guide, Step } from '@mimik/core/guides/types';
import { BUNDLE_VERSION } from '@mimik/core/transfer/schema';
import { afterEach, describe, expect, it } from 'vitest';
import { type ImportGuidePayload, SqliteDb, type SqliteScreenshot } from '../sqlite-store';

const tempDirs: string[] = [];
const openDbs: SqliteDb[] = [];

function createTempDbPath(): string {
  const dir = mkdtempSync(join(tmpdir(), 'mimik-sqlite-test-'));
  tempDirs.push(dir);
  return join(dir, 'mimik.db');
}

async function openTestDb(path = ':memory:'): Promise<SqliteDb> {
  const db = await SqliteDb.open(path);
  openDbs.push(db);
  return db;
}

function makeStep(overrides: Partial<Step> & { id: string; guideId: string }): Step {
  return {
    index: 0,
    description: 'Click button',
    action: 'click',
    url: 'https://example.com/app',
    timestamp: 1_000,
    ...overrides,
  };
}

function makeShot(overrides: Partial<SqliteScreenshot> & { id: string; stepId: string }): SqliteScreenshot {
  return {
    src: `mimik-screenshot://${overrides.id}`,
    mimeType: 'image/png',
    width: 800,
    height: 600,
    ...overrides,
  };
}

function makeMeta(overrides: Partial<ElementMeta> = {}): ElementMeta {
  return {
    source: 'uia',
    textContent: 'Save',
    ariaLabel: 'Save',
    placeholder: null,
    altText: null,
    name: null,
    role: 'button',
    rect: { x: 10, y: 20, width: 100, height: 32 },
    devicePixelRatio: 1,
    ...overrides,
  };
}

afterEach(() => {
  while (openDbs.length > 0) {
    try {
      openDbs.pop()!.close();
    } catch {}
  }
  while (tempDirs.length > 0) {
    rmSync(tempDirs.pop()!, { recursive: true, force: true });
  }
});

describe('SqliteDb schema and persistence', () => {
  it('creates all required tables and indexes on open', async () => {
    const db = await openTestDb();
    expect(db.listTables()).toEqual([
      'guide_merges',
      'guides',
      'screenshots',
      'snapshots',
      'steps',
      'transcripts',
      'voice_clips',
    ]);
    expect(db.listIndexes()).toEqual(
      expect.arrayContaining([
        'idx_guides_updated_at',
        'idx_guides_deleted_at',
        'idx_guides_starred',
        'idx_steps_guide_index',
        'idx_steps_screenshot_id',
        'idx_screenshots_step_id',
        'idx_snapshots_guide_created',
        'idx_voice_clips_created_at',
        'idx_transcripts_guide_epoch',
        'idx_guide_merges_target',
      ]),
    );
    expect(db.isEmpty()).toBe(true);
  });

  it('persists guides, steps, screenshots, snapshots, transcripts and voice clips across reopen', async () => {
    const dbPath = createTempDbPath();
    const db1 = await openTestDb(dbPath);
    expect(existsSync(dbPath)).toBe(true);

    const guide = db1.createGuide('g1', false, '  Deploy\nChecklist  ');
    expect(guide.title).toBe('Deploy Checklist');
    expect(db1.isEmpty()).toBe(false);

    const pngBytes = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
    db1.createStep(makeStep({ id: 's1', guideId: 'g1', index: 0, screenshotId: 'sc1', aiPending: false }));
    db1.addStepToGuide('g1', 's1');
    db1.saveScreenshot(
      makeShot({
        id: 'sc1',
        stepId: 's1',
        src: undefined,
        bytes: pngBytes,
        edits: { alt: 'Deploy button', zoomLevel: 2 },
      }),
    );
    const snap = db1.createSnapshot('g1');
    expect(snap).not.toBeNull();
    db1.renameSnapshot(snap!.id, 'v1');
    db1.saveTranscript('g1', {
      epochMs: 1_700_000_000_000,
      lines: [{ start: 0, end: 2, text: 'Click deploy', stepId: 's1', rejectReason: null }],
    });
    db1.saveVoiceClip({ id: 'clip-1', bytes: new Uint8Array([1, 2, 3, 4]), createdAt: 500 });
    db1.close();

    const db2 = await openTestDb(dbPath);
    const loaded = db2.getGuide('g1');
    expect(loaded).not.toBeNull();
    expect(loaded?.guide.title).toBe('Deploy Checklist');
    expect(loaded?.guide.stepIds).toEqual(['s1']);
    expect(loaded?.steps[0]?.aiPending).toBe(false);
    expect(Array.from(loaded?.screenshots.get('s1')?.bytes ?? [])).toEqual(Array.from(pngBytes));
    expect(loaded?.screenshots.get('s1')?.edits).toEqual({ alt: 'Deploy button', zoomLevel: 2 });

    const snapshots = db2.getSnapshots('g1');
    expect(snapshots).toHaveLength(1);
    expect(snapshots[0]?.name).toBe('v1');
    expect(db2.getTranscripts('g1')).toHaveLength(1);
    expect(Array.from(db2.getVoiceClip('clip-1')?.bytes ?? [])).toEqual([1, 2, 3, 4]);
  });

  it('rolls back failed transactions and leaves persisted bytes untouched', async () => {
    const dbPath = createTempDbPath();
    const db = await openTestDb(dbPath);
    db.createGuide('g1', false, 'Initial');
    const beforeBytes = readFileSync(dbPath);

    expect(() =>
      db.transaction(() => {
        db.updateGuideTitle('g1', 'Should Rollback');
        db.createStep(makeStep({ id: 's1', guideId: 'g1' }));
        throw new Error('boom');
      }),
    ).toThrow('boom');

    expect(db.getGuideRecord('g1')?.title).toBe('Initial');
    expect(db.getStepsForGuide('g1')).toEqual([]);
    expect(readFileSync(dbPath)).toEqual(beforeBytes);
  });
});

describe('SqliteDb guides CRUD and lifecycle', () => {
  it('filters active, starred, trashed and staging guides ordered by updatedAt desc', async () => {
    const db = await openTestDb();
    db.createGuide('g1', false, 'Alpha');
    db.createGuide('g2', false, 'Beta');
    db.createGuide('g3', false, 'Gamma');
    db.createGuide('g-stage', true, 'Staging');

    db.updateGuideDescription('g1', 'first');
    db.toggleStar('g2');
    db.softDeleteGuide('g3');

    expect(db.getGuides().map((g) => g.id)).toEqual(expect.arrayContaining(['g1', 'g2']));
    expect(db.getGuides().map((g) => g.id)).not.toContain('g3');
    expect(db.getGuides().map((g) => g.id)).not.toContain('g-stage');
    expect(db.getStarredGuides().map((g) => g.id)).toEqual(['g2']);
    expect(db.getTrashedGuides().map((g) => g.id)).toEqual(['g3']);

    db.restoreGuide('g3');
    expect(db.getTrashedGuides()).toEqual([]);
    expect(db.getGuides().map((g) => g.id)).toContain('g3');
  });

  it('permanently deletes guide, steps, screenshots, snapshots, transcripts and merges', async () => {
    const db = await openTestDb();
    db.createGuide('src', false, 'Source');
    db.createGuide('dst', false, 'Target');
    db.createStep(makeStep({ id: 's1', guideId: 'dst', index: 0, screenshotId: 'sc1' }));
    db.saveScreenshot(makeShot({ id: 'sc1', stepId: 's1' }));
    db.createSnapshot('dst');
    db.deleteStep('dst', 's1');
    db.saveTranscript('dst', {
      epochMs: 1,
      lines: [{ start: 0, end: 1, text: 'hello', stepId: null, rejectReason: null }],
    });
    db.mergeRecording('src', 'dst', 0);

    expect(db.getGuideMerge('src')).toMatchObject({ targetGuideId: 'dst' });
    db.permanentlyDeleteGuide('dst');

    expect(db.getGuideRecord('dst')).toBeNull();
    expect(db.getStepsForGuide('dst')).toEqual([]);
    expect(db.getScreenshot('sc1')).toBeNull();
    expect(db.getSnapshots('dst')).toEqual([]);
    expect(db.hasTranscript('dst')).toBe(false);
    expect(db.getGuideMerge('src')).toBeNull();
  });
});

describe('SqliteDb steps, blocks, copying and host replacement', () => {
  it('supports reorderSteps, insertBlock, updateCallout, duplicateSteps and copyStepsToGuide', async () => {
    const db = await openTestDb();
    db.createGuide('g1', false, 'Guide 1');
    db.createGuide('g2', false, 'Guide 2');
    db.createStep(makeStep({ id: 's1', guideId: 'g1', index: 0, description: 'First', screenshotId: 'sc1' }));
    db.createStep(makeStep({ id: 's2', guideId: 'g1', index: 1, description: 'Second' }));
    db.addStepToGuide('g1', 's1');
    db.addStepToGuide('g1', 's2');
    db.saveScreenshot(makeShot({ id: 'sc1', stepId: 's1', edits: { alt: 'First shot' } }));

    db.reorderSteps('g1', ['s2', 's1']);
    expect(db.getStepsForGuide('g1').map((s) => s.id)).toEqual(['s2', 's1']);
    expect(db.getGuideRecord('g1')?.stepIds).toEqual(['s2', 's1']);

    const calloutId = db.insertBlock('g1', 1, 'callout', 'Heads up');
    expect(db.getStep(calloutId)?.calloutVariant).toBe('info');
    db.updateCallout(calloutId, 'custom', '#123456');
    expect(db.getStep(calloutId)?.calloutVariant).toBe('custom');
    expect(db.getStep(calloutId)?.calloutColor).toBe('#123456');

    const duped = db.duplicateSteps('g1', ['s1'], 0);
    expect(duped?.stepIds).toHaveLength(1);
    expect(db.getStepsForGuide('g1')).toHaveLength(4);
    expect(db.getGuide('g1')?.screenshots.get(duped!.stepIds[0]!)?.edits).toEqual({ alt: 'First shot' });

    const copied = db.copyStepsToGuide('g1', ['s2', 's1'], 'g2');
    expect(copied?.guideId).toBe('g2');
    expect(db.getStepsForGuide('g2').map((s) => s.description)).toEqual(['Second', 'First']);

    const newGuideCopy = db.copySteps('g1', ['s1'], null, undefined, 'Copy of __MIMIK_TITLE__');
    expect(newGuideCopy).not.toBeNull();
    expect(db.getGuideRecord(newGuideCopy!.guideId)?.title).toBe('Copy of Guide 1');
  });

  it('updates capture metadata, input value, replay flag and deletes steps conditionally on snapshots', async () => {
    const db = await openTestDb();
    db.createGuide('g1', false, 'G');
    db.createStep(makeStep({ id: 's1', guideId: 'g1', index: 0, screenshotId: 'sc1' }));
    db.createStep(makeStep({ id: 's2', guideId: 'g1', index: 1, screenshotId: 'sc2' }));
    db.addStepToGuide('g1', 's1');
    db.addStepToGuide('g1', 's2');
    db.saveScreenshot(makeShot({ id: 'sc1', stepId: 's1' }));
    db.saveScreenshot(makeShot({ id: 'sc2', stepId: 's2' }));

    db.updateStepInputValue('s1', 'alice@example.com');
    expect(db.markReplayUnconfirmed('s1')).toBe(true);
    expect(db.markReplayUnconfirmed('missing')).toBe(false);
    db.updateStepCapture('s1', makeMeta(), 'sc1', 'click', 'Click Save');
    expect(db.getStep('s1')).toMatchObject({
      inputValue: 'alice@example.com',
      replayUnconfirmed: true,
      description: 'Click Save',
    });

    db.deleteSteps('g1', ['s1']);
    expect(db.getScreenshot('sc1')).toBeNull();

    db.createSnapshot('g1');
    db.deleteSteps('g1', ['s2']);
    expect(db.getScreenshot('sc2')).not.toBeNull();
    expect(db.findExistingStepIds(['s1', 's2'])).toEqual([]);
  });

  it('duplicates a guide and replaces host origins safely', async () => {
    const db = await openTestDb();
    db.createGuide('g1', true, 'Original');
    db.createStep(
      makeStep({
        id: 's1',
        guideId: 'g1',
        index: 0,
        url: 'http://localhost:3000/items?id=1',
        elementMeta: makeMeta({ href: 'http://localhost:3000/next' }),
        screenshotId: 'sc1',
        aiPending: true,
      }),
    );
    db.createStep(
      makeStep({
        id: 's2',
        guideId: 'g1',
        index: 1,
        url: 'https://other.example.com/login',
      }),
    );
    db.addStepToGuide('g1', 's1');
    db.addStepToGuide('g1', 's2');
    db.saveScreenshot(makeShot({ id: 'sc1', stepId: 's1' }));

    expect(db.getGuideDomain('g1')).toBe('localhost');
    expect(() => db.replaceGuideHost('g1', 'http://localhost:3000', 'ftp://bad.test')).toThrow();

    db.replaceGuideHost('g1', 'http://localhost:3000', 'https://app.example.com');
    expect(db.getStep('s1')?.url).toBe('https://app.example.com/items?id=1');
    expect(db.getStep('s1')?.elementMeta?.href).toBe('https://app.example.com/next');
    expect(db.getStep('s2')?.url).toBe('https://other.example.com/login');

    const copyId = db.duplicateGuide('g1', (t) => `Copia de ${t}`);
    const copy = db.getGuide(copyId!);
    expect(copy?.guide.title).toBe('Copia de Original');
    expect(copy?.guide.staging).toBeUndefined();
    expect(copy?.steps[0]?.aiPending).toBeUndefined();
    expect(copy?.screenshots.size).toBe(1);
  });
});

describe('SqliteDb screenshots, snapshots, transcripts and voice clips', () => {
  it('supports append-only replaceScreenshot, deleteScreenshot, edits, allScreenshotIds and snapshot revert', async () => {
    const db = await openTestDb();
    db.createGuide('g1', false, 'Initial');
    db.createStep(makeStep({ id: 's1', guideId: 'g1', index: 0, screenshotId: 'sc1' }));
    db.addStepToGuide('g1', 's1');
    db.saveScreenshot(
      makeShot({
        id: 'sc1',
        stepId: 's1',
        bytes: new Uint8Array([1, 2]),
        edits: { alt: 'first' },
      }),
    );

    const snap = db.createSnapshot('g1')!;
    const secondSnap = db.createSnapshot('g1')!;
    expect(secondSnap.createdAt).toBeGreaterThan(snap.createdAt);
    expect(secondSnap.contentHash).toBe(snap.contentHash);
    expect((snap.screenshots[0] as Record<string, unknown>).bytes).toBeUndefined();

    const newShotId = db.replaceScreenshot('s1', {
      bytes: new Uint8Array([9, 8]),
      mimeType: 'image/webp',
      width: 400,
      height: 300,
    });
    expect(db.getStep('s1')?.screenshotId).toBe(newShotId);
    expect(db.getScreenshot('sc1')).not.toBeNull();
    db.updateScreenshotEdits(newShotId, { alt: 'second' });
    expect(db.getFirstScreenshot('g1')?.edits).toEqual({ alt: 'second' });
    expect(db.getScreenshotsForSteps(['sc1', newShotId])).toHaveLength(2);
    expect(db.allScreenshotIds()).toEqual(expect.arrayContaining(['sc1', newShotId]));

    db.deleteScreenshot('s1');
    expect(db.getStep('s1')?.screenshotId).toBeUndefined();

    db.updateGuideTitle('g1', 'Updated');
    const undo = db.revertToSnapshot(snap.id);
    expect(undo?.title).toBe('Updated');
    expect(db.getGuideRecord('g1')?.title).toBe('Initial');
    expect(db.getStep('s1')?.screenshotId).toBe('sc1');
    expect(db.getScreenshot('sc1')?.edits).toEqual({ alt: 'first' });
    expect(Array.from(db.getScreenshot('sc1')?.bytes ?? [])).toEqual([1, 2]);
  });

  it('handles narration, AI pending flags, transcripts, restore and deletion with hash update', async () => {
    const db = await openTestDb();
    db.createGuide('g1', false, 'Narration');
    db.createGuide('target', false, 'Target');
    db.createStep(makeStep({ id: 's1', guideId: 'g1', index: 0, description: 'Click Save', aiPending: true }));
    db.addStepToGuide('g1', 's1');

    db.applyNarrationToSteps([{ stepId: 's1', description: 'Save the profile' }], 500);
    expect(db.getStep('s1')).toMatchObject({
      description: 'Save the profile',
      narratedDescription: 'Save the profile',
      descriptionSource: 'narration',
      aiPending: false,
    });

    expect(db.clearStepAiPending('s1', 'AI text')).toBe(false);
    expect(db.applyAiDescription('s1', 'AI text')).toBe(false);

    db.saveTranscript('g1', {
      epochMs: 1_700_000_000_000,
      lines: [
        { start: 0, end: 1, text: 'Save the profile', stepId: 's1', rejectReason: null },
        { start: 2, end: 3, text: 'and confirm', stepId: null, rejectReason: null },
      ],
    });
    const [row] = db.getTranscripts('g1');
    expect(db.addTranscriptLineToStep(row!.id, 1, 's1', 'and confirm')).toBe('Save the profile and confirm');
    expect(db.restoreNarratedDescription('s1')).toBe('Save the profile');
    expect(db.getTranscripts('g1')[0]?.lines[1]?.stepId).toBeNull();

    const snapBefore = db.createSnapshot('g1')!;
    db.deleteTranscripts('g1', { s1: 'Click Save' });
    expect(db.hasTranscript('g1')).toBe(false);
    expect(db.getStep('s1')?.narratedDescription).toBeUndefined();
    expect(db.getStep('s1')?.description).toBe('Click Save');
    expect(db.getSnapshots('g1')[0]?.contentHash).not.toBe(snapBefore.contentHash);

    db.mergeRecording('g1', 'target', 0);
    expect(
      db.saveTranscript('g1', {
        epochMs: 2_000,
        lines: [{ start: 0, end: 1, text: 'late slice', stepId: null, rejectReason: null }],
      }),
    ).toBe(true);
    expect(db.hasTranscript('target')).toBe(true);
  });

  it('evicts oldest voice clips when exceeding maxClips', async () => {
    const db = await openTestDb();
    db.saveVoiceClip({ id: 'c1', bytes: new Uint8Array([1]), createdAt: 10 });
    db.saveVoiceClip({ id: 'c2', bytes: new Uint8Array([2]), createdAt: 20 });
    db.saveVoiceClip({ id: 'c3', bytes: new Uint8Array([3]), createdAt: 30 }, 2);

    expect(db.countVoiceClips()).toBe(2);
    expect(db.getVoiceClip('c1')).toBeNull();
    expect(db.getVoiceClip('c2')).not.toBeNull();
    expect(db.getVoiceClip('c3')).not.toBeNull();

    db.deleteVoiceClip('c2');
    expect(db.countVoiceClips()).toBe(1);
  });
});

describe('SqliteDb search, import and export helpers', () => {
  it('searches guides by title, description, step description and filters', async () => {
    const db = await openTestDb();
    db.createGuide('g1', false, '100% Onboarding Guide');
    db.updateGuideDescription('g1', 'Setup new employee');
    db.createStep(makeStep({ id: 's1', guideId: 'g1', description: 'Open HR portal' }));

    db.createGuide('g2', false, 'Billing Setup');
    db.toggleStar('g2');

    db.createGuide('g3', false, 'Archived Billing');
    db.softDeleteGuide('g3');

    db.createGuide('g4', true, 'Staging Billing');

    expect(db.searchGuides('100%').map((g) => g.id)).toEqual(['g1']);
    expect(db.searchGuides('HR portal').map((g) => g.id)).toEqual(['g1']);
    expect(db.searchGuides('employee').map((g) => g.id)).toEqual(['g1']);
    expect(db.searchGuides('billing').map((g) => g.id)).toEqual(['g2']);
    expect(db.searchGuides('billing', { includeTrashed: true }).map((g) => g.id)).toEqual(
      expect.arrayContaining(['g2', 'g3']),
    );
    expect(db.searchGuides('', { starredOnly: true }).map((g) => g.id)).toEqual(['g2']);
    expect(db.searchGuides('', { limit: 1 })).toHaveLength(1);
  });

  it('imports bundles cleanly, exports guide data and supports one-time migration payload', async () => {
    const db = await openTestDb();
    const payload: ImportGuidePayload = {
      manifest: {
        version: BUNDLE_VERSION,
        exportedAt: 1_700_000_000_000,
        guide: { title: 'Imported\nGuide', description: 'Bundle desc', createdAt: 100 },
        sourceDomain: 'example.com',
        redacted: { screenshots: false, inputValues: false, urls: 'full' },
        steps: [
          {
            id: 'orig-step-1',
            index: 0,
            description: 'Open app',
            action: 'click',
            url: 'https://example.com',
            timestamp: 1,
            aiPending: true,
          } as ImportGuidePayload['manifest']['steps'][number],
          {
            id: 'orig-step-2',
            index: 1,
            description: 'Click ok',
            action: 'click',
            url: 'https://example.com',
            timestamp: 2,
          },
        ],
        screenshots: [
          {
            id: 'orig-shot-1',
            stepId: 'orig-step-1',
            file: 'screenshots/s1.webp',
            mimeType: 'image/webp',
            width: 640,
            height: 480,
          },
          {
            id: 'orig-shot-2',
            stepId: 'orig-step-2',
            file: 'screenshots/missing.webp',
            mimeType: 'image/webp',
            width: 640,
            height: 480,
          },
        ],
      },
      images: [['screenshots/s1.webp', { bytes: new Uint8Array([7, 8, 9]), mimeType: 'image/webp' }]],
    };

    const importedId = db.importGuide(payload);
    const exported = db.exportGuideData(importedId);
    expect(exported).not.toBeNull();
    expect(exported?.guide.title).toBe('Imported Guide');
    expect(exported?.steps.every((s) => s.aiPending === undefined)).toBe(true);
    expect(exported?.screenshots).toHaveLength(1);
    expect(exported?.steps[1]?.screenshotId).toBeUndefined();

    const emptyDb = await openTestDb();
    const migrated = emptyDb.importMigrationData({
      guides: [exported!.guide as Guide],
      steps: exported!.steps,
      screenshots: exported!.screenshots,
      snapshots: [],
      transcripts: [],
      guideMerges: [],
      voiceClips: [],
    });
    expect(migrated).toBe(true);
    expect(emptyDb.getGuides()).toHaveLength(1);
    expect(
      emptyDb.importMigrationData({
        guides: [],
        steps: [],
        screenshots: [],
        snapshots: [],
        transcripts: [],
        guideMerges: [],
        voiceClips: [],
      }),
    ).toBe(false);
  });
});
