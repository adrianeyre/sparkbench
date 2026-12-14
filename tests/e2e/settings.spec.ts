import { expect, test, type Page } from '@playwright/test';

import type { Circuit } from '../../src/model/circuit';
import {
  buttonCircuit,
  current,
  load,
  openWithHooks,
  potCircuit,
  runFor,
  selectInList,
  switchesCircuit,
  topView,
} from './circuits';

/** #36: Settings (saved, undoable) versus Stimuli (Run only). */

async function centreOf(page: Page, componentId: string) {
  const p = await page.evaluate(
    (id) => window.__sparkbench!.componentClientPosition(id),
    componentId,
  );
  if (!p) throw new Error(`${componentId} is not on screen`);
  return p;
}

const settings = (page: Page, id: string) =>
  page.evaluate(
    (cid) => window.__sparkbench!.circuit().components.find((c) => c.id === cid)?.settings,
    id,
  );

test.describe('Settings and Stimuli (#36)', () => {
  test('during a Run, holding the push button lights an LED wired through it and releasing turns it off', async ({
    page,
  }) => {
    await openWithHooks(page);
    await load(page, buttonCircuit());
    await topView(page);
    await runFor(page);
    expect(await current(page, 'led/d')).toBeLessThan(1e-4);

    const button = await centreOf(page, 'button');
    await page.mouse.move(button.x, button.y);
    await page.mouse.down();
    await expect.poll(() => current(page, 'led/d')).toBeGreaterThan(0.005);
    await expect
      .poll(() => page.evaluate(() => window.__sparkbench!.ledIntensity('led')))
      .toBeGreaterThan(0);
    await page.mouse.up();
    await expect.poll(() => current(page, 'led/d')).toBeLessThan(1e-4);
    // Holding the button never touched the Circuit or its history.
    expect(await settings(page, 'button')).toEqual({});
    await expect(page.getByRole('button', { name: /^Undo/ })).toHaveAccessibleName(
      'Undo import circuit',
    );
  });

  test('turning a potentiometer during a Run changes LED current continuously', async ({
    page,
  }) => {
    await openWithHooks(page);
    await load(page, potCircuit(0.2));
    await topView(page);
    await runFor(page);
    const knob = await centreOf(page, 'pot');
    await page.mouse.move(knob.x, knob.y);
    await page.mouse.down();
    const readings: number[] = [await current(page, 'led/d')];
    for (let i = 1; i <= 6; i++) {
      await page.mouse.move(knob.x + i * 15, knob.y, { steps: 3 });
      const previous = readings.at(-1)!;
      await expect.poll(() => current(page, 'led/d')).not.toBeCloseTo(previous, 6);
      readings.push(await current(page, 'led/d'));
    }
    await page.mouse.up();
    // Each step moved the current the same way: a continuous change, not a jump.
    const steps = readings.slice(1).map((r, i) => r - readings[i]!);
    expect(steps.every((d) => d < 0) || steps.every((d) => d > 0)).toBe(true);
    expect(new Set(readings.map((r) => r.toFixed(6))).size).toBe(readings.length);
    // The whole drag is one undo step.
    expect((await settings(page, 'pot'))!.wiper).toBeGreaterThan(0.2);
    await page.getByRole('button', { name: /^Undo change setting/ }).click();
    expect((await settings(page, 'pot'))!.wiper).toBe(0.2);
  });

  test('toggle position is restored after reload; push-button pressed state is not', async ({
    page,
  }) => {
    await openWithHooks(page);
    await load(page, switchesCircuit());
    await topView(page, 0);

    // Flip the toggle on the Bench (a saved Setting): auto-save (#43) writes the Circuit.
    const toggle = await centreOf(page, 'toggle');
    await page.mouse.click(toggle.x, toggle.y);
    await expect.poll(async () => (await settings(page, 'toggle'))!.on).toBe(true);

    // Hold the push button from the keyboard (a Stimulus) past the auto-save delay.
    await selectInList(page, 'button');
    const hold = page.getByTestId('stimulus-pressed');
    await hold.focus();
    await page.keyboard.down('Space');
    await expect(hold).toHaveAttribute('aria-pressed', 'true');
    await page.waitForTimeout(1500);

    // Reload: the auto-saved Circuit comes back.
    await page.reload();
    await page.keyboard.up('Space');
    await page.waitForFunction(() => (window.__sparkbench?.frameCount() ?? 0) > 3);
    await expect.poll(async () => (await settings(page, 'toggle'))?.on).toBe(true);
    await selectInList(page, 'toggle');
    await expect(page.getByTestId('setting-on')).toBeChecked();
    await selectInList(page, 'button');
    await expect(page.getByTestId('stimulus-pressed')).toHaveAttribute('aria-pressed', 'false');
    // Nothing about the press was saved: a Run leaves the LED behind the button dark.
    await page.waitForFunction(() => window.__sparkbenchSim !== undefined);
    await runFor(page);
    expect(await current(page, 'led/d')).toBeLessThan(1e-4);
  });

  test('all Settings controls are keyboard operable and labelled with units', async ({ page }) => {
    await openWithHooks(page);
    const supply = (id: string, definitionId: string, z: number, settings: object) => ({
      id,
      definitionId,
      placement: { type: 'bench', position: { x: -80, y: 0, z } },
      rotation: 0,
      settings,
    });
    const on = (id: string, definitionId: string, pins: Record<string, string>, s: object) => ({
      id,
      definitionId,
      placement: {
        type: 'board',
        boardId: 'bb',
        pins: Object.fromEntries(
          Object.entries(pins).map(([p, h]) => [p, { type: 'hole', holeId: h }]),
        ),
      },
      rotation: 0,
      settings: s,
    });
    const circuit = {
      boards: [{ id: 'bb', kind: 'breadboard', position: { x: 0, y: 0, z: 0 }, rotation: 0 }],
      components: [
        supply('battery', 'battery', 0, { voltage: 9 }),
        supply('psu', 'dc-supply', 60, { voltage: 5, currentLimit: 1 }),
        on('resistor', 'resistor', { 1: 'a10', 2: 'a14' }, { resistance: 220 }),
        on('capacitor', 'capacitor', { positive: 'a20', negative: 'a21' }, { capacitance: 100e-6 }),
        on(
          'pot',
          'potentiometer',
          { 1: 'a30', wiper: 'a31', 2: 'a32' },
          { resistance: 10_000, wiper: 0.5 },
        ),
        on('led', 'led', { anode: 'a40', cathode: 'a41' }, { colour: 'red' }),
        on('toggle', 'toggle-switch', { 1: 'a50', 2: 'a52' }, { on: false }),
      ],
      wires: [],
    } as unknown as Circuit;
    await load(page, circuit);

    const expectations: [string, string[]][] = [
      ['battery', ['Voltage (V)']],
      ['psu', ['Voltage (V)', 'Current limit (A)']],
      ['resistor', ['Resistance (Ω)']],
      ['capacitor', ['Capacitance (F)']],
      ['pot', ['Resistance (Ω)', 'Knob position (%)']],
      ['led', ['Colour']],
      ['toggle', ['Switch on']],
    ];
    for (const [id, labels] of expectations) {
      await selectInList(page, id);
      for (const label of labels)
        await expect(page.getByTestId('properties-panel').getByLabel(label)).toBeVisible();
    }

    // Lists: type-ahead from the keyboard.
    await selectInList(page, 'resistor');
    await page.getByLabel('Resistance (Ω)').focus();
    await page.keyboard.press('4');
    await expect.poll(async () => (await settings(page, 'resistor'))!.resistance).toBe(470);
    // Sliders: arrow keys.
    await selectInList(page, 'pot');
    await page.getByLabel('Knob position (%)').focus();
    await page.keyboard.press('ArrowRight');
    await expect.poll(async () => (await settings(page, 'pot'))!.wiper).toBeCloseTo(0.51, 6);
    await expect(page.getByLabel('Knob position (%)')).toHaveAttribute('aria-valuetext', '51 %');
    // Checkboxes: Space.
    await selectInList(page, 'toggle');
    await page.getByLabel('Switch on').focus();
    await page.keyboard.press('Space');
    await expect.poll(async () => (await settings(page, 'toggle'))!.on).toBe(true);
    // Every control shows a visible focus ring.
    const outline = await page
      .getByLabel('Switch on')
      .evaluate((el) => getComputedStyle(el).outlineStyle);
    expect(outline).not.toBe('none');
  });
});
