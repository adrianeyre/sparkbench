import { expect, test, type CDPSession, type Page } from '@playwright/test';
import {
  boardId,
  componentAt,
  componentIn,
  inHoles,
  openCircuit,
  topView,
  waitForBench,
} from './helpers';

/** Mirrors LONG_PRESS_MS in src/scene/controller.ts. */
const LONG_PRESS_MS = 500;

/**
 * Touch gestures via Chromium's DevTools protocol (real touch events, so the
 * app sees pointerType "touch"). Physical-device checks stay manual (#15, #25).
 */
test.use({ hasTouch: true, viewport: { width: 1100, height: 760 } });
test.skip(({ browserName }) => browserName !== 'chromium', 'CDP touch events are Chromium-only');

type Point = { x: number; y: number };

async function gesture(cdp: CDPSession, from: Point[], to: Point[], steps = 10) {
  const at = (t: number) =>
    from.map((p, i) => ({ x: p.x + (to[i]!.x - p.x) * t, y: p.y + (to[i]!.y - p.y) * t, id: i }));
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(0) });
  for (let s = 1; s <= steps; s++)
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(s / steps) });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}

const camera = (page: Page) => page.evaluate(() => window.__sparkbench!.getCamera());

test.describe('touch camera (#15)', () => {
  test('one-finger orbit, two-finger pan and pinch zoom', async ({ page }) => {
    await page.goto('/');
    await waitForBench(page);
    const cdp = await page.context().newCDPSession(page);
    const box = (await page.locator('canvas.bench-canvas').boundingBox())!;
    const c = { x: box.x + box.width / 2, y: box.y + box.height / 2 };

    const start = await camera(page);
    await gesture(cdp, [c], [{ x: c.x + 120, y: c.y }]);
    const orbited = await camera(page);
    expect(Math.abs(orbited.azimuth - start.azimuth)).toBeGreaterThan(10);

    await gesture(
      cdp,
      [
        { x: c.x - 60, y: c.y },
        { x: c.x + 60, y: c.y },
      ],
      [
        { x: c.x - 60, y: c.y + 80 },
        { x: c.x + 60, y: c.y + 80 },
      ],
    );
    const panned = await camera(page);
    expect(
      Math.hypot(panned.target.x - orbited.target.x, panned.target.z - orbited.target.z),
    ).toBeGreaterThan(5);
    expect(panned.distance).toBeCloseTo(orbited.distance, 0);

    await gesture(
      cdp,
      [
        { x: c.x - 40, y: c.y },
        { x: c.x + 40, y: c.y },
      ],
      [
        { x: c.x - 160, y: c.y },
        { x: c.x + 160, y: c.y },
      ],
    );
    const pinched = await camera(page);
    expect(pinched.distance).toBeLessThan(panned.distance * 0.6);
  });
});

test.describe('touch placement (#25)', () => {
  test('dragging a part with a finger snaps it into Holes', async ({ page }) => {
    await page.goto('/');
    await waitForBench(page);
    await page.evaluate(() =>
      window.__sparkbench!.setCamera({
        target: { x: -40, y: 8, z: 0 },
        azimuth: 0,
        polar: 0.5,
        distance: 160,
      }),
    );
    const cdp = await page.context().newCDPSession(page);
    await page.locator('button[data-definition="led"]').scrollIntoViewIfNeeded();
    const entry = (await page.locator('button[data-definition="led"]').boundingBox())!;
    const board = await boardId(page);
    const a = (await page.evaluate(([b]) => window.__sparkbench!.holeClientPosition(b, 'c15'), [
      board,
    ] as const))!;
    const b = (await page.evaluate(([b]) => window.__sparkbench!.holeClientPosition(b, 'c16'), [
      board,
    ] as const))!;
    // Finger lands a little off-centre (a third of a Hole pitch, whatever the canvas
    // size): the larger touch snap radius still finds the Holes.
    const pitch = Math.hypot(b.x - a.x, b.y - a.y);
    const target = { x: (a.x + b.x) / 2 + pitch * 0.25, y: (a.y + b.y) / 2 + pitch * 0.3 };
    await gesture(cdp, [{ x: entry.x + 20, y: entry.y + 20 }], [target], 16);
    await expect
      .poll(() => page.evaluate(() => window.__sparkbench!.circuit().components.length))
      .toBe(1);
    const [led] = await page.evaluate(() => window.__sparkbench!.circuit().components);
    expect(led!.placement).toEqual(inHoles(board, { anode: 'c15', cathode: 'c16' }));
  });
});

test.describe('touch selection (#27)', () => {
  test('a long press adds a Component to the selection or takes it out; a tap selects', async ({
    page,
  }) => {
    await page.goto('/');
    await waitForBench(page);
    await openCircuit(page, {
      components: [
        componentIn('r1', 'resistor', { 1: 'c10', 2: 'c14' }),
        componentIn('r2', 'resistor', { 1: 'c20', 2: 'c24' }),
      ],
    });
    await topView(page);
    const cdp = await page.context().newCDPSession(page);
    const selection = () => page.evaluate(() => window.__sparkbench!.selection().components);
    const press = async (p: Point, ms: number) => {
      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: [{ x: p.x, y: p.y, id: 0 }],
      });
      await page.waitForTimeout(ms);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    };
    const r1 = await componentAt(page, 'r1');
    const r2 = await componentAt(page, 'r2');
    await press(r1, 50);
    await expect.poll(selection).toEqual(['r1']);
    await press(r2, LONG_PRESS_MS + 300);
    await expect.poll(selection).toEqual(['r1', 'r2']);
    await press(r1, LONG_PRESS_MS + 300);
    await expect.poll(selection).toEqual(['r2']);
  });
});
