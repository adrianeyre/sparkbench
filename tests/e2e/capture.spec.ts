import { readFile } from 'node:fs/promises';

import { expect, test, type Page } from '@playwright/test';

import { ledCircuit, load, openWithHooks } from './circuits';
import {
  blinker,
  EXPECTED_PERIOD_S,
  loadParts,
  SOFTWARE_WEBGPU,
  softwareRendering,
  softwareWebGPU,
} from './helpers';
import { GIF_LIMITS, palette } from '../../src/ui/capture/gif';
import { decodeGif } from '../../src/ui/capture/gif-decode.testing';

/** #111: screenshot (PNG) and GIF export, all in the browser. */

const canvasSize = (page: Page) =>
  page.evaluate(() => {
    const canvas = document.querySelector<HTMLCanvasElement>('canvas.bench-canvas')!;
    return { width: canvas.width, height: canvas.height };
  });

/** Frame count, total delay (hundredths of a second) and size of a GIF file. */
function gifInfo(gif: Buffer) {
  expect(gif.subarray(0, 6).toString('latin1')).toBe('GIF89a');
  const width = gif.readUInt16LE(6);
  const height = gif.readUInt16LE(8);
  let p = 13 + (gif[10]! & 0x80 ? 3 * 2 ** ((gif[10]! & 7) + 1) : 0);
  let frames = 0;
  let delay = 0;
  const skipBlocks = () => {
    for (let n = gif[p++]!; n !== 0; n = gif[p++]!) p += n;
  };
  while (gif[p] !== 0x3b) {
    const kind = gif[p++];
    if (kind === 0x21) {
      if (gif[p] === 0xf9) delay += gif.readUInt16LE(p + 3);
      p++;
      skipBlocks();
    } else if (kind === 0x2c) {
      frames++;
      p += 9;
      p++; // LZW minimum code size
      skipBlocks();
    } else throw new Error(`Unexpected GIF block ${kind}`);
  }
  return { width, height, frames, delay, bytes: gif.length };
}

