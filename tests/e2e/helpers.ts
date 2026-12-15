import { existsSync } from 'node:fs';

import { expect, test, type Locator, type Page } from '@playwright/test';
import type { SparkbenchHooks } from '../../src/ui/bench/testHooks';
import './circuits';

declare global {
  interface Window {
    __sparkbench?: SparkbenchHooks;
  }
}

/**
 * Picks an option in one of Sparkbench's drop-downs (src/ui/Dropdown.svelte,
 * ADR-0057), by its value or `{ label }`, the way a user does: open it, press the option.
 */
export async function choose(field: Locator, option: string | { label: string }): Promise<void> {
  // By id from here on: choosing a language renames the field's label.
  const id = await field.getAttribute('id');
  const button = field.page().locator(`[id="${id}"]`);
  await button.click();
  const list = field.page().locator(`[id="${id}-list"]`);
  const item =
    typeof option === 'string'
      ? list.locator(`[role="option"][data-value="${option}"]`)
      : list.getByRole('option', { name: option.label, exact: true });
  await item.click();
  await expect(button).toHaveAttribute('aria-expanded', 'false');
}

/** Id of the first Board in the Circuit (ids are random). */
export async function boardId(page: Page): Promise<string> {
  const id = await page.evaluate(() => window.__sparkbench!.circuit().boards[0]?.id);
  if (!id) throw new Error('No Board on the Bench');
  return id;
}

/** A Placement with each Pin in the given Hole, as the save format records it. */
export function inHoles(board: string, pins: Record<string, string>) {
  return {
    type: 'board',
    boardId: board,
    pins: Object.fromEntries(
      Object.entries(pins).map(([pin, holeId]) => [pin, { type: 'hole', holeId }]),
    ),
  };
}

/**
 * How long to wait for the Bench's (or a 3D stage's) first frames. Seconds with a GPU; on
 * CI's software renderer, building and compiling the first scene can take over a minute.
 */
export const FIRST_FRAMES_TIMEOUT = 90_000;

/** Waits until the Bench has rendered a few frames. */
export async function waitForBench(page: Page): Promise<void> {
  await page.waitForFunction(() => (window.__sparkbench?.frameCount() ?? 0) > 3, null, {
    timeout: FIRST_FRAMES_TIMEOUT,
  });
}

/**
 * Waits until the Bench has rendered (or reported that it cannot), so UI tests do not race the
 * first scene build, which is slow under software rendering in emulated mobile browsers.
 */
export async function waitForBenchSettled(page: Page): Promise<void> {
  await page.waitForFunction(
    () =>
      (window.__sparkbench?.frameCount() ?? 0) > 3 ||
      document.querySelector('[data-testid="renderer-unsupported"]') !== null,
    null,
    { timeout: FIRST_FRAMES_TIMEOUT },
  );
}

/** Removes WebGPU (and optionally WebGL) before the app starts. */
export async function disableGpu(page: Page, { webgl = false } = {}): Promise<void> {
  await page.addInitScript((alsoWebgl) => {
    Object.defineProperty(Navigator.prototype, 'gpu', { get: () => undefined, configurable: true });
    if (alsoWebgl) {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (
        this: HTMLCanvasElement,
        type: string,
        ...args: unknown[]
      ) {
        if (type === 'webgl' || type === 'webgl2' || type === 'experimental-webgl') return null;
        return (original as (...a: unknown[]) => unknown).call(this, type, ...args);
      } as typeof original;
    }
  }, webgl);
}

export interface PixelStats {
  distinctColours: number;
  /** Fraction of pixels that differ from the most common colour. */
  nonBackground: number;
}

/** Decodes a PNG screenshot in the page and summarises its pixels. */
export async function pixelStats(page: Page, png: Buffer): Promise<PixelStats> {
  return page.evaluate(async (b64) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = img.width;
    c.height = img.height;
    const ctx = c.getContext('2d')!;
    ctx.drawImage(img, 0, 0);
    const data = ctx.getImageData(0, 0, c.width, c.height).data;
    const counts = new Map<number, number>();
    for (let i = 0; i < data.length; i += 4) {
      const key = ((data[i]! >> 3) << 10) | ((data[i + 1]! >> 3) << 5) | (data[i + 2]! >> 3);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    const total = data.length / 4;
    const top = Math.max(...counts.values());
    return { distinctColours: counts.size, nonBackground: 1 - top / total };
  }, png.toString('base64'));
}

