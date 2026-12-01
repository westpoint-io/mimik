import type { AiFailureUpdate } from '@mimik/core/capture/ai/errors';
import type { CaptureInsert } from '@mimik/core/capture/capture-insert';
import type { CardNarration } from '@mimik/core/capture/card-view';
import type { NarrationUpdate } from '@mimik/core/capture/voice/narration-updates';
import type { NarrationTranscript } from '@mimik/core/capture/voice/types';
import type {
  BlockType,
  CalloutVariant,
  DescriptionSource,
  ElementMeta,
  Guide,
  GuideTranscript,
  Snapshot,
  Step,
} from '@mimik/core/guides/types';
import type { Rect } from '@mimik/core/rect';
import type { ScreenshotEdits } from '@mimik/core/screenshot/types';
import { contextBridge, ipcRenderer } from 'electron';
import type { CaptureSettings } from '../main/capture/settings';
import type { DesktopStateUpdate, RendererRequest, RendererRequests, UpdateStatus } from '../main/ipc';
import type { OcrTextBox } from '../main/ocr';
import type { CapturePermissions, MicrophoneAccess, PermissionKind } from '../main/permissions';
import type {
  ExportedGuideData,
  ImportGuidePayload,
  MigrationPayload,
  ReplaceScreenshotData,
  SearchGuidesOptions,
  SqliteScreenshot,
  SqliteSerializedGuideBundle,
  SqliteVoiceClip,
} from '../main/storage/sqlite-store';

