import { expect, test, type Page } from '@playwright/test';

import { generatorLedCircuit, load, openWithHooks, pressRun, rcCircuit, simTime } from './circuits';
import { choose } from './helpers';

/** #62: the oscilloscope. */

/** The scope screen's SVG size, and its 10 × 8 divisions. */
const SCREEN = { width: 320, height: 256, divisionsX: 10, divisionsY: 8 };

async function openScope(page: Page) {
  await page.getByTestId('scope-toggle').click();
  await expect(page.getByRole('region', { name: 'Oscilloscope' })).toBeVisible();
}

/** Puts a channel's probe on a Hole through the undo history, as placing it would. */
async function probe(page: Page, channel: 'ch1' | 'ch2', holeId: string) {
  await page.evaluate(
    ([ch, id]) =>
      window.__sparkbenchSim!.apply({
        type: 'setProbe',
        channel: ch as 'ch1' | 'ch2',
        at: { type: 'hole', boardId: 'bb', holeId: id! },
      }),
    [channel, holeId],
  );
  await expect(page.getByTestId(`scope-probe-${channel}`)).toContainText(`Hole ${holeId}`);
}

async function chooseSetting(page: Page, testId: string, value: string) {
  await choose(page.getByTestId(testId), value);
}

async function fill(page: Page, testId: string, value: string) {
  const input = page.getByTestId(testId);
  await input.fill(value);
  await input.dispatchEvent('change');
}

/** The shown sweep: its start (simulated s) and a channel's trace as (time, volts) points. */
async function readTrace(
  page: Page,
  channel: 'ch1' | 'ch2',
  setup: { timePerDiv: number; voltsPerDiv: number; offset: number },
) {
  const screen = page.getByTestId('scope-screen');
  const start = Number(await screen.getAttribute('data-sweep-start'));
  const d = (await page.getByTestId(`scope-trace-${channel}`).getAttribute('d')) ?? '';
  const span = setup.timePerDiv * SCREEN.divisionsX;
  const points = [...d.matchAll(/[ML]([-\d.]+) ([-\d.]+)/g)].map((match) => {
    const x = Number(match[1]);
    const y = Number(match[2]);
    return {
      time: start + (x / SCREEN.width) * span,
      volts:
        ((SCREEN.height / 2 - y) / SCREEN.height) * SCREEN.divisionsY * setup.voltsPerDiv -
        setup.offset,
    };
  });
  return { start, points };
}

/** Linear interpolation of when a rising trace first reaches `level`. */
function crossing(points: readonly { time: number; volts: number }[], level: number): number {
  for (let i = 1; i < points.length; i += 1) {
    const a = points[i - 1]!;
    const b = points[i]!;
    if (a.volts < level && b.volts >= level)
      return a.time + ((level - a.volts) / (b.volts - a.volts)) * (b.time - a.time);
  }
  throw new Error(`the trace never reaches ${level} V`);
}

/** Sets up the RC charging view: CH1 on the capacitor, 50 ms/div, 2 V/div, −4 V offset. */
async function rcSetup(page: Page) {
  await openWithHooks(page);
  await load(page, rcCircuit());
  await openScope(page);
  await probe(page, 'ch1', 'e14');
  await chooseSetting(page, 'scope-time-div', String(50e-3));
  await chooseSetting(page, 'scope-volts-div-ch1', '2');
  await fill(page, 'scope-offset-ch1', '-4');
  await fill(page, 'scope-trigger-level', '0.05');
  await chooseSetting(page, 'scope-trigger-mode', 'normal');
}

