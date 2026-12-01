import { describe, expect, it } from 'vitest';
import type { Annotation } from '@/core/screenshot/types';
import {
  detectSensitiveRegionsFromOcr,
  mergeRedactionAnnotations,
  type OcrTextBox,
  type RedactAnnotation,
} from '../ocr-redact';

describe('detectSensitiveRegionsFromOcr', () => {
  it('computes proportional horizontal sub-boxes with small padding for matched spans', () => {
    const boxes: OcrTextBox[] = [
      {
        text: 'Email ada@example.com now',
        bbox: { x: 100, y: 40, width: 250, height: 20 },
      },
    ];

    const regions = detectSensitiveRegionsFromOcr(boxes, ['email']);
    expect(regions).toHaveLength(1);

    const region = regions[0]!;
    const len = boxes[0]!.text.length;
    const start = boxes[0]!.text.indexOf('ada@example.com');
    const end = start + 'ada@example.com'.length;
    const rawX = 100 + (start / len) * 250;
    const rawW = ((end - start) / len) * 250;

    expect(region.type).toBe('redact');
    expect(region.style).toBe('blur');
    expect(region.id).toBeTruthy();
    expect(region.x).toBeLessThan(rawX);
    expect(region.x).toBeGreaterThanOrEqual(rawX - 4);
    expect(region.x + region.w).toBeGreaterThan(rawX + rawW);
    expect(region.y).toBeLessThan(40);
    expect(region.h).toBeGreaterThan(20);
  });

  it('detects multiple matches across boxes and filters by active presets', () => {
    const boxes: OcrTextBox[] = [
      { text: 'Call 555-123-4567 or mail a@b.co', bbox: { x: 20, y: 10, width: 320, height: 20 } },
      { text: 'SSN 123-45-6789', bbox: { x: 20, y: 50, width: 150, height: 20 } },
    ];

    const emailOnly = detectSensitiveRegionsFromOcr(boxes, ['email']);
    expect(emailOnly).toHaveLength(1);

    const all = detectSensitiveRegionsFromOcr(boxes, ['email', 'phone', 'ssn']);
    expect(all).toHaveLength(3);
  });

  it('clamps padded coordinates at zero and skips empty or invalid boxes', () => {
    const boxes: OcrTextBox[] = [
      { text: 'ada@example.com', bbox: { x: 0, y: 0, width: 120, height: 20 } },
      { text: '', bbox: { x: 10, y: 10, width: 50, height: 20 } },
      { text: 'bob@example.com', bbox: { x: 10, y: 10, width: 0, height: 20 } },
    ];

    const regions = detectSensitiveRegionsFromOcr(boxes, ['email']);
    expect(regions).toHaveLength(1);
    expect(regions[0]!.x).toBe(0);
    expect(regions[0]!.y).toBe(0);
    expect(regions[0]!.w).toBeGreaterThan(120);
    expect(regions[0]!.h).toBeGreaterThan(20);
    expect(detectSensitiveRegionsFromOcr(boxes, [])).toEqual([]);
  });
});

describe('mergeRedactionAnnotations', () => {
  it('avoids near-duplicate and contained redactions while preserving distinct and non-redact annotations', () => {
    const existing: Annotation[] = [
      { id: 'b1', type: 'box', x: 10, y: 10, w: 100, h: 30, color: '#4F46E5' },
      { id: 'r1', type: 'redact', style: 'solid', x: 100, y: 50, w: 120, h: 24 },
      { id: 'r2', type: 'redact', style: 'blur', x: 10, y: 120, w: 300, h: 80 },
    ];
    const incoming: RedactAnnotation[] = [
      { id: 'in-box-overlap', type: 'redact', style: 'blur', x: 12, y: 12, w: 96, h: 26 },
      { id: 'in-near-dup', type: 'redact', style: 'blur', x: 102, y: 51, w: 118, h: 23 },
      { id: 'in-contained', type: 'redact', style: 'blur', x: 50, y: 140, w: 100, h: 20 },
      { id: 'in-distinct-1', type: 'redact', style: 'blur', x: 10, y: 240, w: 110, h: 22 },
      { id: 'in-distinct-dup', type: 'redact', style: 'blur', x: 11, y: 240, w: 109, h: 22 },
    ];

    const merged = mergeRedactionAnnotations(existing, incoming);
    expect(existing).toHaveLength(3);
    expect(merged.map((item) => item.id)).toEqual(['b1', 'r1', 'r2', 'in-box-overlap', 'in-distinct-1']);
  });
});
