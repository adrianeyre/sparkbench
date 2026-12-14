import { expect, type Page } from '@playwright/test';

import type { Circuit, Component, Wire } from '../../src/model/circuit';
import type { SparkbenchTestHooks } from '../../src/ui/simulation/test-hooks';
import { FIRST_FRAMES_TIMEOUT } from './helpers';

/**
 * Test Circuits for the Run, Settings, Instrument and Challenge specs, and
 * helpers to load them through the `?test-hooks` hooks. Every Circuit has one
 * breadboard with id `bb`, so Holes are `hole:bb:<id>`.
 */
declare global {
  interface Window {
    __sparkbenchSim?: SparkbenchTestHooks;
  }
}

const board = { id: 'bb', kind: 'breadboard', position: { x: 0, y: 0, z: 0 }, rotation: 0 };
const hole = (holeId: string) => ({ type: 'hole' as const, boardId: 'bb', holeId });
const pin = (componentId: string, pinId: string) => ({
  type: 'pin' as const,
  componentId,
  pinId,
});
const wire = (id: string, from: Wire['from'], to: Wire['to'], colour = '#d62828'): Wire => ({
  id,
  from,
  to,
  bendPoints: [],
  colour,
});
const onBoard = (
  id: string,
  definitionId: string,
  pins: Record<string, string>,
  settings: Component['settings'],
  rotation = 0,
): Component => ({
  id,
  definitionId,
  placement: {
    type: 'board',
    boardId: 'bb',
    pins: Object.fromEntries(
      Object.entries(pins).map(([p, holeId]) => [p, { type: 'hole', holeId }]),
    ),
  },
  rotation,
  settings,
});
const source = (definitionId: 'battery' | 'dc-supply', voltage = 9): Component => ({
  id: 'supply',
  definitionId,
  placement: { type: 'bench', position: { x: -60, y: 0, z: 30 } },
  rotation: 0,
  settings: definitionId === 'battery' ? { voltage } : { voltage, currentLimit: 1 },
});
const leads = [
  wire('lead-plus', pin('supply', 'positive'), hole('tp1')),
  wire('lead-minus', pin('supply', 'negative'), hole('tn1'), '#1d1d1d'),
];
const circuit = (supply: Component, components: Component[], wires: Wire[]): Circuit => ({
  boards: [board],
  components: [supply, ...components],
  wires: [...leads, ...wires],
});

/** 9 V battery → resistor (a10–a14) → red LED (b14–b15) → − rail. */
export function ledCircuit(resistance = 470): Circuit {
  return circuit(
    source('battery'),
    [
      onBoard('resistor', 'resistor', { 1: 'a10', 2: 'a14' }, { resistance }),
      onBoard('led', 'led', { anode: 'b14', cathode: 'b15' }, { colour: 'red' }),
    ],
    [wire('w1', hole('tp2'), hole('e10')), wire('w2', hole('e15'), hole('tn2'), '#1d1d1d')],
  );
}

/** A red LED straight across 9 V: it burns out at once. */
export function ledNoResistor(): Circuit {
  return circuit(
    source('battery'),
    [onBoard('led', 'led', { anode: 'b20', cathode: 'b21' }, { colour: 'red' })],
    [wire('w1', hole('tp2'), hole('e20')), wire('w2', hole('e21'), hole('tn2'), '#1d1d1d')],
  );
}

/** The LED circuit plus a Wire straight from the + rail to the − rail. */
export function shortCircuit(): Circuit {
  const base = ledCircuit();
  return {
    ...base,
    wires: [...base.wires, wire('short', hole('tp20'), hole('tn20'), '#e9c46a')],
  };
}

/** A 9 V bench supply across a 1 kΩ resistor (a10–a14). */
export function supplyAndResistor(): Circuit {
  return circuit(
    source('dc-supply'),
    [onBoard('resistor', 'resistor', { 1: 'a10', 2: 'a14' }, { resistance: 1000 })],
    [wire('w1', hole('tp2'), hole('e10')), wire('w2', hole('e14'), hole('tn2'), '#1d1d1d')],
  );
}

