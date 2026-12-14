import { expect, test, type Locator, type Page } from '@playwright/test';
import { current, openWithHooks, pressRun } from './circuits';
import { componentIn, loadParts, onBench, partAt, pin, tabTo, viewAround, wire } from './helpers';

/**
 * Sensors and their Stimuli during a Run (#72, #73, ADR-0022): light on an
 * LDR, temperature on a thermistor, a magnet near a reed switch or Hall
 * sensor, an obstacle in front of an ultrasonic sensor. Changed by a gesture
 * on the Bench or with the keyboard; never saved, shared or undoable.
 */
test.use({ viewport: { width: 1280, height: 860 } });

const battery = onBench('bat', 'battery', -100, { voltage: 5 });
const power = [wire(pin('bat', 'positive'), 'tp1'), wire(pin('bat', 'negative'), 'tn1')];

/**
 * + → LDR (columns 10–12) → 1 kΩ (12–16) → −; the middle is column 12. A
 * thermistor across the supply in columns 30–32.
 */
const ldrDivider = () => ({
  components: [
    battery,
    componentIn('r1', 'resistor', { 1: 'b12', 2: 'b16' }, { resistance: 1_000 }),
    componentIn('ldr', 'ldr', { 1: 'c10', 2: 'c12' }),
    componentIn('th', 'thermistor', { 1: 'c30', 2: 'c32' }),
  ],
  wires: [
    ...power,
    wire('a10', 'tp10'),
    wire('a16', 'tn16'),
    wire('a30', 'tp30'),
    wire('a32', 'tn32'),
  ],
});

/** + → reed switch (columns 10–14) → 220 Ω (14–18) → LED (18–19) → −, plus a Hall and an ultrasonic sensor. */
const magnetCircuit = () => ({
  components: [
    battery,
    componentIn('reed', 'reed-switch', { 1: 'c10', 2: 'c14' }),
    componentIn('rl', 'resistor', { 1: 'b14', 2: 'b18' }, { resistance: 220 }),
    componentIn('led', 'led', { anode: 'c18', cathode: 'c19' }, { colour: 'red' }),
    componentIn('hall', 'hall-sensor', { vcc: 'c40', gnd: 'c41', out: 'c42' }),
    componentIn('sonar', 'ultrasonic-sensor', { vcc: 'c50', trig: 'c51', echo: 'c52', gnd: 'c53' }),
  ],
  wires: [
    ...power,
    wire('a10', 'tp10'),
    wire('a19', 'tn19'),
    wire('a40', 'tp45'),
    wire('a41', 'tn46'),
    wire('a50', 'tp48'),
    wire('a53', 'tn49'),
  ],
});

/** Aims the camera at a Hole, so keyboard probe placement starts there. */
async function aimAt(page: Page, holeId: string) {
  await viewAround(page, holeId, 170);
  await page.waitForTimeout(200);
}

/** Places a multimeter probe on a Hole with the keyboard. */
async function placeProbe(page: Page, probe: 'red' | 'black', holeId: string) {
  await aimAt(page, holeId);
  await page.getByTestId(`place-${probe}`).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('canvas.bench-canvas')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId(`probe-${probe}`)).toContainText(`Hole ${holeId}`);
}

const volts = async (page: Page) => {
  const text = (await page.getByTestId('meter-reading').textContent()) ?? '';
  const match = /(-?[\d.]+)\s*(m?)V/.exec(text);
  return match ? Number(match[1]) / (match[2] === 'm' ? 1000 : 1) : NaN;
};

/** Selects a Component from the list and moves to one of its Stimulus sliders, keyboard only. */
async function stimulusSlider(page: Page, id: string, stimulus: string): Promise<Locator> {
  // The Component list's buttons are ordinary buttons in the tab order; start from this one.
  const select = page.locator(`[data-component-id="${id}"]`).getByTestId('select-component');
  await select.focus();
  await page.keyboard.press('Enter');
  const slider = page.getByTestId('settings-panel').locator(`input[data-stimulus="${stimulus}"]`);
  await expect(slider).toBeVisible();
  // The Settings panel sits above the list: Shift+Tab back up to the slider.
  await tabTo(page, slider, 80, 'Shift+Tab');
  return slider;
}

