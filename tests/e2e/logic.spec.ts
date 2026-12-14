import { expect, test, type CDPSession } from '@playwright/test';
import { current, openWithHooks, pressRun } from './circuits';
import { componentIn, dip, loadParts, onBench, partAt, pin, viewAround, wire } from './helpers';

/**
 * Logic ICs on the Bench (#67): a 74HC08 AND gate whose inputs are two push
 * buttons with pull-down resistors, driving an LED.
 */
test.use({ hasTouch: true, viewport: { width: 1200, height: 800 } });
test.skip(({ browserName }) => browserName !== 'chromium', 'CDP touch events are Chromium-only');

const battery = onBench('bat', 'battery', -100, { voltage: 5 });

/** Buttons in columns 5–7 and 12–14, the gate with Pin 1 in e20, the LED from column 39. */
function andGateCircuit(powered: boolean) {
  return {
    components: [
      battery,
      componentIn('ba', 'push-button', { 1: 'e5', 2: 'e7', '1b': 'f5', '2b': 'f7' }),
      componentIn('bb2', 'push-button', { 1: 'e12', 2: 'e14', '1b': 'f12', '2b': 'f14' }),
      componentIn('ra', 'resistor', { 1: 'a3', 2: 'a7' }, { resistance: 10_000 }),
      componentIn('rb', 'resistor', { 1: 'a10', 2: 'a14' }, { resistance: 10_000 }),
      componentIn('u1', 'and-gate', dip(20, 14)),
      componentIn('rl', 'resistor', { 1: 'b35', 2: 'b39' }, { resistance: 220 }),
      componentIn('led', 'led', { anode: 'c39', cathode: 'c40' }, { colour: 'green' }),
    ],
    wires: [
      wire(pin('bat', 'positive'), 'tp1'),
      wire(pin('bat', 'negative'), 'tn1'),
      // Button tops to +, pull-downs to −.
      wire('tp4', 'a5'),
      wire('tp11', 'a12'),
      wire('b3', 'tn3'),
      wire('b10', 'tn9'),
      // Inputs 1A and 1B, output 1Y to the LED.
      wire('c7', 'a20'),
      wire('c14', 'a21'),
      wire('a22', 'a35'),
      wire('a40', 'tn40'),
      ...(powered ? [wire('j20', 'bp20'), wire('a26', 'tn26'), wire('bp1', 'tp2')] : []),
    ],
  };
}

async function touch(cdp: CDPSession, points: { x: number; y: number }[]) {
  await cdp.send('Input.dispatchTouchEvent', {
    type: points.length === 0 ? 'touchEnd' : 'touchStart',
    touchPoints: points.map((p, id) => ({ ...p, id })),
  });
}

const ledCurrent = (page: Parameters<typeof current>[0]) => current(page, 'led/d');

test.describe('logic gates (#67)', () => {
  test('two push buttons into an AND gate light the LED only while both are held', async ({
    page,
  }) => {
    await openWithHooks(page);
    await loadParts(page, andGateCircuit(true));
    await viewAround(page, 'e12', 200);
    await pressRun(page);
    await expect(page.getByTestId('connection-check')).toHaveCount(0);

    const cdp = await page.context().newCDPSession(page);
    const a = await partAt(page, 'ba', 'cap');
    const b = await partAt(page, 'bb2', 'cap');

    await expect.poll(() => ledCurrent(page)).toBeLessThan(1e-4);
    // One finger on the first button: still off.
    await touch(cdp, [a]);
    await page.waitForTimeout(400);
    expect(await ledCurrent(page)).toBeLessThan(1e-4);
    await touch(cdp, []);

    // One finger on each: lit. Holding doesn't move the camera.
    const camera = await page.evaluate(() => window.__sparkbench!.getCamera());
    await touch(cdp, [a, b]);
    await expect.poll(() => ledCurrent(page), { timeout: 10_000 }).toBeGreaterThan(0.005);
    expect(await page.evaluate(() => window.__sparkbench!.getCamera())).toEqual(camera);
    // Let go: off again.
    await touch(cdp, []);
    await expect.poll(() => ledCurrent(page), { timeout: 10_000 }).toBeLessThan(1e-4);

    // Only the second: off.
    await touch(cdp, [b]);
    await page.waitForTimeout(400);
    expect(await ledCurrent(page)).toBeLessThan(1e-4);
    await touch(cdp, []);
  });

  test('an IC with no power connected gets a pre-power warning naming VCC and GND', async ({
    page,
  }) => {
    await openWithHooks(page);
    await loadParts(page, andGateCircuit(false));
    await page.getByTestId('run-toggle').click();
    const check = page.getByTestId('connection-check');
    await expect(check).toBeVisible();
    const fault = check.locator('[data-kind="unpoweredIc"]');
    await expect(fault).toHaveCount(1);
    await expect(fault).toContainText('AND gate');
    await expect(fault).toContainText('VCC');
    await expect(fault).toContainText('GND');
    await expect(fault).toContainText("aren't joined to a supply");
    // A warning: the Run still starts, and the unpowered gate's output floats (LED off).
    await expect(page.getByTestId('run-state')).toContainText(/Running/);
    await page.waitForTimeout(500);
    expect(await ledCurrent(page)).toBeLessThan(1e-4);
  });
});
