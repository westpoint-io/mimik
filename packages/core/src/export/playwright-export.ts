import { isBlock, stepNumbers } from '@/core/guides/blocks';
import { sanitizeGuideTitle } from '@/core/guides/title';
import type { ElementMeta, Guide, Step } from '@/core/guides/types';

const TAG_TO_ARIA_ROLE: Record<string, string> = {
  a: 'link',
  button: 'button',
  textarea: 'textbox',
  select: 'combobox',
  img: 'img',
  h1: 'heading',
  h2: 'heading',
  h3: 'heading',
  h4: 'heading',
  h5: 'heading',
  h6: 'heading',
};

const NON_ROLE_TAGS = new Set([
  'div',
  'span',
  'p',
  'label',
  'section',
  'article',
  'main',
  'header',
  'footer',
  'aside',
  'ul',
  'ol',
  'li',
  'form',
  'table',
  'tr',
  'td',
  'th',
  'svg',
  'path',
  'g',
  'rect',
  'circle',
  'b',
  'i',
  'strong',
  'em',
  'small',
  'unknown',
  'body',
  'html',
]);

const MAC_KEY_PREFIXES: Record<string, string> = {
  '⌃': 'Control',
  '⌥': 'Alt',
  '⇧': 'Shift',
  '⌘': 'Meta',
};

const KEY_MODIFIERS: Record<string, string> = {
  ctrl: 'Control',
  control: 'Control',
  alt: 'Alt',
  option: 'Alt',
  shift: 'Shift',
  cmd: 'Meta',
  command: 'Meta',
  meta: 'Meta',
};

function quote(value: string): string {
  const escaped = value
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/\r/g, '\\r')
    .replace(/\n/g, '\\n')
    .replace(/\t/g, '\\t')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
  return `'${escaped}'`;
}

function escapeAttr(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

function resolveAriaRole(meta: ElementMeta): string | null {
  const raw = meta.role?.trim().toLowerCase();
  if (!raw) return null;
  if (raw === 'input') {
    const inputType = meta.inputType?.trim().toLowerCase();
    if (inputType === 'checkbox') return 'checkbox';
    if (inputType === 'radio') return 'radio';
    if (inputType === 'search') return 'searchbox';
    if (inputType === 'button' || inputType === 'submit' || inputType === 'reset') return 'button';
    if (inputType === 'range') return 'slider';
    if (inputType === 'number') return 'spinbutton';
    return 'textbox';
  }
  if (raw in TAG_TO_ARIA_ROLE) return TAG_TO_ARIA_ROLE[raw]!;
  if (NON_ROLE_TAGS.has(raw)) return null;
  return raw;
}

function resolveLocator(meta: ElementMeta | undefined): string | null {
  if (!meta) return null;
  const testId = meta.dataTestId?.trim();
  if (testId) return `page.getByTestId(${quote(testId)})`;

  const ariaLabel = meta.ariaLabel?.trim();
  const role = resolveAriaRole(meta);
  if (ariaLabel && role) return `page.getByRole(${quote(role)}, { name: ${quote(ariaLabel)} })`;
  if (ariaLabel) return `page.getByLabel(${quote(ariaLabel)})`;

  const placeholder = meta.placeholder?.trim();
  if (placeholder) return `page.getByPlaceholder(${quote(placeholder)})`;

  const text = meta.textContent?.trim();
  if (text) return `page.getByText(${quote(text)})`;

  const label = meta.label?.trim();
  if (label) return `page.getByLabel(${quote(label)})`;

  const css = meta.cssSelector?.trim();
  if (css) return `page.locator(${quote(css)})`;

  const name = meta.name?.trim();
  if (name) return `page.locator(${quote(`[name="${escapeAttr(name)}"]`)})`;

  return null;
}

function toPlaywrightKey(raw: string): string {
  let rest = raw.trim();
  const mods: string[] = [];
  while (rest.length > 1 && rest[0]! in MAC_KEY_PREFIXES) {
    mods.push(MAC_KEY_PREFIXES[rest[0]!]!);
    rest = rest.slice(1);
  }
  if (mods.length > 0) return [...mods, rest === ' ' ? 'Space' : rest].join('+');

  const parts = rest.split('+');
  const key = parts.pop() ?? '';
  const mapped = parts.map((part) => KEY_MODIFIERS[part.trim().toLowerCase()] ?? part.trim());
  const normalizedKey = key === ' ' ? 'Space' : key.trim();
  return [...mapped, normalizedKey].filter(Boolean).join('+');
}

const CLIPBOARD_SHORTCUTS: Record<string, string> = {
  copy: 'ControlOrMeta+c',
  paste: 'ControlOrMeta+v',
  cut: 'ControlOrMeta+x',
};

function actionCommands(step: Step, locator: string | null): string[] {
  const action = step.action ?? '';
  if (action === 'input') return locator ? [`await ${locator}.fill(${quote(step.inputValue ?? '')});`] : [];
  if (action === 'auxclick') return locator ? [`await ${locator}.click({ button: 'right' });`] : [];
  if (action.startsWith('keydown:')) {
    const key = toPlaywrightKey(action.slice('keydown:'.length));
    return [`await page.keyboard.press(${quote(key)});`];
  }
  const clipboard = CLIPBOARD_SHORTCUTS[action];
  if (clipboard) {
    return [...(locator ? [`await ${locator}.focus();`] : []), `await page.keyboard.press(${quote(clipboard)});`];
  }
  if (action === 'drag') return locator ? [`await ${locator}.hover();`] : [];
  return locator ? [`await ${locator}.click();`] : [];
}

function buildStepCommands(step: Step, needsGoto: boolean): string[] {
  const url = step.url?.trim() ?? '';
  if (step.action === 'navigate') {
    if (url) return [`await page.goto(${quote(url)});`];
    return ['await page.waitForLoadState();'];
  }

  const lines: string[] = [];
  if (needsGoto && url) lines.push(`await page.goto(${quote(url)});`);
  lines.push(...actionCommands(step, resolveLocator(step.elementMeta)));
  if (lines.length === 0) lines.push('await expect(page).toHaveURL(/.*/);');
  return lines;
}

export function exportGuideAsPlaywright(guide: Guide, steps: Step[]): string {
  const title = sanitizeGuideTitle(guide.title) || 'Workflow';
  const numbers = stepNumbers(steps);
  const blocks: string[] = [];
  let currentUrl = '';

  for (const step of steps) {
    if (isBlock(step)) continue;
    const url = step.url?.trim() ?? '';
    const needsGoto = Boolean(url && url !== currentUrl);
    if (needsGoto) currentUrl = url;

    const num = numbers.get(step.id) ?? 0;
    const label = step.description?.trim() || `Step ${num}`;
    const commands = buildStepCommands(step, needsGoto);
    const body = commands.map((line) => `    ${line}`).join('\n');
    blocks.push(`  await test.step(${quote(label)}, async () => {\n${body}\n  });`);
  }

  const inner = blocks.length > 0 ? `\n${blocks.join('\n\n')}\n` : '';
  return `import { test, expect } from '@playwright/test';\n\ntest(${quote(title)}, async ({ page }) => {${inner}});\n`;
}