test.describe('Screenshot and GIF export (#111)', () => {
  test('Save picture downloads a PNG matching the canvas size', async ({ page }) => {
    // Slow to draw, read back and encode on a software renderer.
    test.setTimeout(240_000);
    await openWithHooks(page);
    test.skip(await softwareWebGPU(page), SOFTWARE_WEBGPU);
    await load(page, ledCircuit());
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Save picture' }).click();
    const file = await download;
    expect(file.suggestedFilename()).toMatch(/^sparkbench-\d{4}-\d{2}-\d{2}-\d{6}\.png$/);
    const png = await readFile((await file.path())!);
    expect(png.subarray(1, 4).toString('latin1')).toBe('PNG');
    const size = await canvasSize(page);
    expect({ width: png.readUInt32BE(16), height: png.readUInt32BE(20) }).toEqual(size);
    await expect(page.getByTestId('capture-status')).toHaveText('Picture saved.');
  });

  test('GIF capture of a Run is capped at the documented duration and file size', async ({
    page,
  }) => {
    test.setTimeout(60_000);
    await openWithHooks(page);
    test.skip(
      await softwareRendering(page),
      'A GIF of a Run needs the Bench drawn in real time (a GPU)',
    );
    await load(page, ledCircuit());
    const button = page.getByRole('button', { name: /^Record GIF/ });
    await expect(button).toHaveAttribute(
      'data-tooltip',
      /up to 5 seconds of the Run, at most 8 MB/,
    );
    const download = page.waitForEvent('download', { timeout: 30_000 });
    await button.click();
    // Recording starts the Run.
    await expect(page.getByTestId('run-state')).toContainText('Running');
    await expect(page.getByRole('button', { name: /^Stop recording/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    // Left alone, it stops itself at the limit.
    const file = await download;
    expect(file.suggestedFilename()).toMatch(/^sparkbench-\d{4}-\d{2}-\d{2}-\d{6}\.gif$/);
    const info = gifInfo(await readFile((await file.path())!));
    expect(info.frames).toBeGreaterThan(5);
    expect(info.frames).toBeLessThanOrEqual(GIF_LIMITS.maxSeconds * GIF_LIMITS.fps);
    expect(info.delay).toBeLessThanOrEqual(GIF_LIMITS.maxSeconds * 100);
    expect(info.bytes).toBeLessThanOrEqual(GIF_LIMITS.maxBytes);
    expect(info.width).toBeLessThanOrEqual(GIF_LIMITS.maxWidth);
    const size = await canvasSize(page);
    expect(Math.abs(info.width / info.height - size.width / size.height)).toBeLessThan(0.05);
    await expect(page.getByTestId('capture-status')).toHaveText('GIF saved.');
    await expect(page.getByRole('button', { name: /^Record GIF/ })).toBeVisible();
  });

  test('a GIF recording can be stopped early', async ({ page }) => {
    await openWithHooks(page);
    test.skip(
      await softwareRendering(page),
      'A GIF of a Run needs the Bench drawn in real time (a GPU)',
    );
    await load(page, ledCircuit());
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: /^Record GIF/ }).click();
    await page.waitForTimeout(800);
    await page.getByRole('button', { name: /^Stop recording/ }).click();
    const info = gifInfo(await readFile((await (await download).path())!));
    expect(info.delay).toBeLessThan(400);
    expect(info.frames).toBeGreaterThan(1);
  });

  test('a GIF of a 555 blinker shows its LED blinking', async ({ page }) => {
    test.setTimeout(60_000);
    await openWithHooks(page);
    test.skip(
      await softwareRendering(page),
      'A GIF of a Run needs the Bench drawn in real time (a GPU)',
    );
    await loadParts(page, blinker());
    // Close in on the LED so it is a good part of each frame.
    await page.evaluate(() => {
      const led = window.__sparkbench!.connectionPointWorldPosition({
        type: 'hole',
        boardId: 'bb',
        holeId: 'c39',
      })!;
      window.__sparkbench!.setCamera({ target: led, azimuth: 0, polar: 0.6, distance: 70 });
    });
    const download = page.waitForEvent('download', { timeout: 30_000 });
    await page.getByRole('button', { name: /^Record GIF/ }).click();
    const gif = decodeGif(new Uint8Array(await readFile((await (await download).path())!)));

    // Count the bright yellow pixels (the lit LED) in each frame.
    const colours = palette();
    const lit = gif.frames.map(
      (frame) =>
        frame.indices.filter(
          (i) => colours[i * 3]! >= 200 && colours[i * 3 + 1]! >= 170 && colours[i * 3 + 2]! <= 110,
        ).length,
    );
    // The LED is lit in some frames and dark in others: at least two full blinks in 5 s.
    const threshold = (Math.min(...lit) + Math.max(...lit)) / 2;
    expect(Math.max(...lit)).toBeGreaterThan(Math.min(...lit) * 1.5);
    const on = lit.map((n) => n > threshold);
    const changes = on.filter((x, i) => i > 0 && x !== on[i - 1]).length;
    expect(changes, `lit pixels per frame: ${lit.join(', ')}`).toBeGreaterThanOrEqual(4);
    // …at about the 555's rate: a full blink takes ln2·(R1 + 2R2)·C ≈ 1.46 s.
    const firstChange = on.findIndex((x, i) => i > 0 && x !== on[i - 1]);
    const lastChange = on.findLastIndex((x, i) => i > 0 && x !== on[i - 1]);
    // Time from the GIF's own frame delays (hundredths of a second).
    const seconds =
      gif.frames.slice(firstChange, lastChange).reduce((t, frame) => t + frame.delay, 0) / 100;
    const blink = (seconds / (changes - 1)) * 2;
    expect(blink).toBeGreaterThan(EXPECTED_PERIOD_S * 0.7);
    expect(blink).toBeLessThan(EXPECTED_PERIOD_S * 1.3);
  });
});