const api = {
  version: (): Promise<string> => ipcRenderer.invoke('mimik:version'),
  capture: {
    region: (): Promise<Rect> => ipcRenderer.invoke('mimik:capture:region'),
    edit: (insert?: CaptureInsert): Promise<void> => ipcRenderer.invoke('mimik:capture:edit', insert),
    arm: (insert?: CaptureInsert): Promise<void> => ipcRenderer.invoke('mimik:capture:arm', insert),
    described: (
      stepId: string,
      description: string | null,
      failure: AiFailureUpdate | null,
      source: 'ai' | 'narration' = 'ai',
    ): void => ipcRenderer.send('mimik:capture:described', stepId, description, failure, source),
    narration: (narration: CardNarration | null): void => ipcRenderer.send('mimik:capture:narration', narration),
    settings: {
      get: (): Promise<CaptureSettings> => ipcRenderer.invoke('mimik:capture:settings:get'),
      set: (patch: Partial<CaptureSettings>): Promise<CaptureSettings> =>
        ipcRenderer.invoke('mimik:capture:settings:set', patch),
    },
    onOpenSheet: (handler: () => void): void => {
      ipcRenderer.on('mimik:capture:openSheet', () => handler());
    },
    getState: (): Promise<DesktopStateUpdate> => ipcRenderer.invoke('mimik:capture:getState'),
    onStateUpdate: (handler: (update: DesktopStateUpdate) => void): void => {
      ipcRenderer.on('mimik:capture:stateUpdate', (_event, update: DesktopStateUpdate) => handler(update));
    },
  },
  microphone: {
    get: (): Promise<MicrophoneAccess> => ipcRenderer.invoke('mimik:microphone:get'),
    request: (): Promise<MicrophoneAccess> => ipcRenderer.invoke('mimik:microphone:request'),
  },
  permissions: {
    get: (): Promise<CapturePermissions & { pending: boolean }> => ipcRenderer.invoke('mimik:permissions:get'),
    request: (kind: PermissionKind): Promise<void> => ipcRenderer.invoke('mimik:permissions:request', kind),
    continue: (): void => ipcRenderer.send('mimik:permissions:continue'),
    cancel: (): void => ipcRenderer.send('mimik:permissions:cancel'),
    restart: (): void => ipcRenderer.send('mimik:permissions:restart'),
    onShow: (handler: () => void): void => {
      ipcRenderer.on('mimik:permissions:show', () => handler());
    },
  },
  ai: {
    fetch: (request: unknown): Promise<unknown> => ipcRenderer.invoke('mimik:ai:fetch', request),
    abort: (id: string): void => ipcRenderer.send('mimik:ai:abort', id),
  },
  onRequest: <K extends RendererRequest>(
    channel: K,
    handler: (payload: RendererRequests[K][0]) => Promise<RendererRequests[K][1]> | RendererRequests[K][1],
  ): void => {
    ipcRenderer.on(channel, async (_event, replyChannel: string, payload: RendererRequests[K][0]) => {
      try {
        ipcRenderer.send(replyChannel, await handler(payload));
      } catch (error) {
        ipcRenderer.send(replyChannel, { error: error instanceof Error ? error.message : String(error) });
      }
    });
  },
  relocalise: (): void => ipcRenderer.send('mimik:app:relocalise'),
  onOpen: (handler: (target: 'library' | 'capture' | 'settings') => void): void => {
    ipcRenderer.on('mimik:app:open', (_event, target) => handler(target));
  },
  locale: (code: string): void => ipcRenderer.send('mimik:app:locale', code),
  updates: {
    check: (): Promise<void> => ipcRenderer.invoke('mimik:updates:check'),
    status: (): Promise<UpdateStatus | undefined> => ipcRenderer.invoke('mimik:updates:status'),
    onStatus: (handler: (status: UpdateStatus) => void): (() => void) => {
      const listener = (_event: unknown, status: UpdateStatus) => handler(status);
      ipcRenderer.on('mimik:updates:status', listener);
      return () => ipcRenderer.removeListener('mimik:updates:status', listener);
    },
    install: (): Promise<void> => ipcRenderer.invoke('mimik:updates:install'),
    notes: (): Promise<void> => ipcRenderer.invoke('mimik:updates:notes'),
  },
  screenshots: {
    sweep: (keep: string[]): Promise<number> => ipcRenderer.invoke('mimik:screenshots:sweep', keep),
  },
  openedFile: {
    take: (): Promise<{ name: string; bytes: Uint8Array } | null> => ipcRenderer.invoke('mimik:app:takeOpenedFile'),
    onOpen: (handler: () => void): void => {
      ipcRenderer.on('mimik:app:fileOpened', () => handler());
    },
  },
  openAtLogin: {
    get: (): Promise<boolean> => ipcRenderer.invoke('mimik:openAtLogin:get'),
    set: (enabled: boolean): Promise<boolean> => ipcRenderer.invoke('mimik:openAtLogin:set', enabled),
  },
  ocr: {
    recognize: (pngBytes: Uint8Array): Promise<OcrTextBox[]> => ipcRenderer.invoke('mimik:ocr:recognize', pngBytes),
  },
  db: {
    isEmpty: (): Promise<boolean> => ipcRenderer.invoke('mimik:db:isEmpty'),
    createGuide: (guideId: string, staging?: boolean, title?: string): Promise<Guide> =>
      ipcRenderer.invoke('mimik:db:createGuide', guideId, staging, title),
    getGuide: (id: string): Promise<SqliteSerializedGuideBundle | null> => ipcRenderer.invoke('mimik:db:getGuide', id),
    getGuides: (): Promise<Guide[]> => ipcRenderer.invoke('mimik:db:getGuides'),
    getStarredGuides: (): Promise<Guide[]> => ipcRenderer.invoke('mimik:db:getStarredGuides'),
    getTrashedGuides: (): Promise<Guide[]> => ipcRenderer.invoke('mimik:db:getTrashedGuides'),
    searchGuides: (query: string, options?: SearchGuidesOptions): Promise<Guide[]> =>
      ipcRenderer.invoke('mimik:db:searchGuides', query, options),
    updateGuideTitle: (id: string, title: string): Promise<void> =>
      ipcRenderer.invoke('mimik:db:updateGuideTitle', id, title),
    updateGuideDescription: (id: string, description: string): Promise<void> =>
      ipcRenderer.invoke('mimik:db:updateGuideDescription', id, description),
    addStepToGuide: (guideId: string, stepId: string): Promise<void> =>
      ipcRenderer.invoke('mimik:db:addStepToGuide', guideId, stepId),
    toggleStar: (id: string): Promise<boolean> => ipcRenderer.invoke('mimik:db:toggleStar', id),
    softDeleteGuide: (id: string): Promise<void> => ipcRenderer.invoke('mimik:db:softDeleteGuide', id),
    restoreGuide: (id: string): Promise<void> => ipcRenderer.invoke('mimik:db:restoreGuide', id),
    permanentlyDeleteGuide: (id: string): Promise<void> => ipcRenderer.invoke('mimik:db:permanentlyDeleteGuide', id),
    reorderSteps: (guideId: string, orderedStepIds: string[]): Promise<void> =>
      ipcRenderer.invoke('mimik:db:reorderSteps', guideId, orderedStepIds),
    createStep: (step: Step): Promise<void> => ipcRenderer.invoke('mimik:db:createStep', step),
    mergeGuideInto: (sourceGuideId: string, targetGuideId: string, atIndex: number): Promise<number> =>
      ipcRenderer.invoke('mimik:db:mergeGuideInto', sourceGuideId, targetGuideId, atIndex),
    insertBlock: (guideId: string, atIndex: number, blockType: BlockType, description: string): Promise<string> =>
      ipcRenderer.invoke('mimik:db:insertBlock', guideId, atIndex, blockType, description),
    updateCallout: (stepId: string, variant: CalloutVariant, color?: string): Promise<void> =>
      ipcRenderer.invoke('mimik:db:updateCallout', stepId, variant, color),
    updateStepDescription: (stepId: string, description: string, source?: DescriptionSource): Promise<void> =>
      ipcRenderer.invoke('mimik:db:updateStepDescription', stepId, description, source),
    applyNarrationToSteps: (updates: readonly NarrationUpdate[], sliceStartMs?: number): Promise<void> =>
      ipcRenderer.invoke('mimik:db:applyNarrationToSteps', updates, sliceStartMs),
    applyAiDescription: (stepId: string, description: string): Promise<boolean> =>
      ipcRenderer.invoke('mimik:db:applyAiDescription', stepId, description),
    clearStepAiPending: (stepId: string, description?: string): Promise<boolean> =>
      ipcRenderer.invoke('mimik:db:clearStepAiPending', stepId, description),
    getStep: (stepId: string): Promise<Step | undefined> => ipcRenderer.invoke('mimik:db:getStep', stepId),
    updateStepInputValue: (stepId: string, inputValue: string): Promise<void> =>
      ipcRenderer.invoke('mimik:db:updateStepInputValue', stepId, inputValue),
    markReplayUnconfirmed: (stepId: string): Promise<boolean> =>
      ipcRenderer.invoke('mimik:db:markReplayUnconfirmed', stepId),
    updateStepCapture: (
      stepId: string,
      elementMeta: ElementMeta,
      screenshotId?: string,
      action?: string,
      description?: string,
    ): Promise<void> =>
      ipcRenderer.invoke('mimik:db:updateStepCapture', stepId, elementMeta, screenshotId, action, description),
    getStepsForGuide: (guideId: string): Promise<Step[]> => ipcRenderer.invoke('mimik:db:getStepsForGuide', guideId),
    findExistingStepIds: (stepIds: readonly string[]): Promise<string[]> =>
      ipcRenderer.invoke('mimik:db:findExistingStepIds', stepIds),
    deleteSteps: (guideId: string, stepIds: readonly string[]): Promise<void> =>
      ipcRenderer.invoke('mimik:db:deleteSteps', guideId, stepIds),
    deleteStep: (guideId: string, stepId: string): Promise<void> =>
      ipcRenderer.invoke('mimik:db:deleteStep', guideId, stepId),
    replaceGuideHost: (guideId: string, fromOrigin: string, host: string): Promise<void> =>
      ipcRenderer.invoke('mimik:db:replaceGuideHost', guideId, fromOrigin, host),
    getGuideDomain: (guideId: string): Promise<string> => ipcRenderer.invoke('mimik:db:getGuideDomain', guideId),
    allScreenshotIds: (): Promise<string[]> => ipcRenderer.invoke('mimik:db:allScreenshotIds'),
    saveScreenshot: (screenshot: SqliteScreenshot): Promise<void> =>
      ipcRenderer.invoke('mimik:db:saveScreenshot', screenshot),
    replaceScreenshot: (stepId: string, data: ReplaceScreenshotData): Promise<string> =>
      ipcRenderer.invoke('mimik:db:replaceScreenshot', stepId, data),
    updateScreenshotEdits: (screenshotId: string, edits: ScreenshotEdits): Promise<void> =>
      ipcRenderer.invoke('mimik:db:updateScreenshotEdits', screenshotId, edits),
    deleteScreenshot: (stepId: string): Promise<void> => ipcRenderer.invoke('mimik:db:deleteScreenshot', stepId),
    getScreenshotsForSteps: (screenshotIds: string[]): Promise<SqliteScreenshot[]> =>
      ipcRenderer.invoke('mimik:db:getScreenshotsForSteps', screenshotIds),
    getFirstScreenshot: (guideId: string): Promise<SqliteScreenshot | null> =>
      ipcRenderer.invoke('mimik:db:getFirstScreenshot', guideId),
    createSnapshot: (guideId: string): Promise<Snapshot | null> =>
      ipcRenderer.invoke('mimik:db:createSnapshot', guideId),
    getSnapshots: (guideId: string): Promise<Snapshot[]> => ipcRenderer.invoke('mimik:db:getSnapshots', guideId),
    renameSnapshot: (snapshotId: string, name: string): Promise<void> =>
      ipcRenderer.invoke('mimik:db:renameSnapshot', snapshotId, name),
    revertToSnapshot: (snapshotId: string): Promise<Snapshot | null> =>
      ipcRenderer.invoke('mimik:db:revertToSnapshot', snapshotId),
    duplicateGuide: (guideId: string, copyTitleTemplate?: string): Promise<string | null> =>
      ipcRenderer.invoke('mimik:db:duplicateGuide', guideId, copyTitleTemplate),
    copySteps: (
      sourceGuideId: string,
      stepIds: readonly string[],
      targetGuideId: string | null,
      atIndex?: number,
      copyTitleTemplate?: string,
    ): Promise<{ guideId: string; stepIds: string[] } | null> =>
      ipcRenderer.invoke('mimik:db:copySteps', sourceGuideId, stepIds, targetGuideId, atIndex, copyTitleTemplate),
    importGuide: (payload: ImportGuidePayload): Promise<string> => ipcRenderer.invoke('mimik:db:importGuide', payload),
    saveTranscript: (guideId: string, transcript: NarrationTranscript): Promise<boolean> =>
      ipcRenderer.invoke('mimik:db:saveTranscript', guideId, transcript),
    getTranscripts: (guideId: string): Promise<GuideTranscript[]> =>
      ipcRenderer.invoke('mimik:db:getTranscripts', guideId),
    hasTranscript: (guideId: string): Promise<boolean> => ipcRenderer.invoke('mimik:db:hasTranscript', guideId),
    deleteTranscripts: (guideId: string, rebuilt?: Record<string, string>): Promise<void> =>
      ipcRenderer.invoke('mimik:db:deleteTranscripts', guideId, rebuilt),
    addTranscriptLineToStep: (rowId: string, lineIndex: number, stepId: string, text: string): Promise<string | null> =>
      ipcRenderer.invoke('mimik:db:addTranscriptLineToStep', rowId, lineIndex, stepId, text),
    restoreNarratedDescription: (stepId: string): Promise<string | null> =>
      ipcRenderer.invoke('mimik:db:restoreNarratedDescription', stepId),
    getVoiceClip: (id: string): Promise<SqliteVoiceClip | null> => ipcRenderer.invoke('mimik:db:getVoiceClip', id),
    saveVoiceClip: (clip: { id: string; bytes: Uint8Array; createdAt?: number }): Promise<void> =>
      ipcRenderer.invoke('mimik:db:saveVoiceClip', clip),
    deleteVoiceClip: (id: string): Promise<void> => ipcRenderer.invoke('mimik:db:deleteVoiceClip', id),
    exportGuideData: (guideId: string): Promise<ExportedGuideData | null> =>
      ipcRenderer.invoke('mimik:db:exportGuideData', guideId),
    importMigrationData: (payload: MigrationPayload): Promise<boolean> =>
      ipcRenderer.invoke('mimik:db:importMigrationData', payload),
  },
};

contextBridge.exposeInMainWorld('mimik', api);

export type MimikDesktopApi = typeof api;
