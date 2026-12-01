// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { exportGuideAsInteractiveHTML } from '@/core/export/interactive-html-export';
import type { Guide, Screenshot, Step } from '@/core/guides/types';

const rendered = vi.hoisted(() => vi.fn());

vi.mock('@/core/screenshot/render', () => ({ renderScreenshot: rendered }));

const branding = vi.hoisted(() => ({
  value: {
    logo: null as null | { dataUrl: string; width: number; height: number },
    footer: 'Internal guide',
    attribution: true,
    accent: '#4F46E5',
    custom: true,
  },
}));

vi.mock('@/core/export/branding', async () => {
  const actual = await vi.importActual<typeof import('@/core/export/branding')>('@/core/export/branding');
  return { ...actual, loadBranding: vi.fn(async () => branding.value) };
});

const guide: Guide = {
  id: 'guide-1',
  title: 'Create API key',
  description: 'Walk through generating a new token',
  createdAt: new Date('2026-02-01T00:00:00Z').getTime(),
  updatedAt: new Date('2026-02-01T00:00:00Z').getTime(),
  stepIds: [],
  starred: false,
  deletedAt: null,
};

function makeStep(index: number, overrides: Partial<Step> = {}): Step {
  return {
    id: `step-${index}`,
    guideId: 'guide-1',
    index,
    description: `Click button ${index}`,
    action: 'click',
    url: 'https://app.example.com/tokens',
    timestamp: guide.createdAt,
    ...overrides,
  };
}

function makeScreenshot(stepId: string, overrides: Partial<Screenshot> = {}): Screenshot {
  return {
    id: `shot-${stepId}`,
    stepId,
    blob: new Blob(['raw'], { type: 'image/png' }),
    mimeType: 'image/png',
    width: 1000,
    height: 500,
    edits: {
      viewport: { x: 0, y: 0, width: 1000, height: 500 },
      target: { x: 100, y: 100, width: 200, height: 50, border: 'solid', color: '#4F46E5' },
    },
    ...overrides,
  };
}

function mountPlayer(html: string) {
  document.documentElement.innerHTML = html;
  const scripts = document.querySelectorAll('script');
  for (const script of scripts) {
    if (script.textContent) new Function(script.textContent)();
  }
}

