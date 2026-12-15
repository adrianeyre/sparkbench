import { readdirSync, readFileSync } from 'node:fs';

import { expect, test, type Page } from '@playwright/test';
import { openWithHooks, pressRun, selectInList, simTime } from './circuits';
import { choose, reveal, startMission, FIRST_FRAMES_TIMEOUT } from './helpers';

/**
 * The household wiring Topic (#192–#198, #202) end to end: its Templates
 * open and Run, the Topic shows on every learning page, every Lesson shows
 * the mains safety note, and Lessons, Missions and a spot-the-fault Quiz can
 * be finished through the UI.
 */
interface Item {
  id: string;
  topic?: string;
}
const itemsOf = (kind: 'lessons' | 'templates' | 'missions' | 'quizzes') => {
  const dir = new URL(`../../content/${kind}/`, import.meta.url);
  return readdirSync(dir)
    .map((id) => JSON.parse(readFileSync(new URL(`${id}/${id}.json`, dir), 'utf8')) as Item)
    .filter((item) => item.topic === 'household-wiring')
    .map((item) => item.id)
    .sort();
};
const LESSONS = itemsOf('lessons');
const TEMPLATES = itemsOf('templates');

test.use({ viewport: { width: 1280, height: 1100 } });

const digital = (page: Page, id: string) =>
  page.evaluate((c) => window.__sparkbenchSim!.digital(c) ?? {}, id);
const level = async (page: Page, id: string) => Number((await digital(page, id)).level ?? 0);

/** A Template's English title, which the picker's search matches. */
const titleOf = (id: string) =>
  readFileSync(new URL(`../../content/templates/${id}/en.md`, import.meta.url), 'utf8').match(
    /## title\s+(.+)/,
  )![1]!;

async function openTemplate(page: Page, id: string): Promise<void> {
  await page.getByTestId('templates-button').click();
  const dialog = page.getByTestId('templates-dialog');
  await expect(dialog).toBeVisible();
  await dialog.getByTestId('templates-search').fill(titleOf(id));
  await dialog.locator(`li[data-template="${id}"]`).getByRole('button').click();
  await expect(dialog).toBeHidden();
  await expect
    .poll(() => page.evaluate(() => window.__sparkbench!.circuit().components.length))
    .toBeGreaterThan(1);
}

/** Flips a latching Stimulus (a wall switch) from the Properties panel. */
async function flip(page: Page, componentId: string, stimulus = 'on'): Promise<void> {
  await selectInList(page, componentId);
  await page.getByTestId('properties-panel').getByTestId(`stimulus-${stimulus}`).click();
}

/** Changes a Setting from the Properties panel. */
async function set(page: Page, componentId: string, setting: string, value: string) {
  await selectInList(page, componentId);
  const field = page.locator(`[data-testid="properties-panel"] [data-setting="${setting}"]`);
  if ((await field.getAttribute('role')) === 'combobox') await choose(field, value);
  else {
    await field.fill(value);
    await field.dispatchEvent('change');
  }
}

