import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { openWithHooks, pressRun, runFor, selectInList } from './circuits';
import { componentIn, openCircuit } from './helpers';

/**
 * Semiconductors, ICs, displays and tolerances on the Bench (#65, #66, #69,
 * #71, #77, #78): Circuits on a breadboard, Run from the toolbar, read
 * through what the user sees (light, the Fault panel, the Properties panel,
 * the multimeter).
 */

const pin = (componentId: string, pinId: string) => ({ type: 'pin', componentId, pinId });
const hole = (holeId: string) => ({ type: 'hole', boardId: 'bb', holeId });
let wireCount = 0;
/** A Wire between two Holes (or a battery terminal and a Hole). */
const w = (from: string | ReturnType<typeof pin>, to: string | ReturnType<typeof pin>) => ({
  id: `w${(wireCount += 1)}`,
  from: typeof from === 'string' ? hole(from) : from,
  to: typeof to === 'string' ? hole(to) : to,
  bendPoints: [],
  colour: '#d62828',
});
const battery = {
  id: 'bat',
  definitionId: 'battery',
  placement: { type: 'bench', position: { x: -100, y: 0, z: -40 } },
  rotation: 0,
  settings: { voltage: 9 },
};
/** The battery on the top rails: + on tp, − on tn. */
const power = () => [w(pin('bat', 'positive'), 'tp1'), w(pin('bat', 'negative'), 'tn1')];

const resistor = (id: string, a: string, b: string, resistance = 470) =>
  componentIn(id, 'resistor', { 1: a, 2: b }, { resistance });

const run = (page: Page) => runFor(page);

const ledLevel = (page: Page, id: string) =>
  page.evaluate((c) => window.__sparkbench!.ledLevel(c), id);
const lightLevels = (page: Page, id: string) =>
  page.evaluate((c) => window.__sparkbench!.lightLevels(c), id);

test.beforeEach(async ({ page }) => {
  await openWithHooks(page);
});

test.describe('diodes (#65)', () => {
  /** Battery → 470 Ω → diode → LED → battery; `reversed` turns the diode round. */
  const diodeLed = (reversed: boolean) => ({
    components: [
      battery,
      resistor('r1', 'a5', 'a9'),
      componentIn(
        'd',
        'diode',
        reversed ? { anode: 'b13', cathode: 'b9' } : { anode: 'b9', cathode: 'b13' },
      ),
      componentIn('led', 'led', { anode: 'c13', cathode: 'c14' }, { colour: 'red' }),
    ],
    wires: [...power(), w('tp2', 'b5'), w('d14', 'tn2')],
  });

  test('an LED lights through a diode, and reversing the diode stops it lighting', async ({
    page,
  }) => {
    await openCircuit(page, diodeLed(false));
    await run(page);
    await expect.poll(() => ledLevel(page, 'led')).toBeGreaterThan(0.5);

    await page.getByTestId('run-reset').click();
    await openCircuit(page, diodeLed(true));
    await run(page);
    expect(await ledLevel(page, 'led')).toBeLessThan(0.01);
    await expect(page.getByTestId('fault-panel').getByTestId('fault')).toHaveCount(0);
  });

  test('a diode straight across the battery raises an over-current Fault with an explanation', async ({
    page,
  }) => {
    await openCircuit(page, {
      components: [battery, componentIn('d', 'diode', { anode: 'a5', cathode: 'a9' })],
      wires: [...power(), w('tp2', 'b5'), w('b9', 'tn2')],
    });
    await pressRun(page);
    const fault = page.getByTestId('fault-panel').getByTestId('fault').first();
    await expect(fault).toContainText('Damaged: Diode has been damaged', { timeout: 10_000 });
    await expect(fault).toContainText(
      /About [\d.]+ A is flowing through Diode; it is rated for 300 mA\./,
    );
    await expect(fault).toContainText('Add resistance in series to reduce the current.');
  });
});

