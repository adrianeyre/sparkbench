import { expect, test } from '@playwright/test';

import {
  current,
  ledCircuit,
  load,
  openWithHooks,
  runFor,
  runState,
  selectInList,
  simTime,
  waitForWorkerPaused,
} from './circuits';
import { choose } from './helpers';

/** #35: Run, Pause, Step and Reset, the Time scale, and edits that end the Run. */
test.describe('Run controls (#35)', () => {
  test.beforeEach(async ({ page }) => {
    await openWithHooks(page);
    await load(page, ledCircuit());
  });

  test('Run on a battery + resistor + LED Circuit advances simulated time; Pause stops it; Reset returns it to 0', async ({
    page,
  }) => {
    const toggle = page.getByTestId('run-toggle');
    await expect(toggle).toHaveText(/Run/);
    await runFor(page, 0.2);
    await expect(page.getByTestId('run-state')).toHaveText(/Running/);
    expect(await current(page, 'led/d')).toBeGreaterThan(0.01);

    await page.getByRole('button', { name: 'Pause' }).click();
    await expect(page.getByTestId('run-state')).toHaveText(/Paused/);
    await waitForWorkerPaused(page);
    const paused = await simTime(page);
    await page.waitForTimeout(400);
    expect(await simTime(page)).toBe(paused);

    await page.getByTestId('run-reset').click();
    await expect(page.getByTestId('run-state')).toHaveText(/Stopped/);
    await expect(page.getByTestId('simulated-time')).toHaveText('Simulated time: 0.000 s');
    expect(await simTime(page)).toBe(0);
  });

  test('moving a Component during a Run ends the Run and shows the notice', async ({ page }) => {
    await runFor(page);
    const before = await page.evaluate(
      () => window.__sparkbench!.circuit().components.find((c) => c.id === 'resistor')!.placement,
    );
    // Select the resistor and move it one Hole with the arrow keys on the Bench (#26).
    await selectInList(page, 'resistor');
    await page.locator('canvas.bench-canvas').focus();
    await page.keyboard.press('ArrowUp');
    await expect
      .poll(() =>
        page.evaluate(
          () =>
            window.__sparkbench!.circuit().components.find((c) => c.id === 'resistor')!.placement,
        ),
      )
      .not.toEqual(before);
    await expect(page.getByTestId('run-notice')).toHaveText(/Run stopped: circuit changed/);
    await expect(page.getByTestId('run-state')).toHaveText(/Stopped/);
    expect(await runState(page)).toBe('idle');
    expect(await simTime(page)).toBe(0);
  });

  test("changing a resistor's value during a Run does not end the Run", async ({ page }) => {
    await runFor(page);
    const before = await current(page, 'led/d');
    await selectInList(page, 'resistor');
    await choose(page.getByTestId('setting-resistance'), { label: '1 kΩ' });
    await expect.poll(() => current(page, 'led/d')).toBeLessThan(before * 0.7);
    expect(await runState(page)).toBe('running');
    await expect(page.getByTestId('run-notice')).toBeEmpty();
    await expect(page.getByTestId('run-state')).toHaveText(/Running/);
  });

  test('Step advances simulated time by exactly one sample interval while paused', async ({
    page,
  }) => {
    const step = page.getByTestId('run-step');
    await expect(step).toBeDisabled();
    await runFor(page);
    await page.getByTestId('run-toggle').click();
    await expect(page.getByTestId('run-state')).toHaveText(/Paused/);
    await expect(step).toBeEnabled();
    await waitForWorkerPaused(page);
    const before = await simTime(page);
    await step.click();
    await expect.poll(() => simTime(page)).toBeGreaterThan(before);
    expect((await simTime(page)) - before).toBeCloseTo(0.001, 9);
    await step.click();
    await expect.poll(() => simTime(page)).toBeCloseTo(before + 0.002, 9);
  });

  test('controls are keyboard operable, have accessible names, and the Run state is announced', async ({
    page,
  }) => {
    const controls = page.getByRole('toolbar', { name: 'Run controls' });
    await expect(controls.getByRole('button', { name: 'Run' })).toBeVisible();
    await expect(controls.getByRole('button', { name: 'Step' })).toBeVisible();
    await expect(controls.getByRole('button', { name: 'Reset' })).toBeVisible();
    await expect(controls.getByRole('combobox', { name: 'Time scale' })).toBeVisible();
    const state = page.getByTestId('run-state');
    await expect(state).toHaveAttribute('aria-live', 'polite');
    await expect(state).toHaveAttribute('role', 'status');

    // Keyboard: Enter on Run, then Space on the Bench pauses and resumes.
    await controls.getByRole('button', { name: 'Run' }).focus();
    await page.keyboard.press('Enter');
    await expect(state).toHaveText(/Running/);
    await page.locator('canvas.bench-canvas').focus();
    await page.keyboard.press('Space');
    await expect(state).toHaveText(/Paused/);
    await page.keyboard.press('Space');
    await expect(state).toHaveText(/Running/);

    // The Time scale changes from the keyboard too.
    await controls.getByRole('combobox', { name: 'Time scale' }).focus();
    // Type-ahead picks "0.1× slow motion" (arrow keys open the list on some platforms).
    await page.keyboard.press('0');
    await expect(controls.getByRole('combobox', { name: 'Time scale' })).toHaveAttribute(
      'data-value',
      '0.1',
    );

    await controls.getByRole('button', { name: 'Reset' }).focus();
    await page.keyboard.press('Enter');
    await expect(state).toHaveText(/Stopped/);
  });
});
