import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';

import { expect, test, type Page } from '@playwright/test';

import { ledCircuit, load, openWithHooks, pressRun, runState, simTime } from './circuits';
import { expectNoSeriousAxeViolations, FIRST_FRAMES_TIMEOUT } from './helpers';
import AxeBuilder from '@axe-core/playwright';

/** #119: the Embed view, and the embed code in the share dialog. */

async function captureClipboard(page: Page) {
  await page.addInitScript(() => {
    const win = window as unknown as { copied?: string };
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: async (text: string) => void (win.copied = text) },
    });
  });
}

const copied = (page: Page) =>
  page.evaluate(() => (window as unknown as { copied?: string }).copied);

/** Shares the LED Circuit and returns the share link's fragment (`#c=…`). */
async function shareLed(page: Page): Promise<string> {
  await captureClipboard(page);
  await openWithHooks(page);
  await load(page, ledCircuit());
  await page.getByRole('button', { name: 'Share link' }).click();
  await expect(page.getByTestId('status')).toHaveText('Share link copied to the clipboard.');
  return new URL((await copied(page))!).hash;
}

async function openEmbed(page: Page, hash: string) {
  await page.goto(`/embed?test-hooks${hash}`);
  await page.waitForFunction(() => (window.__sparkbench?.frameCount() ?? 0) > 3, null, {
    timeout: FIRST_FRAMES_TIMEOUT,
  });
  await expect
    .poll(() => page.evaluate(() => window.__sparkbench!.circuit().components.length))
    .toBe(3);
}

