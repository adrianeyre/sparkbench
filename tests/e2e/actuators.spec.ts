import { expect, test, type Page } from '@playwright/test';
import { openWithHooks, pressRun, selectInList } from './circuits';
import { componentIn, dip, loadParts, onBench, partAt, pin, viewAround, wire } from './helpers';

/**
 * A DC motor through an L293D H-bridge (#74), with 1A and 2A tied high and
 * low. Swapping them (`reversed`) reverses the motor.
 *
 * L293D (Pin 1 in e20): EN1,2 e20 · 1A e21 · 1Y e22 · GND e23/e24 · 2Y e25 ·
 * 2A e26 · VCC2 e27 · VCC1 f20. The motor sits across 1Y and 2Y.
 */
function hBridge(reversed: boolean) {
  const high = reversed ? 'tn' : 'tp';
  const low = reversed ? 'tp' : 'tn';
  return {
    components: [
      onBench('psu', 'dc-supply', -110, { voltage: 6, currentLimit: 2 }),
      componentIn('u1', 'motor-driver', dip(20, 16)),
      componentIn('m1', 'dc-motor', { positive: 'b22', negative: 'b25' }),
    ],
    wires: [
      wire(pin('psu', 'positive'), 'tp1'),
      wire(pin('psu', 'negative'), 'tn1', '#1d1d1d'),
      wire('j20', 'tp20'),
      wire('a27', 'tp27'),
      wire('a20', 'tp21'),
      wire('a23', 'tn23', '#1d1d1d'),
      wire('a21', `${high}22`, '#2a9d8f'),
      wire('a26', `${low}26`, '#e9c46a'),
    ],
  };
}

const rotor = (page: Page) => page.evaluate(() => window.__sparkbench!.motorRotor('m1'));

async function spinning(page: Page) {
  await pressRun(page);
  await expect
    .poll(async () => (await rotor(page))?.direction ?? null, { timeout: 10_000 })
    .not.toBeNull();
  // Let it reach speed (the mechanical time constant is a few milliseconds of simulated time).
  await page.waitForTimeout(500);
  return (await rotor(page))!;
}

test.describe('DC motor and H-bridge (#74)', () => {
  test('[e2e] reversing the H-bridge inputs reverses rotation', async ({ page }) => {
    await openWithHooks(page);
    await loadParts(page, hBridge(false));
    await viewAround(page, 'c23', 200);
    expect((await rotor(page))?.direction).toBeNull();

    const forward = await spinning(page);
    expect(forward.direction).toBe('clockwise');
    expect(forward.turnsPerSecond).toBeGreaterThan(1);
    // The rotor really turns, frame by frame.
    const a0 = (await rotor(page))!.angle;
    await expect.poll(async () => (await rotor(page))!.angle).not.toBeCloseTo(a0, 2);
    await selectInList(page, 'm1');
    await expect(page.getByTestId('motor-speed')).toHaveText(/\d.* rpm.*\bclockwise/i);

    await page.getByTestId('run-reset').click();
    await loadParts(page, hBridge(true));
    const backward = await spinning(page);
    expect(backward.direction).toBe('anticlockwise');
    expect(backward.turnsPerSecond).toBeLessThan(-1);
    // Same supply, same speed, the other way round.
    expect(Math.abs(backward.turnsPerSecond)).toBeCloseTo(Math.abs(forward.turnsPerSecond), 0);
    await selectInList(page, 'm1');
    await expect(page.getByTestId('motor-speed')).toHaveText(/anticlockwise/i);
  });

  test('[e2e] reduced motion slows the rotor to a crawl but still shows it turning and which way', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await openWithHooks(page);
    await loadParts(page, hBridge(false));
    await viewAround(page, 'c23', 200);
    const slow = await spinning(page);
    expect(slow.direction).toBe('clockwise');
    expect(slow.turnsPerSecond).toBeGreaterThan(0);
    expect(slow.turnsPerSecond).toBeLessThanOrEqual(0.25);
    const a0 = slow.angle;
    await expect
      .poll(async () => (await rotor(page))!.angle, { timeout: 5_000 })
      .not.toBeCloseTo(a0, 2);
  });
});

const audioState = (page: Page) => page.evaluate(() => window.__sparkbench!.audioState());