/** Fraction of pixels that differ noticeably between two same-sized PNGs. */
export async function pixelDifference(page: Page, a: Buffer, b: Buffer): Promise<number> {
  return page.evaluate(
    async ([x, y]) => {
      const load = async (b64: string) => {
        const img = new Image();
        img.src = `data:image/png;base64,${b64}`;
        await img.decode();
        const c = document.createElement('canvas');
        c.width = img.width;
        c.height = img.height;
        const ctx = c.getContext('2d')!;
        ctx.drawImage(img, 0, 0);
        return ctx.getImageData(0, 0, c.width, c.height).data;
      };
      const [da, db] = await Promise.all([load(x), load(y)]);
      let diff = 0;
      for (let i = 0; i < da.length; i += 4) {
        const d =
          Math.abs(da[i]! - db[i]!) +
          Math.abs(da[i + 1]! - db[i + 1]!) +
          Math.abs(da[i + 2]! - db[i + 2]!);
        if (d > 60) diff++;
      }
      return diff / (da.length / 4);
    },
    [a.toString('base64'), b.toString('base64')] as const,
  );
}

export async function expectNoSeriousAxeViolations(results: {
  violations: { impact?: string | null; id: string; nodes: unknown[] }[];
}): Promise<void> {
  const serious = results.violations.filter(
    (v) => v.impact === 'serious' || v.impact === 'critical',
  );
  expect(serious.map((v) => `${v.id} (${v.nodes.length})`)).toEqual([]);
}

/**
 * Starts the page with the slow-Bench hint (#113) already answered "Not now". The hint floats
 * over the canvas, and busy parallel runs can trip it while shaders compile, so a baseline
 * would catch the page chrome rather than the render under test.
 */
export async function quietQualityHint(page: Page): Promise<void> {
  await page.addInitScript(() => localStorage.setItem('sparkbench.qualityHintDismissed', 'true'));
}

/**
 * Compares a canvas with its committed baseline. Baselines are per platform (GPU drivers render
 * differently); where none is committed yet, check the canvas is not blank and record a note,
 * so the test still guards against a broken render. Generate baselines with
 * `pnpm exec playwright test --update-snapshots` on that platform.
 */
export async function expectCanvasBaseline(
  page: Page,
  canvas: Locator,
  name: string,
  options: { mask?: Locator[] } = {},
): Promise<void> {
  const info = test.info();
  if (
    existsSync(info.snapshotPath(name, { kind: 'screenshot' })) ||
    info.config.updateSnapshots === 'all'
  ) {
    await expect(canvas).toHaveScreenshot(name, options);
    return;
  }
  info.annotations.push({ type: 'no-baseline', description: `${name} on ${process.platform}` });
  expect((await pixelStats(page, await canvas.screenshot())).distinctColours).toBeGreaterThan(50);
}

/** A Component in the save format, with each Pin in the given Hole of Board `bb`. */
export function componentIn(
  id: string,
  definitionId: string,
  pins: Record<string, string>,
  settings: Record<string, unknown> = {},
  rotation = 0,
) {
  return { id, definitionId, placement: inHoles('bb', pins), rotation, settings };
}

/** Opens a Circuit (one breadboard `bb`) through the Import file input, as a user would. */
export async function openCircuit(
  page: Page,
  circuit: { components?: unknown[]; wires?: unknown[] },
): Promise<void> {
  const saved = {
    format: 'sparkbench-circuit',
    version: 1,
    circuit: {
      boards: [{ id: 'bb', kind: 'breadboard', position: { x: 0, y: 0, z: 0 }, rotation: 0 }],
      components: circuit.components ?? [],
      wires: circuit.wires ?? [],
    },
  };
  await page.locator('input[type="file"]').setInputFiles({
    name: 'circuit.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(saved)),
  });
  await expect(page.getByTestId('status')).toHaveText(/Circuit imported/);
}