test.describe('7-segment display (#69)', () => {
  /**
   * Common-cathode display: e d COM c dp in row d (columns 20–24), g f COM a b
   * in row h. So segment c is column 23 near side, a is column 23 far side and
   * b column 24 far side. `direct` segments are wired to + with no resistor.
   */
  const display = (direct: readonly string[] = []) => {
    const components = [
      battery,
      componentIn('disp', 'seven-segment-cc', {
        e: 'd20',
        d: 'd21',
        com1: 'd22',
        c: 'd23',
        dp: 'd24',
        g: 'h20',
        f: 'h21',
        com2: 'h22',
        a: 'h23',
        b: 'h24',
      }),
    ];
    const wires = [...power(), w('c22', 'tn2')];
    // Segment a (far column 23), b (far column 24), c (near column 23).
    const segments = [
      { segment: 'a', target: 'j23', start: 'j5', end: 'j9', feed: 'i5', link: 'i9', rail: 'tp2' },
      {
        segment: 'b',
        target: 'j24',
        start: 'j10',
        end: 'j14',
        feed: 'i10',
        link: 'i14',
        rail: 'tp3',
      },
      { segment: 'c', target: 'a23', start: 'a5', end: 'a9', feed: 'b5', link: 'b9', rail: 'tp4' },
    ];
    for (const s of segments) {
      if (direct.includes(s.segment)) {
        wires.push(w(s.rail, s.target));
      } else {
        components.push(resistor(`r${s.segment}`, s.start, s.end));
        wires.push(w(s.rail, s.feed), w(s.link, s.target));
      }
    }
    return { components, wires };
  };

  test('segments a, b and c through resistors show the digit 7', async ({ page }) => {
    await openCircuit(page, display());
    await run(page);
    await expect.poll(async () => (await lightLevels(page, 'disp')).a).toBeGreaterThan(0.5);
    const levels = await lightLevels(page, 'disp');
    for (const s of ['a', 'b', 'c']) expect(levels[s]).toBeGreaterThan(0.5);
    for (const s of ['d', 'e', 'f', 'g', 'dp']) expect(levels[s]).toBeLessThan(0.01);

    // The Properties panel says what it shows, in words.
    await selectInList(page, 'disp');
    await expect(page.getByTestId('display-shows')).toHaveAttribute('data-character', '7');
    await expect(page.getByTestId('display-shows')).toContainText('7');
  });

  test('a segment with no resistor raises the LED burn-out Fault for that segment', async ({
    page,
  }) => {
    await openCircuit(page, display(['a']));
    await pressRun(page);
    const faults = page.getByTestId('fault-panel').getByTestId('fault');
    await expect(faults.first()).toContainText(/Segment a has been damaged/, { timeout: 10_000 });
    await expect(faults.first()).toContainText(/in series with the Segment a\./);
    await expect(faults).toHaveCount(1);
    // The other segments keep working (polled: the first frames after the Fault can lag a sample).
    await expect.poll(async () => (await lightLevels(page, 'disp')).b).toBeGreaterThan(0.5);
  });
});

test.describe('transistors (#66)', () => {
  /** NPN at columns 15–17 (E, B, C); base resistor from column 12 to 16. */
  const transistor = { emitter: 'c15', base: 'c16', collector: 'c17' };

  test('holding a push button on the base resistor turns an LED on through the transistor', async ({
    page,
  }) => {
    await openCircuit(page, {
      components: [
        battery,
        componentIn('button', 'push-button', { 1: 'e10', 2: 'e12', '1b': 'f10', '2b': 'f12' }),
        resistor('rb', 'a12', 'a16', 10_000),
        componentIn('q', 'npn-transistor', transistor),
        resistor('rc', 'b25', 'b21'),
        componentIn('led', 'led', { anode: 'd21', cathode: 'd17' }, { colour: 'red' }),
      ],
      wires: [...power(), w('tp2', 'a10'), w('tp3', 'a25'), w('b15', 'tn2')],
    });
    await run(page);
    expect(await ledLevel(page, 'led')).toBeLessThan(0.01);

    await selectInList(page, 'button');
    const hold = page.getByTestId('stimulus-pressed');
    // The new controls and readouts in the Properties panel pass axe.
    const axe = await new AxeBuilder({ page })
      .include('[data-testid="properties-panel"]')
      .analyze();
    expect(axe.violations.map((v) => v.id)).toEqual([]);
    await hold.focus();
    await page.keyboard.down('Space');
    await expect(hold).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(() => ledLevel(page, 'led')).toBeGreaterThan(0.5);

    await page.keyboard.up('Space');
    await expect(hold).toHaveAttribute('aria-pressed', 'false');
    await expect.poll(() => ledLevel(page, 'led')).toBeLessThan(0.01);
  });

  test('over-power on the transistor raises a Fault with a plain-English explanation', async ({
    page,
  }) => {
    // Collector straight to +9 V and the base driven hard: watts in a 0.625 W part.
    await openCircuit(page, {
      components: [
        battery,
        resistor('rb', 'a12', 'a16', 4700),
        componentIn('q', 'npn-transistor', transistor),
      ],
      wires: [...power(), w('tp2', 'b12'), w('tp3', 'a17'), w('b15', 'tn2')],
    });
    await pressRun(page);
    const fault = page.getByTestId('fault-panel').getByTestId('fault').first();
    await expect(fault).toContainText('NPN transistor has been damaged', { timeout: 10_000 });
    await expect(fault).toContainText(
      /NPN transistor is turning about [\d.]+ W into heat; it is rated for 630 mW\./,
    );
    await expect(fault).toContainText(/resistor in series with the load/);
  });
});

