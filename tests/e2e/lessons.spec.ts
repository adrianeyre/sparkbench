import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { selectInList } from './circuits';
import {
  expectNoSeriousAxeViolations,
  waitForBench,
  choose,
  reveal,
  FIRST_FRAMES_TIMEOUT,
} from './helpers';

const embed = (page: Page) =>
  page.waitForFunction(() => (window.__sparkbenchEmbeds?.lesson?.frameCount() ?? 0) > 3, null, {
    timeout: FIRST_FRAMES_TIMEOUT,
  });
const ledLevel = (page: Page) =>
  page.evaluate(() => window.__sparkbenchEmbeds!.lesson!.ledLevel('led'));

async function openLesson(page: Page) {
  await page.goto('/lessons');
  await reveal(page, '[data-lesson="ohms-law"]');
  await page.locator('[data-lesson="ohms-law"]').click();
  await expect(page.getByRole('heading', { level: 1, name: "Ohm's law" })).toBeVisible();
}

test.describe('content pipeline (#46)', () => {
  test("the sample Lesson's content chunk is fetched only when the Lesson opens", async ({
    page,
  }) => {
    const scripts: string[] = [];
    page.on('request', (r) => {
      if (r.resourceType() === 'script') scripts.push(r.url());
    });
    const lessonChunk = (u: string) => /\/assets\/content-lessons-ohms-law-/.test(u);
    await page.goto('/lessons');
    await reveal(page, '[data-lesson="ohms-law"]');
    await expect(page.locator('[data-lesson="ohms-law"]')).toBeVisible();
    await page.waitForLoadState('networkidle');
    expect(scripts.some(lessonChunk)).toBe(false);
    await reveal(page, '[data-lesson="ohms-law"]');
    await page.locator('[data-lesson="ohms-law"]').click();
    await expect.poll(() => scripts.some(lessonChunk)).toBe(true);
  });
});