/** A close top-down view in which individual Holes are easy to target. */
export async function topView(page: Page, target = { x: -40, y: 8, z: 0 }): Promise<void> {
  await page.evaluate(
    (t) => window.__sparkbench!.setCamera({ target: t, azimuth: 0, polar: 0.5, distance: 160 }),
    target,
  );
}

/** Client position of a Hole on the first Board. */
export async function holeAt(page: Page, hole: string): Promise<{ x: number; y: number }> {
  const board = await boardId(page);
  const p = await page.evaluate(([b, h]) => window.__sparkbench!.holeClientPosition(b, h), [
    board,
    hole,
  ] as const);
  if (!p) throw new Error(`No Hole ${hole}`);
  return p;
}

export async function clickHole(page: Page, hole: string): Promise<void> {
  const p = await holeAt(page, hole);
  await page.mouse.click(p.x, p.y);
}

/** Client position of the middle of a Component's model. */
export async function componentAt(page: Page, id: string): Promise<{ x: number; y: number }> {
  const p = await page.evaluate((c) => window.__sparkbench!.componentClientPosition(c), id);
  if (!p) throw new Error(`No Component ${id}`);
  return p;
}

/**
 * Opens the Parts drawer group a part is in, if it is closed (ADR-0054), so the
 * entry can be seen, dragged or reached with the arrow keys.
 */
export async function revealPart(entry: Locator): Promise<void> {
  await entry.evaluate((el) => {
    const details = el.closest('details');
    if (details && !details.open) details.querySelector('summary')?.click();
  });
}

/** Drags a drawer entry and drops it with the footprint centred between two Holes. */
export async function dragPart(page: Page, part: string, from: string, to: string): Promise<void> {
  const a = await holeAt(page, from);
  const b = await holeAt(page, to);
  const entry = page.getByTestId('parts-drawer').locator(`button[data-definition="${part}"]`);
  await revealPart(entry);
  // Entries low in the drawer (switches) can be scrolled out of view.
  await entry.scrollIntoViewIfNeeded();
  const box = (await entry.boundingBox())!;
  await page.mouse.move(box.x + 20, box.y + 20);
  await page.mouse.down();
  await page.mouse.move((a.x + b.x) / 2, (a.y + b.y) / 2, { steps: 12 });
  await page.mouse.up();
}

/**
 * Presses Tab until `target` has focus (keyboard-only navigation). The parts
 * drawer alone has a Tab stop per Component, so allow for well over 100 stops (about 100 with the screens and displays, #229-#233).
 */
export async function tabTo(
  page: Page,
  target: Locator,
  // The open Parts drawer groups come first in the tab order, so this grows with the catalogue.
  max = 1000,
  key: 'Tab' | 'Shift+Tab' = 'Tab',
): Promise<void> {
  for (let i = 0; i < max && !(await target.evaluate((el) => el === document.activeElement)); i++)
    await page.keyboard.press(key);
  await expect(target).toBeFocused();
}

export const circuitNow = (page: Page) => page.evaluate(() => window.__sparkbench!.circuit());

/** Adds a Wire between two Holes with the Wire tool. */
export async function wireBetween(page: Page, from: string, to: string): Promise<void> {
  const tool = page.getByTestId('wire-tool');
  if ((await tool.getAttribute('aria-pressed')) !== 'true') await tool.click();
  for (const hole of [from, to]) {
    const p = await holeAt(page, hole);
    await page.mouse.click(p.x, p.y);
  }
}

/** Clicks a Component on the main Bench, selecting it. */
export async function clickComponent(page: Page, id: string): Promise<void> {
  const p = await page.evaluate((c) => window.__sparkbench!.componentClientPosition(c), id);
  if (!p) throw new Error(`Component ${id} is not on screen`);
  await page.mouse.click(p.x, p.y);
}

/** Components on the main Bench. */
export const benchComponents = (page: Page) =>
  page.evaluate(() => window.__sparkbench!.circuit().components);

