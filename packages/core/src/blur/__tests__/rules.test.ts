// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { PageRedactor, REDACT_ATTR } from '../redactor';
import { applyBlurRulesToDocument, type BlurRule, buildSelectorForElement, matchBlurRulesForUrl } from '../rules';
import { PICKED_CLASS } from '../styles';

function makeRule(overrides: Partial<BlurRule> = {}): BlurRule {
  return {
    id: 'rule-1',
    hostPattern: 'example.com',
    selector: '.secret',
    enabled: true,
    createdAt: 1000,
    ...overrides,
  };
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('matchBlurRulesForUrl', () => {
  it('matches exact hostnames ignoring scheme, port, path, and case', () => {
    const rules = [
      makeRule({ id: 'exact', hostPattern: 'App.Example.COM' }),
      makeRule({ id: 'other', hostPattern: 'other.example.com' }),
    ];

    const matched = matchBlurRulesForUrl(rules, 'https://app.example.com:8443/dashboard?tab=1');
    expect(matched.map((r) => r.id)).toEqual(['exact']);
  });

  it('matches wildcard subdomain patterns and apex host without matching unrelated hosts', () => {
    const rules = [makeRule({ id: 'wild', hostPattern: '*.example.com' })];

    expect(matchBlurRulesForUrl(rules, 'https://sub.example.com/a')).toHaveLength(1);
    expect(matchBlurRulesForUrl(rules, 'https://a.b.example.com/a')).toHaveLength(1);
    expect(matchBlurRulesForUrl(rules, 'https://example.com/a')).toHaveLength(1);
    expect(matchBlurRulesForUrl(rules, 'https://notexample.com/a')).toHaveLength(0);
    expect(matchBlurRulesForUrl(rules, 'https://example.org/a')).toHaveLength(0);
  });

  it('matches * for any valid host', () => {
    const rules = [makeRule({ id: 'all', hostPattern: '*' })];

    expect(matchBlurRulesForUrl(rules, 'https://localhost:3000/app')).toHaveLength(1);
    expect(matchBlurRulesForUrl(rules, 'https://acme.io/settings')).toHaveLength(1);
  });

  it('ignores disabled rules, invalid URLs, and opaque URLs without a hostname', () => {
    const rules = [
      makeRule({ id: 'disabled', hostPattern: '*', enabled: false }),
      makeRule({ id: 'empty-pattern', hostPattern: '   ' }),
      makeRule({ id: 'valid', hostPattern: '*' }),
    ];

    expect(matchBlurRulesForUrl(rules, 'not-a-url')).toEqual([]);
    expect(matchBlurRulesForUrl(rules, '')).toEqual([]);
    expect(matchBlurRulesForUrl(rules, 'about:blank')).toEqual([]);
    expect(matchBlurRulesForUrl(rules, 'https://example.com').map((r) => r.id)).toEqual(['valid']);
  });
});

describe('buildSelectorForElement', () => {
  it('prefers #id, then [data-testid], then [name]', () => {
    document.body.innerHTML = `
      <div id="account-balance" data-testid="balance" name="bal">100</div>
      <div data-testid="api-key" name="key">sk-123</div>
      <input name="ssn-input" value="123-45-6789" />
    `;

    const byId = document.getElementById('account-balance')!;
    const byTestId = document.querySelector('[data-testid="api-key"]')!;
    const byName = document.querySelector('[name="ssn-input"]')!;

    expect(buildSelectorForElement(byId)).toBe('#account-balance');
    expect(buildSelectorForElement(byTestId)).toBe('[data-testid="api-key"]');
    expect(buildSelectorForElement(byName)).toBe('[name="ssn-input"]');
  });

  it('builds a tag + nth-of-type path when unique attributes are absent or duplicated', () => {
    document.body.innerHTML = `
      <section>
        <div>
          <span name="dup">first</span>
          <span name="dup">second</span>
        </div>
      </section>
    `;

    const target = document.querySelectorAll('span')[1]!;
    const selector = buildSelectorForElement(target);

    expect(selector).toContain('nth-of-type');
    expect(document.querySelectorAll(selector)).toHaveLength(1);
    expect(document.querySelector(selector)).toBe(target);
  });

  it('anchors paths at the nearest unique #id ancestor and handles detached elements', () => {
    document.body.innerHTML = `
      <div id="panel">
        <p>first</p>
        <p>secret</p>
      </div>
    `;
    const p = document.querySelectorAll('p')[1]!;
    expect(buildSelectorForElement(p)).toBe('#panel > p:nth-of-type(2)');

    const detached = document.createElement('div');
    detached.setAttribute('data-testid', 'detached-box');
    expect(buildSelectorForElement(detached)).toBe('[data-testid="detached-box"]');
  });
});

describe('applyBlurRulesToDocument', () => {
  it('applies PICKED_CLASS and data-mimik-redact="rule" and returns newly blurred count', () => {
    document.body.innerHTML = `
      <div class="secret">A</div>
      <div class="secret">B</div>
      <div class="public">C</div>
      <div data-mimik-ignore="true"><div class="secret">Ignore</div></div>
    `;
    const rules = [
      makeRule({ id: 'r1', selector: '.secret' }),
      makeRule({ id: 'r2', selector: '.public', enabled: false }),
      makeRule({ id: 'r3', selector: 'div[[[invalid' }),
    ];

    expect(applyBlurRulesToDocument(document, rules)).toBe(2);
    expect(applyBlurRulesToDocument(document, rules)).toBe(0);

    const blurred = document.querySelectorAll(`[${REDACT_ATTR}="rule"]`);
    expect(blurred).toHaveLength(2);
    for (const el of Array.from(blurred)) {
      expect(el.classList.contains(PICKED_CLASS)).toBe(true);
    }
    expect(document.querySelector('.public')?.hasAttribute(REDACT_ATTR)).toBe(false);
    expect(document.querySelector('[data-mimik-ignore] .secret')?.hasAttribute(REDACT_ATTR)).toBe(false);
  });
});

describe('PageRedactor integration with rules', () => {
  it('applies rules even with no presets enabled, preserves across preset updates, and cleans up on unblurAll', () => {
    document.body.innerHTML = '<span id="token">tok_live_123</span><p>ada@example.com</p>';
    const redactor = new PageRedactor();
    redactor.start([], [makeRule({ selector: '#token' })]);

    const tokenEl = document.getElementById('token')!;
    expect(tokenEl.classList.contains(PICKED_CLASS)).toBe(true);
    expect(tokenEl.getAttribute(REDACT_ATTR)).toBe('rule');

    redactor.updatePresets(['email']);
    expect(tokenEl.getAttribute(REDACT_ATTR)).toBe('rule');
    expect(document.querySelectorAll(`[${REDACT_ATTR}="text"]`)).toHaveLength(1);

    redactor.unblurAll();
    expect(document.getElementById('token')).toBe(tokenEl);
    expect(tokenEl.classList.contains(PICKED_CLASS)).toBe(false);
    expect(tokenEl.hasAttribute(REDACT_ATTR)).toBe(false);
    expect(document.querySelectorAll(`[${REDACT_ATTR}]`)).toHaveLength(0);
    redactor.stop();
  });
});
