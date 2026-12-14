import { expect, test, type Page } from '@playwright/test';
import { waitForBenchSettled } from './helpers';

import './circuits'; // Declares window.__sparkbenchSim.

/** Opens the app with the test hooks. */
async function open(page: Page) {
  await page.goto('/?test-hooks');
  await page.waitForFunction(() => window.__sparkbenchSim !== undefined);
  // Start the Run once the first scene build is done: under software rendering in emulated
  // mobile browsers that build (and the auto-save restore beside it) holds the main thread
  // for seconds, which would eat the time these tests allow the Run to advance.
  await waitForBenchSettled(page);
}

async function simulatedTime(page: Page): Promise<number> {
  const text = (await page.getByTestId('simulated-time').textContent()) ?? '';
  return Number(/([\d.]+) s/.exec(text)?.[1] ?? NaN);
}

test.describe('solver worker', () => {
  test('during a Run of the RC circuit, the main thread keeps at least 55 fps', async ({
    page,
    browserName,
  }, testInfo) => {
    // Frame rate is measured on desktop Chromium, like the other Bench performance checks.
    test.skip(
      browserName !== 'chromium' || testInfo.project.name !== 'chromium',
      'Frame rate is measured in desktop Chromium',
    );
    await open(page);
    await page.evaluate(() => window.__sparkbenchSim!.run('rc'));
    await expect.poll(() => simulatedTime(page), { timeout: 15_000 }).toBeGreaterThan(0.2);

    // Count animation frames on the main thread over two seconds of the Run.
    const fps = await page.evaluate(
      () =>
        new Promise<number>((resolve) => {
          let frames = 0;
          const start = performance.now();
          const frame = (now: number) => {
            frames += 1;
            if (now - start < 2000) requestAnimationFrame(frame);
            else resolve((frames * 1000) / (now - start));
          };
          requestAnimationFrame(frame);
        }),
    );
    expect(fps).toBeGreaterThanOrEqual(55);
    expect(await simulatedTime(page)).toBeGreaterThan(1.5);
  });

  test('with an artificially slowed solver, "running at N×" appears, and disappears when it recovers', async ({
    page,
  }) => {
    await open(page);
    await page.evaluate(() => window.__sparkbenchSim!.run('rc'));
    await expect.poll(() => simulatedTime(page), { timeout: 15_000 }).toBeGreaterThan(0.1);
    const indicator = page.getByTestId('running-slow');
    await expect(indicator).toBeEmpty();

    await page.evaluate(() => window.__sparkbenchSim!.slowdown(20));
    await expect(indicator).toContainText(/Running at 0\.\d+×/, { timeout: 10_000 });
    const before = await simulatedTime(page);
    await expect.poll(() => simulatedTime(page), { timeout: 15_000 }).toBeGreaterThan(before); // Still advancing, just slower.

    await page.evaluate(() => window.__sparkbenchSim!.slowdown(0));
    await expect(indicator).toBeEmpty({ timeout: 10_000 });
  });
});

test.describe('faults', () => {
  test('the Fault panel lists a Fault with its explanation and fix during a Run', async ({
    page,
  }) => {
    await open(page);
    await page.evaluate(() => window.__sparkbenchSim!.run('ledNoResistor'));
    const panel = page.getByTestId('fault-panel');
    const fault = panel.getByTestId('fault').first();
    await expect(fault).toContainText('Damaged: LED has been damaged', { timeout: 10_000 });
    await expect(fault).toContainText(
      /About [\d.]+ A is flowing through this LED; LEDs are designed for about 20 mA\./,
    );
    await expect(fault).toContainText('Add a resistor of at least 390 Ω in series with the LED.');
  });
});
