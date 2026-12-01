import { join } from 'node:path';
import type { NarrationUpdate } from '@mimik/core/capture/voice/narration-updates';
import type { NarrationTranscript } from '@mimik/core/capture/voice/types';
import type { BlockType, CalloutVariant, DescriptionSource, ElementMeta, Step } from '@mimik/core/guides/types';
import type { ScreenshotEdits } from '@mimik/core/screenshot/types';
import { app, ipcMain } from 'electron';
import {
  type ImportGuidePayload,
  type MigrationPayload,
  type ReplaceScreenshotData,
  type SearchGuidesOptions,
  SqliteDb,
  type SqliteScreenshot,
} from './sqlite-store';

let dbPromise: Promise<SqliteDb> | null = null;
let openedDb: SqliteDb | null = null;

function getDb(dbPath?: string): Promise<SqliteDb> {
  if (!dbPromise) {
    const target = dbPath ?? join(app.getPath('userData'), 'mimik.db');
    dbPromise = SqliteDb.open(target)
      .then((instance) => {
        openedDb = instance;
        return instance;
      })
      .catch((error) => {
        dbPromise = null;
        throw error;
      });
  }
  return dbPromise;
}

export function registerStorageIpc(dbPath?: string): void {
  void getDb(dbPath);

  ipcMain.handle('mimik:db:isEmpty', async () => (await getDb(dbPath)).isEmpty());
  ipcMain.handle('mimik:db:createGuide', async (_event, guideId: string, staging?: boolean, title?: string) =>
    (await getDb(dbPath)).createGuide(guideId, staging, title),
  );
  ipcMain.handle('mimik:db:getGuide', async (_event, id: string) => (await getDb(dbPath)).getGuideSerialized(id));
  ipcMain.handle('mimik:db:getGuides', async () => (await getDb(dbPath)).getGuides());
  ipcMain.handle('mimik:db:getStarredGuides', async () => (await getDb(dbPath)).getStarredGuides());
  ipcMain.handle('mimik:db:getTrashedGuides', async () => (await getDb(dbPath)).getTrashedGuides());
  ipcMain.handle('mimik:db:searchGuides', async (_event, query: string, options?: SearchGuidesOptions) =>
    (await getDb(dbPath)).searchGuides(query, options),
  );
  ipcMain.handle('mimik:db:updateGuideTitle', async (_event, id: string, title: string) =>
    (await getDb(dbPath)).updateGuideTitle(id, title),
  );
  ipcMain.handle('mimik:db:updateGuideDescription', async (_event, id: string, description: string) =>
    (await getDb(dbPath)).updateGuideDescription(id, description),
  );
  ipcMain.handle('mimik:db:addStepToGuide', async (_event, guideId: string, stepId: string) =>
    (await getDb(dbPath)).addStepToGuide(guideId, stepId),
  );
  ipcMain.handle('mimik:db:toggleStar', async (_event, id: string) => (await getDb(dbPath)).toggleStar(id));
  ipcMain.handle('mimik:db:softDeleteGuide', async (_event, id: string) => (await getDb(dbPath)).softDeleteGuide(id));
  ipcMain.handle('mimik:db:restoreGuide', async (_event, id: string) => (await getDb(dbPath)).restoreGuide(id));
  ipcMain.handle('mimik:db:permanentlyDeleteGuide', async (_event, id: string) =>
    (await getDb(dbPath)).permanentlyDeleteGuide(id),
  );
  ipcMain.handle('mimik:db:reorderSteps', async (_event, guideId: string, orderedStepIds: string[]) =>
    (await getDb(dbPath)).reorderSteps(guideId, orderedStepIds),
  );
  ipcMain.handle('mimik:db:createStep', async (_event, step: Step) => (await getDb(dbPath)).createStep(step));
  ipcMain.handle(
    'mimik:db:mergeGuideInto',
    async (_event, sourceGuideId: string, targetGuideId: string, atIndex: number) =>
      (await getDb(dbPath)).mergeGuideInto(sourceGuideId, targetGuideId, atIndex),
  );
  ipcMain.handle(
    'mimik:db:insertBlock',
    async (_event, guideId: string, atIndex: number, blockType: BlockType, description: string) =>
      (await getDb(dbPath)).insertBlock(guideId, atIndex, blockType, description),
  );
  ipcMain.handle('mimik:db:updateCallout', async (_event, stepId: string, variant: CalloutVariant, color?: string) =>
    (await getDb(dbPath)).updateCallout(stepId, variant, color),
  );
  ipcMain.handle(
    'mimik:db:updateStepDescription',
    async (_event, stepId: string, description: string, source?: DescriptionSource) =>
      (await getDb(dbPath)).updateStepDescription(stepId, description, source),
  );
  ipcMain.handle(
    'mimik:db:applyNarrationToSteps',
    async (_event, updates: readonly NarrationUpdate[], sliceStartMs?: number) =>
      (await getDb(dbPath)).applyNarrationToSteps(updates, sliceStartMs),
  );
  ipcMain.handle('mimik:db:applyAiDescription', async (_event, stepId: string, description: string) =>
    (await getDb(dbPath)).applyAiDescription(stepId, description),
  );
  ipcMain.handle('mimik:db:clearStepAiPending', async (_event, stepId: string, description?: string) =>
    (await getDb(dbPath)).clearStepAiPending(stepId, description),
  );
  ipcMain.handle('mimik:db:getStep', async (_event, stepId: string) => (await getDb(dbPath)).getStep(stepId));
  ipcMain.handle('mimik:db:updateStepInputValue', async (_event, stepId: string, inputValue: string) =>
    (await getDb(dbPath)).updateStepInputValue(stepId, inputValue),
  );
  ipcMain.handle('mimik:db:markReplayUnconfirmed', async (_event, stepId: string) =>
    (await getDb(dbPath)).markReplayUnconfirmed(stepId),
  );
  ipcMain.handle(
    'mimik:db:updateStepCapture',
    async (
      _event,
      stepId: string,
      elementMeta: ElementMeta,
      screenshotId?: string,
      action?: string,
      description?: string,
    ) => (await getDb(dbPath)).updateStepCapture(stepId, elementMeta, screenshotId, action, description),
  );
  ipcMain.handle('mimik:db:getStepsForGuide', async (_event, guideId: string) =>
    (await getDb(dbPath)).getStepsForGuide(guideId),
  );
  ipcMain.handle('mimik:db:findExistingStepIds', async (_event, stepIds: readonly string[]) =>
    (await getDb(dbPath)).findExistingStepIds(stepIds),
  );
  ipcMain.handle('mimik:db:deleteSteps', async (_event, guideId: string, stepIds: readonly string[]) =>
    (await getDb(dbPath)).deleteSteps(guideId, stepIds),
  );
  ipcMain.handle('mimik:db:deleteStep', async (_event, guideId: string, stepId: string) =>
    (await getDb(dbPath)).deleteStep(guideId, stepId),
  );
  ipcMain.handle('mimik:db:replaceGuideHost', async (_event, guideId: string, fromOrigin: string, host: string) =>
    (await getDb(dbPath)).replaceGuideHost(guideId, fromOrigin, host),
  );
  ipcMain.handle('mimik:db:getGuideDomain', async (_event, guideId: string) =>
    (await getDb(dbPath)).getGuideDomain(guideId),
  );
  ipcMain.handle('mimik:db:allScreenshotIds', async () => (await getDb(dbPath)).allScreenshotIds());
  ipcMain.handle('mimik:db:saveScreenshot', async (_event, screenshot: SqliteScreenshot) =>
    (await getDb(dbPath)).saveScreenshot(screenshot),
  );
  ipcMain.handle('mimik:db:replaceScreenshot', async (_event, stepId: string, data: ReplaceScreenshotData) =>
    (await getDb(dbPath)).replaceScreenshot(stepId, data),
  );
  ipcMain.handle('mimik:db:updateScreenshotEdits', async (_event, screenshotId: string, edits: ScreenshotEdits) =>
    (await getDb(dbPath)).updateScreenshotEdits(screenshotId, edits),
  );
  ipcMain.handle('mimik:db:deleteScreenshot', async (_event, stepId: string) =>
    (await getDb(dbPath)).deleteScreenshot(stepId),
  );
  ipcMain.handle('mimik:db:getScreenshotsForSteps', async (_event, screenshotIds: string[]) =>
    (await getDb(dbPath)).getScreenshotsForSteps(screenshotIds),
  );
  ipcMain.handle('mimik:db:getFirstScreenshot', async (_event, guideId: string) =>
    (await getDb(dbPath)).getFirstScreenshot(guideId),
  );
  ipcMain.handle('mimik:db:createSnapshot', async (_event, guideId: string) =>
    (await getDb(dbPath)).createSnapshot(guideId),
  );
  ipcMain.handle('mimik:db:getSnapshots', async (_event, guideId: string) =>
    (await getDb(dbPath)).getSnapshots(guideId),
  );
  ipcMain.handle('mimik:db:renameSnapshot', async (_event, snapshotId: string, name: string) =>
    (await getDb(dbPath)).renameSnapshot(snapshotId, name),
  );
  ipcMain.handle('mimik:db:revertToSnapshot', async (_event, snapshotId: string) =>
    (await getDb(dbPath)).revertToSnapshot(snapshotId),
  );
  ipcMain.handle('mimik:db:duplicateGuide', async (_event, guideId: string, copyTitleTemplate?: string) =>
    (await getDb(dbPath)).duplicateGuide(guideId, copyTitleTemplate),
  );
  ipcMain.handle(
    'mimik:db:copySteps',
    async (
      _event,
      sourceGuideId: string,
      stepIds: readonly string[],
      targetGuideId: string | null,
      atIndex?: number,
      copyTitleTemplate?: string,
    ) => (await getDb(dbPath)).copySteps(sourceGuideId, stepIds, targetGuideId, atIndex, copyTitleTemplate),
  );
  ipcMain.handle('mimik:db:importGuide', async (_event, payload: ImportGuidePayload) =>
    (await getDb(dbPath)).importGuide(payload),
  );
  ipcMain.handle('mimik:db:saveTranscript', async (_event, guideId: string, transcript: NarrationTranscript) =>
    (await getDb(dbPath)).saveTranscript(guideId, transcript),
  );
  ipcMain.handle('mimik:db:getTranscripts', async (_event, guideId: string) =>
    (await getDb(dbPath)).getTranscripts(guideId),
  );
  ipcMain.handle('mimik:db:hasTranscript', async (_event, guideId: string) =>
    (await getDb(dbPath)).hasTranscript(guideId),
  );
  ipcMain.handle('mimik:db:deleteTranscripts', async (_event, guideId: string, rebuilt?: Record<string, string>) =>
    (await getDb(dbPath)).deleteTranscripts(guideId, rebuilt),
  );
  ipcMain.handle(
    'mimik:db:addTranscriptLineToStep',
    async (_event, rowId: string, lineIndex: number, stepId: string, text: string) =>
      (await getDb(dbPath)).addTranscriptLineToStep(rowId, lineIndex, stepId, text),
  );
  ipcMain.handle('mimik:db:restoreNarratedDescription', async (_event, stepId: string) =>
    (await getDb(dbPath)).restoreNarratedDescription(stepId),
  );
  ipcMain.handle('mimik:db:getVoiceClip', async (_event, id: string) => (await getDb(dbPath)).getVoiceClip(id));
  ipcMain.handle(
    'mimik:db:saveVoiceClip',
    async (_event, clip: { id: string; bytes: Uint8Array; createdAt?: number }) =>
      (await getDb(dbPath)).saveVoiceClip(clip),
  );
  ipcMain.handle('mimik:db:deleteVoiceClip', async (_event, id: string) => (await getDb(dbPath)).deleteVoiceClip(id));
  ipcMain.handle('mimik:db:exportGuideData', async (_event, guideId: string) =>
    (await getDb(dbPath)).exportGuideData(guideId),
  );
  ipcMain.handle('mimik:db:importMigrationData', async (_event, payload: MigrationPayload) =>
    (await getDb(dbPath)).importMigrationData(payload),
  );
}

export function closeStorageIpc(): void {
  if (openedDb) {
    openedDb.close();
    openedDb = null;
  }
  dbPromise = null;
}
