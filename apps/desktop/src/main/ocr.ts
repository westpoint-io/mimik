import { execFile } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { OcrTextBox } from '@mimik/core/blur/ocr-redact';

export type { OcrTextBox };

const OCR_TIMEOUT_MS = 15_000;
const OCR_MAX_BUFFER = 10 * 1024 * 1024;

const WINRT_OCR_SCRIPT = `
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
  $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation\`1'
})[0]
function Await($WinRtTask, $ResultType) {
  $asTask = $asTaskGeneric.MakeGenericMethod($ResultType)
  $netTask = $asTask.Invoke($null, @($WinRtTask))
  $netTask.Wait(-1) | Out-Null
  $netTask.Result
}
[Windows.Storage.Streams.IRandomAccessStream, Windows.Storage.Streams, ContentType=WindowsRuntime] | Out-Null
[Windows.Graphics.Imaging.BitmapDecoder, Windows.Graphics.Imaging, ContentType=WindowsRuntime] | Out-Null
[Windows.Graphics.Imaging.BitmapPixelFormat, Windows.Graphics.Imaging, ContentType=WindowsRuntime] | Out-Null
[Windows.Graphics.Imaging.BitmapAlphaMode, Windows.Graphics.Imaging, ContentType=WindowsRuntime] | Out-Null
[Windows.Graphics.Imaging.SoftwareBitmap, Windows.Graphics.Imaging, ContentType=WindowsRuntime] | Out-Null
[Windows.Media.Ocr.OcrEngine, Windows.Media.Ocr, ContentType=WindowsRuntime] | Out-Null
[Windows.Media.Ocr.OcrResult, Windows.Media.Ocr, ContentType=WindowsRuntime] | Out-Null

$path = $env:MIMIK_OCR_IMAGE_PATH
if ([string]::IsNullOrWhiteSpace($path)) {
  Write-Output '{"items":[]}'
  exit 0
}
$fs = [System.IO.File]::OpenRead($path)
try {
  $ras = [System.IO.WindowsRuntimeStreamExtensions]::AsRandomAccessStream($fs)
  try {
    $decoder = Await ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($ras)) ([Windows.Graphics.Imaging.BitmapDecoder])
    $sbmp = Await ($decoder.GetSoftwareBitmapAsync([Windows.Graphics.Imaging.BitmapPixelFormat]::Bgra8, [Windows.Graphics.Imaging.BitmapAlphaMode]::Premultiplied)) ([Windows.Graphics.Imaging.SoftwareBitmap])
    try {
      $engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages()
      if ($null -eq $engine) {
        $lang = [Windows.Media.Ocr.OcrEngine]::AvailableRecognizerLanguages | Select-Object -First 1
        if ($null -ne $lang) {
          $engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromLanguage($lang)
        }
      }
      if ($null -eq $engine) {
        Write-Output '{"items":[]}'
        exit 0
      }
      $result = Await ($engine.RecognizeAsync($sbmp)) ([Windows.Media.Ocr.OcrResult])
    } finally {
      $sbmp.Dispose()
    }
  } finally {
    $ras.Dispose()
  }
} finally {
  $fs.Dispose()
}

$lines = @()
foreach ($line in $result.Lines) {
  $minX = [double]::PositiveInfinity
  $minY = [double]::PositiveInfinity
  $maxX = [double]::NegativeInfinity
  $maxY = [double]::NegativeInfinity
  $wordCount = 0
  foreach ($w in $line.Words) {
    $r = $w.BoundingRect
    if ($r.X -lt $minX) { $minX = $r.X }
    if ($r.Y -lt $minY) { $minY = $r.Y }
    if (($r.X + $r.Width) -gt $maxX) { $maxX = $r.X + $r.Width }
    if (($r.Y + $r.Height) -gt $maxY) { $maxY = $r.Y + $r.Height }
    $wordCount += 1
  }
  if ($wordCount -gt 0) {
    $lines += @{
      text = $line.Text
      bbox = @{
        x = $minX
        y = $minY
        width = ($maxX - $minX)
        height = ($maxY - $minY)
      }
    }
  }
}
ConvertTo-Json -InputObject @{ items = @($lines) } -Depth 5 -Compress
`;

const ENCODED_SCRIPT = Buffer.from(WINRT_OCR_SCRIPT, 'utf16le').toString('base64');

function isFiniteBbox(value: unknown): value is OcrTextBox['bbox'] {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.x === 'number' &&
    Number.isFinite(candidate.x) &&
    typeof candidate.y === 'number' &&
    Number.isFinite(candidate.y) &&
    typeof candidate.width === 'number' &&
    Number.isFinite(candidate.width) &&
    typeof candidate.height === 'number' &&
    Number.isFinite(candidate.height)
  );
}

function parseOcrOutput(stdout: string): OcrTextBox[] {
  const trimmed = stdout.trim();
  if (!trimmed) return [];
  const parsed = JSON.parse(trimmed) as unknown;
  const rawItems = Array.isArray(parsed)
    ? parsed
    : parsed && typeof parsed === 'object' && Array.isArray((parsed as { items?: unknown }).items)
      ? (parsed as { items: unknown[] }).items
      : [];

  const boxes: OcrTextBox[] = [];
  for (const item of rawItems) {
    if (!item || typeof item !== 'object') continue;
    const candidate = item as Record<string, unknown>;
    if (typeof candidate.text !== 'string' || !isFiniteBbox(candidate.bbox)) continue;
    boxes.push({
      text: candidate.text,
      bbox: {
        x: candidate.bbox.x,
        y: candidate.bbox.y,
        width: candidate.bbox.width,
        height: candidate.bbox.height,
      },
    });
  }
  return boxes;
}

function runWinRtOcr(imagePath: string): Promise<string> {
  return new Promise((resolve, reject) => {
    execFile(
      'powershell.exe',
      ['-NoProfile', '-NonInteractive', '-EncodedCommand', ENCODED_SCRIPT],
      {
        encoding: 'utf8',
        timeout: OCR_TIMEOUT_MS,
        maxBuffer: OCR_MAX_BUFFER,
        windowsHide: true,
        env: { ...process.env, MIMIK_OCR_IMAGE_PATH: imagePath },
      },
      (error, stdout) => {
        if (error) reject(error);
        else resolve(stdout);
      },
    );
  });
}

export async function recognizeScreenshotText(pngBytes: Uint8Array): Promise<OcrTextBox[]> {
  if (process.platform !== 'win32' || pngBytes.byteLength === 0) return [];
  const tempPath = join(tmpdir(), `mimik-ocr-${randomUUID()}.png`);
  try {
    await writeFile(tempPath, pngBytes);
    const stdout = await runWinRtOcr(tempPath);
    return parseOcrOutput(stdout);
  } catch {
    return [];
  } finally {
    await rm(tempPath, { force: true }).catch(() => undefined);
  }
}
