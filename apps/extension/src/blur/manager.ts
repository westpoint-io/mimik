import { browser } from '#imports';
import type { BlurDetector } from '@/core/blur/detector';
import { DEFAULT_PRESETS, type PresetKey } from '@/core/blur/patterns';
import { PageRedactor, REDACT_ATTR } from '@/core/blur/redactor';
import { type BlurRule, buildSelectorForElement, matchBlurRulesForUrl } from '@/core/blur/rules';
import { addRedactStyles, PICKED_CLASS, removeRedactStyles } from '@/core/blur/styles';
import { sendMessage } from '@/lib/messaging';
import { ElementPicker } from './element-picker';
import { mountBlurPanel } from './mount-blur-panel';

const EVENTS = [
  'mimik-blur:update-presets',
  'mimik-blur:start-picker',
  'mimik-blur:save-rules',
  'mimik-blur:reset',
  'mimik-blur:done',
] as const;

export class BlurManager {
  private picker = new ElementPicker();
  private unmountPanel: (() => void) | null = null;
  private active = false;
  private generation = 0;

  constructor(private detector: BlurDetector = new PageRedactor()) {}

  async start() {
    if (this.active) return;
    this.active = true;

    const generation = ++this.generation;

    addRedactStyles();
    const { presets, rules } = await this.loadConfig();
    if (!this.active || generation !== this.generation) return;

    const activeKeys = (Object.entries(presets) as [PresetKey, boolean][]).filter(([, on]) => on).map(([k]) => k);
    const matchingRules = matchBlurRulesForUrl(rules, window.location.href);

    this.detector.start(activeKeys, matchingRules);
    this.unmountPanel?.();
    this.unmountPanel = mountBlurPanel(presets);

    for (const event of EVENTS) document.addEventListener(event, this.handleEvent);
  }

  stop() {
    if (this.active) this.teardown();
    this.detector.stop();
    removeRedactStyles();
  }

  dismiss() {
    if (!this.active) return;
    this.teardown();
  }

  private teardown() {
    this.active = false;
    this.unmountPanel?.();
    this.unmountPanel = null;
    this.detector.detach();
    this.picker.stop();
    for (const event of EVENTS) document.removeEventListener(event, this.handleEvent);
  }

  private handleEvent = (e: Event) => {
    switch (e.type) {
      case 'mimik-blur:update-presets': {
        const activeKeys = (e as CustomEvent<{ presets: PresetKey[] }>).detail.presets;
        this.detector.updatePresets(activeKeys);
        this.savePresets(activeKeys);
        break;
      }
      case 'mimik-blur:start-picker':
        this.picker.start(() => this.picker.stop());
        break;
      case 'mimik-blur:save-rules':
        void this.saveManualRules();
        break;
      case 'mimik-blur:reset':
        this.detector.unblurAll();
        break;
      case 'mimik-blur:done':
        this.teardown();
        sendMessage('exitBlurMode', undefined).catch(() => {});
        break;
    }
  };

  private savePresets(activeKeys: PresetKey[]) {
    const presets: Record<PresetKey, boolean> = {
      email: false,
      phone: false,
      ssn: false,
      creditCard: false,
      ipAddress: false,
      macAddress: false,
    };
    for (const key of activeKeys) presets[key] = true;
    browser.storage.local.set({ blurPresets: presets });
  }

  private async saveManualRules(): Promise<void> {
    let hostPattern = '';
    try {
      hostPattern = new URL(window.location.href).hostname.toLowerCase();
    } catch {
      return;
    }
    if (!hostPattern) return;

    const picked = Array.from(
      document.querySelectorAll(`[${REDACT_ATTR}="manual"], .${PICKED_CLASS}:not([${REDACT_ATTR}])`),
    );
    if (picked.length === 0) return;

    const pickedSelectors: { el: Element; selector: string }[] = [];
    const batchSelectors = new Set<string>();
    for (const el of picked) {
      const selector = buildSelectorForElement(el);
      if (!selector) continue;
      pickedSelectors.push({ el, selector });
      batchSelectors.add(selector);
    }
    if (pickedSelectors.length === 0) return;

    let existing: BlurRule[] = [];
    try {
      const stored = await browser.storage.local.get(['blurRules']);
      if (Array.isArray(stored.blurRules)) existing = stored.blurRules as BlurRule[];
    } catch {
      return;
    }

    const now = Date.now();
    const nextRules = existing.map((rule) =>
      rule.hostPattern.trim().toLowerCase() === hostPattern && batchSelectors.has(rule.selector) && !rule.enabled
        ? { ...rule, enabled: true }
        : rule,
    );
    const knownSelectors = new Set(
      nextRules.filter((rule) => rule.hostPattern.trim().toLowerCase() === hostPattern).map((rule) => rule.selector),
    );
    for (const selector of batchSelectors) {
      if (knownSelectors.has(selector)) continue;
      knownSelectors.add(selector);
      nextRules.push({
        id: crypto.randomUUID(),
        hostPattern,
        selector,
        enabled: true,
        createdAt: now,
      });
    }

    try {
      await browser.storage.local.set({ blurRules: nextRules });
    } catch {
      return;
    }

    for (const { el } of pickedSelectors) {
      el.classList.add(PICKED_CLASS);
      el.setAttribute(REDACT_ATTR, 'rule');
    }
    if (this.active) {
      this.detector.updateRules?.(matchBlurRulesForUrl(nextRules, window.location.href));
    }
  }

  private async loadConfig(): Promise<{ presets: Record<PresetKey, boolean>; rules: BlurRule[] }> {
    try {
      const stored = await browser.storage.local.get(['blurPresets', 'blurRules']);
      const presets = (stored.blurPresets as Record<PresetKey, boolean>) || DEFAULT_PRESETS;
      const rules = Array.isArray(stored.blurRules) ? (stored.blurRules as BlurRule[]) : [];
      return { presets, rules };
    } catch {
      return { presets: DEFAULT_PRESETS, rules: [] };
    }
  }
}
