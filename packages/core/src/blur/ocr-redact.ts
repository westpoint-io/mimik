import type { Annotation } from '@/core/screenshot/types';
import { type PresetKey, patternsFor, sensitiveSpans } from './patterns';

export type RedactAnnotation = Extract<Annotation, { type: 'redact' }>;

export interface OcrTextBox {
  text: string;
  bbox: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

const MAX_PADDING = 4;
const PADDING_RATIO = 0.1;
const DUPLICATE_IOU_THRESHOLD = 0.5;
const DUPLICATE_CONTAINMENT_THRESHOLD = 0.7;

export function detectSensitiveRegionsFromOcr(
  boxes: readonly OcrTextBox[],
  presets: readonly PresetKey[],
): RedactAnnotation[] {
  if (boxes.length === 0 || presets.length === 0) return [];
  const patterns = patternsFor(presets);
  if (patterns.length === 0) return [];

  const regions: RedactAnnotation[] = [];
  for (const box of boxes) {
    const len = box.text.length;
    const { x: bx, y: by, width, height } = box.bbox;
    if (len === 0 || width <= 0 || height <= 0) continue;

    const spans = sensitiveSpans(box.text, patterns);
    if (spans.length === 0) continue;

    const pad = Math.min(MAX_PADDING, height * PADDING_RATIO);
    for (const span of spans) {
      const rawX = bx + (span.start / len) * width;
      const rawW = ((span.end - span.start) / len) * width;
      if (rawW <= 0) continue;
      const x = Math.max(0, rawX - pad);
      const y = Math.max(0, by - pad);
      const w = rawX + rawW + pad - x;
      const h = by + height + pad - y;
      regions.push({
        id: crypto.randomUUID(),
        type: 'redact',
        style: 'blur',
        x,
        y,
        w,
        h,
      });
    }
  }
  return regions;
}

function isNearDuplicateRedaction(existing: RedactAnnotation, candidate: RedactAnnotation): boolean {
  const ix = Math.max(existing.x, candidate.x);
  const iy = Math.max(existing.y, candidate.y);
  const ix2 = Math.min(existing.x + existing.w, candidate.x + candidate.w);
  const iy2 = Math.min(existing.y + existing.h, candidate.y + candidate.h);
  const iw = Math.max(0, ix2 - ix);
  const ih = Math.max(0, iy2 - iy);
  const inter = iw * ih;
  if (inter <= 0) return false;

  const existingArea = existing.w * existing.h;
  const candidateArea = candidate.w * candidate.h;
  const union = existingArea + candidateArea - inter;
  if (union > 0 && inter / union >= DUPLICATE_IOU_THRESHOLD) return true;
  return candidateArea > 0 && inter / candidateArea >= DUPLICATE_CONTAINMENT_THRESHOLD;
}

export function mergeRedactionAnnotations(
  existing: readonly Annotation[],
  incoming: readonly RedactAnnotation[],
): Annotation[] {
  const merged: Annotation[] = [...existing];
  for (const candidate of incoming) {
    if (candidate.w <= 0 || candidate.h <= 0) continue;
    const duplicate = merged.some((item) => item.type === 'redact' && isNearDuplicateRedaction(item, candidate));
    if (!duplicate) merged.push(candidate);
  }
  return merged;
}
