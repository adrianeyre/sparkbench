import { readdirSync, readFileSync } from 'node:fs';

import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { expectNoSeriousAxeViolations, reveal, FIRST_FRAMES_TIMEOUT } from './helpers';

/**
 * Every Lesson topic (#58–#60, #88–#95): each Lesson's live Circuit tab opens
 * and Runs without a Fault, unless its JSON says the Fault is the point
 * (`expectFault`), and each topic's Circuits switch on and respond.
 */
interface LessonJson {
  id: string;
  topic: string;
  expectFault?: boolean;
  related?: string[];
}

const dir = new URL('../../content/lessons/', import.meta.url);
const lessons: LessonJson[] = readdirSync(dir)
  .sort()
  .map((id) => JSON.parse(readFileSync(new URL(`${id}/${id}.json`, dir), 'utf8')) as LessonJson);
const TOPICS = [...new Set(lessons.map((l) => l.topic))];

const embed = (page: Page) =>
  page.waitForFunction(() => (window.__sparkbenchEmbeds?.lesson?.frameCount() ?? 0) > 3, null, {
    timeout: FIRST_FRAMES_TIMEOUT,
  });
const ledLevel = (page: Page, id: string) =>
  page.evaluate((c) => window.__sparkbenchEmbeds!.lesson!.ledLevel(c), id);

async function openCircuitTab(page: Page, id: string): Promise<void> {
  await page.goto('/lessons');
  await reveal(page, `[data-lesson="${id}"]`);
  await page.locator(`[data-lesson="${id}"]`).click();
  await expect(page.getByTestId('lesson-view')).toBeVisible();
  await page.getByRole('tab', { name: 'Circuit' }).click();
  await embed(page);
}

async function run(page: Page): Promise<void> {
  const panel = page.getByRole('tabpanel', { name: 'Circuit' });
  await panel.getByTestId('run-toggle').click();
  const anyway = page.getByRole('button', { name: 'Run anyway' });
  const running = panel.getByTestId('run-state').and(page.locator('[data-state="running"]'));
  await expect(anyway.or(running)).toBeVisible();
  if (await anyway.isVisible()) await anyway.click();
  await expect(running).toBeVisible();
}

/** A Setting control of one of the Lesson's Components. */
const setting = (page: Page, componentId: string, id: string) =>
  page.locator(`[data-lesson-component="${componentId}"] [data-setting="${id}"]`);

const faults = (page: Page) => page.getByTestId('lesson-faults').getByTestId('fault');

for (const lesson of lessons) {
  test(`Lesson "${lesson.id}": the live Circuit opens and Runs ${lesson.expectFault ? 'into the Fault it teaches' : 'without a Fault'}`, async ({
    page,
  }) => {
    await openCircuitTab(page, lesson.id);
    await run(page);
    if (lesson.expectFault) {
      await expect(faults(page).first()).toBeVisible({ timeout: 10_000 });
    } else {
      // Give the Run a second of simulated time to show any Fault.
      await page.waitForTimeout(1500);
      await expect(page.getByTestId('lesson-faults').getByTestId('fault-panel')).toBeVisible();
      await expect(faults(page)).toHaveCount(0);
    }
  });
}

