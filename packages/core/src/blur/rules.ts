import { PICKED_CLASS } from './styles';

const REDACT_ATTR = 'data-mimik-redact';

export interface BlurRule {
  id: string;
  hostPattern: string;
  selector: string;
  label?: string;
  enabled: boolean;
  createdAt: number;
}

function matchesHostPattern(hostPattern: string, hostname: string): boolean {
  const pattern = hostPattern.trim().toLowerCase();
  if (!pattern) return false;
  if (pattern === '*') return true;
  if (pattern.startsWith('*.')) {
    const base = pattern.slice(2);
    if (!base) return false;
    return hostname === base || hostname.endsWith(`.${base}`);
  }
  return hostname === pattern;
}

export function matchBlurRulesForUrl(rules: readonly BlurRule[], url: string): BlurRule[] {
  let hostname = '';
  try {
    hostname = new URL(url).hostname.toLowerCase();
  } catch {
    return [];
  }
  if (!hostname) return [];
  return rules.filter((rule) => rule.enabled && matchesHostPattern(rule.hostPattern, hostname));
}

function escapeIdentifier(value: string): string {
  if (typeof CSS !== 'undefined' && typeof CSS.escape === 'function') return CSS.escape(value);
  return value.replace(/([^\w-])/g, '\\$1');
}

function escapeAttrValue(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\a ');
}

function isUniqueInDoc(doc: Document | null, selector: string, target: Element): boolean {
  if (!doc || !target.isConnected) return true;
  try {
    const matches = doc.querySelectorAll(selector);
    return matches.length === 1 && matches[0] === target;
  } catch {
    return false;
  }
}

function nthOfTypeSegment(el: Element): string {
  const tag = el.tagName.toLowerCase();
  const parent = el.parentElement;
  if (!parent) return tag;
  let index = 1;
  for (const sibling of Array.from(parent.children)) {
    if (sibling === el) break;
    if (sibling.tagName === el.tagName) index += 1;
  }
  return `${tag}:nth-of-type(${index})`;
}

function uniqueAttributeSelector(el: Element, doc: Document | null): string | null {
  const id = el.getAttribute('id')?.trim();
  if (id) {
    const selector = `#${escapeIdentifier(id)}`;
    if (isUniqueInDoc(doc, selector, el)) return selector;
  }

  const testId = el.getAttribute('data-testid')?.trim();
  if (testId) {
    const selector = `[data-testid="${escapeAttrValue(testId)}"]`;
    if (isUniqueInDoc(doc, selector, el)) return selector;
  }

  const name = el.getAttribute('name')?.trim();
  if (name) {
    const attrSelector = `[name="${escapeAttrValue(name)}"]`;
    if (isUniqueInDoc(doc, attrSelector, el)) return attrSelector;
    const tagAttrSelector = `${el.tagName.toLowerCase()}${attrSelector}`;
    if (isUniqueInDoc(doc, tagAttrSelector, el)) return tagAttrSelector;
  }

  return null;
}

function uniqueIdAnchor(el: Element, doc: Document | null): string | null {
  const id = el.getAttribute('id')?.trim();
  if (!id) return null;
  const selector = `#${escapeIdentifier(id)}`;
  return isUniqueInDoc(doc, selector, el) ? selector : null;
}

function buildPathSelector(el: Element, doc: Document | null): string {
  const segments: string[] = [];
  let current: Element | null = el;
  while (current) {
    if (doc && current === doc.body) {
      segments.unshift('body');
      break;
    }
    if (doc && current === doc.documentElement) {
      segments.unshift('html');
      break;
    }
    if (current !== el) {
      const anchor = uniqueIdAnchor(current, doc);
      if (anchor) {
        segments.unshift(anchor);
        break;
      }
    }
    segments.unshift(nthOfTypeSegment(current));
    current = current.parentElement;
  }
  return segments.join(' > ');
}

export function buildSelectorForElement(el: Element): string {
  const doc = el.ownerDocument;
  return uniqueAttributeSelector(el, doc) ?? buildPathSelector(el, doc);
}

export function applyBlurRulesToDocument(doc: Document, rules: readonly BlurRule[]): number {
  let count = 0;
  for (const rule of rules) {
    if (!rule.enabled) continue;
    const selector = rule.selector.trim();
    if (!selector) continue;
    let matches: NodeListOf<Element>;
    try {
      matches = doc.querySelectorAll(selector);
    } catch {
      continue;
    }
    for (const el of Array.from(matches)) {
      if (el.closest('[data-mimik-ignore]')) continue;
      if (el.classList.contains(PICKED_CLASS) || el.hasAttribute(REDACT_ATTR)) continue;
      el.classList.add(PICKED_CLASS);
      el.setAttribute(REDACT_ATTR, 'rule');
      count += 1;
    }
  }
  return count;
}
