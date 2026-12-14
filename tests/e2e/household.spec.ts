import { expect, test, type Page } from '@playwright/test';
import type { Circuit } from '../../src/model/circuit';
import { openWithHooks, load, pressRun, selectInList, simTime } from './circuits';
import { choose, holeAt, onBench, pin, revealPart, waitForBench, wire } from './helpers';

const components = (page: Page) => page.evaluate(() => window.__sparkbench!.circuit().components);

/** Drags a drawer entry onto the Bench at a client position. */
async function dragToPoint(page: Page, part: string, to: { x: number; y: number }) {
  const entry = page.getByTestId('parts-drawer').locator(`button[data-definition="${part}"]`);
  await revealPart(entry);
  await entry.scrollIntoViewIfNeeded();
  const box = (await entry.boundingBox())!;
  await page.mouse.move(box.x + 20, box.y + 20);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 12 });
  await page.mouse.up();
}

const pinAt = async (page: Page, componentId: string, pinId: string) => {
  const p = await page.evaluate(([c, p]) => window.__sparkbench!.pinClientPosition(c, p), [
    componentId,
    pinId,
  ] as const);
  if (!p) throw new Error(`No Pin ${componentId}.${pinId}`);
  return p;
};

test.describe('Mains supply on the Bench (#192)', () => {
  test('[e2e] places beside the breadboard and wires to its terminals', async ({ page }) => {
    await openWithHooks(page);
    await waitForBench(page);
    await page.evaluate(() =>
      window.__sparkbench!.setCamera({
        target: { x: -40, y: 8, z: 30 },
        azimuth: 0,
        polar: 0.5,
        distance: 260,
      }),
    );
    await page.waitForTimeout(300);
    const j10 = await holeAt(page, 'j10');
    const a10 = await holeAt(page, 'a10');
    const below = { x: j10.x, y: j10.y + (j10.y - a10.y) * 1.2 };
    await dragToPoint(page, 'mains-supply', below);
    await expect.poll(async () => (await components(page)).length).toBe(1);
    const [supply] = await components(page);
    expect(supply!.placement.type).toBe('bench');
    const below2 = { x: below.x + 120, y: below.y };
    await dragToPoint(page, 'lamp-holder', below2);
    await expect.poll(async () => (await components(page)).length).toBe(2);
    const lamp = (await components(page))[1]!;
    await page.screenshot({ path: 'test-results/household-place.png' });

    const tool = page.getByTestId('wire-tool');
    await tool.click();
    const a = await pinAt(page, supply!.id, 'L');
    const b = await pinAt(page, lamp.id, 'L');
    await page.mouse.click(a.x, a.y);
    await page.mouse.click(b.x, b.y);
    await expect
      .poll(() => page.evaluate(() => window.__sparkbench!.circuit().wires.length))
      .toBe(1);
    const wire = await page.evaluate(() => window.__sparkbench!.circuit().wires[0]!);
    expect(wire.from).toEqual({ type: 'pin', componentId: supply!.id, pinId: 'L' });
    expect(wire.to).toEqual({ type: 'pin', componentId: lamp.id, pinId: 'L' });
    expect(wire.colour.toLowerCase()).toBe('#6b3a14');
    await page.screenshot({ path: 'test-results/household-wired.png' });
  });
});

async function openDatasheet(page: Page, id: string) {
  const entry = page.locator(`[data-testid="index-entry"][data-definition="${id}"]`);
  await entry.getByRole('button', { name: 'Datasheet' }).click();
  const card = entry.getByTestId('datasheet');
  await expect(card).toBeVisible();
  return card;
}

test.describe('household datasheets (#192, #193)', () => {
  test('[e2e] the Mains supply datasheet shows the safety note', async ({ page }) => {
    await page.goto('/library');
    const card = await openDatasheet(page, 'mains-supply');
    const note = card.getByTestId('datasheet-safety');
    await expect(note).toBeVisible();
    await expect(note).toContainText('Safety: real mains can kill');
    await expect(note).toContainText('qualified electrician');
  });

  test('[e2e] each switch datasheet shows its terminals and the connections in each position', async ({
    page,
  }) => {
    await page.goto('/library');
    const expected: Record<string, { off: string; on: string; pins: string[] }> = {
      'one-way-switch': { off: 'Nothing connected', on: 'Common to L1', pins: ['Common', 'L1'] },
      'two-way-switch': {
        off: 'Common to L1',
        on: 'Common to L2',
        pins: ['Common', 'L1', 'L2'],
      },
      'intermediate-switch': {
        off: 'A1 to B1; A2 to B2',
        on: 'A1 to B2; A2 to B1',
        pins: ['A1', 'A2', 'B1', 'B2'],
      },
    };
    for (const [id, want] of Object.entries(expected)) {
      const card = await openDatasheet(page, id);
      const pinout = card.getByRole('img', { name: /Pinout/ });
      await expect(pinout).toBeVisible();
      const positions = card.getByTestId('datasheet-positions');
      await expect(positions.getByTestId('datasheet-position-off')).toHaveText(want.off);
      await expect(positions.getByTestId('datasheet-position-on')).toHaveText(want.on);
      const terminals = card.getByRole('listitem');
      for (const pin of want.pins)
        await expect(terminals.filter({ hasText: pin }).first()).toBeVisible();
    }
  });
});