/**
 * Opens the topic accordion (ADR-0060) that holds a Lesson, Mission or Quiz,
 * so the item can be seen and pressed.
 */
export async function reveal(page: Page, selector: string): Promise<void> {
  const item = page.locator(selector).first();
  await item.waitFor({ state: 'attached' });
  const topic = await item.evaluate((el) => {
    const details = el.closest('details');
    return details && !details.open ? (details.dataset.topic ?? null) : null;
  });
  if (topic) await page.locator(`details[data-topic="${topic}"] > summary`).click();
}

/** Opens the Missions list and starts a Mission; the Bench opens with its Circuit. */
export async function startMission(page: Page, id: string): Promise<void> {
  await page.goto('/missions');
  await reveal(page, `[data-mission="${id}"]`);
  await page.locator(`[data-mission="${id}"]`).getByTestId('mission-start').click();
  await expect(page.getByTestId('mission-panel')).toBeVisible();
  await waitForBench(page);
  await topView(page);
}

/** Builds and Runs Mission 1 (Light an LED) correctly, until it completes. */
export async function completeLightAnLed(page: Page): Promise<void> {
  await dragPart(page, 'resistor', 'i10', 'i14');
  await expect(page.getByTestId('mission-step-counter')).toHaveText('Step 2 of 2');
  const r = (await benchComponents(page)).find((c) => c.definitionId === 'resistor')!;
  await clickComponent(page, r.id);
  await choose(page.locator('[data-testid="properties-panel"] [data-setting="resistance"]'), '470');
  await page.getByTestId('run-toggle').click();
  await expect(page.getByTestId('mission-complete')).toBeVisible({ timeout: 15_000 });
}

export const dragFromDrawer = dragPart;

/** A top-down view centred on a Hole of Board `bb`, for circuits that spread across the board. */
export async function viewAround(page: Page, hole: string, distance = 220): Promise<void> {
  await page.evaluate(
    ([h, d]) => {
      const hooks = window.__sparkbench!;
      const board = hooks.circuit().boards[0]!.id;
      const p = hooks.holeWorldPosition(board, h)!;
      hooks.setCamera({ target: p, azimuth: 0, polar: 0.5, distance: d });
    },
    [hole, distance] as const,
  );
}

export const pin = (componentId: string, pinId: string) => ({ type: 'pin', componentId, pinId });
export const hole = (holeId: string) => ({ type: 'hole', boardId: 'bb', holeId });
let wireCount = 0;
/** A Wire in the save format. */
export const wire = (from: unknown, to: unknown, colour = '#d62828') => ({
  id: `w${++wireCount}`,
  from: typeof from === 'string' ? hole(from) : from,
  to: typeof to === 'string' ? hole(to) : to,
  bendPoints: [],
  colour,
});

/** A Component standing on the Bench beside the board (supplies, instruments). */
export const onBench = (
  id: string,
  definitionId: string,
  x: number,
  settings: Record<string, unknown> = {},
) => ({
  id,
  definitionId,
  placement: { type: 'bench', position: { x, y: 0, z: 40 } },
  rotation: 0,
  settings,
});

/** Pins 1…n of a DIP IC with Pin 1 in e`column`, straddling the centre channel. */
export function dip(column: number, pins: number): Record<string, string> {
  const half = pins / 2;
  return Object.fromEntries(
    Array.from({ length: pins }, (_, i) => {
      const n = i + 1;
      return [String(n), n <= half ? `e${column + n - 1}` : `f${column + pins - n}`];
    }),
  );
}

/** Brightness (0–1) an LED on the main Bench is drawn at. */
export const ledLevel = (page: Page, id: string) =>
  page.evaluate((c) => window.__sparkbench!.ledLevel(c), id);

/** Loads a Circuit on breadboard `bb` through the `?test-hooks` hooks (one undoable command). */
export async function loadParts(
  page: Page,
  circuit: { components?: unknown[]; wires?: unknown[] },
): Promise<void> {
  const full = {
    boards: [{ id: 'bb', kind: 'breadboard', position: { x: 0, y: 0, z: 0 }, rotation: 0 }],
    components: circuit.components ?? [],
    wires: circuit.wires ?? [],
  };
  await page.evaluate((c) => window.__sparkbenchSim!.load(c as never), full);
}