test.describe('light and temperature (#72)', () => {
  test('shining light on an LDR in a divider changes the multimeter reading during a Run', async ({
    page,
  }) => {
    await openWithHooks(page);
    await loadParts(page, ldrDivider());
    await page.getByTestId('meter-toggle').click();
    await placeProbe(page, 'red', 'e12');
    await placeProbe(page, 'black', 'e16');
    await pressRun(page);
    await viewAround(page, 'c11', 140);
    await page.waitForTimeout(300);

    // Room light (300 lx): the LDR is about 900 Ω, so the middle sits near half the supply.
    await expect.poll(() => volts(page), { timeout: 10_000 }).toBeGreaterThan(2);
    const room = await volts(page);
    expect(room).toBeLessThan(3.2);

    // Shine the torch: press on the LDR's face (its zig-zag track) and drag up.
    const face = await partAt(page, 'ldr', 'track');
    await expect(page.getByTestId('meter-reading')).toHaveText(/V$/);
    await page.mouse.move(face.x, face.y);
    await page.mouse.down();
    await page.mouse.move(face.x, face.y - 160, { steps: 8 });
    await page.mouse.up();
    // More light, less resistance at the top of the divider: a higher reading.
    await expect.poll(() => volts(page)).toBeGreaterThan(room + 0.8);

    // Shade it: drag down.
    const again = await partAt(page, 'ldr', 'track');
    await page.mouse.move(again.x, again.y);
    await page.mouse.down();
    await page.mouse.move(again.x, again.y + 300, { steps: 8 });
    await page.mouse.up();
    await expect.poll(() => volts(page)).toBeLessThan(room - 0.8);
    // Operating the LDR didn't move it or end the Run.
    await expect(page.getByTestId('run-state')).toContainText(/Running/);
  });

  test('Stimuli are not saved in the Circuit or share link and are not undoable', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: {
          writeText: async (text: string) => {
            (window as unknown as { copied?: string }).copied = text;
          },
        },
      });
    });
    await openWithHooks(page);
    await loadParts(page, ldrDivider());
    const shareLink = async () => {
      await page.getByRole('button', { name: 'Share link' }).click();
      await expect(page.getByTestId('status')).toHaveText('Share link copied to the clipboard.');
      return page.evaluate(() => (window as unknown as { copied?: string }).copied);
    };
    const circuitJson = () => page.evaluate(() => JSON.stringify(window.__sparkbench!.circuit()));
    const before = { circuit: await circuitJson(), link: await shareLink() };

    await pressRun(page);
    const light = await stimulusSlider(page, 'ldr', 'light');
    await page.keyboard.press('End');
    await expect(light).toHaveAttribute('aria-valuetext', '10000 lx');

    // Nothing about the light is in the Circuit or the share link.
    expect(await circuitJson()).toBe(before.circuit);
    expect(await shareLink()).toBe(before.link);
    // Undo goes past the Stimulus to the last edit (loading the Circuit).
    await page.keyboard.press('Control+z');
    await expect
      .poll(() => page.evaluate(() => window.__sparkbench!.circuit().components.length))
      .toBe(0);
  });

  test('light and temperature can be changed with the keyboard alone', async ({ page }) => {
    await openWithHooks(page);
    await loadParts(page, ldrDivider());
    await pressRun(page);
    const before = await current(page, 'r1/r');

    const light = await stimulusSlider(page, 'ldr', 'light');
    await expect(light).toHaveAttribute('aria-valuetext', '300 lx');
    for (let i = 0; i < 10; i++) await page.keyboard.press('ArrowRight');
    const lx = Number((await light.getAttribute('aria-valuetext'))!.split(' ')[0]);
    expect(lx).toBeGreaterThan(300);
    // More light, more current through the divider.
    await expect.poll(() => current(page, 'r1/r')).toBeGreaterThan(before * 1.1);

    const temperature = await stimulusSlider(page, 'th', 'temperature');
    await expect(temperature).toHaveAttribute('aria-valuetext', '25 °C');
    const warm = await current(page, 'th/r');
    await page.keyboard.press('Home');
    await expect(temperature).toHaveAttribute('aria-valuetext', '-20 °C');
    // Cold NTC thermistor: higher resistance, less current.
    await expect.poll(() => current(page, 'th/r')).toBeLessThan(warm * 0.5);
  });
});

test.describe('magnets and distance (#73)', () => {
  test('bringing the magnet near a reed switch lights the LED during a Run', async ({ page }) => {
    await openWithHooks(page);
    await loadParts(page, magnetCircuit());
    await pressRun(page);
    await viewAround(page, 'c14', 230);
    await page.waitForTimeout(300);
    expect(await current(page, 'led/d')).toBeLessThan(1e-4);

    // Drag the magnet from where it rests in front of the board onto the switch.
    const magnet = await partAt(page, 'reed', 'magnet-north');
    const target = await page.evaluate(() => window.__sparkbench!.componentClientPosition('reed'));
    const glass = await partAt(page, 'reed', 'glass').catch(() => target!);
    await page.mouse.move(magnet.x, magnet.y);
    await page.mouse.down();
    await page.mouse.move(glass.x, glass.y, { steps: 12 });
    await page.mouse.up();
    await expect.poll(() => current(page, 'led/d'), { timeout: 10_000 }).toBeGreaterThan(0.005);

    // Take it away again: past the release distance the switch opens.
    const near = await partAt(page, 'reed', 'magnet-north');
    await page.mouse.move(near.x, near.y);
    await page.mouse.down();
    await page.mouse.move(magnet.x, magnet.y, { steps: 12 });
    await page.mouse.up();
    await expect.poll(() => current(page, 'led/d'), { timeout: 10_000 }).toBeLessThan(1e-4);
  });

  test('magnet and obstacle distances can be changed with the keyboard alone', async ({ page }) => {
    await openWithHooks(page);
    await loadParts(page, magnetCircuit());
    await pressRun(page);

    // Reed switch: magnet right up against it closes it and lights the LED.
    const reed = await stimulusSlider(page, 'reed', 'magnetDistance');
    await page.keyboard.press('Home');
    await expect(reed).toHaveAttribute('aria-valuetext', '0 mm');
    await expect.poll(() => current(page, 'led/d'), { timeout: 10_000 }).toBeGreaterThan(0.005);
    await page.keyboard.press('End');
    await expect(reed).toHaveAttribute('aria-valuetext', '100 mm');
    await expect.poll(() => current(page, 'led/d'), { timeout: 10_000 }).toBeLessThan(1e-4);

    // Hall sensor.
    const hall = await stimulusSlider(page, 'hall', 'magnetDistance');
    await page.keyboard.press('Home');
    await expect(hall).toHaveAttribute('aria-valuetext', '0 mm');
    await page.keyboard.press('ArrowRight');
    await expect(hall).toHaveAttribute('aria-valuetext', '1 mm');

    // Ultrasonic sensor's obstacle.
    const sonar = await stimulusSlider(page, 'sonar', 'distance');
    await page.keyboard.press('End');
    await expect(sonar).toHaveAttribute('aria-valuetext', '400 cm');
    await page.keyboard.press('ArrowLeft');
    await expect(sonar).not.toHaveAttribute('aria-valuetext', '400 cm');
  });
});