/** A Mains supply lighting a lamp: L to L, N to N. */
function lampCircuit(supply = '230V50Hz'): Circuit {
  return {
    boards: [],
    components: [
      onBench('mains', 'mains-supply', -60, { supply }),
      onBench('lamp', 'lamp-holder', 20, { wattage: 60, voltage: '230' }),
    ],
    wires: [
      wire(pin('mains', 'L'), pin('lamp', 'L'), '#6b3a14'),
      wire(pin('mains', 'N'), pin('lamp', 'N'), '#4433ee'),
    ],
  } as unknown as Circuit;
}

/** Places a probe on a Bench Component's terminal with the keyboard: Enter, arrows, Enter. */
async function probeTerminal(page: Page, probe: 'red' | 'black', arrows: string[], name: RegExp) {
  await page.getByTestId(`place-${probe}`).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('canvas.bench-canvas')).toBeFocused();
  for (const key of arrows) await page.keyboard.press(key);
  await page.keyboard.press('Enter');
  await expect(page.getByTestId(`probe-${probe}`)).toContainText(name);
}

test.describe('Mains supply in a Run (#192)', () => {
  test('[e2e] changing to 120 V changes the multimeter reading during a Run', async ({ page }) => {
    await openWithHooks(page);
    await load(page, lampCircuit());
    // Aim at the supply's live terminal, so keyboard placement starts there.
    await page.evaluate(() => {
      const p = window.__sparkbench!.connectionPointWorldPosition({
        type: 'pin',
        componentId: 'mains',
        pinId: 'L',
      })!;
      window.__sparkbench!.setCamera({ target: p, azimuth: 0, polar: 0.5, distance: 200 });
    });
    await page.waitForTimeout(300);
    await page.getByTestId('meter-toggle').click();
    await probeTerminal(page, 'red', [], /Live/);
    await probeTerminal(page, 'black', ['ArrowRight'], /Neutral/);
    await pressRun(page);
    await expect.poll(() => simTime(page), { timeout: 15_000 }).toBeGreaterThan(0.15);
    const reading = page.getByTestId('meter-reading');
    await expect(reading).toHaveText(/^2[23]\d V AC$/);

    await selectInList(page, 'mains');
    await choose(page.getByTestId('setting-supply'), '120V60Hz');
    await expect(reading).toHaveText(/^1[12]\d V AC$/, { timeout: 10_000 });
    expect(await page.evaluate(() => window.__sparkbenchSim!.runState())).toBe('running');
  });
});

/** A Circuit on the Bench from parts and `component.pin` links (brown, blue, green-and-yellow by role). */
function mains(
  parts: [id: string, definitionId: string, settings?: Record<string, unknown>][],
  links: [string, string][],
): Circuit {
  const ref = (end: string) => {
    const [c, p] = end.split('.') as [string, string];
    return pin(c, p);
  };
  const colour = (end: string) =>
    /\.(pin|out\d?)?E$|\.E\d$/.test(end)
      ? '#9acd32'
      : /N/.test(end.split('.')[1]!)
        ? '#4433ee'
        : '#6b3a14';
  return {
    boards: [],
    components: parts.map(([id, def, settings], i) =>
      onBench(id, def, -100 + i * 60, settings ?? {}),
    ),
    wires: links.map(([a, b]) => wire(ref(a), ref(b), colour(a))),
  } as unknown as Circuit;
}

const lampLevel = (page: Page, id: string) =>
  page.evaluate((c) => Number(window.__sparkbenchSim!.digital(c)?.level ?? 0), id);

test.describe('plugs, sockets and leads (#195)', () => {
  test('[e2e] a plug wired with live and neutral swapped shows a Diagnosis', async ({ page }) => {
    await openWithHooks(page);
    await load(
      page,
      mains(
        [
          ['mains', 'mains-supply'],
          ['socket', 'socket'],
          ['plug', 'plug'],
          ['kettle', 'appliance'],
        ],
        [
          ['mains.L', 'socket.L'],
          ['mains.N', 'socket.N'],
          ['mains.E', 'socket.E'],
          ['socket.outL', 'plug.pinL'],
          ['socket.outN', 'plug.pinN'],
          ['socket.outE', 'plug.pinE'],
          ['plug.L', 'kettle.N'],
          ['plug.N', 'kettle.L'],
          ['plug.E', 'kettle.E'],
        ],
      ),
    );
    await page.getByTestId('diagnostics-button').click();
    const cause = page
      .getByTestId('diagnostics-panel')
      .locator('[data-testid="diagnosis"][data-rule="swappedLiveNeutral"]');
    await expect(cause).toHaveCount(1);
    await expect(cause).toContainText('Live and neutral swapped');
    await expect(cause).toContainText('brown live to L');
  });

  test('[e2e] an overloaded extension lead raises a Fault naming the lead and its rating', async ({
    page,
  }) => {
    await openWithHooks(page);
    await load(
      page,
      mains(
        [
          ['mains', 'mains-supply'],
          ['lead', 'extension-lead', { rating: 13 }],
          ['kettle', 'appliance', { power: 3000, kind: 'kettle' }],
          ['heater', 'appliance', { power: 3000, kind: 'heater' }],
        ],
        [
          ['mains.L', 'lead.pinL'],
          ['mains.N', 'lead.pinN'],
          ['mains.E', 'lead.pinE'],
          ['lead.out1L', 'kettle.L'],
          ['lead.out1N', 'kettle.N'],
          ['lead.out1E', 'kettle.E'],
          ['lead.out2L', 'heater.L'],
          ['lead.out2N', 'heater.N'],
          ['lead.out2E', 'heater.E'],
        ],
      ),
    );
    await pressRun(page);
    const panel = page.getByTestId('fault-panel');
    await expect(panel).toContainText('Extension lead overloaded', { timeout: 15_000 });
    await expect(panel).toContainText(/more than its 13(\.0)? A rating/);
  });
});

