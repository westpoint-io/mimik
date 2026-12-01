import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname } from 'node:path';
import type { NarrationUpdate } from '@mimik/core/capture/voice/narration-updates';
import type { NarrationTranscript, TranscriptLine } from '@mimik/core/capture/voice/types';
import { extractOrigin, getMostCommonDomain } from '@mimik/core/guides/domain';
import { hashPayload } from '@mimik/core/guides/snapshot-hash';
import { sanitizeGuideTitle } from '@mimik/core/guides/title';
import type {
  BlockType,
  CalloutVariant,
  DescriptionSource,
  ElementMeta,
  Guide,
  GuideMerge,
  GuideTranscript,
  ScreenshotBounds,
  Snapshot,
  Step,
} from '@mimik/core/guides/types';
import type { ScreenshotEdits } from '@mimik/core/screenshot/types';
import type { BundleManifest } from '@mimik/core/transfer/schema';
import initSqlJs, { type Database, type SqlJsStatic, type SqlValue } from 'sql.js';

export interface SqliteScreenshot {
  id: string;
  stepId: string;
  src?: string;
  bytes?: Uint8Array;
  mimeType: string;
  width: number;
  height: number;
  bounds?: ScreenshotBounds;
  pixelRatio?: number;
  clickPoint?: { x: number; y: number };
  edits?: ScreenshotEdits;
}

export interface SqliteVoiceClip {
  id: string;
  bytes: Uint8Array;
  createdAt: number;
}

export interface SqliteGuideBundle {
  guide: Guide;
  steps: Step[];
  screenshots: Map<string, SqliteScreenshot>;
}

export interface SqliteSerializedGuideBundle {
  guide: Guide;
  steps: Step[];
  screenshots: SqliteScreenshot[];
}

export interface ImportGuidePayload {
  manifest: BundleManifest;
  images: ReadonlyArray<readonly [string, { bytes: Uint8Array; mimeType: string }]>;
}

export interface MigrationPayload {
  guides: Guide[];
  steps: Step[];
  screenshots: SqliteScreenshot[];
  snapshots: Snapshot[];
  transcripts: GuideTranscript[];
  guideMerges: GuideMerge[];
  voiceClips: SqliteVoiceClip[];
}

export interface SearchGuidesOptions {
  includeTrashed?: boolean;
  starredOnly?: boolean;
  limit?: number;
}

export interface ExportedGuideData {
  guide: Guide;
  steps: Step[];
  screenshots: SqliteScreenshot[];
  snapshots: Snapshot[];
  transcripts: GuideTranscript[];
}

export interface ReplaceScreenshotData {
  id?: string;
  src?: string;
  bytes?: Uint8Array;
  mimeType: string;
  width: number;
  height: number;
  edits?: ScreenshotEdits;
}

type TitleFormatter = string | ((title: string) => string);
type RebuildDescriptions = Record<string, string> | ((step: Step) => string);
type RowObject = Record<string, SqlValue>;

let sqlInitPromise: Promise<SqlJsStatic> | null = null;