test.describe('Embed view (#119)', () => {
  test('the share dialog has a Copy embed code button', async ({ page }) => {
    await shareLed(page);
    const dialog = page.getByRole('dialog', { name: 'Share this circuit' });
    await expect(dialog).toBeVisible();
    const code = await dialog.getByRole('textbox', { name: 'Embed code' }).inputValue();
    expect(code).toMatch(
      /^<iframe src="https:\/\/sparkbench\.adrianeyre\.co\.uk\/embed#c=[A-Za-z0-9_-]+" title="Sparkbench circuit"/,
    );
    await dialog.getByRole('button', { name: 'Copy embed code' }).click();
    await expect(dialog.getByTestId('embed-status')).toHaveText(
      'Embed code copied to the clipboard.',
    );
    expect(await copied(page)).toBe(code);
    await expectNoSeriousAxeViolations(
      await new AxeBuilder({ page }).include('[data-testid="share-dialog"]').analyze(),
    );
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
  });

  test('/embed#c=… loads the shared Circuit with navigation, drawer and panels hidden', async ({
    page,
  }) => {
    const hash = await shareLed(page);
    await openEmbed(page, hash);
    await expect(page.locator('[data-region="nav"]')).toHaveCount(0);
    await expect(page.locator('[data-region="drawer"]')).toHaveCount(0);
    await expect(page.locator('[data-region="panel"]')).toHaveCount(0);
    await expect(page.getByTestId('bench')).toBeVisible();
    // No editing controls.
    await expect(page.getByRole('button', { name: 'Import JSON' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: /^Undo/ })).toHaveCount(0);
    await expectNoSeriousAxeViolations(await new AxeBuilder({ page }).analyze());
  });

  test('structural edits are not possible; Run and Reset work', async ({ page }) => {
    const hash = await shareLed(page);
    await openEmbed(page, hash);
    const before = await page.evaluate(() => JSON.stringify(window.__sparkbench!.circuit()));

    // Try to select and delete, and to drag, on the Bench.
    const canvas = page.locator('canvas.bench-canvas');
    const box = (await canvas.boundingBox())!;
    const bounds = await page.evaluate(() =>
      window.__sparkbench!.componentScreenBounds('resistor'),
    );
    const x = bounds ? box.x + (bounds.left + bounds.right) / 2 : box.x + box.width / 2;
    const y = bounds ? box.y + (bounds.top + bounds.bottom) / 2 : box.y + box.height / 2;
    await page.mouse.click(x, y);
    await page.keyboard.press('Delete');
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 80, y + 40, { steps: 8 });
    await page.mouse.up();
    await canvas.focus();
    await page.keyboard.press('Delete');
    await page.keyboard.press('Control+z');
    expect(await page.evaluate(() => JSON.stringify(window.__sparkbench!.circuit()))).toBe(before);

    await pressRun(page);
    await expect.poll(() => runState(page)).toBe('running');
    await expect.poll(() => simTime(page), { timeout: 15_000 }).toBeGreaterThan(0.05);
    await page.getByRole('button', { name: 'Reset' }).click();
    await expect.poll(() => runState(page)).toBe('idle');
    expect(await page.evaluate(() => JSON.stringify(window.__sparkbench!.circuit()))).toBe(before);
  });

  test('Remix opens the full app in a new tab with the same Circuit', async ({ page, context }) => {
    const hash = await shareLed(page);
    await openEmbed(page, hash);
    const remix = page.getByRole('link', { name: /Remix in Sparkbench/ });
    await expect(remix).toHaveAttribute('target', '_blank');
    const [tab] = await Promise.all([context.waitForEvent('page'), remix.click()]);
    await tab.waitForLoadState();
    const url = new URL(tab.url());
    expect(url.pathname).toBe('/');
    expect(url.hash).toBe(hash);
    await expect(tab.getByRole('navigation', { name: 'Main' })).toBeVisible();
    await expect(tab.getByTestId('components').getByRole('listitem')).toHaveCount(3);
  });

  test('an embed link with no Circuit says so', async ({ page }) => {
    await page.goto('/embed');
    await expect(page.getByTestId('embed-error')).toHaveText(
      'This embed has no circuit to show. Check the embed code.',
    );
  });

  test('the embed code works in an iframe on another site', async ({ page, context, baseURL }) => {
    // Two copies of the app (the sharing page and the embed) start their Benches.
    test.setTimeout(60_000);
    await shareLed(page);
    const dialog = page.getByRole('dialog', { name: 'Share this circuit' });
    // The embed code as a site owner would paste it, pointed at this test server.
    const code = (await dialog.getByRole('textbox', { name: 'Embed code' }).inputValue()).replace(
      'https://sparkbench.adrianeyre.co.uk',
      baseURL!,
    );
    // Someone else's site: a real server on another origin (a page made up by
    // Playwright counts as public, and Chrome then won't let it frame localhost).
    const server = createServer((_request, response) => {
      response.writeHead(200, { 'content-type': 'text/html' });
      response.end(`<!doctype html><title>Someone's blog</title><h1>My circuit</h1>${code}`);
    });
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    const site = `http://127.0.0.1:${(server.address() as AddressInfo).port}/`;
    expect(new URL(site).origin).not.toBe(new URL(baseURL!).origin);
    try {
      const blog = await context.newPage();
      await blog.goto(site);
      const iframe = blog.locator('iframe[title="Sparkbench circuit"]');
      await expect(iframe).toBeVisible();
      const embed = blog.frameLocator('iframe[title="Sparkbench circuit"]');
      await expect(embed.getByTestId('bench')).toBeVisible({ timeout: 30_000 });
      await expect(embed.locator('canvas.bench-canvas')).toBeVisible();
      await expect(embed.locator('[data-region="nav"]')).toHaveCount(0);

      // Run works inside the iframe.
      await embed.getByTestId('run-toggle').click();
      await expect(embed.getByTestId('run-state')).toContainText('Running');

      // Remix leaves the other site for the full app, in a new tab.
      const remix = embed.getByRole('link', { name: /Remix in Sparkbench/ });
      await expect(remix).toHaveAttribute('target', '_blank');
      const [tab] = await Promise.all([context.waitForEvent('page'), remix.click()]);
      await tab.waitForLoadState();
      expect(new URL(tab.url()).origin).toBe(new URL(baseURL!).origin);
      await expect(tab.getByTestId('components').getByRole('listitem')).toHaveCount(3);
    } finally {
      server.close();
    }
  });
});