test.describe('household wiring Templates (#192–#198, #202)', () => {
  for (const id of TEMPLATES) {
    test(`[e2e] Template "${id}" opens and Runs with no damage`, async ({ page }) => {
      await openWithHooks(page);
      await openTemplate(page, id);
      await pressRun(page);
      await expect.poll(() => simTime(page), { timeout: 20_000 }).toBeGreaterThan(0.2);
      const bad = await page.evaluate(() =>
        window.__sparkbenchSim!.faults().filter((f) => f.severity !== 'warning'),
      );
      expect(bad).toEqual([]);
    });
  }

  test('[e2e] stairs lighting: either switch turns the lamp on and off (#193)', async ({
    page,
  }) => {
    await openWithHooks(page);
    await openTemplate(page, 'stairs-lighting');
    await pressRun(page);
    await expect.poll(() => simTime(page), { timeout: 20_000 }).toBeGreaterThan(0.1);
    const start = (await level(page, 'lamp')) > 0.5;
    let lit = start;
    for (const sw of ['top', 'bottom', 'top', 'bottom']) {
      await flip(page, sw);
      lit = !lit;
      await expect
        .poll(async () => (await level(page, 'lamp')) > 0.5, { timeout: 10_000 })
        .toBe(lit);
    }
  });

  test("[e2e] a consumer unit with three circuits trips only the faulty circuit's MCB (#196)", async ({
    page,
  }) => {
    await openWithHooks(page);
    await openTemplate(page, 'consumer-unit-three-circuits');
    await pressRun(page);
    await expect.poll(() => level(page, 'lamp'), { timeout: 20_000 }).toBeGreaterThan(0.5);
    await set(page, 'cooker', 'fault', 'liveToNeutral');
    await expect
      .poll(async () => (await digital(page, 'consumer-unit'))['tripped:mcb3'], {
        timeout: 15_000,
      })
      .toBe(true);
    const report = await digital(page, 'consumer-unit');
    expect(report['tripped:mcb1']).toBe(false);
    expect(report['tripped:mcb2']).toBe(false);
    expect(report['tripped:rcd']).toBe(false);
    await expect(page.getByTestId('fault-panel')).toContainText('circuit 3 breaker tripped');
    // Circuit 1's lamp is still lit.
    expect(await level(page, 'lamp')).toBeGreaterThan(0.5);
  });

  test('[e2e] the PIR and timer Templates switch the lamp (#194)', async ({ page }) => {
    await openWithHooks(page);
    await openTemplate(page, 'motion-porch-light');
    await pressRun(page);
    await expect.poll(() => simTime(page), { timeout: 20_000 }).toBeGreaterThan(0.1);
    const lamp = (await page.evaluate(() => window.__sparkbench!.circuit().components)).find(
      (c) => c.definitionId === 'lamp-holder',
    )!.id;
    const pir = (await page.evaluate(() => window.__sparkbench!.circuit().components)).find(
      (c) => c.definitionId === 'pir-switch',
    )!.id;
    expect(await level(page, lamp)).toBeLessThan(0.05);
    await flip(page, pir, 'motion');
    await expect.poll(() => level(page, lamp), { timeout: 10_000 }).toBeGreaterThan(0.2);

    // The timer switch: a press turns the lamp on for its set time.
    await openTemplate(page, 'timed-stair-light');
    await pressRun(page);
    const parts = await page.evaluate(() => window.__sparkbench!.circuit().components);
    const stairLamp = parts.find((c) => c.definitionId === 'lamp-holder')!.id;
    const timer = parts.find((c) => c.definitionId === 'timer-switch')!.id;
    await expect.poll(() => simTime(page), { timeout: 20_000 }).toBeGreaterThan(0.1);
    expect(await level(page, stairLamp)).toBeLessThan(0.05);
    await selectInList(page, timer);
    const press = page.getByTestId('stimulus-pressed');
    const box = (await press.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(300);
    await page.mouse.up();
    await expect.poll(() => level(page, stairLamp), { timeout: 10_000 }).toBeGreaterThan(0.2);
  });
});

test.describe('household wiring Topic on the learning pages (#197)', () => {
  for (const [path, item] of [
    ['/lessons', 'data-lesson'],
    ['/missions', 'data-mission'],
    ['/quiz', 'data-quiz'],
  ] as const) {
    test(`[e2e] ${path} lists the Household wiring Topic`, async ({ page }) => {
      await page.goto(path);
      const topic = page.locator('[data-topic="household-wiring"]');
      await expect(topic).toHaveCount(1);
      await expect(topic).toContainText('Household wiring');
      await reveal(page, `[data-topic="household-wiring"] [${item}]`);
      await expect(topic.locator(`[${item}]`).first()).toBeVisible();
    });
  }

  test('[e2e] every household wiring Lesson shows the mains safety note', async ({ page }) => {
    test.setTimeout(120_000);
    expect(LESSONS.length).toBeGreaterThanOrEqual(12);
    for (const id of LESSONS) {
      await page.goto('/lessons');
      await reveal(page, `[data-lesson="${id}"]`);
      await page.locator(`[data-lesson="${id}"]`).click();
      await expect(page.getByTestId('lesson-view')).toBeVisible();
      const note = page.getByTestId('lesson-safety');
      await expect(note, id).toBeVisible();
      await expect(note).toContainText('Safety: real mains can kill');
    }
  });
});

/** Opens a Lesson, Runs its live Circuit, and marks it done. */
async function finishLesson(page: Page, id: string): Promise<void> {
  await page.goto('/lessons');
  await reveal(page, `[data-lesson="${id}"]`);
  await page.locator(`[data-lesson="${id}"]`).click();
  await expect(page.getByTestId('lesson-view')).toBeVisible();
  await expect(page.getByTestId('lesson-safety')).toBeVisible();
  await page.getByRole('tab', { name: 'Circuit' }).click();
  await page.waitForFunction(
    () => (window.__sparkbenchEmbeds?.lesson?.frameCount() ?? 0) > 3,
    null,
    { timeout: FIRST_FRAMES_TIMEOUT },
  );
  const panel = page.getByRole('tabpanel', { name: 'Circuit' });
  await panel.getByTestId('run-toggle').click();
  const anyway = page.getByRole('button', { name: 'Run anyway' });
  const running = panel.getByTestId('run-state').and(page.locator('[data-state="running"]'));
  await expect(anyway.or(running)).toBeVisible();
  if (await anyway.isVisible()) await anyway.click();
  await expect(running).toBeVisible();
  await page.getByRole('tab', { name: 'Maths' }).click();
  await page.getByRole('button', { name: 'Mark as done' }).click();
  await page.getByRole('button', { name: 'Back to Lessons' }).click();
  await expect(
    page.locator('[data-topic="household-wiring"]').getByTestId('lesson-counter'),
  ).toHaveText(/^1 of \d+ Household wiring Lessons completed$/);
}

test.describe('household wiring Lessons finished end to end', () => {
  test('[e2e] "a-lamp-and-a-switch" (#197)', async ({ page }) => {
    await finishLesson(page, 'a-lamp-and-a-switch');
  });
  test('[e2e] "electromagnets" (#198)', async ({ page }) => {
    await finishLesson(page, 'electromagnets');
  });
  test('[e2e] "the-electricity-meter" (#202)', async ({ page }) => {
    await finishLesson(page, 'the-electricity-meter');
  });
});

/** Marks Missions as completed in the stored progress record, to unlock later ones. */
async function unlock(page: Page, ids: readonly string[]): Promise<void> {
  await page.goto('/missions');
  await page.evaluate(async (done) => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open('sparkbench', 3);
      request.onupgradeneeded = () => {
        for (const store of ['circuits', 'progress'])
          if (!request.result.objectStoreNames.contains(store))
            request.result.createObjectStore(store);
        if (!request.result.objectStoreNames.contains('saves'))
          request.result.createObjectStore('saves', { keyPath: 'id' });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const completion = { bestScore: 1, date: '2026-01-01T00:00:00.000Z', exam: false };
    const record = {
      version: 2,
      completed: {
        missions: Object.fromEntries(done.map((m) => [m, completion])),
        lessons: {},
        quizzes: {},
        challenges: {},
      },
      badges: {},
    };
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction('progress', 'readwrite');
      tx.objectStore('progress').put(record, 'record');
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  }, ids);
}

const counter = (page: Page) => page.getByTestId('mission-step-counter');

/** Draws a Wire between two Bench Component terminals with the Wire tool. */
async function wireTerminals(page: Page, from: string, to: string): Promise<void> {
  const at = async (end: string) => {
    const [c, p] = end.split('.') as [string, string];
    const point = await page.evaluate(
      ([componentId, pinId]) =>
        window.__sparkbench!.connectionPointClientPosition({ type: 'pin', componentId, pinId }),
      [c, p] as const,
    );
    if (!point) throw new Error(`no terminal ${end}`);
    return point;
  };
  const count = await page.evaluate(() => window.__sparkbench!.circuit().wires.length);
  const tool = page.getByTestId('wire-tool');
  if ((await tool.getAttribute('aria-pressed')) !== 'true') await tool.click();
  for (const end of [from, to]) {
    const p = await at(end);
    await page.mouse.click(p.x, p.y);
  }
  await expect
    .poll(() => page.evaluate(() => window.__sparkbench!.circuit().wires.length))
    .toBe(count + 1);
  await tool.click();
}

/** Looks down on the Mission's Bench Components, so every terminal is in view. */
async function viewComponents(page: Page): Promise<void> {
  await page.evaluate(() => {
    const parts = window
      .__sparkbench!.circuit()
      .components.filter((c) => c.placement.type === 'bench')
      .map((c) => (c.placement as { position: { x: number; z: number } }).position);
    const x = parts.reduce((s, p) => s + p.x, 0) / parts.length + 10;
    const z = parts.reduce((s, p) => s + p.z, 0) / parts.length;
    window.__sparkbench!.setCamera({
      target: { x, y: 6, z },
      azimuth: 0,
      polar: 0.35,
      distance: 230,
    });
  });
  await page.waitForTimeout(400);
}

async function runMission(page: Page): Promise<void> {
  await page.getByTestId('run-toggle').click();
  const anyway = page.getByRole('button', { name: 'Run anyway' });
  const running = page.locator('[data-testid="run-state"][data-state="running"]');
  await expect(anyway.or(running)).toBeVisible();
  if (await anyway.isVisible()) await anyway.click();
  await expect(running).toBeVisible();
  const hide = page.getByTestId('check-hide');
  if (await hide.isVisible()) await hide.click();
}

test.describe('household wiring Missions finished end to end', () => {
  test('[e2e] "Light a mains lamp" (#197)', async ({ page }) => {
    await startMission(page, 'light-a-mains-lamp');
    await viewComponents(page);
    await expect(counter(page)).toHaveText('Step 1 of 3');
    await wireTerminals(page, 'mains.L', 'switch.COM');
    await wireTerminals(page, 'switch.L1', 'lamp.L');
    await expect(counter(page)).toHaveText('Step 2 of 3');
    await wireTerminals(page, 'lamp.N', 'mains.N');
    await expect(counter(page)).toHaveText('Step 3 of 3');
    await runMission(page);
    await flip(page, 'switch');
    await expect(page.getByTestId('mission-complete')).toBeVisible({ timeout: 20_000 });
  });

  test('[e2e] "Fill a tank" (#198)', async ({ page }) => {
    await unlock(page, ['build-a-doorbell']);
    await startMission(page, 'fill-a-tank');
    await viewComponents(page);
    await expect(counter(page)).toHaveText('Step 1 of 3');
    await wireTerminals(page, 'mains.L', 'float.COM');
    await wireTerminals(page, 'float.NC', 'pump.L');
    await wireTerminals(page, 'pump.N', 'mains.N');
    await expect(counter(page)).toHaveText('Step 2 of 3');
    await runMission(page);
    await expect(counter(page)).toHaveText('Step 3 of 3', { timeout: 20_000 });
    await selectInList(page, 'float');
    const slider = page.getByTestId('properties-panel').locator('input[data-stimulus="level"]');
    await slider.focus();
    await page.keyboard.press('End');
    await expect(page.getByTestId('mission-complete')).toBeVisible({ timeout: 20_000 });
  });

  test('[e2e] "Read the meter" (#202)', async ({ page }) => {
    await unlock(page, ['build-a-doorbell', 'fill-a-tank']);
    await startMission(page, 'read-the-meter');
    await viewComponents(page);
    await expect(counter(page)).toHaveText('Step 1 of 4');
    await wireTerminals(page, 'mains.L', 'meter.Lin');
    await wireTerminals(page, 'mains.N', 'meter.Nin');
    await expect(counter(page)).toHaveText('Step 2 of 4');
    await wireTerminals(page, 'meter.Lout', 'heater.L');
    await wireTerminals(page, 'meter.Nout', 'heater.N');
    await wireTerminals(page, 'heater.E', 'mains.E');
    await expect(counter(page)).toHaveText('Step 3 of 4');
    await runMission(page);
    await expect(counter(page)).toHaveText('Step 4 of 4', { timeout: 20_000 });
    await set(page, 'heater', 'power', '2000');
    await expect(page.getByTestId('mission-complete')).toBeVisible({ timeout: 20_000 });
    // The meter shows what it has counted, and what it costs.
    await selectInList(page, 'meter');
    await expect(page.getByTestId('meter-kwh')).toContainText('kWh');
    await expect(page.getByTestId('meter-cost')).toContainText('£');
  });
});

test.describe('household wiring spot-the-fault Quiz (#197)', () => {
  test('[e2e] "lighting-faults" finished end to end', async ({ page }) => {
    const quiz = JSON.parse(
      readFileSync(
        new URL('../../content/quizzes/lighting-faults/lighting-faults.json', import.meta.url),
        'utf8',
      ),
    ) as { questions: { answer: { id: string } }[] };
    await page.goto('/quiz');
    await reveal(page, '[data-quiz="lighting-faults"]');
    await page.locator('[data-quiz="lighting-faults"]').click();
    await page.waitForFunction(
      () => (window.__sparkbenchEmbeds?.spot?.frameCount() ?? 0) > 3,
      null,
      { timeout: FIRST_FRAMES_TIMEOUT },
    );
    for (const { answer } of quiz.questions) {
      await page.locator(`[data-testid="spot-choice"][data-id="${answer.id}"]`).click();
      await expect(page.getByTestId('quiz-feedback')).toHaveAttribute('data-result', 'right');
      await page.getByTestId('quiz-next').click();
    }
    const n = quiz.questions.length;
    await expect(page.getByTestId('quiz-result')).toHaveText(
      new RegExp(`You scored ${n} out of ${n}\\.`),
    );
  });
});