describe('exportGuideAsInteractiveHTML', () => {
  beforeEach(() => {
    rendered.mockReset();
    rendered.mockImplementation(async () => new Blob(['rendered-png'], { type: 'image/webp' }));
    branding.value = {
      logo: null,
      footer: 'Internal guide',
      attribution: true,
      accent: '#4F46E5',
      custom: true,
    };
  });

  it('produces self-contained HTML5 with Poppins fonts and base64 rendered screenshots', async () => {
    const steps = [makeStep(0)];
    const shots = new Map([[steps[0]!.id, makeScreenshot(steps[0]!.id)]]);

    const html = await exportGuideAsInteractiveHTML(guide, steps, shots);

    expect(html).toContain('<!DOCTYPE html>');
    expect(html).not.toContain('fonts.googleapis.com');
    expect(html).not.toContain('fonts.gstatic.com');
    expect(html).toContain('data:font/woff2;base64,');
    expect(html).toContain(`data:image/webp;base64,${btoa('rendered-png')}`);
    expect(rendered).toHaveBeenCalledWith(shots.get('step-0'), { target: false });
  });

  it('computes responsive hotspot percentages relative to the resolved viewport', async () => {
    const step = makeStep(0);
    const shot = makeScreenshot(step.id, {
      width: 2000,
      height: 1000,
      pixelRatio: 2,
      bounds: { x: 200, y: 150, width: 100, height: 50 },
      edits: {
        viewport: { x: 200, y: 100, width: 800, height: 400 },
      },
    });

    const html = await exportGuideAsInteractiveHTML(guide, [step], new Map([[step.id, shot]]));
    mountPlayer(html);

    const hotspot = document.querySelector('[data-hotspot]') as HTMLElement;
    expect(hotspot).not.toBeNull();
    expect(hotspot.style.left).toBe('25%');
    expect(hotspot.style.top).toBe('50%');
    expect(hotspot.style.width).toBe('25%');
    expect(hotspot.style.height).toBe('25%');
  });

  it('advances via hotspot click, Continue on blocks, navigation buttons, Restart, and arrow keys', async () => {
    const steps = [
      makeStep(0, { description: 'Click Create' }),
      makeStep(1, { blockType: 'heading', description: 'Verify permissions', url: '' }),
      makeStep(2, { blockType: 'callout', calloutVariant: 'warning', description: 'Keep secret safe', url: '' }),
      makeStep(3, { description: 'Copy token' }),
    ];
    const shots = new Map([
      ['step-0', makeScreenshot('step-0')],
      ['step-3', makeScreenshot('step-3')],
    ]);

    const html = await exportGuideAsInteractiveHTML(guide, steps, shots);
    mountPlayer(html);

    const activeSlide = () => document.querySelector('[data-slide][data-active="true"]') as HTMLElement;
    const counter = () => document.querySelector('[data-step-counter]')?.textContent;
    const progress = () => (document.querySelector('[data-progress-bar]') as HTMLElement).style.width;
    const prevBtn = document.querySelector('[data-action="prev"]') as HTMLButtonElement;
    const nextBtn = document.querySelector('[data-action="next"]') as HTMLButtonElement;
    const restartBtn = document.querySelector('[data-action="restart"]') as HTMLButtonElement;

    expect(activeSlide().dataset.slide).toBe('0');
    expect(counter()).toBe('export.stepOf[1,4]');
    expect(progress()).toBe('25%');
    expect(prevBtn.disabled).toBe(true);

    (activeSlide().querySelector('[data-hotspot]') as HTMLButtonElement).click();
    expect(activeSlide().dataset.slide).toBe('1');
    expect(activeSlide().dataset.block).toBe('heading');
    expect(counter()).toBe('export.stepOf[2,4]');
    expect(prevBtn.disabled).toBe(false);

    (activeSlide().querySelector('[data-action="continue"]') as HTMLButtonElement).click();
    expect(activeSlide().dataset.slide).toBe('2');
    expect(activeSlide().dataset.block).toBe('callout');

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    expect(activeSlide().dataset.slide).toBe('3');
    expect(counter()).toBe('export.stepOf[4,4]');
    expect(progress()).toBe('100%');

    nextBtn.click();
    expect(activeSlide().dataset.completion).toBe('true');
    expect(counter()).toBe('export.endLabel');
    expect(nextBtn.disabled).toBe(true);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
    expect(activeSlide().dataset.slide).toBe('3');
    expect(nextBtn.disabled).toBe(false);

    restartBtn.click();
    expect(activeSlide().dataset.slide).toBe('0');
    expect(prevBtn.disabled).toBe(true);
  });

  it('escapes HTML in guide metadata and step descriptions', async () => {
    const xssGuide = { ...guide, title: '<script>alert(1)</script>' };
    const xssStep = makeStep(0, { description: '<img src=x onerror=alert(1)>' });
    const html = await exportGuideAsInteractiveHTML(xssGuide, [xssStep], new Map());

    expect(html).not.toContain('<script>alert(1)</script>');
    expect(html).not.toContain('<img src=x');
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
  });

  it('renders completion state immediately when guide has no steps', async () => {
    const html = await exportGuideAsInteractiveHTML(guide, [], new Map());
    mountPlayer(html);

    const active = document.querySelector('[data-slide][data-active="true"]') as HTMLElement;
    expect(active.dataset.completion).toBe('true');
    expect((document.querySelector('[data-action="prev"]') as HTMLButtonElement).disabled).toBe(true);
    expect((document.querySelector('[data-action="next"]') as HTMLButtonElement).disabled).toBe(true);
  });
});