test.describe('comparator (#71)', () => {
  /**
   * LM393 across the centre gap at columns 10–13. Channel 1: + at half supply
   * from two 10 kΩ resistors; − from a potentiometer standing in for an LDR
   * divider (#72), higher in the dark. The open-collector output sinks an
   * LED's current from + through 1 kΩ when − is above +.
   */
  const comparatorCircuit = (wiper: number) => ({
    components: [
      battery,
      componentIn('u', 'comparator', {
        out1: 'e10',
        in1m: 'e11',
        in1p: 'e12',
        gnd: 'e13',
        in2p: 'f13',
        in2m: 'f12',
        out2: 'f11',
        vcc: 'f10',
      }),
      resistor('r1', 'b30', 'b34', 10_000),
      resistor('r2', 'c34', 'c38', 10_000),
      componentIn('pot', 'potentiometer', { 1: 'a40', wiper: 'a41', 2: 'a42' }, { wiper }),
      resistor('rl', 'g20', 'g24', 1000),
      componentIn('led', 'led', { anode: 'h24', cathode: 'a10' }, { colour: 'red' }),
    ],
    wires: [
      ...power(),
      w('tp2', 'j10'), // + to Vcc
      w('a13', 'tn2'), // GND
      w('tp3', 'a30'), // reference divider
      w('a34', 'a12'),
      w('d38', 'tn3'),
      w('tp4', 'b40'), // potentiometer: end 1 to +, end 2 to −
      w('b42', 'tn4'),
      w('b41', 'a11'),
      w('tp5', 'h20'), // LED load from +
    ],
  });

  test('in the dark the comparator turns the LED on; in the light it stays off', async ({
    page,
  }) => {
    // Wiper near end 1 (+): "dark", − above +.
    await openCircuit(page, comparatorCircuit(0.2));
    await run(page);
    await expect.poll(() => ledLevel(page, 'led')).toBeGreaterThan(0.3);

    await page.getByTestId('run-reset').click();
    // Wiper near end 2 (−): "light", − below +.
    await openCircuit(page, comparatorCircuit(0.8));
    await run(page);
    expect(await ledLevel(page, 'led')).toBeLessThan(0.01);
  });
});

test.describe('RGB LED (#77)', () => {
  const rgbPins = { red: 'a10', common: 'a11', green: 'a12', blue: 'a13' };

  test('the green channel alone lights the LED green', async ({ page }) => {
    await openCircuit(page, {
      components: [battery, componentIn('rgb', 'rgb-led-cc', rgbPins), resistor('r', 'b16', 'b12')],
      wires: [...power(), w('tp2', 'a16'), w('b11', 'tn2')],
    });
    await run(page);
    await expect.poll(async () => (await lightLevels(page, 'rgb')).green).toBeGreaterThan(0.5);
    const [r, g, b] = await page.evaluate(() => window.__sparkbench!.lightColour('rgb'));
    expect(g).toBeGreaterThan(0.5);
    expect(r).toBeLessThan(0.01);
    expect(b).toBeLessThan(0.01);
  });

  test('each channel without a resistor gets its own burn-out Fault', async ({ page }) => {
    await openCircuit(page, {
      components: [battery, componentIn('rgb', 'rgb-led-cc', rgbPins)],
      wires: [...power(), w('tp2', 'b10'), w('tp3', 'b12'), w('tp4', 'b13'), w('b11', 'tn2')],
    });
    await pressRun(page);
    const faults = page.getByTestId('fault-panel').getByTestId('fault');
    await expect(faults).toHaveCount(3, { timeout: 10_000 });
    for (const channel of ['red', 'green', 'blue'])
      await expect(
        faults.filter({ hasText: new RegExp(`${channel} channel has been damaged`) }),
      ).toHaveCount(1);
  });
});