/** Client position of a named part of a Component's model (a cap, a magnet, an LDR's face). */
export async function partAt(page: Page, id: string, part: string) {
  const p = await page.evaluate(([c, n]) => window.__sparkbench!.partClientPosition(c, n), [
    id,
    part,
  ] as const);
  if (!p) throw new Error(`${id} has no visible ${part}`);
  return p;
}

/**
 * A 555 blinker on the Bench (#70): astable with R1 = 1 kΩ, R2 = 10 kΩ and
 * C = 100 µF blinks an LED at f = 1.44 / ((R1 + 2·R2)·C) ≈ 0.69 Hz, slow
 * enough to see, at real-time speed.
 */
const R1 = 1_000;
const R2 = 10_000;
const C = 100e-6;
export const EXPECTED_PERIOD_S = Math.LN2 * (R1 + 2 * R2) * C;

/** GND e20, TRIG e21, OUT e22, RESET e23; VCC f20, DIS f21, THR f22, CTRL f23. */
export function blinker() {
  return {
    components: [
      onBench('bat', 'battery', -100, { voltage: 9 }),
      componentIn('u1', 'timer-555', dip(20, 8)),
      // R1 from VCC (column 17 via the rail) to DIS, R2 from DIS to column 25 (THR, TRIG, C+).
      componentIn('r1', 'resistor', { 1: 'h17', 2: 'h21' }, { resistance: R1 }),
      componentIn('r2', 'resistor', { 1: 'j21', 2: 'j25' }, { resistance: R2 }),
      componentIn('c1', 'capacitor', { positive: 'i25', negative: 'i26' }, { capacitance: C }),
      componentIn('rl', 'resistor', { 1: 'b35', 2: 'b39' }, { resistance: 470 }),
      componentIn('led', 'led', { anode: 'c39', cathode: 'c40' }, { colour: 'yellow' }),
    ],
    wires: [
      wire(pin('bat', 'positive'), 'tp1'),
      wire(pin('bat', 'negative'), 'tn1'),
      wire('bp1', 'tp2'),
      wire('bn1', 'tn2'),
      wire('a20', 'tn20'),
      wire('j20', 'bp20'),
      wire('a23', 'tp23'),
      wire('j17', 'bp17'),
      wire('g25', 'g22'),
      wire('b21', 'h22'),
      wire('j26', 'bn26'),
      wire('a22', 'a35'),
      wire('a40', 'tn40'),
    ],
  };
}

/**
 * Whether the page renders in software (SwiftShader or llvmpipe), as on CI's GPU-less
 * runners. The Bench draws well under a frame a second there, so checks that need it
 * to draw in real time (recording a GIF of a Run) cannot pass.
 */
export async function softwareRendering(page: Page): Promise<boolean> {
  return page.evaluate(() => {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    return /swiftshader|llvmpipe|software/i.test(renderer);
  });
}

/**
 * Whether the page renders with WebGPU on a software adapter (Chromium on CI's GPU-less
 * runners). That draws the Bench, but a second renderer (Parts drawer thumbnails, the
 * part-info picture, a Board's datasheet stage) and reading pixels back (Save picture)
 * never finish there.
 */
export const SOFTWARE_WEBGPU =
  'A software WebGPU cannot draw a second renderer or read pixels back';
export async function softwareWebGPU(page: Page): Promise<boolean> {
  const hasAdapter = await page.evaluate(async () => {
    const gpu = (navigator as Navigator & { gpu?: { requestAdapter(): Promise<unknown> } }).gpu;
    if (!gpu) return false;
    try {
      return (await gpu.requestAdapter()) !== null;
    } catch {
      return false;
    }
  });
  return hasAdapter && (await softwareRendering(page));
}

/** Whether the browser has WebGL 2 (Firefox on CI runs without it; see playwright.config.ts). */
export async function hasWebGL(page: Page): Promise<boolean> {
  return page.evaluate(() => document.createElement('canvas').getContext('webgl2') !== null);
}
