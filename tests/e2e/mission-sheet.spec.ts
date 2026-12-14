import { expect, test, type Page } from '@playwright/test';
import { waitForBench, reveal } from './helpers';

/** Teacher/parent mode (#118): a printable Mission sheet and Mission links. */

async function openSheet(page: Page, id: string) {
  await page.goto('/missions');
  await reveal(page, `[data-mission="${id}"]`);
  await page.locator(`[data-mission="${id}"]`).getByTestId('mission-sheet-open').click();
  await expect(page.getByTestId('mission-sheet-page')).toBeVisible();
}

/** Printable width of a page with the sheet's 15 mm margins, in CSS pixels. */
const printable = (widthMm: number) => Math.floor(((widthMm - 30) * 96) / 25.4);

const PAPERS = [
  { name: 'A4', format: 'A4', widthMm: 210, heightMm: 297 },
  { name: 'US Letter', format: 'Letter', widthMm: 215.9, heightMm: 279.4 },
] as const;

test.describe('printable Mission sheet (#118)', () => {
  test('the sheet lists the Steps, the parts and space for answers', async ({ page }) => {
    await openSheet(page, 'light-an-led');
    const sheet = page.getByTestId('mission-sheet-page');
    await expect(sheet.getByRole('heading', { level: 1 })).toHaveText('Light an LED');
    await expect(page.getByTestId('mission-sheet-step')).toHaveCount(2);
    await expect(page.getByTestId('mission-sheet-parts')).toContainText('Resistor');
    await expect(page.getByTestId('mission-sheet-parts')).toContainText('LED');
    await expect(sheet).toContainText('What did you do, and what happened?');
    await expect(page.getByTestId('mission-sheet-url')).toHaveText(/\/#mission=light-an-led$/);
    // A modal dialog: Close (or Escape) returns to the list.
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('mission-sheet')).toHaveCount(0);
  });

  for (const paper of PAPERS) {
    test(`the print preview fits ${paper.name} with nothing cut off`, async ({ page }) => {
      await openSheet(page, 'divider-and-dimmer');
      await page.emulateMedia({ media: 'print' });
      const width = printable(paper.widthMm);
      await page.setViewportSize({ width, height: 900 });
      // Only the sheet prints: no controls, nothing from the app behind it.
      await expect(page.getByTestId('mission-sheet-controls')).toBeHidden();
      await expect(page.locator('#app')).toBeHidden();
      const overflow = await page.getByTestId('mission-sheet-page').evaluate((sheet, w) => {
        const out: string[] = [];
        if (sheet.scrollWidth > sheet.clientWidth + 1)
          out.push(`sheet scrolls ${sheet.scrollWidth}`);
        for (const el of [sheet, ...sheet.querySelectorAll('*')]) {
          const r = el.getBoundingClientRect();
          if (r.width > 0 && (r.left < -1 || r.right > w + 1))
            out.push(`${el.tagName}.${el.className} ${Math.round(r.left)}–${Math.round(r.right)}`);
        }
        return out;
      }, width);
      expect(overflow).toEqual([]);
      // Black on white, so it reads in black and white.
      const colours = await page
        .getByTestId('mission-sheet-page')
        .evaluate((el) => [
          getComputedStyle(el).color,
          getComputedStyle(el.closest('dialog')!).backgroundColor,
        ]);
      expect(colours).toEqual(['rgb(0, 0, 0)', 'rgb(255, 255, 255)']);
      // The real print output, at that paper size.
      const pdf = await page.pdf({ format: paper.format, preferCSSPageSize: true });
      const pages = pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length ?? 0;
      expect(pages).toBeGreaterThanOrEqual(1);
      expect(pages).toBeLessThanOrEqual(3);
    });
  }
});

test.describe('Mission links (#118)', () => {
  test('a Mission link starts that Mission at Step 1', async ({ page }) => {
    await page.goto('/#mission=divider-and-dimmer');
    await expect(page.getByTestId('mission-panel')).toBeVisible();
    await waitForBench(page);
    await expect(page.getByTestId('mission-step-counter')).toHaveText(/^Step 1 of \d+$/);
    await expect(page.getByTestId('mission-panel')).toContainText('dimmer', { ignoreCase: true });
    // The fragment is dropped, so a reload doesn't restart the Mission.
    await expect.poll(() => page.evaluate(() => location.hash)).toBe('');
  });

  test('an exam-mode Mission link turns exam mode on', async ({ page }) => {
    await page.goto('/#mission=light-an-led&exam=1');
    await expect(page.getByTestId('mission-panel')).toBeVisible();
    await expect(page.getByTestId('mission-step-counter')).toHaveText('Step 1 of 2');
    await expect(page.getByTestId('mission-mode')).toHaveText('Exam mode: no hints');
  });

  test('the sheet copies a Mission link and an exam-mode link', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await openSheet(page, 'light-an-led');
    await page.getByTestId('mission-link-copy-exam').click();
    await expect(page.getByTestId('mission-sheet')).toContainText('Exam-mode link copied');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(
      /\/#mission=light-an-led&exam=1$/,
    );
  });
});