test.describe('RCD (#196)', () => {
  test('[e2e] pressing Test trips the RCD and Reset restores the power', async ({ page }) => {
    await openWithHooks(page);
    await load(
      page,
      mains(
        [
          ['mains', 'mains-supply'],
          ['rcd', 'rcd'],
          ['lamp', 'lamp-holder'],
        ],
        [
          ['mains.L', 'rcd.Lin'],
          ['mains.N', 'rcd.Nin'],
          ['rcd.Lout', 'lamp.L'],
          ['rcd.Nout', 'lamp.N'],
        ],
      ),
    );
    await pressRun(page);
    await expect.poll(() => lampLevel(page, 'lamp'), { timeout: 15_000 }).toBeGreaterThan(0.5);

    await selectInList(page, 'rcd');
    const hold = async (testid: string) => {
      const button = page.getByTestId(testid);
      await button.scrollIntoViewIfNeeded();
      const box = (await button.boundingBox())!;
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      await page.waitForTimeout(400);
      await page.mouse.up();
    };
    await hold('stimulus-test');
    await expect.poll(() => lampLevel(page, 'lamp'), { timeout: 10_000 }).toBeLessThan(0.01);
    await expect(page.getByTestId('fault-panel')).toContainText('RCD tripped');

    await hold('stimulus-reset');
    await expect.poll(() => lampLevel(page, 'lamp'), { timeout: 10_000 }).toBeGreaterThan(0.5);
  });
});

test.describe('dimmer on the oscilloscope (#194)', () => {
  test.describe.configure({ timeout: 90_000 });

  test("[e2e] the scope shows the dimmer's cut sine wave at the lamp", async ({ page }) => {
    await openWithHooks(page);
    await load(
      page,
      mains(
        [
          ['mains', 'mains-supply'],
          ['dimmer', 'dimmer', { level: 50 }],
          ['lamp', 'lamp-holder'],
        ],
        [
          ['mains.L', 'dimmer.L'],
          ['dimmer.Lout', 'lamp.L'],
          ['lamp.N', 'mains.N'],
        ],
      ),
    );
    await page.getByTestId('scope-toggle').click();
    await page.evaluate(() =>
      window.__sparkbenchSim!.apply({
        type: 'setProbe',
        channel: 'ch1',
        at: { type: 'pin', componentId: 'lamp', pinId: 'L' },
      }),
    );
    await expect(page.getByTestId('scope-probe-ch1')).toContainText('Lamp holder');
    await choose(page.getByTestId('scope-time-div'), String(5e-3));
    await choose(page.getByTestId('scope-volts-div-ch1'), '100');
    await pressRun(page);
    const screen = page.getByTestId('scope-screen');
    await expect(screen).toHaveAttribute('data-triggered', 'true', { timeout: 20_000 });
    // Let a few cycles pass so the dimmer has locked on to the mains.
    await expect.poll(() => simTime(page), { timeout: 20_000 }).toBeGreaterThan(0.3);

    const d = (await page.getByTestId('scope-trace-ch1').getAttribute('d')) ?? '';
    // Screen y → volts: 256 px tall, 8 divisions of 100 V, 0 V in the middle.
    const volts = [...d.matchAll(/[ML]([-\d.]+) ([-\d.]+)/g)].map(
      (match) => ((128 - Number(match[2])) / 256) * 800,
    );
    expect(volts.length).toBeGreaterThan(20);
    // A sine reaches its peak; a cut sine also sits at 0 V for part of each half-cycle
    // and then jumps straight up by more than 100 V in one step.
    expect(Math.max(...volts.map(Math.abs))).toBeGreaterThan(200);
    const nearZero = volts.filter((v) => Math.abs(v) < 15).length / volts.length;
    expect(nearZero).toBeGreaterThan(0.15);
    const jumps = volts.slice(1).filter((v, i) => Math.abs(v - volts[i]!) > 100).length;
    expect(jumps).toBeGreaterThan(0);
  });
});
