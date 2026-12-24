import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { strToU8, zipSync } from 'fflate';

export const SCREENSHOT_BYTES = new Uint8Array([137, 80, 78, 71, 1, 2, 3]);
export const SECRET = 'typed-secret-should-never-leak';

function passwordManifest() {
  return {
    version: 1,
    exportedAt: 1_700_000_000_000,
    guide: {
      title: 'Reset a password',
      description: 'How to reset a forgotten password',
      createdAt: 1_699_000_000_000,
    },
    sourceDomain: 'app.example.com',
    redacted: { screenshots: true, inputValues: false, urls: 'path' },
    steps: [
      {
        id: 'block-1',
        index: 0,
        description: 'Before you start',
        action: 'click',
        url: '',
        timestamp: 1,
        blockType: 'heading',
      },
      {
        id: 'step-1',
        index: 1,
        description: 'Click the Reset button',
        action: 'click',
        url: 'https://app.example.com/reset',
        timestamp: 2,
        inputValue: SECRET,
        elementMeta: {
          tag: 'button',
          cssSelector: '#reset-submit',
          textContent: 'Reset password now',
          ariaLabel: 'Reset password',
          label: null,
          placeholder: null,
          altText: null,
          name: 'reset',
          role: 'button',
          href: null,
          inputType: null,
          dataTestId: 'reset-button',
          rect: { x: 10, y: 20, width: 120, height: 40 },
          devicePixelRatio: 2,
        },
      },
      {
        id: 'step-2',
        index: 2,
        description: 'Type the new password',
        action: 'type',
        url: 'https://app.example.com/reset',
        timestamp: 3,
        inputValue: SECRET,
      },
      {
        id: 'block-2',
        index: 3,
        description: 'Check your inbox for the confirmation email.',
        action: 'click',
        url: '',
        timestamp: 4,
        blockType: 'callout',
        calloutVariant: 'warning',
      },
    ],
    screenshots: [
      { id: 'ss-1', stepId: 'step-1', file: 'screenshots/ss-1.webp', mimeType: 'image/webp', width: 800, height: 600 },
      { id: 'ss-2', stepId: 'step-2', file: 'screenshots/ss-2.webp', mimeType: 'image/webp', width: 800, height: 600 },
    ],
  };
}

function onboardingManifest() {
  return {
    version: 1,
    exportedAt: 1_700_000_100_000,
    guide: { title: 'Onboard a teammate', createdAt: 1_699_000_100_000 },
    sourceDomain: null,
    redacted: { screenshots: false, inputValues: true, urls: 'path' },
    steps: [{ id: 'step-1', index: 0, description: 'Invite the teammate', action: 'click', url: '', timestamp: 1 }],
    screenshots: [],
  };
}

export async function makeGuidesDir(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'mimik-mcp-'));
  await writeFile(
    join(dir, 'password-reset.mimik'),
    zipSync({
      'manifest.json': strToU8(JSON.stringify(passwordManifest())),
      'README.md': strToU8('# Reset a password'),
      'screenshots/ss-1.webp': SCREENSHOT_BYTES,
      'screenshots/ss-2.webp': SCREENSHOT_BYTES,
    }),
  );
  await mkdir(join(dir, 'team'));
  await writeFile(
    join(dir, 'team', 'onboarding.mimik'),
    zipSync({ 'manifest.json': strToU8(JSON.stringify(onboardingManifest())) }),
  );
  await writeFile(join(dir, 'broken.mimik'), new Uint8Array([1, 2, 3]));
  await writeFile(join(dir, 'notes.txt'), 'not a guide');
  return dir;
}