/**
 * 9 V → potentiometer (pin 1 at a20, wiper a21, pin 2 a22 unused) → red LED
 * (b30–b31) → − rail. The wiper Setting sets the series resistance.
 */
export function potCircuit(wiper = 0.5): Circuit {
  return circuit(
    source('battery'),
    [
      onBoard(
        'pot',
        'potentiometer',
        { 1: 'a20', wiper: 'a21', 2: 'a22' },
        { resistance: 10_000, wiper },
      ),
      onBoard('led', 'led', { anode: 'b30', cathode: 'b31' }, { colour: 'red' }),
    ],
    [
      wire('w1', hole('tp4'), hole('e20')),
      wire('w2', hole('d21'), hole('d30')),
      wire('w3', hole('e31'), hole('tn4'), '#1d1d1d'),
    ],
  );
}

/** 9 V → 470 Ω → push button (straddling the centre gap) → red LED → − rail. */
export function buttonCircuit(): Circuit {
  return circuit(
    source('battery'),
    [
      onBoard('resistor', 'resistor', { 1: 'a10', 2: 'a14' }, { resistance: 470 }),
      onBoard('button', 'push-button', { 1: 'e30', 2: 'e32', '1b': 'f30', '2b': 'f32' }, {}),
      onBoard('led', 'led', { anode: 'a32', cathode: 'a33' }, { colour: 'red' }),
    ],
    [
      wire('w1', hole('tp2'), hole('e10')),
      wire('w2', hole('c14'), hole('c30')),
      wire('w3', hole('c33'), hole('tn6'), '#1d1d1d'),
    ],
  );
}

/** A battery, a toggle switch, a push button and the LED, for Settings vs Stimuli. */
export function switchesCircuit(): Circuit {
  const base = buttonCircuit();
  return {
    ...base,
    components: [
      ...base.components,
      // In parallel with the cathode wire, so it never floats.
      onBoard('toggle', 'toggle-switch', { 1: 'd33', 2: 'd35' }, { on: false }),
    ],
    wires: [...base.wires, wire('w4', hole('e35'), hole('tn7'), '#1d1d1d')],
  };
}

/** 9 V → 470 Ω → toggle switch (d14–d16, in series) → red LED (b16–b17) → − rail. */
export function toggleLedCircuit(on = false): Circuit {
  return circuit(
    source('battery'),
    [
      onBoard('resistor', 'resistor', { 1: 'a10', 2: 'a14' }, { resistance: 470 }),
      onBoard('toggle', 'toggle-switch', { 1: 'd14', 2: 'd16' }, { on }),
      onBoard('led', 'led', { anode: 'b16', cathode: 'b17' }, { colour: 'red' }),
    ],
    [wire('w1', hole('tp2'), hole('e10')), wire('w2', hole('e17'), hole('tn2'), '#1d1d1d')],
  );
}

/**
 * A 5 V bench supply → 10 kΩ (a10–a14) → 10 µF capacitor (b14–b18) → − rail:
 * τ = RC = 0.1 s (the supply's 0.01 Ω doesn't matter).
 */
export function rcCircuit(): Circuit {
  return circuit(
    source('dc-supply', 5),
    [
      onBoard('resistor', 'resistor', { 1: 'a10', 2: 'a14' }, { resistance: 10_000 }),
      onBoard(
        'capacitor',
        'capacitor',
        { positive: 'b14', negative: 'b18' },
        { capacitance: 10e-6 },
      ),
    ],
    [wire('w1', hole('tp2'), hole('e10')), wire('w2', hole('e18'), hole('tn2'), '#1d1d1d')],
  );
}

