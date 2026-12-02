import { existsSync, readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';

const { execFileMock, actualExecFile } = vi.hoisted(() => ({
  execFileMock: vi.fn(),
  actualExecFile: { fn: null as typeof import('node:child_process').execFile | null },
}));

vi.mock('node:child_process', async () => {
  const actual = await vi.importActual<typeof import('node:child_process')>('node:child_process');
  actualExecFile.fn = actual.execFile;
  return {
    ...actual,
    execFile: (...args: unknown[]) => execFileMock(...args),
  };
});

import { recognizeScreenshotText } from './ocr';

const SAMPLE_PNG = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13]);

afterEach(() => {
  vi.unstubAllGlobals();
  execFileMock.mockReset();
});

describe('recognizeScreenshotText', () => {
  it('returns empty array for empty bytes without spawning powershell', async () => {
    const result = await recognizeScreenshotText(new Uint8Array(0));
    expect(result).toEqual([]);
    expect(execFileMock).not.toHaveBeenCalled();
  });

  it('returns empty array on unsupported platforms', async () => {
    const originalPlatform = process.platform;
    Object.defineProperty(process, 'platform', { value: 'darwin', configurable: true });
    try {
      const result = await recognizeScreenshotText(SAMPLE_PNG);
      expect(result).toEqual([]);
      expect(execFileMock).not.toHaveBeenCalled();
    } finally {
      Object.defineProperty(process, 'platform', { value: originalPlatform, configurable: true });
    }
  });

  it('parses lines and bounding boxes from WinRT OCR JSON and deletes the temp png file', async () => {
    const originalPlatform = process.platform;
    Object.defineProperty(process, 'platform', { value: 'win32', configurable: true });
    let capturedPath = '';
    let fileExistedDuringRun = false;
    let fileBytesDuringRun: Uint8Array | null = null;

    execFileMock.mockImplementation((file, args, options, callback) => {
      expect(file).toBe('powershell.exe');
      expect(args).toContain('-EncodedCommand');
      capturedPath = options.env.MIMIK_OCR_IMAGE_PATH;
      fileExistedDuringRun = existsSync(capturedPath);
      fileBytesDuringRun = new Uint8Array(readFileSync(capturedPath));
      callback(
        null,
        JSON.stringify({
          items: [
            {
              text: 'Email: alice@example.com',
              bbox: { x: 10, y: 20, width: 220, height: 24 },
            },
            { text: 'bad', bbox: { x: 'NaN', y: 0, width: 10, height: 10 } },
          ],
        }),
      );
    });

    try {
      const result = await recognizeScreenshotText(SAMPLE_PNG);
      expect(fileExistedDuringRun).toBe(true);
      expect(capturedPath.endsWith('.png')).toBe(true);
      expect(fileBytesDuringRun).toEqual(SAMPLE_PNG);
      expect(existsSync(capturedPath)).toBe(false);
      expect(result).toEqual([
        {
          text: 'Email: alice@example.com',
          bbox: { x: 10, y: 20, width: 220, height: 24 },
        },
      ]);
    } finally {
      Object.defineProperty(process, 'platform', { value: originalPlatform, configurable: true });
    }
  });

  it('returns empty array and cleans up temp file on powershell failure or malformed JSON', async () => {
    const originalPlatform = process.platform;
    Object.defineProperty(process, 'platform', { value: 'win32', configurable: true });
    const capturedPaths: string[] = [];

    execFileMock.mockImplementationOnce((_file, _args, options, callback) => {
      capturedPaths.push(options.env.MIMIK_OCR_IMAGE_PATH);
      callback(new Error('powershell failed'), '');
    });
    execFileMock.mockImplementationOnce((_file, _args, options, callback) => {
      capturedPaths.push(options.env.MIMIK_OCR_IMAGE_PATH);
      callback(null, '{not json');
    });

    try {
      await expect(recognizeScreenshotText(SAMPLE_PNG)).resolves.toEqual([]);
      await expect(recognizeScreenshotText(SAMPLE_PNG)).resolves.toEqual([]);
      expect(capturedPaths).toHaveLength(2);
      for (const path of capturedPaths) expect(existsSync(path)).toBe(false);
    } finally {
      Object.defineProperty(process, 'platform', { value: originalPlatform, configurable: true });
    }
  });

  it.skipIf(process.platform !== 'win32')('runs WinRT OCR end-to-end on Windows', async () => {
    const pngBase64 = await new Promise<string>((resolve, reject) => {
      const script = `
Add-Type -AssemblyName System.Drawing
$bmp = New-Object System.Drawing.Bitmap 360, 90
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.Clear([System.Drawing.Color]::White)
$font = New-Object System.Drawing.Font("Arial", 22)
$g.DrawString("hello@mimik.test", $font, [System.Drawing.Brushes]::Black, 16, 24)
$g.Dispose()
$ms = New-Object System.IO.MemoryStream
$bmp.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png)
$bmp.Dispose()
[Convert]::ToBase64String($ms.ToArray())
$ms.Dispose()
`;
      const encoded = Buffer.from(script, 'utf16le').toString('base64');
      actualExecFile.fn!(
        'powershell.exe',
        ['-NoProfile', '-NonInteractive', '-EncodedCommand', encoded],
        { encoding: 'utf8', windowsHide: true },
        (error, stdout) => {
          if (error) reject(error);
          else resolve(stdout.trim());
        },
      );
    });

    execFileMock.mockImplementation((...args: unknown[]) =>
      (actualExecFile.fn as (...a: unknown[]) => unknown)(...args),
    );

    const boxes = await recognizeScreenshotText(new Uint8Array(Buffer.from(pngBase64, 'base64')));
    expect(boxes.length).toBeGreaterThan(0);
    expect(
      boxes
        .map((b) => b.text)
        .join(' ')
        .toLowerCase(),
    ).toContain('hello@mimik.test');
    expect(boxes[0]!.bbox.width).toBeGreaterThan(0);
    expect(boxes[0]!.bbox.height).toBeGreaterThan(0);
  });
});