test.describe('Switches and buttons Lessons switch on (#89)', () => {
  test('toggle switch: ticking On lights the LED', async ({ page }) => {
    await openCircuitTab(page, 'toggle-switches');
    await run(page);
    await page.waitForTimeout(300);
    expect(await ledLevel(page, 'led')).toBeLessThan(0.01);
    await setting(page, 'switch', 'on').check();
    await expect.poll(() => ledLevel(page, 'led')).toBeGreaterThan(0.3);
  });

  test('push button: holding it lights the LED, letting go turns it off, by pointer and by keyboard', async ({
    page,
  }) => {
    await openCircuitTab(page, 'push-buttons');
    await run(page);
    const hold = page.locator('[data-lesson-component="button"]').getByTestId('stimulus-pressed');
    await hold.scrollIntoViewIfNeeded();
    const box = (await hold.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await expect(hold).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(() => ledLevel(page, 'led')).toBeGreaterThan(0.3);
    await page.mouse.up();
    await expect(hold).toHaveAttribute('aria-pressed', 'false');
    await expect.poll(() => ledLevel(page, 'led')).toBeLessThan(0.01);

    await hold.focus();
    await page.keyboard.down('Space');
    await expect.poll(() => ledLevel(page, 'led')).toBeGreaterThan(0.3);
    await page.keyboard.up('Space');
    await expect.poll(() => ledLevel(page, 'led')).toBeLessThan(0.01);

    // Holding the button is a Stimulus: the Lesson's Circuit is unchanged.
    const settings = await page.evaluate(
      () =>
        window.__sparkbenchEmbeds!.lesson!.circuit().components.find((c) => c.id === 'button')!
          .settings,
    );
    expect(settings).toEqual({});
  });

  test('AND and OR: the LEDs follow the switches', async ({ page }) => {
    await openCircuitTab(page, 'and-or-switches');
    await run(page);
    await expect.poll(() => ledLevel(page, 'or-led')).toBeGreaterThan(0.3);
    expect(await ledLevel(page, 'and-led')).toBeLessThan(0.01);
    await setting(page, 'and-b', 'on').check();
    await expect.poll(() => ledLevel(page, 'and-led')).toBeGreaterThan(0.3);
  });
});

test.describe('Lesson library topics (#58–#60, #88–#95)', () => {
  test('each topic lists its Lessons with a completion counter', async ({ page }) => {
    await page.goto('/lessons');
    for (const topic of TOPICS) {
      const count = lessons.filter((l) => l.topic === topic).length;
      await expect(page.locator(`[data-topic="${topic}"] [data-lesson]`)).toHaveCount(count);
      await expect(
        page.locator(`[data-topic="${topic}"]`).getByTestId('lesson-counter'),
      ).toContainText(`0 of ${count}`);
    }
  });

  test('a Lesson links to its related Mission, which opens on the Bench', async ({ page }) => {
    await page.goto('/lessons');
    await reveal(page, '[data-lesson="what-is-electricity"]');
    await page.locator('[data-lesson="what-is-electricity"]').click();
    const related = page.getByTestId('lesson-related');
    await expect(related).toBeVisible();
    await related.locator('[data-related="missions/light-an-led"]').click();
    await expect(page.getByTestId('mission-panel')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Light an LED' })).toBeVisible();
  });

  test('a locked Mission link says so and opens the Missions list instead', async ({ page }) => {
    await page.goto('/lessons');
    await reveal(page, '[data-lesson="toggle-switches"]');
    await page.locator('[data-lesson="toggle-switches"]').click();
    const link = page.locator('[data-related="missions/add-a-switch"]');
    await expect(page.getByTestId('lesson-related')).toContainText('Locked for now');
    await link.click();
    await expect(page).toHaveURL(/\/missions$/);
  });

  test('the Circuit tab with its Faults and the hold control passes axe', async ({ page }) => {
    await openCircuitTab(page, 'push-buttons');
    await run(page);
    await expectNoSeriousAxeViolations(
      await new AxeBuilder({ page }).include('[data-testid="lesson-view"]').analyze(),
    );
  });
});

/** A Stimulus slider (light level, temperature, magnet distance) of one of the Lesson's Components. */
const stimulus = (page: Page, componentId: string, name: string) =>
  page.locator(`[data-lesson-component="${componentId}"] [data-stimulus="${name}"]`);

/** Moves a range input to a value, as dragging it would. */
async function slide(locator: ReturnType<Page['locator']>, value: number) {
  await locator.fill(String(value));
  await locator.dispatchEvent('change');
}

test.describe('Capacitors to Logic Lessons switch on and respond (#88, #90–#94)', () => {
  test('capacitors: switching on fills the capacitor and lights the LED, which fades after', async ({
    page,
  }) => {
    await openCircuitTab(page, 'storing-charge');
    await run(page);
    expect(await ledLevel(page, 'led')).toBeLessThan(0.01);
    await setting(page, 'switch', 'on').check();
    await expect.poll(() => ledLevel(page, 'led')).toBeGreaterThan(0.1);
    await setting(page, 'switch', 'on').uncheck();
    // Still lit from the capacitor for a moment.
    expect(await ledLevel(page, 'led')).toBeGreaterThan(0.05);
  });

  test('transistors: the switch turns the transistor and its LED on', async ({ page }) => {
    await openCircuitTab(page, 'transistor-switch');
    await run(page);
    await page.waitForTimeout(300);
    expect(await ledLevel(page, 'led')).toBeLessThan(0.01);
    await setting(page, 'switch', 'on').check();
    await expect.poll(() => ledLevel(page, 'led')).toBeGreaterThan(0.3);
  });

  test('sensors: the night light comes on when the light level goes down', async ({ page }) => {
    await openCircuitTab(page, 'night-light');
    await run(page);
    await page.waitForTimeout(300);
    expect(await ledLevel(page, 'led')).toBeLessThan(0.01);
    await slide(stimulus(page, 'ldr', 'light'), 0);
    await expect.poll(() => ledLevel(page, 'led')).toBeGreaterThan(0.3);
  });

  test('op-amps and comparators: turning the knob past half way switches the LED off', async ({
    page,
  }) => {
    await openCircuitTab(page, 'comparators');
    await run(page);
    await expect.poll(() => ledLevel(page, 'led')).toBeGreaterThan(0.2);
    await slide(setting(page, 'pot', 'wiper'), 70);
    await expect.poll(() => ledLevel(page, 'led')).toBeLessThan(0.01);
  });

  test('555 timer: the LED blinks on and off by itself', async ({ page }) => {
    await openCircuitTab(page, '555-astable');
    await run(page);
    await expect.poll(() => ledLevel(page, 'led'), { timeout: 10_000 }).toBeGreaterThan(0.3);
    await expect.poll(() => ledLevel(page, 'led'), { timeout: 10_000 }).toBeLessThan(0.01);
    await expect.poll(() => ledLevel(page, 'led'), { timeout: 10_000 }).toBeGreaterThan(0.3);
  });

  test('logic: the NOT gate turns its LED off when the input switch goes on', async ({ page }) => {
    await openCircuitTab(page, 'not-gates');
    await run(page);
    await expect.poll(() => ledLevel(page, 'led')).toBeGreaterThan(0.2);
    await setting(page, 'switch-a', 'on').check();
    await expect.poll(() => ledLevel(page, 'led')).toBeLessThan(0.01);
  });
});

test.describe('Wheatstone bridge (#95)', () => {
  test('adjusting the potentiometer balances the bridge and the meter reads ~0 V', async ({
    page,
  }) => {
    await openCircuitTab(page, 'wheatstone-bridge');
    await run(page);
    const maths = page.getByRole('tabpanel', { name: 'Maths' });
    /** The meter's live reading on the Maths tab, in volts. */
    const meter = async () => {
      await page.getByRole('tab', { name: 'Maths' }).click();
      const text = (await maths.textContent()) ?? '';
      const [, value, prefix] = text.match(/The meter reads (-?[\d.]+) (m|µ)?V/) ?? [];
      await page.getByRole('tab', { name: 'Circuit' }).click();
      if (value === undefined) return Number.NaN;
      return Number(value) * (prefix === 'm' ? 1e-3 : prefix === 'µ' ? 1e-6 : 1);
    };
    // Unbalanced at first: the knob is at 50 %.
    await expect.poll(meter).toBeGreaterThan(1);
    // Balance: the knob near 31 % puts B at the same voltage as A.
    await slide(setting(page, 'pot', 'wiper'), 31);
    await expect.poll(async () => Math.abs(await meter())).toBeLessThan(0.05);
    await page.getByRole('tab', { name: 'Maths' }).click();
    await expect(maths).toContainText('2.23kΩ');
  });
});
