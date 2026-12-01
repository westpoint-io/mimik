import { buildFallbackDescription } from '@mimik/core/capture/step-description';
import { i18n } from '@mimik/core/env';
import type { GuideChangeEvent } from '@mimik/core/guides/dexie-store';
import type { GuideStore } from '@mimik/core/guides/store';
import type { Screenshot, Step } from '@mimik/core/guides/types';
import type { SqliteScreenshot } from '../main/storage/sqlite-store';

const COPY_TITLE_TOKEN = '__MIMIK_TITLE__';
const guidesChannel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('mimik-guides') : null;
const sameWindow = typeof EventTarget !== 'undefined' ? new EventTarget() : null;

async function hydrate(row: SqliteScreenshot | undefined | null): Promise<Screenshot | undefined> {
  if (!row) return undefined;
  const { bytes, ...rest } = row;
  if (bytes) {
    return { ...rest, blob: new Blob([new Uint8Array(bytes)], { type: row.mimeType }) };
  }
  if (!row.src) return undefined;
  const response = await fetch(row.src);
  if (!response.ok) return undefined;
  return { ...rest, blob: await response.blob() };
}

export function createSqliteStore(): GuideStore {
  const db = () => window.mimik.db;

  const notify = (event: GuideChangeEvent): void => {
    guidesChannel?.postMessage(event);
    sameWindow?.dispatchEvent(new CustomEvent('change', { detail: event }));
  };

  const hydrateAll = async (rows: SqliteScreenshot[]): Promise<Screenshot[]> => {
    const out = await Promise.all(rows.map((row) => hydrate(row)));
    return out.filter((row): row is Screenshot => row !== undefined);
  };

  const rebuildStepText = (step: Step): string => {
    if (step.elementMeta) return buildFallbackDescription(step.action, step.elementMeta);
    return step.action === 'navigate' ? i18n.t('steps.navigate') : '';
  };

  return {
    createGuide: (guideId, staging = false) => db().createGuide(guideId, staging, i18n.t('guide.untitled')),

    getGuide: async (id) => {
      const bundle = await db().getGuide(id);
      if (!bundle) return null;
      const screenshots = await hydrateAll(bundle.screenshots);
      return {
        guide: bundle.guide,
        steps: bundle.steps,
        screenshots: new Map(screenshots.map((shot) => [shot.stepId, shot])),
      };
    },

    getGuides: () => db().getGuides(),
    getStarredGuides: () => db().getStarredGuides(),
    getTrashedGuides: () => db().getTrashedGuides(),

    updateGuideTitle: async (id, title) => {
      await db().updateGuideTitle(id, title);
      notify({ type: 'mutated' });
    },

    updateGuideDescription: async (id, description) => {
      await db().updateGuideDescription(id, description);
      notify({ type: 'mutated' });
    },

    addStepToGuide: (guideId, stepId) => db().addStepToGuide(guideId, stepId),

    toggleStar: async (id) => {
      const starred = await db().toggleStar(id);
      notify({ type: 'starred', id, starred });
      return starred;
    },

    softDeleteGuide: async (id) => {
      await db().softDeleteGuide(id);
      notify({ type: 'mutated' });
    },

    restoreGuide: async (id) => {
      await db().restoreGuide(id);
      notify({ type: 'mutated' });
    },

    permanentlyDeleteGuide: async (id) => {
      await db().permanentlyDeleteGuide(id);
      notify({ type: 'mutated' });
    },

    reorderSteps: (guideId, orderedStepIds) => db().reorderSteps(guideId, orderedStepIds),
    createStep: (step) => db().createStep(step),

    mergeGuideInto: async (sourceGuideId, targetGuideId, atIndex) => {
      const moved = await db().mergeGuideInto(sourceGuideId, targetGuideId, atIndex);
      if (moved > 0) notify({ type: 'mutated' });
      return moved;
    },

    insertBlock: (guideId, atIndex, blockType, description) =>
      db().insertBlock(guideId, atIndex, blockType, description),

    updateCallout: (stepId, variant, color) => db().updateCallout(stepId, variant, color),

    updateStepDescription: (stepId, description, source) => db().updateStepDescription(stepId, description, source),

    applyNarrationToSteps: async (updates, sliceStartMs = Number.NEGATIVE_INFINITY) => {
      if (updates.length === 0) return;
      await db().applyNarrationToSteps(updates, sliceStartMs);
      notify({ type: 'mutated' });
    },

    applyAiDescription: async (stepId, description) => {
      if (await db().applyAiDescription(stepId, description)) notify({ type: 'mutated' });
    },

    clearStepAiPending: async (stepId, description) => {
      if (await db().clearStepAiPending(stepId, description)) notify({ type: 'mutated' });
    },

    getStep: async (stepId) => (await db().getStep(stepId)) ?? undefined,

    updateStepInputValue: (stepId, inputValue) => db().updateStepInputValue(stepId, inputValue),

    markReplayUnconfirmed: async (stepId) => {
      if (await db().markReplayUnconfirmed(stepId)) notify({ type: 'mutated' });
    },

    updateStepCapture: (stepId, elementMeta, screenshotId, action) =>
      db().updateStepCapture(
        stepId,
        elementMeta,
        screenshotId,
        action,
        action ? buildFallbackDescription(action, elementMeta) : undefined,
      ),

    getStepsForGuide: (guideId) => db().getStepsForGuide(guideId),
    findExistingStepIds: (stepIds) => db().findExistingStepIds(stepIds),
    deleteSteps: (guideId, stepIds) => db().deleteSteps(guideId, stepIds),
    deleteStep: (guideId, stepId) => db().deleteStep(guideId, stepId),

    replaceGuideHost: async (guideId, fromOrigin, host) => {
      await db().replaceGuideHost(guideId, fromOrigin, host);
      notify({ type: 'mutated' });
    },

    getGuideDomain: (guideId) => db().getGuideDomain(guideId),
    allScreenshotIds: () => db().allScreenshotIds(),

    saveScreenshot: async (screenshot) => {
      const { blob, ...rest } = screenshot;
      const bytes = blob ? new Uint8Array(await blob.arrayBuffer()) : undefined;
      await db().saveScreenshot({ ...rest, ...(bytes ? { bytes } : {}) });
    },

    replaceScreenshot: async (stepId, blob, dimensions, edits) =>
      db().replaceScreenshot(stepId, {
        bytes: new Uint8Array(await blob.arrayBuffer()),
        mimeType: blob.type,
        width: dimensions.width,
        height: dimensions.height,
        ...(edits ? { edits } : {}),
      }),

    updateScreenshotEdits: (screenshotId, edits) => db().updateScreenshotEdits(screenshotId, edits),
    deleteScreenshot: (stepId) => db().deleteScreenshot(stepId),

    getScreenshotsForSteps: async (stepIds) => {
      const rows = await hydrateAll(await db().getScreenshotsForSteps(stepIds));
      return new Map(rows.map((shot) => [shot.stepId, shot]));
    },

    getFirstScreenshot: async (guideId) => (await hydrate(await db().getFirstScreenshot(guideId))) ?? null,

    createSnapshot: (guideId) => db().createSnapshot(guideId),
    getSnapshots: (guideId) => db().getSnapshots(guideId),
    renameSnapshot: (snapshotId, name) => db().renameSnapshot(snapshotId, name),

    revertToSnapshot: async (snapshotId) => {
      const undo = await db().revertToSnapshot(snapshotId);
      if (undo) notify({ type: 'mutated' });
      return undo;
    },

    duplicateGuide: async (guideId) => {
      const copyId = await db().duplicateGuide(guideId, i18n.t('library.copyOfTitle', [COPY_TITLE_TOKEN]));
      if (copyId) notify({ type: 'mutated' });
      return copyId;
    },

    copySteps: async (sourceGuideId, stepIds, targetGuideId, atIndex) => {
      const copied = await db().copySteps(
        sourceGuideId,
        stepIds,
        targetGuideId,
        atIndex,
        i18n.t('library.copyOfTitle', [COPY_TITLE_TOKEN]),
      );
      if (copied) notify({ type: 'mutated' });
      return copied;
    },

    importGuide: async (bundle) => {
      const images = await Promise.all(
        [...bundle.images.entries()].map(
          async ([file, blob]) =>
            [file, { bytes: new Uint8Array(await blob.arrayBuffer()), mimeType: blob.type }] as const,
        ),
      );
      const guideId = await db().importGuide({ manifest: bundle.manifest, images });
      notify({ type: 'mutated' });
      return guideId;
    },

    saveTranscript: async (guideId, transcript) => {
      if (await db().saveTranscript(guideId, transcript)) notify({ type: 'mutated' });
    },

    getTranscripts: (guideId) => db().getTranscripts(guideId),
    hasTranscript: (guideId) => db().hasTranscript(guideId),

    deleteTranscripts: async (guideId) => {
      const [steps, snapshots] = await Promise.all([db().getStepsForGuide(guideId), db().getSnapshots(guideId)]);
      const rebuilt: Record<string, string> = {};
      for (const step of steps) rebuilt[step.id] = rebuildStepText(step);
      for (const snapshot of snapshots) {
        for (const step of snapshot.steps) rebuilt[`${snapshot.id}:${step.id}`] = rebuildStepText(step);
      }
      await db().deleteTranscripts(guideId, rebuilt);
      notify({ type: 'mutated' });
    },

    addTranscriptLineToStep: async (rowId, lineIndex, stepId, text) => {
      const written = await db().addTranscriptLineToStep(rowId, lineIndex, stepId, text);
      if (written !== null) notify({ type: 'mutated' });
      return written;
    },

    restoreNarratedDescription: async (stepId) => {
      const spoken = await db().restoreNarratedDescription(stepId);
      if (spoken !== null) notify({ type: 'mutated' });
      return spoken;
    },
  };
}
