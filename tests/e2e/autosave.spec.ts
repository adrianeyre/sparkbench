import { readFile } from 'node:fs/promises';

import { expect, test, type Page } from '@playwright/test';

import { waitForBenchSettled } from './helpers';

const fixturePath = new URL(
  '../../src/model/persistence/fixtures/v1/led-with-resistor.json',
  import.meta.url,
).pathname;

/** The Circuit as Export JSON writes it: works in every browser, with or without the 3D Bench. */
async function exported(page: Page) {
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export JSON' }).click();
  return JSON.parse(await readFile(await (await download).path(), 'utf8')).circuit;
}

async function importFixture(page: Page) {
  await page.locator('input[type="file"]').setInputFiles(fixturePath);
  await expect(page.getByTestId('status')).toHaveText(/Circuit imported/);
}

test.describe('auto-save (#43)', () => {
  test('build a Circuit, reload: the same Components, Wires and Settings are restored', async ({
    page,
  }) => {
    await page.goto('/');
    await waitForBenchSettled(page);
    const empty = await exported(page);
    expect(empty.components).toEqual([]);

    await importFixture(page);
    const built = await exported(page);
    expect(built.components.map((c: { settings: unknown }) => c.settings)).toEqual([
      { voltage: 9 },
      { resistance: 470 },
      { colour: 'red' },
    ]);
    expect(built.wires).toHaveLength(2);

    // Saved 500 ms after the last command.
    await page.waitForTimeout(1000);
    await page.reload();
    await waitForBenchSettled(page);
    await expect.poll(() => exported(page)).toEqual(built);
    // History starts empty: restoring is not an undoable step.
    await expect(page.getByRole('button', { name: /^Undo/ })).toBeDisabled();
  });

  test('a share link in the URL wins over the auto-save', async ({ page }) => {
    await page.goto('/');
    await waitForBenchSettled(page);
    await importFixture(page);
    await page.waitForTimeout(1000);
    // An empty breadboard shared as a link.
    const { encodeSharePayload } = await import('../../src/model/persistence/share');
    const payload = await encodeSharePayload({
      boards: [{ id: 'bb', kind: 'breadboard', position: { x: 0, y: 0, z: 0 }, rotation: 0 }],
      components: [],
      wires: [],
    });
    // A fresh load (changing only the fragment wouldn't reload the page).
    await page.goto('about:blank');
    await page.goto(`/#c=${payload}`);
    await waitForBenchSettled(page);
    await expect.poll(async () => (await exported(page)).components).toEqual([]);
  });

  test('with IndexedDB unavailable, the app loads, building works and a single notice is shown', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'indexedDB', {
        configurable: true,
        get() {
          throw new DOMException('The operation is insecure.', 'SecurityError');
        },
      });
    });
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/');
    await waitForBenchSettled(page);
    const notice = page.getByTestId('notice');
    await expect(notice).toContainText("Auto-save isn't available");

    await importFixture(page);
    expect((await exported(page)).components).toHaveLength(3);
    await page.getByRole('button', { name: /^Undo/ }).click();
    expect((await exported(page)).components).toHaveLength(0);
    // Failed writes don't add more notices.
    await page.waitForTimeout(1000);
    await expect(page.getByText("Auto-save isn't available")).toHaveCount(1);
    await expect(page.getByRole('alert').filter({ hasText: 'Auto-save' })).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test('a corrupted auto-save is discarded with a notice, and the app starts empty', async ({
    page,
  }) => {
    await page.goto('/');
    await waitForBenchSettled(page);
    await page.evaluate(
      () =>
        new Promise<void>((resolve, reject) => {
          const req = indexedDB.open('sparkbench');
          req.onupgradeneeded = () => req.result.createObjectStore('circuits');
          req.onsuccess = () => {
            const tx = req.result.transaction('circuits', 'readwrite');
            tx.objectStore('circuits').put('{"format":"sparkbench-circuit","vers', 'autosave');
            tx.oncomplete = () => {
              req.result.close();
              resolve();
            };
            tx.onerror = () => reject(tx.error);
          };
          req.onerror = () => reject(req.error);
        }),
    );
    await page.reload();
    await waitForBenchSettled(page);
    await expect(page.getByTestId('notice')).toContainText("couldn't be opened");
    expect((await exported(page)).components).toEqual([]);
  });
});