test.describe('tolerances (#78)', () => {
  /** Two 10 kΩ resistors dividing 9 V; r2 at columns 15–19. */
  const divider = {
    components: [
      battery,
      resistor('r1', 'a10', 'a14', 10_000),
      resistor('r2', 'b15', 'b19', 10_000),
    ],
    wires: [...power(), w('tp2', 'b10'), w('c14', 'c15'), w('c19', 'tn2')],
  };

  /** Places a multimeter probe on a Hole with the keyboard (as in multimeter.spec.ts). */
  async function placeProbe(page: Page, probe: 'red' | 'black', holeId: string) {
    await page.evaluate((id) => {
      const p = window.__sparkbench!.connectionPointWorldPosition({
        type: 'hole',
        boardId: 'bb',
        holeId: id,
      });
      if (!p) throw new Error(`no hole ${id}`);
      window.__sparkbench!.setCamera({ target: p, azimuth: 0, polar: 0.5, distance: 170 });
    }, holeId);
    await page.waitForTimeout(200);
    await page.getByTestId(`place-${probe}`).focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('canvas.bench-canvas')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId(`probe-${probe}`)).toContainText(`Hole ${holeId}`);
  }

  /** The multimeter across r2 (probes in its columns), in volts, during a Run. */
  async function meterAcrossR2(page: Page): Promise<number> {
    // After a reload the multimeter comes back open (ADR-0060), but its probes don't.
    if (!(await page.getByTestId('multimeter').isVisible()))
      await page.getByTestId('meter-toggle').click();
    if (!(await page.getByTestId('probe-red').textContent())?.includes('Hole e15')) {
      await placeProbe(page, 'red', 'e15');
      await placeProbe(page, 'black', 'e19');
    }
    await run(page);
    const reading = page.getByTestId('meter-reading');
    await expect(reading).toHaveText(/^\d[\d.]* V$/);
    return Number(/^([\d.]+) V$/.exec((await reading.textContent()) ?? '')?.[1]);
  }

  test('turning tolerances on changes the divider reading slightly, the same after a reload', async ({
    page,
  }) => {
    await openCircuit(page, divider);
    const nominal = await meterAcrossR2(page);
    expect(nominal).toBeCloseTo(4.5, 1);

    // The Properties panel (and Explain card) show nominal and actual values.
    await selectInList(page, 'r2');
    await expect(page.getByTestId('tolerance-nominal')).toContainText('10 kΩ');
    await expect(page.getByTestId('tolerance-actual')).toHaveCount(0);
    const toggle = page.getByTestId('tolerances-toggle');
    await expect(toggle).not.toBeChecked();
    await toggle.check();
    await expect(page.getByTestId('tolerance-actual')).toBeVisible();

    const actual = await meterAcrossR2(page);
    expect(actual).not.toBe(nominal);
    // Slightly: two ±5% resistors move the midpoint by at most about 5%.
    expect(Math.abs(actual - nominal)).toBeLessThan(0.25);

    // Reload: the Circuit comes back from the auto-save, tolerances stay on, same reading.
    await page.reload();
    await page.waitForFunction(() => (window.__sparkbench?.frameCount() ?? 0) > 3);
    await page.waitForFunction(() => window.__sparkbenchSim !== undefined);
    await expect(page.getByTestId('tolerances-toggle')).toBeChecked();
    expect(await meterAcrossR2(page)).toBe(actual);
  });
});
