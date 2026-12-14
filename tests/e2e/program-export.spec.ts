import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import { openWithHooks, selectInList } from './circuits';
import { choose, componentIn, loadParts } from './helpers';

/**
 * Copy and Download a Program as an `.ino` file with a pin comment (#190).
 */

const NEAR = ['D13', '3V3', '', 'A0', 'A1', 'A2', 'A3', 'A4', 'A5', '', '', '5V', '', 'GND', 'VIN'];

/** Opens the Blink example: the Board with a 220 Ω resistor and an LED on D13. */
async function openBlink(page: Page): Promise<void> {
  await openWithHooks(page);
  const pins: Record<string, string> = {};
  NEAR.forEach((p, i) => p && (pins[p] = `d${10 + i}`));
  await loadParts(page, { components: [componentIn('mcu', 'microcontroller', pins)] });
  await selectInList(page, 'mcu');
  await choose(page.getByTestId('code-example-select'), 'blink');
  await page.getByTestId('code-example-open').click();
  await expect(page.getByTestId('code-panel')).toBeVisible();
}

const programNow = (page: Page) =>
  page.evaluate(
    () =>
      // A one-file Program is its text (ADR-0083).
      (window.__sparkbench!.circuit().components.find((c) => c.id === 'mcu')?.program ??
        '') as string,
  );

/** The pin comment, then a blank line, then the Program exactly as written. */
function expectInoFile(text: string, program: string): void {
  const [comment, ...rest] = text.split('\n\n');
  expect(rest.join('\n\n')).toBe(program);
  const lines = comment!.split('\n');
  expect(lines.every((l) => l.startsWith('// '))).toBe(true);
  expect(lines).toContain('// D13 -> LED Anode (long leg) (through 220 Ω)');
}

test.describe('Copy and Download a Program (#190)', () => {
  test('[e2e] Download saves a .ino file whose body is the Program with the pin comment at the top', async ({
    page,
  }) => {
    await openBlink(page);
    const download = page.getByTestId('code-download');
    await expect(download).toHaveAccessibleName('Download the Program as sketch.ino');
    const [file] = await Promise.all([page.waitForEvent('download'), download.click()]);
    expect(file.suggestedFilename()).toBe('sketch.ino');
    const text = await readFile((await file.path())!, 'utf8');
    expectInoFile(text, await programNow(page));
  });

  test('[e2e] Copy puts the same text on the clipboard and says so in a toast', async ({
    page,
    context,
  }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await openBlink(page);
    await page.getByTestId('code-copy').click();
    await expect(page.getByTestId('toast').filter({ hasText: 'Program copied' })).toBeVisible();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expectInoFile(copied, await programNow(page));

    // The same text as the downloaded file.
    const [file] = await Promise.all([
      page.waitForEvent('download'),
      page.getByTestId('code-download').click(),
    ]);
    expect(await readFile((await file.path())!, 'utf8')).toBe(copied);
  });
});