test.describe('relay and buzzers (#76)', () => {
  test('[e2e] a powered buzzer plays a tone with sound on, and muting stops it at once', async ({
    page,
  }) => {
    await openWithHooks(page);
    await loadParts(page, {
      components: [
        onBench('psu', 'dc-supply', -100, { voltage: 5, currentLimit: 1 }),
        componentIn('bz', 'active-buzzer', { positive: 'c30', negative: 'c33' }),
      ],
      wires: [
        wire(pin('psu', 'positive'), 'tp1'),
        wire(pin('psu', 'negative'), 'tn1', '#1d1d1d'),
        wire('a30', 'tp30'),
        wire('a33', 'tn33', '#1d1d1d'),
      ],
    });
    // Muted by default, with no audio context yet.
    expect(await audioState(page)).toMatchObject({ muted: true, contextCreated: false });

    await pressRun(page);
    await selectInList(page, 'bz');
    await expect(page.getByTestId('buzzer-state')).toHaveText(/2[ ,.]?300 Hz/);
    // Sounding in the model, but muted: nothing plays.
    expect((await audioState(page)).tones).toEqual({});

    // Turning sound on is the user gesture that creates the one audio context.
    const toggle = page.getByTestId('sound-toggle');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(async () => (await audioState(page)).tones).toEqual({ bz: 2300 });
    expect((await audioState(page)).contextCreated).toBe(true);

    // Muting stops it immediately: no waiting for the next sample.
    const afterMute = await page.evaluate(() => {
      document.querySelector<HTMLButtonElement>('[data-testid="sound-toggle"]')!.click();
      return window.__sparkbench!.audioState();
    });
    expect(afterMute.muted).toBe(true);
    expect(afterMute.tones).toEqual({});
  });

  test('[e2e] a relay switching an LED clicks and its armature visibly moves', async ({ page }) => {
    await openWithHooks(page);
    await loadParts(page, {
      components: [
        onBench('psu', 'dc-supply', -100, { voltage: 5, currentLimit: 1 }),
        componentIn('button', 'push-button', { 1: 'e30', 2: 'e32', '1b': 'f30', '2b': 'f32' }),
        componentIn('k1', 'relay', {
          coil1: 'e40',
          coil2: 'e44',
          com: 'f40',
          nc: 'f42',
          no: 'f44',
        }),
        componentIn('r1', 'resistor', { 1: 'h44', 2: 'h48' }, { resistance: 220 }),
        componentIn('led', 'led', { anode: 'i48', cathode: 'i49' }, { colour: 'green' }),
      ],
      wires: [
        wire(pin('psu', 'positive'), 'tp1'),
        wire(pin('psu', 'negative'), 'tn1', '#1d1d1d'),
        wire('j30', 'tp30'),
        wire('a32', 'a40'),
        wire('a44', 'tn44', '#1d1d1d'),
        wire('j40', 'tp40'),
        wire('j49', 'tn49', '#1d1d1d'),
      ],
    });
    await viewAround(page, 'e38', 190);
    await page.getByTestId('sound-toggle').click();
    const armature = () =>
      page.evaluate(() => Math.abs(window.__sparkbench!.relayArmature('k1') ?? NaN));
    const led = () => page.evaluate(() => window.__sparkbench!.ledLevel('led'));

    await pressRun(page);
    await page.waitForTimeout(300);
    expect(await armature()).toBe(0);
    expect(await led()).toBeLessThan(0.05);
    const clicksBefore = (await audioState(page)).clicks;
    await selectInList(page, 'k1');
    await expect(page.getByTestId('relay-state')).toHaveText(/released/i);

    // Hold the button: the coil pulls in, the armature tilts, the contacts click over and the LED lights.
    const cap = await partAt(page, 'button', 'cap');
    await page.mouse.move(cap.x, cap.y);
    await page.mouse.down();
    await expect.poll(armature).toBeGreaterThan(0.1);
    await expect.poll(led).toBeGreaterThan(0.3);
    await expect.poll(async () => (await audioState(page)).clicks).toBeGreaterThan(clicksBefore);
    await expect(page.getByTestId('relay-state')).toHaveText(/energised/i);

    // Let go: it drops out, clicks again and the LED goes out.
    const clicksIn = (await audioState(page)).clicks;
    await page.mouse.up();
    await expect.poll(armature).toBe(0);
    await expect.poll(led).toBeLessThan(0.05);
    await expect.poll(async () => (await audioState(page)).clicks).toBeGreaterThan(clicksIn);
    await expect(page.getByTestId('relay-state')).toHaveText(/released/i);
  });
});
