import { describe, expect, it } from 'vitest';
import { exportGuideAsCypress } from '@/core/export/cypress-export';
import type { ElementMeta, Guide, Step } from '@/core/guides/types';

function makeGuide(overrides: Partial<Guide> = {}): Guide {
  return {
    id: 'guide-1',
    title: 'Checkout flow',
    createdAt: new Date('2026-01-01T00:00:00Z').getTime(),
    updatedAt: new Date('2026-01-01T00:00:00Z').getTime(),
    stepIds: [],
    starred: false,
    deletedAt: null,
    ...overrides,
  };
}

function makeMeta(overrides: Partial<ElementMeta> = {}): ElementMeta {
  return {
    source: 'dom',
    textContent: null,
    ariaLabel: null,
    placeholder: null,
    altText: null,
    name: null,
    role: null,
    rect: { x: 0, y: 0, width: 100, height: 30 },
    devicePixelRatio: 1,
    cssSelector: '.btn',
    ...overrides,
  };
}

function makeStep(overrides: Partial<Step> = {}): Step {
  return {
    id: 'step-1',
    guideId: 'guide-1',
    index: 0,
    description: 'Click Pay',
    action: 'click',
    url: 'https://shop.example.com/cart',
    timestamp: 1000,
    ...overrides,
  };
}

describe('exportGuideAsCypress', () => {
  it('wraps workflow in describe and it blocks with sanitized title', () => {
    const code = exportGuideAsCypress(makeGuide({ title: "Team's\n  checkout" }), []);
    expect(code).toContain("describe('Team\\'s checkout', () => {");
    expect(code).toContain("it('completes workflow', () => {");
  });

  it('skips authored blocks and visits URL only when changed', () => {
    const steps = [
      makeStep({ id: 'b1', blockType: 'heading', description: 'Billing', url: '' }),
      makeStep({
        id: 's1',
        url: 'https://shop.example.com/cart',
        elementMeta: makeMeta({ dataTestId: 'checkout' }),
      }),
      makeStep({
        id: 's2',
        index: 1,
        url: 'https://shop.example.com/cart',
        elementMeta: makeMeta({ textContent: 'Continue' }),
      }),
      makeStep({
        id: 's3',
        index: 2,
        url: 'https://shop.example.com/pay',
        elementMeta: makeMeta({ dataTestId: 'confirm' }),
      }),
    ];

    const code = exportGuideAsCypress(makeGuide(), steps);
    expect(code).not.toContain('Billing');
    expect(code.match(/cy\.visit\(/g)).toHaveLength(2);
    expect(code).toContain("cy.visit('https://shop.example.com/cart');");
    expect(code).toContain("cy.visit('https://shop.example.com/pay');");
  });

  it('uses data-testid, aria-label, placeholder, cy.contains, name, and css fallback', () => {
    const steps = [
      makeStep({
        id: 's1',
        elementMeta: makeMeta({ dataTestId: 'pay-btn', textContent: 'Pay', cssSelector: '#pay' }),
      }),
      makeStep({
        id: 's2',
        index: 1,
        elementMeta: makeMeta({ ariaLabel: 'Close modal', cssSelector: '.close' }),
      }),
      makeStep({
        id: 's3',
        index: 2,
        elementMeta: makeMeta({ placeholder: 'Coupon code', cssSelector: 'input.coupon' }),
      }),
      makeStep({
        id: 's4',
        index: 3,
        elementMeta: makeMeta({ textContent: 'Apply discount', cssSelector: 'button.apply' }),
      }),
      makeStep({
        id: 's5',
        index: 4,
        elementMeta: makeMeta({ name: 'email', cssSelector: 'input[type="email"]' }),
      }),
      makeStep({
        id: 's6',
        index: 5,
        elementMeta: makeMeta({ cssSelector: 'div.summary > button' }),
      }),
    ];

    const code = exportGuideAsCypress(makeGuide(), steps);
    expect(code).toContain('cy.get(\'[data-testid="pay-btn"]\').click();');
    expect(code).toContain('cy.get(\'[aria-label="Close modal"]\').click();');
    expect(code).toContain('cy.get(\'[placeholder="Coupon code"]\').click();');
    expect(code).toContain("cy.contains('Apply discount').click();");
    expect(code).toContain('cy.get(\'[name="email"]\').click();');
    expect(code).toContain("cy.get('div.summary > button').click();");
  });

  it('handles input typing, empty password/cleared input, keydown shortcuts, and auxclick', () => {
    const steps = [
      makeStep({
        id: 's1',
        action: 'input',
        inputValue: 'hello{world}',
        elementMeta: makeMeta({ placeholder: 'Note' }),
      }),
      makeStep({
        id: 's2',
        index: 1,
        action: 'input',
        elementMeta: makeMeta({ placeholder: 'Password' }),
      }),
      makeStep({
        id: 's3',
        index: 2,
        action: 'keydown:Enter',
        elementMeta: makeMeta({ placeholder: 'Note' }),
      }),
      makeStep({
        id: 's4',
        index: 3,
        action: 'keydown:Ctrl+S',
      }),
      makeStep({
        id: 's5',
        index: 4,
        action: 'auxclick',
        elementMeta: makeMeta({ dataTestId: 'item' }),
      }),
    ];

    const code = exportGuideAsCypress(makeGuide(), steps);
    expect(code).toContain("cy.get('[placeholder=\"Note\"]').type('hello{{world}');");
    expect(code).toContain('cy.get(\'[placeholder="Password"]\').clear();');
    expect(code).toContain("cy.get('[placeholder=\"Note\"]').type('{enter}');");
    expect(code).toContain("cy.get('body').type('{ctrl}s');");
    expect(code).toContain('cy.get(\'[data-testid="item"]\').rightclick();');
  });
});