test.describe('Oscilloscope (#62)', () => {
  // Waiting for a full sweep of simulated time takes a while on a loaded machine.
  test.describe.configure({ timeout: 90_000 });

  test('probing an RC capacitor while running shows the charging curve, 63 % at RC', async ({
    page,
  }) => {
    await rcSetup(page);
    await pressRun(page);
    const screen = page.getByTestId('scope-screen');
    await expect(screen).toHaveAttribute('data-triggered', 'true', { timeout: 15_000 });

    const setup = { timePerDiv: 50e-3, voltsPerDiv: 2, offset: -4 };
    const { start, points } = await readTrace(page, 'ch1', setup);
    expect(points.length).toBeGreaterThan(100);
    // The Run starts with the capacitor empty at t = 0, so the 63.2 % point is at τ = RC.
    const tau = 10_000 * 10e-6;
    expect(start).toBeLessThan(0.02);
    const t63 = crossing(points, 5 * (1 - Math.exp(-1)));
    expect(Math.abs(t63 - tau) / tau).toBeLessThan(0.05);
    // And it is an exponential: 86.5 % at 2τ.
    const t86 = crossing(points, 5 * (1 - Math.exp(-2)));
    expect(Math.abs(t86 - 2 * tau) / (2 * tau)).toBeLessThan(0.05);
  });

  test('changing time/div while running rescales the trace without resetting the Run', async ({
    page,
  }) => {
    await openWithHooks(page);
    await load(page, generatorLedCircuit(5));
    await openScope(page);
    await probe(page, 'ch1', 'e10');
    await chooseSetting(page, 'scope-time-div', String(20e-3));
    await pressRun(page);
    const screen = page.getByTestId('scope-screen');
    await expect(screen).toHaveAttribute('data-triggered', 'true', { timeout: 15_000 });
    await expect(page.getByTestId('scope-status')).toHaveText('triggered');
    const before = await simTime(page);

    await chooseSetting(page, 'scope-time-div', String(50e-3));
    // Still the same Run: running, and simulated time carried on from where it was.
    await expect(page.getByTestId('run-state')).toContainText('Running');
    expect(await simTime(page)).toBeGreaterThanOrEqual(before);
    await expect(screen).toHaveAccessibleName(/50 ms per division/);
    // The screen now spans 10 × 50 ms of simulated time.
    await expect
      .poll(async () => {
        const from = Number(
          (await page.getByTestId('scope-axis-from').textContent())!.match(/[\d.]+/)![0],
        );
        const to = Number(
          (await page.getByTestId('scope-axis-to').textContent())!.match(/[\d.]+/)![0],
        );
        return Math.round((to - from) * 1000);
      })
      .toBe(500);
    // A 5 Hz square wave fills 2.5 periods of the wider screen: count its rising edges.
    await expect
      .poll(async () => {
        const { points } = await readTrace(page, 'ch1', {
          timePerDiv: 50e-3,
          voltsPerDiv: 1,
          offset: 0,
        });
        let rises = 0;
        for (let i = 1; i < points.length; i += 1)
          if (points[i - 1]!.volts < 2.5 && points[i]!.volts >= 2.5) rises += 1;
        return rises;
      })
      .toBeGreaterThanOrEqual(2);
  });

  test('when the Run falls behind real time, the axis is simulated time and the curve is unchanged', async ({
    page,
  }) => {
    await rcSetup(page);
    // Slow every solver step, so the Run can't keep up with 1×. 5 ms was not always enough:
    // once the curve flattens the solver takes long steps and caught up again.
    await page.evaluate(() => window.__sparkbenchSim!.slowdown(20));
    await pressRun(page);
    await expect(page.getByTestId('running-slow')).toContainText(/Running at 0\.\d+×/, {
      timeout: 15_000,
    });
    const screen = page.getByTestId('scope-screen');
    await expect(screen).toHaveAttribute('data-triggered', 'true', { timeout: 60_000 });
    await expect(page.getByText('Simulated time', { exact: true })).toBeVisible();
    await expect(page.getByTestId('scope-axis-to')).toHaveText(/to 0\.5\d* s/);

    const setup = { timePerDiv: 50e-3, voltsPerDiv: 2, offset: -4 };
    const { points } = await readTrace(page, 'ch1', setup);
    const t63 = crossing(points, 5 * (1 - Math.exp(-1)));
    expect(Math.abs(t63 - 0.1) / 0.1).toBeLessThan(0.05);
    await page.evaluate(() => window.__sparkbenchSim!.slowdown(0));
  });

  test('CH1 and CH2 are told apart without colour, and every control works from the keyboard', async ({
    page,
  }) => {
    await openWithHooks(page);
    await load(page, generatorLedCircuit(5));
    // Aim at Hole e10 (the generator's output), so keyboard placement starts there.
    await page.evaluate(() => {
      const p = window.__sparkbench!.connectionPointWorldPosition({
        type: 'hole',
        boardId: 'bb',
        holeId: 'e10',
      })!;
      window.__sparkbench!.setCamera({ target: p, azimuth: 0, polar: 0.5, distance: 170 });
    });
    await page.waitForTimeout(200);
    // Open the scope from the keyboard.
    await page.getByTestId('scope-toggle').focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('region', { name: 'Oscilloscope' })).toBeVisible();

    // Place CH1 with the keyboard, like a multimeter probe.
    await page.getByTestId('scope-place-ch1').focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('canvas.bench-canvas')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('scope-probe-ch1')).toContainText('Hole e10');
    await probe(page, 'ch2', 'e15');

    // Every control is reachable by Tab and named.
    for (const id of [
      'scope-time-div',
      'scope-place-ch1',
      'scope-remove-ch1',
      'scope-volts-div-ch1',
      'scope-offset-ch1',
      'scope-place-ch2',
      'scope-remove-ch2',
      'scope-volts-div-ch2',
      'scope-offset-ch2',
      'scope-trigger-source',
      'scope-trigger-edge',
      'scope-trigger-level',
      'scope-trigger-mode',
    ]) {
      const control = page.getByTestId(id);
      await control.focus();
      await expect(control).toBeFocused();
      await expect(control).toHaveAccessibleName(/\S/);
      expect(await control.evaluate((el) => (el as HTMLElement).tabIndex)).toBeGreaterThanOrEqual(
        0,
      );
    }
    // Change time/div from the keyboard (type-ahead: "5" picks the next 5 × 10ⁿ setting).
    await page.getByTestId('scope-time-div').focus();
    await page.keyboard.press('5');
    await expect(page.getByTestId('scope-time-div')).toHaveAttribute('data-value', /^0\.0*5$/);

    await pressRun(page);
    // Both traces are drawn (CH2, on the generator's 0 V side, is a flat line).
    await expect(page.getByTestId('scope-trace-ch1')).toHaveAttribute('d', /^M.*L/, {
      timeout: 15_000,
    });
    await expect(page.getByTestId('scope-trace-ch2')).toHaveAttribute('d', /^M.*L/);
    // Each trace carries its channel name on screen, and CH2 is dashed: not colour alone.
    const screen = page.getByTestId('scope-screen');
    await expect(screen.locator('text', { hasText: 'CH1' })).toHaveCount(1);
    await expect(screen.locator('text', { hasText: 'CH2' })).toHaveCount(1);
    const dash = (channel: string) =>
      page
        .getByTestId(`scope-trace-${channel}`)
        .evaluate((el) => getComputedStyle(el).strokeDasharray);
    expect(await dash('ch1')).toBe('none');
    expect(await dash('ch2')).not.toBe('none');
    // The screen's accessible name lists both channels.
    await expect(screen).toHaveAccessibleName(/CH1 at .* per division, CH2 at .* per division/);
  });
});
