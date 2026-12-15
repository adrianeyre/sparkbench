import { readFile, writeFile } from 'node:fs/promises';

import { expect, test, type Page } from '@playwright/test';

import { CURRENT_VERSION } from '../../src/model/persistence/migrations';
import { waitForBenchSettled } from './helpers';

const fixturePath = new URL(
  '../../src/model/persistence/fixtures/v2/led-with-resistor.json',
  import.meta.url,
).pathname;

const components = (page: Page) => page.getByTestId('components').getByRole('listitem');

/** The Circuit summary lives in the Properties panel, a sheet on small screens: open it there. */
async function showCircuit(page: Page) {
  await waitForBenchSettled(page);
  const toggle = page.getByRole('button', { name: 'Properties', exact: true });
  if ((await toggle.isVisible()) && (await toggle.getAttribute('aria-expanded')) !== 'true') {
    await toggle.click();
  }
}

/** On a phone the Properties sheet covers the lower toolbars: close it before using them. */
async function closeSheet(page: Page) {
  const toggle = page.getByRole('button', { name: 'Properties', exact: true });
  if ((await toggle.isVisible()) && (await toggle.getAttribute('aria-expanded')) === 'true') {
    await toggle.click();
  }
}

/** Replace the clipboard so tests can read what Share copied, in every browser. */
async function captureClipboard(page: Page, { fail = false } = {}) {
  await page.addInitScript((shouldFail) => {
    const win = window as unknown as { copied?: string };
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: async (text: string) => {
          if (shouldFail) throw new DOMException('Denied', 'NotAllowedError');
          win.copied = text;
        },
      },
    });
  }, fail);
}

/**
 * Import a file using only the keyboard: Tab to the Import button and press Enter. It starts
 * from the Export button beside it: tabbing from the top of the page goes through every open
 * Parts drawer entry first, which takes minutes on a slow (software-rendered) browser.
 */
async function importWithKeyboard(page: Page, path: string, browserName: string) {
  const importButton = page.getByRole('button', { name: 'Import JSON' });
  // Start waiting before any key press: Playwright turns on file-chooser interception
  // asynchronously, and an immediate Enter can beat it while the Bench is busy rendering.
  const chooser = page.waitForEvent('filechooser');
  // Safari (WebKit) only tabs to buttons with Option+Tab by default.
  const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
  await page.getByRole('button', { name: 'Export JSON' }).focus();
  for (
    let i = 0;
    i < 5 && !(await importButton.evaluate((b) => b === document.activeElement));
    i++
  ) {
    await page.keyboard.press(tab);
  }
  await expect(importButton).toBeFocused();
  await page.keyboard.press('Enter');
  await (await chooser).setFiles(path);
}

async function exportJson(page: Page) {
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export JSON' }).click();
  const file = await download;
  expect(file.suggestedFilename()).toMatch(/^sparkbench-circuit-\d{4}-\d{2}-\d{2}\.json$/);
  return JSON.parse(await readFile(await file.path(), 'utf8'));
}

test.describe('JSON export and import', () => {
  test('import works keyboard-only and a single undo restores the previous Circuit', async ({
    page,
    browserName,
  }) => {
    await page.goto('/');
    await showCircuit(page);
    await expect(page.getByText('No components on the bench yet.')).toBeVisible();
    const undo = page.getByRole('button', { name: /^Undo/ });
    await expect(undo).toBeDisabled();

    await importWithKeyboard(page, fixturePath, browserName);
    await expect(page.getByTestId('status')).toHaveText(/Circuit imported/);
    await expect(components(page)).toHaveCount(3);
    await expect(page.getByTestId('wire-count')).toHaveText('2 wires');

    await expect(page.getByRole('button', { name: 'Undo import circuit' })).toBeEnabled();
    await page.getByRole('button', { name: 'Undo import circuit' }).click();
    await expect(page.getByText('No components on the bench yet.')).toBeVisible();
    await expect(page.getByTestId('wire-count')).toHaveText('0 wires');
    await expect(undo).toBeDisabled();
    await expect(page.getByRole('button', { name: 'Redo import circuit' })).toBeEnabled();
  });

  test('export then import round-trips the Circuit to a deep-equal model', async ({
    page,
    browserName,
  }, testInfo) => {
    const fixture = JSON.parse(await readFile(fixturePath, 'utf8'));
    await page.goto('/');
    await showCircuit(page);
    await importWithKeyboard(page, fixturePath, browserName);
    await expect(components(page)).toHaveCount(3);

    const exported = await exportJson(page);
    // The v2 file is upgraded on import, so it is exported at the current version.
    expect(exported).toEqual({ ...fixture, version: CURRENT_VERSION });

    // Change the Circuit, then bring the exported file back in.
    await page.getByRole('button', { name: 'Remove Main battery' }).click();
    await expect(components(page)).toHaveCount(2);
    const path = testInfo.outputPath('exported.json');
    await writeFile(path, JSON.stringify(exported));
    // Straight into the Import button's file input: the keyboard route is tested above, and
    // Firefox does not open a second file chooser in one page.
    await page.locator('input[type="file"][accept=".json,application/json"]').setInputFiles(path);
    await expect(components(page)).toHaveCount(3);

    expect(await exportJson(page)).toEqual(exported);
  });

  test('an invalid file shows a clear error and leaves the Circuit alone', async ({
    page,
    browserName,
  }, testInfo) => {
    const saved = JSON.parse(await readFile(fixturePath, 'utf8'));
    saved.version = 99;
    const path = testInfo.outputPath('future.json');
    await writeFile(path, JSON.stringify(saved));

    await page.goto('/');
    await showCircuit(page);
    await importWithKeyboard(page, path, browserName);
    await expect(page.getByRole('alert')).toHaveText(
      /Couldn't import that file: it was made with a newer version of Sparkbench/,
    );
    await expect(page.getByText('No components on the bench yet.')).toBeVisible();
  });

  test('a <script> label is shown as text, not run', async ({ page, browserName }, testInfo) => {
    const saved = JSON.parse(await readFile(fixturePath, 'utf8'));
    saved.circuit.components[0].label =
      '<img src=x onerror="window.pwned=1"><script>window.pwned=1</script>';
    const path = testInfo.outputPath('script-label.json');
    await writeFile(path, JSON.stringify(saved));

    await page.goto('/');
    await showCircuit(page);
    await importWithKeyboard(page, path, browserName);
    await expect(page.getByTestId('component-label')).toHaveText(saved.circuit.components[0].label);
    expect(
      await page.evaluate(() => (window as unknown as { pwned?: number }).pwned),
    ).toBeUndefined();
    await expect(page.locator('[data-testid="bench"] img')).toHaveCount(0);
  });
});

