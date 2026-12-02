import { describe, expect, it } from 'vitest';
import { exportGuideAsPlaywright } from '@/core/export/playwright-export';
import type { ElementMeta, Guide, Step } from '@/core/guides/types';

function makeGuide(overrides: Partial<Guide> = {}): Guide {
  return {
    id: 'guide-1',
    title: 'Invite a teammate',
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
    rect: { x: 10, y: 20, width: 100, height: 32 },
    devicePixelRatio: 1,
    cssSelector: 'button.submit',
    ...overrides,
  };
}

function makeStep(overrides: Partial<Step> = {}): Step {
  return {
    id: 'step-1',
    guideId: 'guide-1',
    index: 0,
    description: 'Click Submit',
    action: 'click',
    url: 'https://app.example.com/team',
    timestamp: 1000,
    ...overrides,
  };
}

describe('exportGuideAsPlaywright', () => {
  it('emits valid @playwright/test boilerplate with sanitized title', () => {
    const code = exportGuideAsPlaywright(makeGuide({ title: "User's\n  billing   flow" }), []);
    expect(code).toContain("import { test, expect } from '@playwright/test';");
    expect(code).toContain("test('User\\'s billing flow', async ({ page }) => {");
  });

  it('skips authored heading and callout blocks', () => {
    const steps = [
      makeStep({ id: 'b1', blockType: 'heading', description: 'Section 1', url: '' }),
      makeStep({
        id: 's1',
        description: 'Open settings',
        elementMeta: makeMeta({ dataTestId: 'settings-btn' }),
      }),
      makeStep({ id: 'b2', blockType: 'callout', description: 'Heads up', url: '' }),
    ];
    const code = exportGuideAsPlaywright(makeGuide(), steps);
    expect(code).not.toContain('Section 1');
    expect(code).not.toContain('Heads up');
    expect(code.match(/await test\.step\(/g)).toHaveLength(1);
  });

  it('emits page.goto only when the URL changes between steps', () => {
    const steps = [
      makeStep({
        id: 's1',
        url: 'https://app.example.com/a',
        elementMeta: makeMeta({ dataTestId: 'first' }),
      }),
      makeStep({
        id: 's2',
        index: 1,
        url: 'https://app.example.com/a',
        elementMeta: makeMeta({ dataTestId: 'second' }),
      }),
      makeStep({
        id: 's3',
        index: 2,
        url: 'https://app.example.com/b',
        elementMeta: makeMeta({ dataTestId: 'third' }),
      }),
    ];
    const code = exportGuideAsPlaywright(makeGuide(), steps);
    expect(code.match(/await page\.goto\(/g)).toHaveLength(2);
    expect(code).toContain("await page.goto('https://app.example.com/a');");
    expect(code).toContain("await page.goto('https://app.example.com/b');");
  });

  it('resolves locators in strict priority order', () => {
    const steps = [
      makeStep({
        id: 's1',
        elementMeta: makeMeta({
          dataTestId: 'save-btn',
          ariaLabel: 'Save',
          role: 'button',
          placeholder: 'Save',
          textContent: 'Save',
          cssSelector: '#save',
        }),
      }),
      makeStep({
        id: 's2',
        index: 1,
        elementMeta: makeMeta({
          ariaLabel: 'Members',
          role: 'a',
          placeholder: 'Members',
          textContent: 'Members',
          cssSelector: '#members',
        }),
      }),
      makeStep({
        id: 's3',
        index: 2,
        elementMeta: makeMeta({
          ariaLabel: 'Search users',
          role: 'div',
          placeholder: 'Search...',
          textContent: 'Search',
          cssSelector: '#search',
        }),
      }),
      makeStep({
        id: 's4',
        index: 3,
        elementMeta: makeMeta({
          placeholder: 'name@acme.com',
          textContent: 'Email',
          cssSelector: '#email',
        }),
      }),
      makeStep({
        id: 's5',
        index: 4,
        elementMeta: makeMeta({
          textContent: 'Send invite',
          cssSelector: 'button.primary',
        }),
      }),
      makeStep({
        id: 's6',
        index: 5,
        elementMeta: makeMeta({
          cssSelector: 'form > button:nth-child(2)',
        }),
      }),
    ];

    const code = exportGuideAsPlaywright(makeGuide(), steps);
    expect(code).toContain("await page.getByTestId('save-btn').click();");
    expect(code).toContain("await page.getByRole('link', { name: 'Members' }).click();");
    expect(code).toContain("await page.getByLabel('Search users').click();");
    expect(code).toContain("await page.getByPlaceholder('name@acme.com').click();");
    expect(code).toContain("await page.getByText('Send invite').click();");
    expect(code).toContain("await page.locator('form > button:nth-child(2)').click();");
  });

  it('maps click, auxclick, input, keydown, copy/paste/cut, and navigate actions inside test.step', () => {
    const steps = [
      makeStep({ id: 's1', action: 'navigate', description: 'Open dashboard', url: 'https://app.example.com/' }),
      makeStep({
        id: 's2',
        index: 1,
        action: 'input',
        description: 'Enter email',
        inputValue: 'ana@acme.com',
        url: 'https://app.example.com/',
        elementMeta: makeMeta({ placeholder: 'Email' }),
      }),
      makeStep({
        id: 's3',
        index: 2,
        action: 'keydown:Ctrl+S',
        description: 'Save with shortcut',
        url: 'https://app.example.com/',
      }),
      makeStep({
        id: 's4',
        index: 3,
        action: 'keydown:⌘K',
        description: 'Open command bar',
        url: 'https://app.example.com/',
      }),
      makeStep({
        id: 's5',
        index: 4,
        action: 'auxclick',
        description: 'Right-click item',
        url: 'https://app.example.com/',
        elementMeta: makeMeta({ dataTestId: 'row-1' }),
      }),
      makeStep({
        id: 's6',
        index: 5,
        action: 'copy',
        description: 'Copy token',
        url: 'https://app.example.com/',
        elementMeta: makeMeta({ dataTestId: 'token' }),
      }),
    ];

    const code = exportGuideAsPlaywright(makeGuide(), steps);
    expect(code).toContain(
      "await test.step('Open dashboard', async () => {\n    await page.goto('https://app.example.com/');\n  });",
    );
    expect(code).toContain("await page.getByPlaceholder('Email').fill('ana@acme.com');");
    expect(code).toContain("await page.keyboard.press('Control+S');");
    expect(code).toContain("await page.keyboard.press('Meta+K');");
    expect(code).toContain("await page.getByTestId('row-1').click({ button: 'right' });");
    expect(code).toContain("await page.getByTestId('token').focus();");
    expect(code).toContain("await page.keyboard.press('ControlOrMeta+c');");
  });
});