/** A function generator (0–5 V square) → 220 Ω (a10–a14) → red LED (b14–b15) → generator −. */
export function generatorLedCircuit(frequency = 1): Circuit {
  const generator: Component = {
    id: 'generator',
    definitionId: 'function-generator',
    placement: { type: 'bench', position: { x: -60, y: 0, z: 30 } },
    rotation: 0,
    settings: { waveform: 'square', frequency, amplitude: 2.5, offset: 2.5 },
  };
  return {
    boards: [board],
    components: [
      generator,
      onBoard('resistor', 'resistor', { 1: 'a10', 2: 'a14' }, { resistance: 220 }),
      onBoard('led', 'led', { anode: 'b14', cathode: 'b15' }, { colour: 'red' }),
    ],
    wires: [
      wire('lead-plus', pin('generator', 'positive'), hole('e10')),
      wire('lead-minus', pin('generator', 'negative'), hole('e15'), '#1d1d1d'),
    ],
  };
}

/** Opens the app with the test hooks and waits for the Bench to draw. */
export async function openWithHooks(page: Page, query = ''): Promise<void> {
  await page.goto(`/?test-hooks${query}`);
  await page.waitForFunction(() => window.__sparkbenchSim !== undefined);
  // Or the Bench says it cannot draw (no WebGL, as in Firefox on some GPU-less machines):
  // the panels and the Run work without it.
  await page.waitForFunction(
    () =>
      (window.__sparkbench?.frameCount() ?? 0) > 3 ||
      document.querySelector('[data-testid="renderer-unsupported"]') !== null,
    null,
    { timeout: FIRST_FRAMES_TIMEOUT },
  );
}

/** Replaces the Circuit, as an import would. */
export async function load(page: Page, circuit: Circuit): Promise<void> {
  await page.evaluate((c) => window.__sparkbenchSim!.load(c), circuit);
}

export const simTime = (page: Page) => page.evaluate(() => window.__sparkbenchSim!.time());
export const runState = (page: Page) => page.evaluate(() => window.__sparkbenchSim!.runState());
export const current = (page: Page, element: string) =>
  page.evaluate((id) => Math.abs(window.__sparkbenchSim!.elementValue(id)?.current ?? 0), element);

/** Waits until the worker has acknowledged a Pause, so simulated time has stopped. */
export async function waitForWorkerPaused(page: Page): Promise<void> {
  await expect.poll(() => page.evaluate(() => window.__sparkbenchSim!.workerRunning())).toBe(false);
}

/** Presses Run in the toolbar and waits for simulated time to pass `after` seconds. */
/** Presses Run, choosing "Run anyway" when the pre-power check stops at a short circuit (#37). */
export async function pressRun(page: Page): Promise<void> {
  await page.getByTestId('run-toggle').click();
  const anyway = page.getByRole('button', { name: 'Run anyway' });
  const running = page.getByTestId('run-state').filter({ hasText: /Running/ });
  await expect(anyway.or(running)).toBeVisible();
  if (await anyway.isVisible()) await anyway.click();
}

export async function runFor(page: Page, after = 0.05): Promise<void> {
  await pressRun(page);
  await expect.poll(() => simTime(page), { timeout: 15_000 }).toBeGreaterThan(after);
}

/** A close top-down view of the middle of the breadboard. */
export async function topView(page: Page, x = -20): Promise<void> {
  await page.evaluate(
    (tx) =>
      window.__sparkbench!.setCamera({
        target: { x: tx, y: 8, z: 0 },
        azimuth: 0,
        polar: 0.5,
        distance: 170,
      }),
    x,
  );
  // Let the camera settle before reading screen positions.
  await page.waitForTimeout(300);
}

/** Selects a Component with its Select button in the Circuit summary. */
export async function selectInList(page: Page, componentId: string): Promise<void> {
  await page
    .locator(`[data-component-id="${componentId}"]`)
    .getByTestId('select-component')
    .click();
}
