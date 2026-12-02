import { isBlock } from '@/core/guides/blocks';
import { sanitizeGuideTitle } from '@/core/guides/title';
import type { ElementMeta, Guide, Step } from '@/core/guides/types';

const CY_MODIFIERS: Record<string, string> = {
  ctrl: '{ctrl}',
  control: '{ctrl}',
  '⌃': '{ctrl}',
  alt: '{alt}',
  option: '{alt}',
  '⌥': '{alt}',
  shift: '{shift}',
  '⇧': '{shift}',
  cmd: '{cmd}',
  command: '{cmd}',
  meta: '{cmd}',
  '⌘': '{cmd}',
};

const CY_KEYS: Record<string, string> = {
  enter: '{enter}',
  tab: '{tab}',
  escape: '{esc}',
  esc: '{esc}',
  backspace: '{backspace}',
  delete: '{del}',
  del: '{del}',
  arrowup: '{uparrow}',
  up: '{uparrow}',
  arrowdown: '{downarrow}',
  down: '{downarrow}',
  arrowleft: '{leftarrow}',
  left: '{leftarrow}',
  arrowright: '{rightarrow}',
  right: '{rightarrow}',
  home: '{home}',
  end: '{end}',
  pageup: '{pageup}',
  pagedown: '{pagedown}',
  space: ' ',
};

function quoteJs(value: string): string {
  const escaped = value
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/\r/g, '\\r')
    .replace(/\n/g, '\\n')
    .replace(/\t/g, '\\t');
  return `'${escaped}'`;
}

function escapeSelectorAttr(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

function resolveCyTarget(meta: ElementMeta | undefined): string | null {
  if (!meta) return null;
  const testId = meta.dataTestId?.trim();
  if (testId) return `cy.get(${quoteJs(`[data-testid="${escapeSelectorAttr(testId)}"]`)})`;

  const ariaLabel = meta.ariaLabel?.trim();
  if (ariaLabel) return `cy.get(${quoteJs(`[aria-label="${escapeSelectorAttr(ariaLabel)}"]`)})`;

  const placeholder = meta.placeholder?.trim();
  if (placeholder) return `cy.get(${quoteJs(`[placeholder="${escapeSelectorAttr(placeholder)}"]`)})`;

  const text = meta.textContent?.trim();
  if (text) return `cy.contains(${quoteJs(text)})`;

  const name = meta.name?.trim();
  if (name) return `cy.get(${quoteJs(`[name="${escapeSelectorAttr(name)}"]`)})`;

  const css = meta.cssSelector?.trim();
  if (css) return `cy.get(${quoteJs(css)})`;

  return null;
}

function toCypressKey(raw: string): string {
  let rest = raw.trim();
  let prefix = '';
  while (rest.length > 1 && rest[0]! in CY_MODIFIERS) {
    prefix += CY_MODIFIERS[rest[0]!]!;
    rest = rest.slice(1);
  }
  if (!prefix) {
    const parts = rest.split('+');
    const last = parts.pop() ?? '';
    for (const part of parts) {
      prefix += CY_MODIFIERS[part.trim().toLowerCase()] ?? '';
    }
    rest = last.trim();
  }
  const special = CY_KEYS[rest.toLowerCase()];
  if (special) return `${prefix}${special}`;
  return `${prefix}${prefix && rest.length === 1 ? rest.toLowerCase() : rest}`;
}

function cyActionCommand(step: Step, target: string | null): string | null {
  const action = step.action ?? '';
  if (action === 'input') {
    if (!target) return null;
    const value = step.inputValue ?? '';
    return value ? `${target}.type(${quoteJs(value.replace(/\{/g, '{{'))});` : `${target}.clear();`;
  }
  if (action === 'auxclick') return target ? `${target}.rightclick();` : null;
  if (action.startsWith('keydown:')) {
    const key = toCypressKey(action.slice('keydown:'.length));
    return `${target ?? "cy.get('body')"}.type(${quoteJs(key)});`;
  }
  if (action === 'copy' || action === 'paste' || action === 'cut') {
    return target ? `${target}.trigger(${quoteJs(action)});` : null;
  }
  if (action === 'drag') return target ? `${target}.trigger('dragstart');` : null;
  return target ? `${target}.click();` : null;
}

function stepStatements(step: Step, visitedHere: boolean): string[] {
  const url = step.url?.trim() ?? '';
  if (step.action === 'navigate') return url ? [`cy.visit(${quoteJs(url)});`] : [];

  const lines: string[] = [];
  if (visitedHere && url) lines.push(`cy.visit(${quoteJs(url)});`);
  const cmd = cyActionCommand(step, resolveCyTarget(step.elementMeta));
  if (cmd) lines.push(cmd);
  return lines;
}

export function exportGuideAsCypress(guide: Guide, steps: Step[]): string {
  const title = sanitizeGuideTitle(guide.title) || 'Workflow';
  const lines: string[] = [];
  let currentUrl = '';

  for (const step of steps) {
    if (isBlock(step)) continue;
    const url = step.url?.trim() ?? '';
    const visitedHere = Boolean(url && url !== currentUrl);
    if (visitedHere) currentUrl = url;

    for (const statement of stepStatements(step, visitedHere)) {
      lines.push(`    ${statement}`);
    }
  }

  const body = lines.length > 0 ? `\n${lines.join('\n')}\n  ` : '';
  return `describe(${quoteJs(title)}, () => {\n  it('completes workflow', () => {${body}});\n});\n`;
}
