import { expect, test, type Page } from '@playwright/test';
import {
  boardId,
  circuitNow,
  inHoles,
  revealPart,
  waitForBench,
  waitForBenchSettled,
} from './helpers';

/**
 * Mobile and touch pass (#107) on a phone-sized viewport with touch emulation
 * (Chromium, so the app sees pointerType "touch"). Real iOS Safari and Android
 * Chrome devices are checked by hand.
 */
test.use({ viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true });

type Point = { x: number; y: number };

const camera = (page: Page) => page.evaluate(() => window.__sparkbench!.getCamera());
const assists = (page: Page) => page.evaluate(() => window.__sparkbench!.zoomAssists());

async function holePoint(page: Page, hole: string): Promise<Point> {
  const board = await boardId(page);
  const p = await page.evaluate(([b, h]) => window.__sparkbench!.holeClientPosition(b, h), [
    board,
    hole,
  ] as const);
  if (!p) throw new Error(`No Hole ${hole}`);
  return p;
}

/** Halfway between two Holes: where a finger lands to place a two-Pin Component. */
async function between(page: Page, a: string, b: string): Promise<Point> {
  const [p, q] = [await holePoint(page, a), await holePoint(page, b)];
  return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 };
}

/**
 * Taps where `where()` says. If the Holes there are too dense, the tap zooms in
 * instead (the zoom-to-Pin assist), so tap again at the same spot.
 */
async function tapAt(page: Page, where: () => Promise<Point>) {
  for (let i = 0; i < 3; i++) {
    const before = await assists(page);
    const p = await where();
    const box = (await page.locator('canvas.bench-canvas').boundingBox())!;
    expect(p.x).toBeGreaterThan(box.x);
    expect(p.x).toBeLessThan(box.x + box.width);
    expect(p.y).toBeGreaterThan(box.y);
    expect(p.y).toBeLessThan(box.y + box.height);
    await page.touchscreen.tap(p.x, p.y);
    if ((await assists(page)) === before) return;
  }
  throw new Error('Tapped three times without picking');
}

async function tapPart(page: Page, definitionId: string) {
  await page.getByRole('button', { name: 'Parts', exact: true }).tap();
  const entry = page.locator(
    `[data-testid="parts-drawer"] button[data-definition="${definitionId}"]`,
  );
  await revealPart(entry);
  await entry.scrollIntoViewIfNeeded();
  await entry.tap();
  // The sheet gets out of the way so the next tap can land on the Bench.
  await expect(page.locator('#region-drawer')).not.toHaveClass(/sheet-open/);
  await expect(page.locator('#region-drawer')).toBeHidden();
  await expect.poll(() => page.evaluate(() => window.__sparkbench!.placement()?.tap)).toBe(true);
}

test.describe('touch building (#107)', () => {
  test('tap to place an LED, resistor and battery, tap-tap to wire them, and Run', async ({
    page,
  }) => {
    await page.goto('/?test-hooks');
    await waitForBench(page);
    const board = await boardId(page);
    await page.getByRole('button', { name: 'Top view' }).tap();
    await expect.poll(async () => (await camera(page)).polar).toBeLessThan(2);

    const count = async () => (await circuitNow(page)).components.length;

    await tapPart(page, 'battery');
    await expect(page.getByTestId('bench-status')).toContainText('tap a spot on the breadboard');
    await tapAt(page, () => between(page, 'tp5', 'tn5'));
    await expect.poll(count).toBe(1);
    // The first tap on dense Holes zoomed in about the finger instead of guessing.
    expect(await assists(page)).toBeGreaterThan(0);
    await expect(page.getByTestId('zoom-assist')).toBeVisible();

    await tapPart(page, 'resistor');
    await tapAt(page, () => between(page, 'j8', 'j12'));
    await expect.poll(count).toBe(2);

    await tapPart(page, 'led');
    await tapAt(page, () => between(page, 'i12', 'i13'));
    await expect.poll(count).toBe(3);

    // The Wire tool: tap one end, then the other; it stays on for the next Wire.
    await page.getByTestId('wire-tool').tap();
    for (const [from, to] of [
      ['tp6', 'h8'],
      ['h13', 'tn11'],
    ] as const) {
      await tapAt(page, () => holePoint(page, from));
      await expect
        .poll(() => page.evaluate(() => window.__sparkbench!.wiring()?.started))
        .toBe(true);
      await tapAt(page, () => holePoint(page, to));
    }
    await expect.poll(async () => (await circuitNow(page)).wires.length).toBe(2);
    await page.getByTestId('wire-tool').tap();

    const circuit = await circuitNow(page);
    const byDef = (id: string) => circuit.components.find((c) => c.definitionId === id)!;
    expect(byDef('battery').placement).toEqual(
      inHoles(board, { positive: 'tp5', negative: 'tn5' }),
    );
    expect(byDef('resistor').placement).toEqual(inHoles(board, { 1: 'j8', 2: 'j12' }));
    expect(byDef('led').placement).toEqual(inHoles(board, { anode: 'i12', cathode: 'i13' }));

    await page.getByTestId('run-toggle').tap();
    await expect(page.getByTestId('run-state')).toHaveAttribute('data-state', 'running');
    await expect
      .poll(() => page.evaluate((id) => window.__sparkbench!.ledLevel(id), byDef('led').id))
      .toBeGreaterThan(0.05);
  });

  test('a tap off the Board keeps the placement waiting; Cancel stops it', async ({ page }) => {
    await page.goto('/?test-hooks');
    await waitForBench(page);
    await tapPart(page, 'led');
    const box = (await page.locator('canvas.bench-canvas').boundingBox())!;
    await page.touchscreen.tap(box.x + 8, box.y + 8);
    expect(await page.evaluate(() => window.__sparkbench!.placing())).toBe(true);
    await page.getByTestId('cancel-pending').tap();
    expect(await page.evaluate(() => window.__sparkbench!.placing())).toBe(false);
    expect((await circuitNow(page)).components).toHaveLength(0);
  });
});