test.describe('share links', () => {
  /** Import the fixture, press Share and return the copied link, rebased onto the test server. */
  async function shareFixture(page: Page, browserName: string, baseURL: string) {
    await captureClipboard(page);
    await page.goto('/');
    await showCircuit(page);
    await importWithKeyboard(page, fixturePath, browserName);
    await expect(components(page)).toHaveCount(3);
    await closeSheet(page);
    await page.getByRole('button', { name: 'Share link' }).click();
    await expect(page.getByTestId('status')).toHaveText('Share link copied to the clipboard.');
    const copied = await page.evaluate(() => (window as unknown as { copied?: string }).copied);
    expect(copied).toMatch(/^https:\/\/sparkbench\.adrianeyre\.co\.uk\/#c=[A-Za-z0-9_-]+$/);
    return `${baseURL}/${new URL(copied!).hash}`;
  }

  test('opening a share link in a new browser context shows the shared Circuit', async ({
    page,
    browser,
    browserName,
    baseURL,
  }) => {
    const link = await shareFixture(page, browserName, baseURL!);

    const context = await browser.newContext();
    const other = await context.newPage();
    await other.goto(link);
    await showCircuit(other);
    await expect(components(other)).toHaveCount(3);
    await expect(other.getByTestId('component-label')).toHaveText('Main battery');
    await expect(other.getByTestId('wire-count')).toHaveText('2 wires');
    // History starts empty after opening a link.
    await expect(other.getByRole('button', { name: /^Undo/ })).toBeDisabled();
    await context.close();
  });

  test('the fragment stays until the first edit, then is removed', async ({
    page,
    browserName,
    baseURL,
  }) => {
    const link = await shareFixture(page, browserName, baseURL!);
    await page.goto('about:blank');
    await page.goto(link);
    await showCircuit(page);
    await expect(components(page)).toHaveCount(3);
    expect(new URL(page.url()).hash).toMatch(/^#c=/);

    await page.getByRole('button', { name: 'Remove Main battery' }).click();
    await expect(components(page)).toHaveCount(2);
    await expect.poll(() => new URL(page.url()).hash).toBe('');
    expect(new URL(page.url()).pathname).toBe('/');
  });

  test('a Circuit too big for a link suggests JSON export instead', async ({
    page,
    browserName,
  }, testInfo) => {
    const saved = JSON.parse(await readFile(fixturePath, 'utf8'));
    const resistor = saved.circuit.components[1];
    const randomLabel = () =>
      Array.from({ length: 200 }, () =>
        String.fromCharCode(33 + Math.floor(Math.random() * 90)),
      ).join('');
    saved.circuit.wires = [];
    saved.circuit.components = Array.from({ length: 60 }, (_, i) => ({
      ...resistor,
      id: `resistor-${i}`,
      label: randomLabel(),
    }));
    const path = testInfo.outputPath('big.json');
    await writeFile(path, JSON.stringify(saved));

    await captureClipboard(page);
    await page.goto('/');
    await showCircuit(page);
    await importWithKeyboard(page, path, browserName);
    await expect(components(page)).toHaveCount(60);
    await closeSheet(page);
    await page.getByRole('button', { name: 'Share link' }).click();
    await expect(page.getByRole('alert')).toHaveText(
      'This circuit is too big for a share link. Use Export JSON and send the file instead.',
    );
    expect(
      await page.evaluate(() => (window as unknown as { copied?: string }).copied),
    ).toBeUndefined();
  });

  test('if the clipboard fails, the link is shown in a selectable field', async ({ page }) => {
    await captureClipboard(page, { fail: true });
    await page.goto('/');
    await showCircuit(page);
    await page.getByRole('button', { name: 'Share link' }).click();
    const field = page.getByRole('textbox', { name: 'Share link' });
    await expect(field).toBeVisible();
    await expect(field).toHaveValue(/^https:\/\/sparkbench\.adrianeyre\.co\.uk\/#c=/);
    await expect(field).toBeFocused();
  });

  test('a damaged link shows an error and falls back to the normal Circuit', async ({ page }) => {
    await page.goto('/#c=this-is-not-a-real-circuit');
    await showCircuit(page);
    await expect(page.getByRole('alert')).toHaveText(
      "Couldn't open the shared circuit: the link is incomplete or damaged. Showing your own circuit instead.",
    );
    await expect(page.getByText('No components on the bench yet.')).toBeVisible();
  });
});
