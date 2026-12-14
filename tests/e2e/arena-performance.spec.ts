import { expect, test, type Page } from '@playwright/test';
import { openWithHooks, pressRun } from './circuits';
import { drawnRobot, openRobotTemplate, showArena, waitUntilDriving } from './arena-helpers';

/**
 * The Arena's frame rate (#208): "at least 30 fps on a mid-range phone at
 * medium Quality". A real phone can't be driven from here, so this measures a
 * phone-sized view (Pixel 7: 412 × 915 CSS px at 2.625 device pixels, drawn at
 * medium's 1.5) with the CPU slowed 4× (Chrome's "mid-tier mobile" setting),
 * while the robot drives under the chase camera, drawing every frame.
 *
 * As in quality.spec.ts (ADR-0044): with a real GPU (`SPARKBENCH_REAL_GPU=1`,
 * macOS Metal flags) the spec asserts ≥ 30 fps; CI's software renderer
 * (SwiftShader) on a shared machine gets a frame-time budget that only catches
 * an order-of-magnitude regression. Each run attaches its numbers to the report.
 */
const REAL_GPU = process.env.SPARKBENCH_REAL_GPU === '1';
/** Forces software rendering (SwiftShader), as on a CI runner with no GPU. */
const SOFTWARE = process.env.SPARKBENCH_SOFTWARE_GPU === '1';
const CI_FRAME_BUDGET_MS = 150;

if (SOFTWARE)
  test.use({
    launchOptions: {
      args: ['--use-angle=swiftshader', '--use-gl=angle', '--disable-gpu', '--mute-audio'],
    },
  });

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

test.use({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.625 });
test.setTimeout(120_000);

/** Median frame interval (ms) and frames actually drawn per second, over `ms`. */
async function measure(page: Page, ms: number): Promise<{ median: number; drawn: number }> {
  return page.evaluate(async (span) => {
    const hooks = window.__sparkbenchArena!;
    const times: number[] = [];
    const first = hooks.frames().renders;
    const begin = performance.now();
    let last = begin;
    while (performance.now() < begin + span) {
      await new Promise((r) => requestAnimationFrame(r));
      const now = performance.now();
      times.push(now - last);
      last = now;
    }
    const drawn = ((hooks.frames().renders - first) * 1000) / (performance.now() - begin);
    times.sort((a, b) => a - b);
    return { median: times[Math.floor(times.length / 2)]!, drawn };
  }, ms);
}

test('[e2e] the Arena draws at least 30 fps at medium Quality on a phone-sized view', async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem('sparkbench.quality', 'medium'));
  await openWithHooks(page);
  await openRobotTemplate(page);
  await showArena(page);
  expect(await page.evaluate(() => window.__sparkbenchArena!.quality())).toBe('medium');
  await page.getByTestId('arena-camera-chase').click();
  const start = (await drawnRobot(page))!;
  await pressRun(page);
  await waitUntilDriving(page, start);

  // The robot may stop (or the Run end) while measuring: draw every frame regardless.
  await page.evaluate(() => window.__sparkbenchArena!.alwaysRender(true));
  const free = await measure(page, 3000);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const throttled = await measure(page, 3000);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });

  const backend = await page.evaluate(() => window.__sparkbenchArena!.backend());
  const report = (label: string, r: { median: number; drawn: number }) =>
    `${label}: median frame ${r.median.toFixed(1)} ms (${(1000 / r.median).toFixed(0)} fps), ${r.drawn.toFixed(0)} frames drawn per second`;
  const summary = [
    `${REAL_GPU ? 'real GPU (Metal)' : SOFTWARE ? 'forced software (SwiftShader)' : 'default Playwright flags'}, ${backend}, medium Quality, 412×915 @2.625`,
    report('CPU unthrottled', free),
    report('CPU slowed 4×', throttled),
  ].join('\n');
  test.info().annotations.push({ type: 'arena fps', description: summary });
  console.log(summary);

  if (REAL_GPU) {
    expect(1000 / throttled.median).toBeGreaterThanOrEqual(30);
    expect(throttled.drawn).toBeGreaterThanOrEqual(30);
  } else expect(free.median).toBeLessThan(CI_FRAME_BUDGET_MS);
});