test.describe('gesture alternatives (#107)', () => {
  test('every camera gesture has an on-screen button', async ({ page }) => {
    await page.goto('/?test-hooks');
    await waitForBench(page);
    const toggle = page.getByTestId('camera-moves-toggle');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await toggle.tap();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    const group = page.getByRole('group', { name: 'Camera moves' });
    await expect(group).toBeVisible();
    // One-finger drag: rotate and tilt. Two-finger drag: pan. Pinch: zoom.
    const gestures: [string, (a: CameraState, b: CameraState) => boolean][] = [
      ['Rotate left', (a, b) => a.azimuth !== b.azimuth],
      ['Rotate right', (a, b) => a.azimuth !== b.azimuth],
      ['Tilt up', (a, b) => b.polar < a.polar],
      ['Tilt down', (a, b) => b.polar > a.polar],
      ['Pan left', (a, b) => b.target.x < a.target.x],
      ['Pan right', (a, b) => b.target.x > a.target.x],
      ['Pan away', (a, b) => b.target.z < a.target.z],
      ['Pan nearer', (a, b) => b.target.z > a.target.z],
      ['Zoom in', (a, b) => b.distance < a.distance],
      ['Zoom out', (a, b) => b.distance > a.distance],
    ];
    await page.evaluate(() =>
      window.__sparkbench!.setCamera({
        target: { x: 0, y: 8, z: 0 },
        azimuth: 0,
        polar: 45,
        distance: 300,
      }),
    );
    for (const [name, moved] of gestures) {
      const button = group.getByRole('button', { name, exact: true });
      const before = await camera(page);
      await button.tap();
      await expect.poll(async () => moved(before, await camera(page)), name).toBe(true);
    }
    // Every button is a big enough touch target, and the panel stays on screen.
    expect(await smallTargets(page)).toEqual([]);
    const box = (await group.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(360);
  });
});

type CameraState = Awaited<ReturnType<typeof camera>>;

const SECTIONS = ['/', '/missions', '/lessons', '/quiz', '/library', '/settings'];

/** Everything you can press that is smaller than 44 × 44 CSS px (inline text links excepted). */
async function smallTargets(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const selector =
      'button, a[href], input, select, textarea, summary, [role="button"], [role="tab"], [role="switch"], [role="link"]';
    return [...document.querySelectorAll<HTMLElement>(selector)].flatMap((el) => {
      const style = getComputedStyle(el);
      const box = el.getBoundingClientRect();
      if (style.visibility === 'hidden' || box.width <= 1 || box.height <= 1) return [];
      if (el.closest('[hidden], [aria-hidden="true"]') || el.classList.contains('visually-hidden'))
        return [];
      // WCAG 2.5.8: a link inside a sentence is exempt.
      if (el.tagName === 'A' && style.display === 'inline') return [];
      // A check box's label is part of its target.
      const input = el as HTMLInputElement;
      const target =
        (input.type === 'checkbox' || input.type === 'radio') && input.labels?.[0]
          ? input.labels[0].getBoundingClientRect()
          : box;
      if (target.width >= 44 - 0.5 && target.height >= 44 - 0.5) return [];
      const name = (el.getAttribute('aria-label') ?? el.textContent ?? '').trim().slice(0, 30);
      return [
        `${el.tagName.toLowerCase()} "${name}" ${Math.round(target.width)}×${Math.round(target.height)}`,
      ];
    });
  });
}

const noSideScroll = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);

test.describe('phone layout (#107)', () => {
  for (const path of SECTIONS) {
    test(`no horizontal page scroll at 360 px and big enough targets: ${path}`, async ({
      page,
    }) => {
      await page.goto(`${path}?test-hooks`);
      if (path === '/') await waitForBench(page);
      else await expect(page.locator('[data-section]')).toBeVisible();
      await page.waitForLoadState('networkidle');
      expect(await noSideScroll(page)).toBe(true);
      expect(await smallTargets(page)).toEqual([]);
    });
  }

  test('the Parts and Properties sheets and the Instruments fit a 360 px screen', async ({
    page,
  }) => {
    await page.goto('/?test-hooks');
    await waitForBenchSettled(page);
    await page.getByTestId('meter-toggle').tap();
    for (const name of ['Parts', 'Properties']) {
      await page.getByRole('button', { name, exact: true }).tap();
      const sheet = page.locator(name === 'Parts' ? '#region-drawer' : '#region-panel');
      await expect(sheet).toHaveClass(/sheet-open/);
      const box = (await sheet.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(360);
      expect(await noSideScroll(page)).toBe(true);
      expect(await smallTargets(page)).toEqual([]);
      await sheet.locator('.sheet-close').tap();
    }
  });

  test('the Bench keeps most of a phone screen', async ({ page }) => {
    await page.goto('/?test-hooks');
    await waitForBench(page);
    const canvas = (await page.locator('canvas.bench-canvas').boundingBox())!;
    expect(canvas.width).toBe(360);
    expect(canvas.height).toBeGreaterThan(740 * 0.5);
  });
});