function loadSqlJs(): Promise<SqlJsStatic> {
  if (!sqlInitPromise) {
    const wasmPath = createRequire(import.meta.url).resolve('sql.js/dist/sql-wasm.wasm');
    sqlInitPromise = initSqlJs({ locateFile: () => wasmPath }).catch((error) => {
      sqlInitPromise = null;
      throw error;
    });
  }
  return sqlInitPromise;
}

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS guides (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  step_ids TEXT NOT NULL,
  starred INTEGER NOT NULL DEFAULT 0,
  deleted_at INTEGER,
  staging INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_guides_updated_at ON guides(updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_guides_deleted_at ON guides(deleted_at);
CREATE INDEX IF NOT EXISTS idx_guides_starred ON guides(starred);

CREATE TABLE IF NOT EXISTS steps (
  id TEXT PRIMARY KEY,
  guide_id TEXT NOT NULL,
  step_index INTEGER NOT NULL,
  description TEXT NOT NULL,
  action TEXT NOT NULL,
  url TEXT NOT NULL,
  app TEXT,
  window_info TEXT,
  timestamp INTEGER NOT NULL,
  screenshot_id TEXT,
  element_meta TEXT,
  input_value TEXT,
  description_source TEXT,
  narrated_description TEXT,
  ai_pending INTEGER,
  replay_unconfirmed INTEGER,
  block_type TEXT,
  callout_variant TEXT,
  callout_color TEXT
);
CREATE INDEX IF NOT EXISTS idx_steps_guide_index ON steps(guide_id, step_index);
CREATE INDEX IF NOT EXISTS idx_steps_screenshot_id ON steps(screenshot_id);

CREATE TABLE IF NOT EXISTS screenshots (
  id TEXT PRIMARY KEY,
  step_id TEXT NOT NULL,
  src TEXT,
  blob BLOB,
  mime_type TEXT NOT NULL,
  width INTEGER NOT NULL,
  height INTEGER NOT NULL,
  bounds TEXT,
  pixel_ratio REAL,
  click_point TEXT,
  edits TEXT
);
CREATE INDEX IF NOT EXISTS idx_screenshots_step_id ON screenshots(step_id);

CREATE TABLE IF NOT EXISTS snapshots (
  id TEXT PRIMARY KEY,
  guide_id TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  content_hash TEXT NOT NULL,
  name TEXT,
  title TEXT NOT NULL,
  step_ids TEXT NOT NULL,
  steps TEXT NOT NULL,
  screenshots TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_snapshots_guide_created ON snapshots(guide_id, created_at DESC);

CREATE TABLE IF NOT EXISTS voice_clips (
  id TEXT PRIMARY KEY,
  bytes BLOB NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_voice_clips_created_at ON voice_clips(created_at);

CREATE TABLE IF NOT EXISTS transcripts (
  id TEXT PRIMARY KEY,
  guide_id TEXT NOT NULL,
  epoch_ms INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  lines TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_transcripts_guide_epoch ON transcripts(guide_id, epoch_ms);

CREATE TABLE IF NOT EXISTS guide_merges (
  id TEXT PRIMARY KEY,
  target_guide_id TEXT NOT NULL,
  merged_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_guide_merges_target ON guide_merges(target_guide_id);
`;

const TITLE_PLACEHOLDER = '__MIMIK_TITLE__';
const MERGE_CHAIN_LIMIT = 10;
const SQL_VAR_CHUNK = 400;
const DEFAULT_MAX_CLIPS = 500;

function parseJson<T>(raw: SqlValue | undefined): T | undefined {
  if (typeof raw !== 'string') return undefined;
  return JSON.parse(raw) as T;
}

function toJson(value: unknown): string | null {
  return value === undefined ? null : JSON.stringify(value);
}

function boolToInt(value: boolean | undefined): number | null {
  return value === undefined ? null : value ? 1 : 0;
}

function intToBool(value: SqlValue | undefined): boolean | undefined {
  return typeof value === 'number' ? value === 1 : undefined;
}

function rowToGuide(row: RowObject): Guide {
  const guide: Guide = {
    id: String(row.id),
    title: String(row.title),
    createdAt: Number(row.created_at),
    updatedAt: Number(row.updated_at),
    stepIds: JSON.parse(String(row.step_ids)) as string[],
    starred: Number(row.starred) === 1,
    deletedAt: typeof row.deleted_at === 'number' ? row.deleted_at : null,
  };
  if (typeof row.description === 'string') guide.description = row.description;
  if (Number(row.staging) === 1) guide.staging = true;
  return guide;
}

function rowToStep(row: RowObject): Step {
  const step: Step = {
    id: String(row.id),
    guideId: String(row.guide_id),
    index: Number(row.step_index),
    description: String(row.description),
    action: String(row.action),
    url: String(row.url),
    timestamp: Number(row.timestamp),
  };
  const app = parseJson<Step['app']>(row.app);
  if (app) step.app = app;
  const windowInfo = parseJson<Step['window']>(row.window_info);
  if (windowInfo) step.window = windowInfo;
  if (typeof row.screenshot_id === 'string') step.screenshotId = row.screenshot_id;
  const elementMeta = parseJson<ElementMeta>(row.element_meta);
  if (elementMeta) step.elementMeta = elementMeta;
  if (typeof row.input_value === 'string') step.inputValue = row.input_value;
  if (typeof row.description_source === 'string') step.descriptionSource = row.description_source as DescriptionSource;
  if (typeof row.narrated_description === 'string') step.narratedDescription = row.narrated_description;
  const aiPending = intToBool(row.ai_pending);
  if (aiPending !== undefined) step.aiPending = aiPending;
  const replayUnconfirmed = intToBool(row.replay_unconfirmed);
  if (replayUnconfirmed !== undefined) step.replayUnconfirmed = replayUnconfirmed;
  if (typeof row.block_type === 'string') step.blockType = row.block_type as BlockType;
  if (typeof row.callout_variant === 'string') step.calloutVariant = row.callout_variant as CalloutVariant;
  if (typeof row.callout_color === 'string') step.calloutColor = row.callout_color;
  return step;
}

function rowToScreenshot(row: RowObject): SqliteScreenshot {
  const shot: SqliteScreenshot = {
    id: String(row.id),
    stepId: String(row.step_id),
    mimeType: String(row.mime_type),
    width: Number(row.width),
    height: Number(row.height),
  };
  if (typeof row.src === 'string') shot.src = row.src;
  if (row.blob instanceof Uint8Array) shot.bytes = new Uint8Array(row.blob);
  const bounds = parseJson<ScreenshotBounds>(row.bounds);
  if (bounds) shot.bounds = bounds;
  if (typeof row.pixel_ratio === 'number') shot.pixelRatio = row.pixel_ratio;
  const clickPoint = parseJson<{ x: number; y: number }>(row.click_point);
  if (clickPoint) shot.clickPoint = clickPoint;
  const edits = parseJson<ScreenshotEdits>(row.edits);
  if (edits) shot.edits = edits;
  return shot;
}

function rowToSnapshot(row: RowObject): Snapshot {
  const snapshot: Snapshot = {
    id: String(row.id),
    guideId: String(row.guide_id),
    createdAt: Number(row.created_at),
    contentHash: String(row.content_hash),
    title: String(row.title),
    stepIds: JSON.parse(String(row.step_ids)) as string[],
    steps: JSON.parse(String(row.steps)) as Step[],
    screenshots: JSON.parse(String(row.screenshots)) as Snapshot['screenshots'],
  };
  if (typeof row.name === 'string') snapshot.name = row.name;
  return snapshot;
}

function rowToTranscript(row: RowObject): GuideTranscript {
  return {
    id: String(row.id),
    guideId: String(row.guide_id),
    epochMs: Number(row.epoch_ms),
    createdAt: Number(row.created_at),
    lines: JSON.parse(String(row.lines)) as TranscriptLine[],
  };
}

function formatCopyTitle(sourceTitle: string, formatter?: TitleFormatter): string {
  if (typeof formatter === 'function') return sanitizeGuideTitle(formatter(sourceTitle));
  if (typeof formatter === 'string' && formatter.includes(TITLE_PLACEHOLDER)) {
    return sanitizeGuideTitle(formatter.replace(TITLE_PLACEHOLDER, () => sourceTitle));
  }
  return sanitizeGuideTitle(`Copy of ${sourceTitle}`);
}

function validateHostTarget(fromOrigin: string, host: string): URL {
  const candidate = /^[a-z][a-z\d+.-]*:\/\//i.test(host) ? host : `//${host}`;
  const target = new URL(candidate, fromOrigin);
  if (target.protocol !== 'http:' && target.protocol !== 'https:') {
    throw new TypeError(`Unsupported scheme ${target.protocol}`);
  }
  if (target.pathname !== '/' || target.search || target.hash || target.username || target.password) {
    throw new TypeError(`Not a bare host ${host}`);
  }
  if (target.hostname.split('.').includes('')) {
    throw new TypeError(`Not a web address ${target.hostname}`);
  }
  return target;
}

function rewriteUrlOrigin(href: string, target: URL): string {
  const parsed = new URL(href);
  parsed.protocol = target.protocol;
  parsed.hostname = target.hostname;
  parsed.port = target.port;
  return parsed.href;
}

function stripSpokenFromStep(
  step: Step,
  transcriptRows: readonly GuideTranscript[],
  rebuild: (step: Step, snapshotId?: string) => string,
  snapshotId?: string,
): Step {
  const next = { ...step };
  const spoken = next.narratedDescription?.trim();
  delete next.narratedDescription;

  if (next.descriptionSource === 'narration') {
    next.description = rebuild(next, snapshotId);
    next.descriptionSource = 'heuristic';
    return next;
  }

  const additions = transcriptRows.flatMap((row) =>
    row.lines
      .filter((line) =>
        spoken ? line.stepId === null || line.stepId === next.id : line.stepId === next.id && line.addedByHand,
      )
      .map((line) => line.text.trim())
      .filter(Boolean),
  );

  if (!spoken && additions.length === 0) return next;

  const original = next.description.trim();
  let kept = original;
  let changed = true;
  while (changed) {
    changed = false;
    for (const sentence of additions) {
      if (kept === sentence) {
        kept = '';
        changed = false;
        break;
      }
      if (kept.endsWith(` ${sentence}`)) {
        kept = kept.slice(0, -(sentence.length + 1)).trim();
        changed = true;
      }
    }
  }

  if (spoken) {
    if (kept === spoken) kept = '';
    else if (kept.startsWith(`${spoken} `)) kept = kept.slice(spoken.length + 1).trim();
  }

  if (kept === original) return next;
  if (kept) {
    next.description = kept;
    return next;
  }
  next.description = rebuild(next, snapshotId);
  next.descriptionSource = 'heuristic';
  return next;
}

function escapeLike(needle: string): string {
  return needle.replace(/[\\%_]/g, (ch) => `\\${ch}`);
}

export class SqliteDb {
  private txDepth = 0;

  private constructor(
    private readonly db: Database,
    readonly dbPath: string,
  ) {}

  static async open(dbPath: string): Promise<SqliteDb> {
    const SQL = await loadSqlJs();
    const isMemory = dbPath === ':memory:';
    const hasFile = !isMemory && existsSync(dbPath);
    const bytes = hasFile ? readFileSync(dbPath) : undefined;
    const db = new SQL.Database(bytes && bytes.length > 0 ? bytes : undefined);
    const instance = new SqliteDb(db, dbPath);
    instance.initSchema();
    if (!isMemory && !hasFile) instance.flush();
    return instance;
  }

  private initSchema(): void {
    this.db.run(SCHEMA_SQL);
  }

  close(): void {
    this.db.close();
  }

  flush(): void {
    if (this.dbPath === ':memory:') return;
    mkdirSync(dirname(this.dbPath), { recursive: true });
    const tempPath = `${this.dbPath}.${randomUUID()}.tmp`;
    writeFileSync(tempPath, this.db.export());
    try {
      renameSync(tempPath, this.dbPath);
    } catch (error) {
      rmSync(tempPath, { force: true });
      throw error;
    }
  }

  transaction<T>(fn: () => T): T {
    const outermost = this.txDepth === 0;
    const savepoint = `sp_${this.txDepth}`;
    this.db.run(outermost ? 'BEGIN' : `SAVEPOINT ${savepoint}`);
    this.txDepth += 1;
    let result: T;
    try {
      result = fn();
    } catch (error) {
      this.txDepth -= 1;
      this.db.run(outermost ? 'ROLLBACK' : `ROLLBACK TO SAVEPOINT ${savepoint}`);
      throw error;
    }
    this.txDepth -= 1;
    if (outermost) {
      this.db.run('COMMIT');
      this.flush();
    } else {
      this.db.run(`RELEASE SAVEPOINT ${savepoint}`);
    }
    return result;
  }

  listTables(): string[] {
    return this.queryAll(`SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name ASC`, [], (row) =>
      String(row.name),
    );
  }

  listIndexes(): string[] {
    return this.queryAll(
      `SELECT name FROM sqlite_master WHERE type = 'index' AND name NOT LIKE 'sqlite_%' ORDER BY name ASC`,
      [],
      (row) => String(row.name),
    );
  }

  isEmpty(): boolean {
    const count = this.queryOne(`SELECT COUNT(*) AS count FROM guides`, [], (row) => Number(row.count));
    return (count ?? 0) === 0;
  }

  private run(sql: string, params: SqlValue[] = []): number {
    this.db.run(sql, params);
    return this.db.getRowsModified();
  }

  private queryOne<T>(sql: string, params: SqlValue[], map: (row: RowObject) => T): T | null {
    const stmt = this.db.prepare(sql, params);
    try {
      if (!stmt.step()) return null;
      return map(stmt.getAsObject());
    } finally {
      stmt.free();
    }
  }

  private queryAll<T>(sql: string, params: SqlValue[], map: (row: RowObject) => T): T[] {
    const stmt = this.db.prepare(sql, params);
    const out: T[] = [];
    try {
      while (stmt.step()) out.push(map(stmt.getAsObject()));
      return out;
    } finally {
      stmt.free();
    }
  }

  private queryByIds<T>(table: string, column: string, ids: readonly string[], map: (row: RowObject) => T): T[] {
    const unique = [...new Set(ids)];
    if (unique.length === 0) return [];
    const results: T[] = [];
    for (let i = 0; i < unique.length; i += SQL_VAR_CHUNK) {
      const slice = unique.slice(i, i + SQL_VAR_CHUNK);
      const placeholders = slice.map(() => '?').join(', ');
      results.push(...this.queryAll(`SELECT * FROM ${table} WHERE ${column} IN (${placeholders})`, slice, map));
    }
    return results;
  }

  private deleteByIds(table: string, column: string, ids: readonly string[]): void {
    const unique = [...new Set(ids)];
    if (unique.length === 0) return;
    for (let i = 0; i < unique.length; i += SQL_VAR_CHUNK) {
      const slice = unique.slice(i, i + SQL_VAR_CHUNK);
      const placeholders = slice.map(() => '?').join(', ');
      this.run(`DELETE FROM ${table} WHERE ${column} IN (${placeholders})`, slice);
    }
  }

  private insertGuideRow(guide: Guide): void {
    this.run(
      `INSERT INTO guides (id, title, description, created_at, updated_at, step_ids, starred, deleted_at, staging)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        guide.id,
        guide.title,
        guide.description ?? null,
        guide.createdAt,
        guide.updatedAt,
        JSON.stringify(guide.stepIds),
        guide.starred ? 1 : 0,
        guide.deletedAt,
        guide.staging ? 1 : 0,
      ],
    );
  }

  private upsertStepRow(step: Step): void {
    this.run(
      `INSERT OR REPLACE INTO steps (
         id, guide_id, step_index, description, action, url, app, window_info, timestamp,
         screenshot_id, element_meta, input_value, description_source, narrated_description,
         ai_pending, replay_unconfirmed, block_type, callout_variant, callout_color
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        step.id,
        step.guideId,
        step.index,
        step.description,
        step.action,
        step.url,
        toJson(step.app),
        toJson(step.window),
        step.timestamp,
        step.screenshotId ?? null,
        toJson(step.elementMeta),
        step.inputValue ?? null,
        step.descriptionSource ?? null,
        step.narratedDescription ?? null,
        boolToInt(step.aiPending),
        boolToInt(step.replayUnconfirmed),
        step.blockType ?? null,
        step.calloutVariant ?? null,
        step.calloutColor ?? null,
      ],
    );
  }

  private insertScreenshotRow(shot: SqliteScreenshot): void {
    this.run(
      `INSERT OR REPLACE INTO screenshots (
         id, step_id, src, blob, mime_type, width, height, bounds, pixel_ratio, click_point, edits
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        shot.id,
        shot.stepId,
        shot.src ?? null,
        shot.bytes ?? null,
        shot.mimeType,
        shot.width,
        shot.height,
        toJson(shot.bounds),
        shot.pixelRatio ?? null,
        toJson(shot.clickPoint),
        toJson(shot.edits),
      ],
    );
  }

  private insertSnapshotRow(snapshot: Snapshot): void {
    this.run(
      `INSERT OR REPLACE INTO snapshots (
         id, guide_id, created_at, content_hash, name, title, step_ids, steps, screenshots
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        snapshot.id,
        snapshot.guideId,
        snapshot.createdAt,
        snapshot.contentHash,
        snapshot.name ?? null,
        snapshot.title,
        JSON.stringify(snapshot.stepIds),
        JSON.stringify(snapshot.steps),
        JSON.stringify(snapshot.screenshots),
      ],
    );
  }

  private insertTranscriptRow(transcript: GuideTranscript): void {
    this.run(`INSERT OR REPLACE INTO transcripts (id, guide_id, epoch_ms, created_at, lines) VALUES (?, ?, ?, ?, ?)`, [
      transcript.id,
      transcript.guideId,
      transcript.epochMs,
      transcript.createdAt,
      JSON.stringify(transcript.lines),
    ]);
  }

  getGuideRecord(id: string): Guide | null {
    return this.queryOne(`SELECT * FROM guides WHERE id = ?`, [id], rowToGuide);
  }

  createGuide(guideId: string, staging = false, title = 'Untitled guide'): Guide {
    const now = Date.now();
    const guide: Guide = {
      id: guideId,
      title: sanitizeGuideTitle(title),
      createdAt: now,
      updatedAt: now,
      stepIds: [],
      starred: false,
      deletedAt: null,
      ...(staging ? { staging: true } : {}),
    };
    this.transaction(() => {
      this.insertGuideRow(guide);
    });
    return guide;
  }

  getGuide(id: string): SqliteGuideBundle | null {
    const guide = this.getGuideRecord(id);
    if (!guide) return null;
    const steps = this.getStepsForGuide(id);
    const screenshotIds = steps.map((s) => s.screenshotId).filter((sid): sid is string => Boolean(sid));
    const rows = this.queryByIds('screenshots', 'id', screenshotIds, rowToScreenshot);
    const screenshots = new Map(rows.map((s) => [s.stepId, s]));
    return { guide, steps, screenshots };
  }

  getGuideSerialized(id: string): SqliteSerializedGuideBundle | null {
    const bundle = this.getGuide(id);
    if (!bundle) return null;
    return {
      guide: bundle.guide,
      steps: bundle.steps,
      screenshots: [...bundle.screenshots.values()],
    };
  }

  getGuides(): Guide[] {
    return this.queryAll(
      `SELECT * FROM guides WHERE deleted_at IS NULL AND staging = 0 ORDER BY updated_at DESC`,
      [],
      rowToGuide,
    );
  }

  getStarredGuides(): Guide[] {
    return this.queryAll(
      `SELECT * FROM guides WHERE starred = 1 AND deleted_at IS NULL AND staging = 0 ORDER BY updated_at DESC`,
      [],
      rowToGuide,
    );
  }

  getTrashedGuides(): Guide[] {
    return this.queryAll(`SELECT * FROM guides WHERE deleted_at IS NOT NULL ORDER BY updated_at DESC`, [], rowToGuide);
  }

  searchGuides(query: string, options: SearchGuidesOptions = {}): Guide[] {
    const clauses = ['staging = 0'];
    const params: SqlValue[] = [];
    if (!options.includeTrashed) clauses.push('deleted_at IS NULL');
    if (options.starredOnly) clauses.push('starred = 1');

    const trimmed = query.trim();
    if (trimmed) {
      const pattern = `%${escapeLike(trimmed)}%`;
      clauses.push(
        `(title LIKE ? ESCAPE '\\' COLLATE NOCASE
          OR COALESCE(description, '') LIKE ? ESCAPE '\\' COLLATE NOCASE
          OR EXISTS (
            SELECT 1 FROM steps s WHERE s.guide_id = guides.id AND s.description LIKE ? ESCAPE '\\' COLLATE NOCASE
          ))`,
      );
      params.push(pattern, pattern, pattern);
    }

    const limitSql = typeof options.limit === 'number' && options.limit > 0 ? ' LIMIT ?' : '';
    if (limitSql) params.push(Math.floor(options.limit!));

    return this.queryAll(
      `SELECT * FROM guides WHERE ${clauses.join(' AND ')} ORDER BY updated_at DESC${limitSql}`,
      params,
      rowToGuide,
    );
  }

  updateGuideTitle(id: string, title: string): void {
    this.transaction(() => {
      this.run(`UPDATE guides SET title = ?, updated_at = ? WHERE id = ?`, [sanitizeGuideTitle(title), Date.now(), id]);
    });
  }

  updateGuideDescription(id: string, description: string): void {
    this.transaction(() => {
      this.run(`UPDATE guides SET description = ?, updated_at = ? WHERE id = ?`, [description, Date.now(), id]);
    });
  }

  addStepToGuide(guideId: string, stepId: string): void {
    this.transaction(() => {
      const guide = this.getGuideRecord(guideId);
      if (!guide) return;
      this.run(`UPDATE guides SET step_ids = ?, updated_at = ? WHERE id = ?`, [
        JSON.stringify([...guide.stepIds, stepId]),
        Date.now(),
        guideId,
      ]);
    });
  }

  toggleStar(id: string): boolean {
    return this.transaction(() => {
      const guide = this.getGuideRecord(id);
      if (!guide) return false;
      const starred = !guide.starred;
      this.run(`UPDATE guides SET starred = ? WHERE id = ?`, [starred ? 1 : 0, id]);
      return starred;
    });
  }

  softDeleteGuide(id: string): void {
    const now = Date.now();
    this.transaction(() => {
      this.run(`UPDATE guides SET deleted_at = ?, updated_at = ? WHERE id = ?`, [now, now, id]);
    });
  }

  restoreGuide(id: string): void {
    this.transaction(() => {
      this.run(`UPDATE guides SET deleted_at = NULL, updated_at = ? WHERE id = ?`, [Date.now(), id]);
    });
  }

  permanentlyDeleteGuide(id: string): void {
    this.transaction(() => {
      const steps = this.getStepsForGuide(id);
      const snapshots = this.getSnapshots(id);
      const stepIds = new Set(steps.map((s) => s.id));
      for (const snapshot of snapshots) {
        for (const step of snapshot.steps) stepIds.add(step.id);
      }
      this.deleteByIds('screenshots', 'step_id', [...stepIds]);
      this.run(`DELETE FROM snapshots WHERE guide_id = ?`, [id]);
      this.run(`DELETE FROM transcripts WHERE guide_id = ?`, [id]);
      this.run(`DELETE FROM steps WHERE guide_id = ?`, [id]);
      this.run(`DELETE FROM guide_merges WHERE id = ? OR target_guide_id = ?`, [id, id]);
      this.run(`DELETE FROM guides WHERE id = ?`, [id]);
    });
  }

  reorderSteps(guideId: string, orderedStepIds: string[]): void {
    this.transaction(() => {
      for (let i = 0; i < orderedStepIds.length; i++) {
        this.run(`UPDATE steps SET step_index = ? WHERE id = ?`, [i, orderedStepIds[i]!]);
      }
      this.run(`UPDATE guides SET step_ids = ?, updated_at = ? WHERE id = ?`, [
        JSON.stringify(orderedStepIds),
        Date.now(),
        guideId,
      ]);
    });
  }

  createStep(step: Step): void {
    this.transaction(() => {
      this.upsertStepRow(step);
    });
  }

  getStep(stepId: string): Step | undefined {
    return this.queryOne(`SELECT * FROM steps WHERE id = ?`, [stepId], rowToStep) ?? undefined;
  }

  getStepsForGuide(guideId: string): Step[] {
    return this.queryAll(`SELECT * FROM steps WHERE guide_id = ? ORDER BY step_index ASC`, [guideId], rowToStep);
  }

  findExistingStepIds(stepIds: readonly string[]): string[] {
    if (stepIds.length === 0) return [];
    const found = new Set(this.queryByIds('steps', 'id', stepIds, (row) => String(row.id)));
    return stepIds.filter((id) => found.has(id));
  }

  updateCallout(stepId: string, variant: CalloutVariant, color?: string): void {
    this.transaction(() => {
      this.run(`UPDATE steps SET callout_variant = ?, callout_color = ? WHERE id = ?`, [
        variant,
        color ?? null,
        stepId,
      ]);
    });
  }

  updateStepDescription(stepId: string, description: string, source?: DescriptionSource): void {
    this.transaction(() => {
      if (source) {
        this.run(`UPDATE steps SET description = ?, description_source = ? WHERE id = ?`, [
          description,
          source,
          stepId,
        ]);
      } else {
        this.run(`UPDATE steps SET description = ? WHERE id = ?`, [description, stepId]);
      }
    });
  }

  updateStepInputValue(stepId: string, inputValue: string): void {
    this.transaction(() => {
      this.run(`UPDATE steps SET input_value = ? WHERE id = ?`, [inputValue, stepId]);
    });
  }

  markReplayUnconfirmed(stepId: string): boolean {
    return this.transaction(() => {
      return this.run(`UPDATE steps SET replay_unconfirmed = 1 WHERE id = ?`, [stepId]) > 0;
    });
  }

  updateStepCapture(
    stepId: string,
    elementMeta: ElementMeta,
    screenshotId?: string,
    action?: string,
    description?: string,
  ): void {
    this.transaction(() => {
      const sets = ['element_meta = ?'];
      const params: SqlValue[] = [JSON.stringify(elementMeta)];
      if (screenshotId !== undefined) {
        sets.push('screenshot_id = ?');
        params.push(screenshotId);
      }
      if (action !== undefined) {
        sets.push('action = ?');
        params.push(action);
      }
      if (description !== undefined) {
        sets.push('description = ?');
        params.push(description);
      }
      params.push(stepId);
      this.run(`UPDATE steps SET ${sets.join(', ')} WHERE id = ?`, params);
    });
  }

  deleteSteps(guideId: string, stepIds: readonly string[]): void {
    if (stepIds.length === 0) return;
    const doomed = new Set(stepIds);
    this.transaction(() => {
      const snapshotCount =
        this.queryOne(`SELECT COUNT(*) AS count FROM snapshots WHERE guide_id = ?`, [guideId], (r) =>
          Number(r.count),
        ) ?? 0;
      if (snapshotCount === 0) {
        const steps = this.queryByIds('steps', 'id', [...doomed], rowToStep);
        const screenshotIds = steps.map((s) => s.screenshotId).filter((id): id is string => Boolean(id));
        this.deleteByIds('screenshots', 'id', screenshotIds);
      }
      this.deleteByIds('steps', 'id', [...doomed]);
      const remaining = this.getStepsForGuide(guideId);
      for (let i = 0; i < remaining.length; i++) {
        this.run(`UPDATE steps SET step_index = ? WHERE id = ?`, [i, remaining[i]!.id]);
      }
      const guide = this.getGuideRecord(guideId);
      if (guide) {
        this.run(`UPDATE guides SET step_ids = ?, updated_at = ? WHERE id = ?`, [
          JSON.stringify(guide.stepIds.filter((id) => !doomed.has(id))),
          Date.now(),
          guideId,
        ]);
      }
    });
  }

  deleteStep(guideId: string, stepId: string): void {
    this.deleteSteps(guideId, [stepId]);
  }

  insertBlock(guideId: string, atIndex: number, blockType: BlockType, description: string): string {
    const id = randomUUID();
    this.transaction(() => {
      const steps = this.getStepsForGuide(guideId);
      const block: Step = {
        id,
        guideId,
        index: 0,
        description,
        action: blockType,
        url: '',
        timestamp: Date.now(),
        blockType,
        ...(blockType === 'callout' ? { calloutVariant: 'info' as const } : {}),
      };
      const clamped = Math.max(0, Math.min(atIndex, steps.length));
      steps.splice(clamped, 0, block);
      const reindexed = steps.map((step, index) => ({ ...step, index }));
      for (const step of reindexed) this.upsertStepRow(step);
      this.run(`UPDATE guides SET step_ids = ?, updated_at = ? WHERE id = ?`, [
        JSON.stringify(reindexed.map((s) => s.id)),
        Date.now(),
        guideId,
      ]);
    });
    return id;
  }

  mergeGuideInto(sourceGuideId: string, targetGuideId: string, atIndex: number): number {
    return this.transaction(() => {
      const incoming = this.getStepsForGuide(sourceGuideId);
      const target = this.getStepsForGuide(targetGuideId);
      if (incoming.length > 0) {
        const clamped = Math.max(0, Math.min(atIndex, target.length));
        target.splice(clamped, 0, ...incoming.map((step) => ({ ...step, guideId: targetGuideId })));
        const merged = target.map((step, index) => ({ ...step, index }));
        for (const step of merged) this.upsertStepRow(step);
        this.run(`UPDATE guides SET step_ids = ?, updated_at = ? WHERE id = ?`, [
          JSON.stringify(merged.map((s) => s.id)),
          Date.now(),
          targetGuideId,
        ]);
      }
      this.run(`UPDATE transcripts SET guide_id = ? WHERE guide_id = ?`, [targetGuideId, sourceGuideId]);
      this.run(`INSERT OR REPLACE INTO guide_merges (id, target_guide_id, merged_at) VALUES (?, ?, ?)`, [
        sourceGuideId,
        targetGuideId,
        Date.now(),
      ]);
      this.run(`DELETE FROM guides WHERE id = ?`, [sourceGuideId]);
      return incoming.length;
    });
  }

  mergeRecording(sourceGuideId: string, targetGuideId: string, atIndex: number): number {
    return this.mergeGuideInto(sourceGuideId, targetGuideId, atIndex);
  }

  replaceGuideHost(guideId: string, fromOrigin: string, host: string): void {
    const target = validateHostTarget(fromOrigin, host);
    this.transaction(() => {
      const steps = this.getStepsForGuide(guideId);
      for (const step of steps) {
        if (extractOrigin(step.url) !== fromOrigin) continue;
        const href = step.elementMeta?.href;
        const elementMeta =
          step.elementMeta && href && extractOrigin(href) === fromOrigin
            ? { ...step.elementMeta, href: rewriteUrlOrigin(href, target) }
            : step.elementMeta;
        this.upsertStepRow({ ...step, url: rewriteUrlOrigin(step.url, target), elementMeta });
      }
      this.run(`UPDATE guides SET updated_at = ? WHERE id = ?`, [Date.now(), guideId]);
    });
  }

  getGuideDomain(guideId: string): string {
    return getMostCommonDomain(this.getStepsForGuide(guideId));
  }

  allScreenshotIds(): string[] {
    const rows = this.queryAll(`SELECT id, src FROM screenshots`, [], (row) => ({
      id: String(row.id),
      src: typeof row.src === 'string' ? row.src : undefined,
    }));
    const ids = new Set<string>();
    for (const row of rows) {
      ids.add(row.id);
      const host = row.src ? URL.parse(row.src)?.hostname : undefined;
      if (host) ids.add(host);
    }
    return [...ids];
  }

  saveScreenshot(screenshot: SqliteScreenshot): void {
    this.transaction(() => {
      this.insertScreenshotRow(screenshot);
    });
  }

  getScreenshot(id: string): SqliteScreenshot | null {
    return this.queryOne(`SELECT * FROM screenshots WHERE id = ?`, [id], rowToScreenshot);
  }

  replaceScreenshot(stepId: string, data: ReplaceScreenshotData): string {
    const id = data.id ?? randomUUID();
    this.transaction(() => {
      this.insertScreenshotRow({
        id,
        stepId,
        src: data.src,
        bytes: data.bytes,
        mimeType: data.mimeType,
        width: data.width,
        height: data.height,
        edits: data.edits,
      });
      this.run(`UPDATE steps SET screenshot_id = ? WHERE id = ?`, [id, stepId]);
    });
    return id;
  }

  updateScreenshotEdits(screenshotId: string, edits: ScreenshotEdits): void {
    this.transaction(() => {
      this.run(`UPDATE screenshots SET edits = ? WHERE id = ?`, [JSON.stringify(edits), screenshotId]);
    });
  }

  deleteScreenshot(stepId: string): void {
    this.transaction(() => {
      this.run(`UPDATE steps SET screenshot_id = NULL WHERE id = ?`, [stepId]);
    });
  }

  getScreenshotsForSteps(screenshotIds: readonly string[]): SqliteScreenshot[] {
    return this.queryByIds('screenshots', 'id', screenshotIds, rowToScreenshot);
  }

  getFirstScreenshot(guideId: string): SqliteScreenshot | null {
    const steps = this.getStepsForGuide(guideId);
    for (const step of steps) {
      if (!step.screenshotId) continue;
      const shot = this.getScreenshot(step.screenshotId);
      if (shot) return shot;
    }
    return null;
  }

  createSnapshot(guideId: string): Snapshot | null {
    return this.transaction(() => {
      const guide = this.getGuideRecord(guideId);
      if (!guide) return null;
      const steps = this.getStepsForGuide(guideId);
      const stepIds = steps.map((s) => s.id);
      const rows = this.queryByIds('screenshots', 'step_id', stepIds, rowToScreenshot);
      const screenshots = rows.map(({ bytes: _bytes, ...rest }) => rest);
      const payload = { title: guide.title, stepIds, steps, screenshots };
      const latest = this.queryOne(
        `SELECT created_at FROM snapshots WHERE guide_id = ? ORDER BY created_at DESC LIMIT 1`,
        [guideId],
        (row) => Number(row.created_at),
      );
      const now = Date.now();
      const snapshot: Snapshot = {
        id: randomUUID(),
        guideId,
        createdAt: latest !== null && latest >= now ? latest + 1 : now,
        contentHash: hashPayload(payload),
        ...payload,
      };
      this.insertSnapshotRow(snapshot);
      return snapshot;
    });
  }

  getSnapshots(guideId: string): Snapshot[] {
    return this.queryAll(
      `SELECT * FROM snapshots WHERE guide_id = ? ORDER BY created_at DESC`,
      [guideId],
      rowToSnapshot,
    );
  }

  renameSnapshot(snapshotId: string, name: string): void {
    const trimmed = name.trim();
    this.transaction(() => {
      this.run(`UPDATE snapshots SET name = ? WHERE id = ?`, [trimmed === '' ? null : trimmed, snapshotId]);
    });
  }

  revertToSnapshot(snapshotId: string): Snapshot | null {
    return this.transaction(() => {
      const snapshot = this.queryOne(`SELECT * FROM snapshots WHERE id = ?`, [snapshotId], rowToSnapshot);
      if (!snapshot) return null;
      const previous = this.createSnapshot(snapshot.guideId);
      if (!previous) return null;

      const existing = this.getStepsForGuide(snapshot.guideId);
      const keep = new Set(snapshot.steps.map((s) => s.id));
      this.deleteByIds(
        'steps',
        'id',
        existing.filter((s) => !keep.has(s.id)).map((s) => s.id),
      );

      const spoken = new Map(existing.map((s) => [s.id, s.narratedDescription]));
      for (const step of snapshot.steps) {
        const merged =
          step.narratedDescription === undefined && spoken.get(step.id) !== undefined
            ? { ...step, narratedDescription: spoken.get(step.id) }
            : step;
        this.upsertStepRow(merged);
      }

      for (const row of snapshot.screenshots) {
        this.run(
          `UPDATE screenshots
           SET step_id = ?, src = ?, mime_type = ?, width = ?, height = ?,
               bounds = ?, pixel_ratio = ?, click_point = ?, edits = ?
           WHERE id = ?`,
          [
            row.stepId,
            row.src ?? null,
            row.mimeType,
            row.width,
            row.height,
            toJson(row.bounds),
            row.pixelRatio ?? null,
            toJson(row.clickPoint),
            toJson(row.edits),
            row.id,
          ],
        );
      }

      this.run(`UPDATE guides SET title = ?, step_ids = ?, updated_at = ? WHERE id = ?`, [
        sanitizeGuideTitle(snapshot.title),
        JSON.stringify(snapshot.stepIds),
        Date.now(),
        snapshot.guideId,
      ]);

      return previous;
    });
  }

  duplicateGuide(guideId: string, copyTitle?: TitleFormatter): string | null {
    return this.transaction(() => {
      const guide = this.getGuideRecord(guideId);
      if (!guide) return null;
      const steps = this.getStepsForGuide(guideId);
      const currentScreenshotIds = steps.map((s) => s.screenshotId).filter((id): id is string => Boolean(id));
      const newGuideId = randomUUID();
      const stepIdMap = new Map(steps.map((s) => [s.id, randomUUID()]));
      const keptScreenshots = this.queryByIds('screenshots', 'id', currentScreenshotIds, rowToScreenshot).filter(
        (row) => stepIdMap.has(row.stepId),
      );
      const screenshotIdMap = new Map(keptScreenshots.map((row) => [row.id, randomUUID()]));
      const now = Date.now();

      const { staging: _staging, ...rest } = guide;
      this.insertGuideRow({
        ...rest,
        id: newGuideId,
        title: formatCopyTitle(guide.title, copyTitle),
        createdAt: now,
        updatedAt: now,
        stepIds: steps.map((s) => stepIdMap.get(s.id)!),
        starred: false,
        deletedAt: null,
      });

      steps.forEach((step, index) => {
        this.upsertStepRow({
          ...step,
          id: stepIdMap.get(step.id)!,
          guideId: newGuideId,
          index,
          aiPending: undefined,
          screenshotId: step.screenshotId ? screenshotIdMap.get(step.screenshotId) : undefined,
        });
      });

      for (const row of keptScreenshots) {
        this.insertScreenshotRow({
          ...row,
          id: screenshotIdMap.get(row.id)!,
          stepId: stepIdMap.get(row.stepId)!,
        });
      }

      for (const transcript of this.getTranscripts(guideId)) {
        this.insertTranscriptRow({
          ...transcript,
          id: randomUUID(),
          guideId: newGuideId,
          lines: transcript.lines.map((line) => {
            const mapped = line.stepId ? (stepIdMap.get(line.stepId) ?? null) : null;
            if (mapped) return { ...line, stepId: mapped };
            const { addedByHand: _added, ...lineRest } = line;
            return { ...lineRest, stepId: null };
          }),
        });
      }

      return newGuideId;
    });
  }

  copySteps(
    sourceGuideId: string,
    stepIds: readonly string[],
    targetGuideId: string | null,
    atIndex?: number,
    copyTitle?: TitleFormatter,
  ): { guideId: string; stepIds: string[] } | null {
    return this.transaction(() => {
      const source = this.getGuideRecord(sourceGuideId);
      const target = targetGuideId ? this.getGuideRecord(targetGuideId) : null;
      if (!source || (targetGuideId && (!target || target.deletedAt !== null))) return null;

      const selected = this.queryByIds('steps', 'id', stepIds, rowToStep)
        .filter((step) => step.guideId === sourceGuideId)
        .sort((a, b) => a.index - b.index);
      const stepIdMap = new Map(selected.map((step) => [step.id, randomUUID()]));
      const screenshotIds = selected.map((s) => s.screenshotId).filter((id): id is string => Boolean(id));
      const shots = this.queryByIds('screenshots', 'id', screenshotIds, rowToScreenshot).filter((row) =>
        stepIdMap.has(row.stepId),
      );
      const screenshotIdMap = new Map(shots.map((row) => [row.id, randomUUID()]));

      const guideId = target?.id ?? randomUUID();
      const existing = target ? this.getStepsForGuide(guideId) : [];
      const at = Math.max(0, Math.min(atIndex ?? existing.length, existing.length));
      const copies = selected.map((step) => ({
        ...step,
        id: stepIdMap.get(step.id)!,
        guideId,
        aiPending: undefined,
        screenshotId: step.screenshotId ? screenshotIdMap.get(step.screenshotId) : undefined,
      }));
      const ordered = [...existing.slice(0, at), ...copies, ...existing.slice(at)].map((step, index) => ({
        ...step,
        index,
      }));
      const newStepIds = copies.map((step) => step.id);
      const now = Date.now();

      if (target) {
        this.run(`UPDATE guides SET step_ids = ?, updated_at = ? WHERE id = ?`, [
          JSON.stringify(ordered.map((s) => s.id)),
          now,
          guideId,
        ]);
      } else {
        this.insertGuideRow({
          id: guideId,
          title: formatCopyTitle(source.title, copyTitle),
          createdAt: now,
          updatedAt: now,
          stepIds: newStepIds,
          starred: false,
          deletedAt: null,
        });
      }

      for (const step of ordered) this.upsertStepRow(step);
      for (const shot of shots) {
        this.insertScreenshotRow({
          ...shot,
          id: screenshotIdMap.get(shot.id)!,
          stepId: stepIdMap.get(shot.stepId)!,
        });
      }

      for (const row of this.getTranscripts(sourceGuideId)) {
        const lines = row.lines
          .filter((line) => line.stepId && stepIdMap.has(line.stepId))
          .map((line) => ({ ...line, stepId: stepIdMap.get(line.stepId!)! }));
        if (lines.length === 0) continue;
        this.insertTranscriptRow({
          ...row,
          id: randomUUID(),
          guideId,
          lines,
        });
      }

      return { guideId, stepIds: newStepIds };
    });
  }

  duplicateSteps(
    guideId: string,
    stepIds: readonly string[],
    atIndex?: number,
  ): { guideId: string; stepIds: string[] } | null {
    return this.copySteps(guideId, stepIds, guideId, atIndex);
  }

  copyStepsToGuide(
    sourceGuideId: string,
    stepIds: readonly string[],
    targetGuideId: string,
    atIndex?: number,
  ): { guideId: string; stepIds: string[] } | null {
    return this.copySteps(sourceGuideId, stepIds, targetGuideId, atIndex);
  }

  importGuide(payload: ImportGuidePayload): string {
    const { manifest } = payload;
    const imageMap = new Map(payload.images);
    const guideId = randomUUID();
    const now = Date.now();
    const stepIds = new Map(manifest.steps.map((step) => [step.id, randomUUID()]));
    const shotsByStep = new Map(manifest.screenshots.map((shot) => [shot.stepId, shot]));

    const steps: Step[] = [];
    const screenshots: SqliteScreenshot[] = [];

    manifest.steps.forEach((incoming, index) => {
      const id = stepIds.get(incoming.id)!;
      const shot = shotsByStep.get(incoming.id);
      const image = shot ? imageMap.get(shot.file) : undefined;
      const screenshotId = shot && image ? randomUUID() : undefined;

      if (shot && image && screenshotId) {
        const { file: _file, ...rest } = shot;
        screenshots.push({
          ...rest,
          id: screenshotId,
          stepId: id,
          bytes: new Uint8Array(image.bytes),
          mimeType: image.mimeType || shot.mimeType,
        });
      }

      steps.push({
        ...incoming,
        id,
        guideId,
        index,
        aiPending: undefined,
        ...(screenshotId ? { screenshotId } : {}),
      });
    });

    const guide: Guide = {
      id: guideId,
      title: sanitizeGuideTitle(manifest.guide.title),
      ...(manifest.guide.description ? { description: manifest.guide.description } : {}),
      createdAt: now,
      updatedAt: now,
      stepIds: steps.map((s) => s.id),
      starred: false,
      deletedAt: null,
    };

    this.transaction(() => {
      this.insertGuideRow(guide);
      for (const step of steps) this.upsertStepRow(step);
      for (const shot of screenshots) this.insertScreenshotRow(shot);
    });

    return guideId;
  }

  applyNarrationToSteps(updates: readonly NarrationUpdate[], sliceStartMs = Number.NEGATIVE_INFINITY): void {
    if (updates.length === 0) return;
    this.transaction(() => {
      for (const update of updates) {
        const step = this.getStep(update.stepId);
        if (!step) continue;
        const earlier = step.narratedDescription?.trim();
        const spokenBefore = earlier && step.timestamp < sliceStartMs ? earlier : '';
        const spoken = spokenBefore ? `${spokenBefore} ${update.description}` : update.description;
        if (step.descriptionSource === 'manual') {
          this.run(`UPDATE steps SET narrated_description = ?, ai_pending = 0 WHERE id = ?`, [spoken, step.id]);
          continue;
        }
        this.run(
          `UPDATE steps SET description = ?, narrated_description = ?, description_source = 'narration', ai_pending = 0 WHERE id = ?`,
          [spoken, spoken, step.id],
        );
      }
    });
  }

  applyAiDescription(stepId: string, description: string): boolean {
    return this.transaction(() => {
      const step = this.getStep(stepId);
      if (!step || step.descriptionSource === 'narration') return false;
      this.run(`UPDATE steps SET description = ?, description_source = 'ai', ai_pending = 0 WHERE id = ?`, [
        description,
        stepId,
      ]);
      return true;
    });
  }

  clearStepAiPending(stepId: string, description?: string): boolean {
    return this.transaction(() => {
      const step = this.getStep(stepId);
      if (!step) return false;
      const owned = step.aiPending === true && step.descriptionSource !== 'narration';
      if (description && owned) {
        this.run(`UPDATE steps SET description = ?, description_source = 'ai', ai_pending = 0 WHERE id = ?`, [
          description,
          stepId,
        ]);
        return true;
      }
      this.run(`UPDATE steps SET ai_pending = 0 WHERE id = ?`, [stepId]);
      return step.aiPending === true;
    });
  }

  private followMergeChain(guideId: string): string | null {
    let current = guideId;
    for (let hop = 0; hop < MERGE_CHAIN_LIMIT; hop++) {
      const target = this.queryOne(`SELECT target_guide_id FROM guide_merges WHERE id = ?`, [current], (row) =>
        String(row.target_guide_id),
      );
      if (!target) return current === guideId ? null : current;
      current = target;
    }
    return current;
  }

  private resolveTranscriptOwner(guideId: string, transcript: NarrationTranscript): string | null {
    if (this.getGuideRecord(guideId)) return guideId;
    const spokenFor = transcript.lines.map((line) => line.stepId).filter((id): id is string => id !== null);
    const steps = this.queryByIds('steps', 'id', spokenFor, rowToStep);
    const owner = steps[0]?.guideId ?? this.followMergeChain(guideId);
    return owner && this.getGuideRecord(owner) ? owner : null;
  }

  saveTranscript(guideId: string, transcript: NarrationTranscript): boolean {
    if (transcript.lines.length === 0) return false;
    return this.transaction(() => {
      const owner = this.resolveTranscriptOwner(guideId, transcript);
      if (!owner) return false;
      this.insertTranscriptRow({
        id: randomUUID(),
        guideId: owner,
        epochMs: transcript.epochMs,
        createdAt: Date.now(),
        lines: transcript.lines,
      });
      return true;
    });
  }

  getTranscripts(guideId: string): GuideTranscript[] {
    return this.queryAll(
      `SELECT * FROM transcripts WHERE guide_id = ? ORDER BY epoch_ms ASC`,
      [guideId],
      rowToTranscript,
    );
  }

  hasTranscript(guideId: string): boolean {
    const count = this.queryOne(`SELECT COUNT(*) AS count FROM transcripts WHERE guide_id = ?`, [guideId], (row) =>
      Number(row.count),
    );
    return (count ?? 0) > 0;
  }

  deleteTranscripts(guideId: string, rebuild?: RebuildDescriptions): void {
    const resolveRebuilt = (step: Step, snapshotId?: string): string => {
      if (typeof rebuild === 'function') return rebuild(step);
      if (rebuild) {
        if (snapshotId && rebuild[`${snapshotId}:${step.id}`] !== undefined) {
          return rebuild[`${snapshotId}:${step.id}`]!;
        }
        if (rebuild[step.id] !== undefined) return rebuild[step.id]!;
      }
      return step.action === 'navigate' ? 'Navigate' : '';
    };

    this.transaction(() => {
      const rows = this.getTranscripts(guideId);
      this.run(`DELETE FROM transcripts WHERE guide_id = ?`, [guideId]);
      for (const step of this.getStepsForGuide(guideId)) {
        this.upsertStepRow(stripSpokenFromStep(step, rows, resolveRebuilt));
      }
      for (const snapshot of this.getSnapshots(guideId)) {
        const cleanedSteps = snapshot.steps.map((step) => stripSpokenFromStep(step, rows, resolveRebuilt, snapshot.id));
        const contentHash = hashPayload({
          title: snapshot.title,
          stepIds: snapshot.stepIds,
          steps: cleanedSteps,
          screenshots: snapshot.screenshots,
        });
        this.run(`UPDATE snapshots SET steps = ?, content_hash = ? WHERE id = ?`, [
          JSON.stringify(cleanedSteps),
          contentHash,
          snapshot.id,
        ]);
      }
    });
  }

  addTranscriptLineToStep(rowId: string, lineIndex: number, stepId: string, text: string): string | null {
    const addition = text.trim();
    if (!addition) return null;
    return this.transaction(() => {
      const row = this.queryOne(`SELECT * FROM transcripts WHERE id = ?`, [rowId], rowToTranscript);
      const line = row?.lines[lineIndex];
      if (!row || !line) return null;
      if (line.stepId && this.getStep(line.stepId)) return null;

      const step = this.getStep(stepId);
      if (!step) return null;
      const description = step.description.trim() ? `${step.description.trim()} ${addition}` : addition;
      this.run(`UPDATE steps SET description = ?, description_source = 'manual', ai_pending = 0 WHERE id = ?`, [
        description,
        stepId,
      ]);

      const nextLines = row.lines.map((entry, idx) =>
        idx === lineIndex ? { ...entry, stepId, addedByHand: true } : entry,
      );
      this.run(`UPDATE transcripts SET lines = ? WHERE id = ?`, [JSON.stringify(nextLines), rowId]);
      return description;
    });
  }

  restoreNarratedDescription(stepId: string): string | null {
    return this.transaction(() => {
      const step = this.getStep(stepId);
      const spoken = step?.narratedDescription?.trim();
      if (!step || !spoken) return null;
      this.run(`UPDATE steps SET description = ?, description_source = 'narration', ai_pending = 0 WHERE id = ?`, [
        spoken,
        stepId,
      ]);
      for (const row of this.getTranscripts(step.guideId)) {
        let changed = false;
        const lines = row.lines.map((line) => {
          if (line.stepId !== stepId || !line.addedByHand) return line;
          changed = true;
          const { addedByHand: _added, ...rest } = line;
          return { ...rest, stepId: null };
        });
        if (changed) {
          this.run(`UPDATE transcripts SET lines = ? WHERE id = ?`, [JSON.stringify(lines), row.id]);
        }
      }
      return spoken;
    });
  }

  getVoiceClip(id: string): SqliteVoiceClip | null {
    return this.queryOne(`SELECT * FROM voice_clips WHERE id = ?`, [id], (row) => ({
      id: String(row.id),
      bytes: new Uint8Array(row.bytes as Uint8Array),
      createdAt: Number(row.created_at),
    }));
  }

  saveVoiceClip(clip: { id: string; bytes: Uint8Array; createdAt?: number }, maxClips = DEFAULT_MAX_CLIPS): void {
    this.transaction(() => {
      this.run(`INSERT OR REPLACE INTO voice_clips (id, bytes, created_at) VALUES (?, ?, ?)`, [
        clip.id,
        clip.bytes,
        clip.createdAt ?? Date.now(),
      ]);
      const count = this.countVoiceClips();
      if (count > maxClips) {
        const stale = this.queryAll(
          `SELECT id FROM voice_clips ORDER BY created_at ASC LIMIT ?`,
          [count - maxClips],
          (row) => String(row.id),
        );
        this.deleteByIds('voice_clips', 'id', stale);
      }
    });
  }

  deleteVoiceClip(id: string): void {
    this.transaction(() => {
      this.run(`DELETE FROM voice_clips WHERE id = ?`, [id]);
    });
  }

  countVoiceClips(): number {
    return this.queryOne(`SELECT COUNT(*) AS count FROM voice_clips`, [], (row) => Number(row.count)) ?? 0;
  }

  getGuideMerge(id: string): GuideMerge | null {
    return this.queryOne(`SELECT * FROM guide_merges WHERE id = ?`, [id], (row) => ({
      id: String(row.id),
      targetGuideId: String(row.target_guide_id),
      mergedAt: Number(row.merged_at),
    }));
  }

  exportGuideData(guideId: string): ExportedGuideData | null {
    const guide = this.getGuideRecord(guideId);
    if (!guide) return null;
    const steps = this.getStepsForGuide(guideId);
    const stepIds = steps.map((s) => s.id);
    const screenshots = this.queryByIds('screenshots', 'step_id', stepIds, rowToScreenshot);
    const snapshots = this.getSnapshots(guideId);
    const transcripts = this.getTranscripts(guideId);
    return { guide, steps, screenshots, snapshots, transcripts };
  }

  importMigrationData(payload: MigrationPayload): boolean {
    return this.transaction(() => {
      if (!this.isEmpty()) return false;
      for (const guide of payload.guides) this.insertGuideRow(guide);
      for (const step of payload.steps) this.upsertStepRow(step);
      for (const shot of payload.screenshots) this.insertScreenshotRow(shot);
      for (const snapshot of payload.snapshots) this.insertSnapshotRow(snapshot);
      for (const transcript of payload.transcripts) this.insertTranscriptRow(transcript);
      for (const merge of payload.guideMerges) {
        this.run(`INSERT OR REPLACE INTO guide_merges (id, target_guide_id, merged_at) VALUES (?, ?, ?)`, [
          merge.id,
          merge.targetGuideId,
          merge.mergedAt,
        ]);
      }
      for (const clip of payload.voiceClips) {
        this.run(`INSERT OR REPLACE INTO voice_clips (id, bytes, created_at) VALUES (?, ?, ?)`, [
          clip.id,
          clip.bytes,
          clip.createdAt,
        ]);
      }
      return true;
    });
  }
}