test.describe('Lesson library (#57)', () => {
  test('topics show their Lessons, with a counter', async ({ page }) => {
    await page.goto('/lessons');
    await reveal(page, '[data-topic="basics"] [data-lesson="ohms-law"]');
    await expect(page.locator('[data-topic="basics"] [data-lesson="ohms-law"]')).toBeVisible();
    // Every topic has Lessons now (#88–#95), so none is "coming soon".
    await reveal(page, '[data-topic="transistors"] [data-lesson="transistor-switch"]');
    await expect(
      page.locator('[data-topic="transistors"] [data-lesson="transistor-switch"]'),
    ).toBeVisible();
    await reveal(page, '[data-topic="circuit-laws"] [data-lesson="wheatstone-bridge"]');
    await expect(
      page.locator('[data-topic="circuit-laws"] [data-lesson="wheatstone-bridge"]'),
    ).toBeVisible();
    await expect(page.getByText('Coming soon')).toHaveCount(0);
    await expect(page.locator('[data-topic="basics"]').getByTestId('lesson-counter')).toHaveText(
      '0 of 13 Basics Lessons completed',
    );
  });

  test('a Lesson shows four tabs, each reachable by keyboard (ARIA tabs)', async ({ page }) => {
    await openLesson(page);
    const tabs = page.getByRole('tab');
    await expect(tabs).toHaveText(['Overview', 'Components', 'Circuit', 'Maths']);
    await expect(page.getByRole('tablist')).toHaveAccessibleName('Lesson sections');
    await tabs.first().focus();
    await expect(tabs.first()).toHaveAttribute('aria-selected', 'true');
    for (const name of ['Components', 'Circuit', 'Maths']) {
      await page.keyboard.press('ArrowRight');
      const tab = page.getByRole('tab', { name });
      await expect(tab).toBeFocused();
      await expect(tab).toHaveAttribute('aria-selected', 'true');
      await expect(page.getByRole('tabpanel', { name })).toBeVisible();
    }
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('tab', { name: 'Overview' })).toBeFocused();
    await page.keyboard.press('End');
    await expect(page.getByRole('tab', { name: 'Maths' })).toBeFocused();
    await page.keyboard.press('Home');
    await expect(page.getByRole('tab', { name: 'Overview' })).toBeFocused();
    // Only the selected tab is in the Tab order.
    await expect(page.locator('[role="tab"][tabindex="0"]')).toHaveCount(1);
  });

  test("running the Circuit tab and changing the resistor changes the LED's brightness", async ({
    page,
  }) => {
    await openLesson(page);
    await page.getByRole('tab', { name: 'Circuit' }).click();
    await embed(page);
    const panel = page.getByRole('tabpanel', { name: 'Circuit' });
    await panel.getByTestId('run-toggle').click();
    await expect.poll(() => ledLevel(page)).toBeGreaterThan(0.1);
    const at1k = await ledLevel(page);
    await choose(panel.locator('[data-setting="resistance"]'), '220');
    await expect.poll(() => ledLevel(page)).toBeGreaterThan(at1k + 0.2);
  });

  test('a part in the Circuit tab can be swapped for one that fits the same Holes', async ({
    page,
  }) => {
    await openLesson(page);
    await page.getByRole('tab', { name: 'Circuit' }).click();
    await embed(page);
    await choose(page.locator('[data-swap="led"]'), 'capacitor');
    await expect
      .poll(() =>
        page.evaluate(
          () =>
            window.__sparkbenchEmbeds!.lesson!.circuit().components.find((c) => c.id === 'led')
              ?.definitionId,
        ),
      )
      .toBe('capacitor');
  });

  test('"Open on the Bench" makes a Sandbox Circuit equal to the Lesson Circuit', async ({
    page,
  }) => {
    await openLesson(page);
    await page.getByRole('tab', { name: 'Circuit' }).click();
    await embed(page);
    const lessonCircuit = await page.evaluate(() => window.__sparkbenchEmbeds!.lesson!.circuit());
    await page.getByTestId('open-on-bench').click();
    await expect(page).toHaveURL(/\/$/);
    await waitForBench(page);
    expect(await page.evaluate(() => window.__sparkbench!.circuit())).toEqual(lessonCircuit);
  });

  test('maths renders as MathML and axe passes; "Go deeper" starts collapsed', async ({ page }) => {
    await openLesson(page);
    await page.getByRole('tab', { name: 'Maths' }).click();
    const panel = page.getByRole('tabpanel', { name: 'Maths' });
    await expect(panel.locator('math').first()).toBeVisible();
    await expectNoSeriousAxeViolations(await new AxeBuilder({ page }).analyze());
    const deeper = page.getByTestId('go-deeper').first();
    await expect(deeper).not.toHaveAttribute('open');
    await deeper.locator('summary').click();
    await expect(deeper).toHaveAttribute('open');
  });

  test('marking a Lesson done updates its topic counter', async ({ page }) => {
    await openLesson(page);
    await page.getByRole('button', { name: 'Mark as done' }).click();
    await page.getByRole('button', { name: 'Back to Lessons' }).click();
    await expect(page.locator('[data-topic="basics"]').getByTestId('lesson-counter')).toHaveText(
      '1 of 13 Basics Lessons completed',
    );
  });
});

test.describe('Screens and displays Lessons (#253)', () => {
  test('[e2e] a Screens Lesson opened on the Bench shows its value chips (#251)', async ({
    page,
  }) => {
    await page.goto('/lessons');
    const lesson = '[data-topic="screens-and-displays"] [data-lesson="pixels-and-frame-buffers"]';
    await reveal(page, lesson);
    await page.locator(lesson).click();
    await expect(
      page.getByRole('heading', { level: 1, name: 'Pixels and frame buffers' }),
    ).toBeVisible();
    await page.getByRole('tab', { name: 'Circuit' }).click();
    await page.getByTestId('open-on-bench').click();
    await waitForBench(page);
    await selectInList(page, 'pico');
    const width = page.getByTestId('value-chip-box-width');
    await expect(width).toHaveText('40');
    await expect(width).toHaveAttribute('title', 'Width, 40 pixels, value chip');
    await expect(page.getByTestId('value-chip-background')).toHaveText('0');
    await expect(page.getByTestId('value-chip-dot-across')).toHaveText('100');
  });
});
