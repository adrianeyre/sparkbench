import { expect, test, type Page } from '@playwright/test';
import { openWithHooks, pressRun } from './circuits';

/**
 * A colour TFT redrawn in full 20 times a second keeps the Bench at its usual
 * frame rate on medium Quality (#231). The 2.4" TFT (240 × 320) is filled with
 * a new colour every 50 ms, so its texture changes 20 times a second; the
 * Bench's frame interval is measured while it runs, and with the same Circuit
 * stopped.
 *
 * As in arena-performance.spec.ts: with a real GPU (`SPARKBENCH_REAL_GPU=1`)
 * the spec asserts the redraw costs no more than a fifth on the frame time;
 * the default and software renderers only get a budget that catches an
 * order-of-magnitude regression. Each run attaches its numbers to the report.
 */
const REAL_GPU = process.env.SPARKBENCH_REAL_GPU === '1';
const CI_FRAME_BUDGET_MS = 150;

if (REAL_GPU)
  test.use({
    launchOptions: {
      args: [
        '--enable-unsafe-webgpu',
        '--use-angle=metal',
        '--enable-gpu',
        '--ignore-gpu-blocklist',
        '--mute-audio',
      ],
    },
  });

test.use({ viewport: { width: 1280, height: 860 } });
test.setTimeout(120_000);

const REDRAW = `#include <SPI.h>
#include <Adafruit_GFX.h>
#include <Adafruit_ILI9341.h>

Adafruit_ILI9341 tft(10, 9, 8);
int n = 0;

void setup() {
  tft.begin();
}

void loop() {
  // The whole screen, a new colour each time: 20 full redraws a second.
  tft.fillScreen(n % 2 == 0 ? ILI9341_RED : ILI9341_BLUE);
  n++;
  delay(50);
}
`;

/** Median frame interval (ms) and frames the Bench drew per second, over `ms`. */
async function measure(page: Page, ms: number): Promise<{ median: number; drawn: number }> {
  return page.evaluate(async (span) => {
    const hooks = window.__sparkbench!;
    const times: number[] = [];
    const first = hooks.frameCount();
    const begin = performance.now();
    let last = begin;
    while (performance.now() < begin + span) {
      await new Promise((r) => requestAnimationFrame(r));
      const now = performance.now();
      times.push(now - last);
      last = now;
    }
    const drawn = ((hooks.frameCount() - first) * 1000) / (performance.now() - begin);
    times.sort((a, b) => a - b);
    return { median: times[Math.floor(times.length / 2)]!, drawn };
  }, ms);
}

test('[e2e] a TFT redrawn in full at 20 fps keeps the Bench frame rate on medium Quality', async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem('sparkbench.quality', 'medium'));
  await openWithHooks(page);
  expect((await page.evaluate(() => window.__sparkbench!.quality())).level).toBe('medium');
  await page.getByTestId('templates-button').click();
  const dialog = page.getByTestId('templates-dialog');
  await dialog.getByTestId('templates-search').fill('touch paint');
  await dialog.locator('li[data-template="tft-ili9341-touch"]').getByRole('button').click();
  await expect(dialog).toBeHidden();

  // The same build, with the redraw Program on its board.
  const circuit = await page.evaluate(() => window.__sparkbench!.circuit());
  const board = circuit.components.find((c) => c.definitionId === 'microcontroller')!;
  await page.evaluate(
    ([c, id, program]) =>
      window.__sparkbenchSim!.load({
        ...c,
        components: c.components.map((x) => (x.id === id ? { ...x, program } : x)),
      } as never),
    [circuit, board.id, REDRAW] as const,
  );

  const idle = await measure(page, 3000);
  await pressRun(page);
  await expect
    .poll(() => page.evaluate(() => window.__sparkbench!.screenShown('tft')), { timeout: 15_000 })
    .not.toBe('');
  // Count the screen's changes while measuring: about 20 a second.
  const changes = page.evaluate(async () => {
    const hooks = window.__sparkbench!;
    let seen = hooks.screenShown('tft');
    let count = 0;
    const end = performance.now() + 3000;
    while (performance.now() < end) {
      await new Promise((r) => requestAnimationFrame(r));
      const now = hooks.screenShown('tft');
      if (now !== seen) count++;
      seen = now;
    }
    return count / 3;
  });
  const running = await measure(page, 3000);
  const perSecond = await changes;

  const report = (label: string, r: { median: number; drawn: number }) =>
    `${label}: median frame ${r.median.toFixed(1)} ms (${(1000 / r.median).toFixed(0)} fps), ${r.drawn.toFixed(0)} frames drawn per second`;
  const summary = [
    `${REAL_GPU ? 'real GPU (Metal)' : 'default Playwright flags'}, medium Quality, 1280×860`,
    report('stopped', idle),
    report('TFT redrawn in full 20×/s', running),
    `screen changes seen: ${perSecond.toFixed(1)} per second`,
  ].join('\n');
  test.info().annotations.push({ type: 'tft fps', description: summary });
  console.log(summary);

  expect(perSecond).toBeGreaterThan(10);
  if (REAL_GPU) expect(running.median).toBeLessThanOrEqual(idle.median * 1.2 + 1);
  else expect(running.median).toBeLessThan(CI_FRAME_BUDGET_MS);
});
