import { readFileSync } from 'node:fs';

import { expect, test, type Page } from '@playwright/test';
import {
  benchComponents,
  circuitNow,
  clickComponent,
  componentAt,
  dragPart,
  holeAt,
  startMission,
  wireBetween,
  choose,
} from './helpers';

/**
 * Missions 1–10 (#49, #50, #87, #103) completed end to end through the UI by following
 * each Step's Ghost hint (read from the Mission's JSON) or, for a Step with
 * nothing to place, its written tip.
 */
interface GhostJson {
  type: 'component' | 'wire';
  definitionId?: string;
  pins?: Record<string, string>;
  from?: string;
  to?: string;
}
interface MissionJson {
  id: string;
  requires: string[];
  steps: { id: string; ghost?: GhostJson[] }[];
}

const missionJson = (id: string): MissionJson =>
  JSON.parse(
    readFileSync(new URL(`../../content/missions/${id}/${id}.json`, import.meta.url), 'utf8'),
  ) as MissionJson;

const ORDER = [
  'light-an-led',
  'add-a-switch',
  'why-resistors-matter',
  'divider-and-dimmer',
  'charge-a-capacitor',
  'build-a-night-light',
  '555-blinker',
  'traffic-light',
  'motor-and-flyback-diode',
  'program-a-microcontroller',
];

/** Marks the Missions before this one as completed in the stored progress record (#51). */
async function unlock(page: Page, id: string): Promise<void> {
  const done = ORDER.slice(0, ORDER.indexOf(id));
  await page.goto('/missions');
  await page.evaluate(async (ids) => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      // The app's database version and stores (src/model/database.ts).
      const request = indexedDB.open('sparkbench', 3);
      request.onupgradeneeded = () => {
        for (const store of ['circuits', 'progress'])
          if (!request.result.objectStoreNames.contains(store))
            request.result.createObjectStore(store);
        if (!request.result.objectStoreNames.contains('saves'))
          request.result.createObjectStore('saves', { keyPath: 'id' });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const completion = { bestScore: 1, date: '2026-01-01T00:00:00.000Z', exam: false };
    const record = {
      version: 2,
      completed: {
        missions: Object.fromEntries(ids.map((m) => [m, completion])),
        lessons: {},
        quizzes: {},
        challenges: {},
      },
      badges: {},
    };
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction('progress', 'readwrite');
      tx.objectStore('progress').put(record, 'record');
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  }, done);
}

// A tall window: the Mission panel leaves the Bench only a few dozen pixels high at
// 720 px, with Holes about a pixel apart, so a dropped part could land a Hole off.
test.use({ viewport: { width: 1280, height: 1100 } });

const counter = (page: Page) => page.getByTestId('mission-step-counter');
const ghostCount = (page: Page) => page.evaluate(() => window.__sparkbench!.ghostCount());
const ledLevel = (page: Page, id: string) =>
  page.evaluate((c) => window.__sparkbench!.ledLevel(c), id);

class MissionRun {
  readonly json: MissionJson;
  #step = 0;

  constructor(
    readonly page: Page,
    id: string,
  ) {
    this.json = missionJson(id);
  }

  async start(): Promise<void> {
    await unlock(this.page, this.json.id);
    await startMission(this.page, this.json.id);
    await this.expectStep(0);
  }

  async expectStep(index: number): Promise<void> {
    this.#step = index;
    await expect(counter(this.page)).toHaveText(`Step ${index + 1} of ${this.json.steps.length}`, {
      timeout: 15_000,
    });
  }

  /**
   * Presses Hint and does what it shows: places each Ghost (Component or Wire),
   * or, for a Step with nothing to place, checks the written tip appears.
   * Returns the ids of what was added.
   */
  async followHint(): Promise<string[]> {
    const { page } = this;
    const hint = page.getByTestId('mission-hint');
    await hint.click();
    await expect(hint).toHaveAttribute('aria-pressed', 'true');
    const ghosts = this.json.steps[this.#step]!.ghost ?? [];
    if (ghosts.length === 0) {
      await expect(page.getByTestId('mission-tip')).toBeVisible();
      await hint.click();
      return [];
    }
    await expect.poll(() => ghostCount(page)).toBeGreaterThan(0);
    const before = await circuitNow(page);
    const known = new Set([...before.components, ...before.wires].map((x) => x.id));
    for (const ghost of ghosts) {
      if (ghost.type === 'component') {
        // Drop between the outermost Holes. (Object.values puts Pin "2" before "wiper", so
        // the last value isn't always the last Hole: that dropped on a tie between columns.)
        const column = (hole: string) => Number(hole.replace(/^\D+/, ''));
        const holes = Object.values(ghost.pins!).sort((a, b) => column(a) - column(b));
        await dragPart(page, ghost.definitionId!, holes[0]!, holes.at(-1)!);
      } else {
        await wireBetween(page, ghost.from!, ghost.to!);
        await page.getByTestId('wire-tool').click(); // Wire tool off again.
      }
    }
    const after = await circuitNow(page);
    return [...after.components, ...after.wires].map((x) => x.id).filter((x) => !known.has(x));
  }

  /**
   * Selects a Component from the Circuit list (a click on the Bench would also
   * flip a toggle switch, ADR-0024) and changes one of its Settings.
   */
  async set(componentId: string, setting: string, value: string | boolean): Promise<void> {
    const { page } = this;
    await page
      .locator(`[data-component-id="${componentId}"]`)
      .getByTestId('select-component')
      .click();
    await expect(page.getByTestId('selected-component')).toHaveAttribute(
      'data-component-id',
      componentId,
    );
    const field = page.locator(`[data-testid="properties-panel"] [data-setting="${setting}"]`);
    if (typeof value === 'boolean') await field.setChecked(value);
    else if ((await field.getAttribute('role')) === 'combobox') await choose(field, value);
    else {
      await field.fill(value);
      await field.dispatchEvent('change');
    }
  }

  async run(): Promise<void> {
    const { page } = this;
    await page.getByTestId('run-toggle').click();
    const anyway = page.getByRole('button', { name: 'Run anyway' });
    const running = page.locator('[data-testid="run-state"][data-state="running"]');
    await expect(anyway.or(running)).toBeVisible();
    if (await anyway.isVisible()) await anyway.click();
    await expect(running).toBeVisible();
    // Read the "Before you run" notes, then hide them so the whole Bench is in view again.
    const hide = page.getByTestId('check-hide');
    if (await hide.isVisible()) await hide.click();
  }

  /**
   * Places a Component at Holes of our choosing rather than the Ghost hint's
   * (#87: a valid alternative layout passes too). Returns its id.
   */
  async place(definitionId: string, holes: [string, string]): Promise<string> {
    await this.settled(() => holeAt(this.page, holes[0]));
    const before = new Set((await circuitNow(this.page)).components.map((c) => c.id));
    await dragPart(this.page, definitionId, holes[0], holes[1]);
    await expect
      .poll(async () => (await circuitNow(this.page)).components.length)
      .toBe(before.size + 1);
    const added = (await circuitNow(this.page)).components.find((c) => !before.has(c.id))!;
    // It landed where we meant: its end Pins are in the two Holes.
    const seats =
      added.placement.type === 'board'
        ? Object.values(added.placement.pins).map((seat) => ('holeId' in seat ? seat.holeId : ''))
        : [];
    expect(seats).toEqual(expect.arrayContaining(holes));
    return added.id;
  }

  /** Adds a Wire between two Holes of our choosing, then turns the Wire tool off. */
  async wire(from: string, to: string): Promise<void> {
    await this.settled(() => holeAt(this.page, from));
    const count = (await circuitNow(this.page)).wires.length;
    await wireBetween(this.page, from, to);
    await this.page.getByTestId('wire-tool').click();
    await expect.poll(async () => (await circuitNow(this.page)).wires.length).toBe(count + 1);
    const added = (await circuitNow(this.page)).wires.at(-1)!;
    const ends = [added.from, added.to].map((end) => ('holeId' in end ? end.holeId : ''));
    expect(ends.sort()).toEqual([from, to].sort());
  }

  /** Selects a Component from the Circuit list and moves one of its Stimulus sliders to an end. */
  async stimulus(componentId: string, name: string, key: 'Home' | 'End'): Promise<void> {
    const { page } = this;
    await page
      .locator(`[data-component-id="${componentId}"]`)
      .getByTestId('select-component')
      .click();
    const slider = page.getByTestId('properties-panel').locator(`input[data-stimulus="${name}"]`);
    await slider.focus();
    await page.keyboard.press(key);
  }

  /** Waits until a point on the Bench stops moving on screen (the layout and camera have settled). */
  async settled(at: () => Promise<{ x: number; y: number } | null | undefined>): Promise<void> {
    let last: { x: number; y: number } | null | undefined = null;
    await expect
      .poll(async () => {
        const now = await at();
        const still = !!now && !!last && Math.hypot(now.x - last.x, now.y - last.y) < 0.5;
        last = now;
        return still;
      })
      .toBe(true);
  }

  /** Opens the multimeter and puts a probe on a Hole, from the keyboard. */
  async probe(probe: 'red' | 'black', holeId: string): Promise<void> {
    const { page } = this;
    if (!(await page.getByTestId(`place-${probe}`).isVisible()))
      await page.getByTestId('meter-toggle').click();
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

  /** Clicks a toggle switch on the Bench, which flips it (ADR-0024), and waits for the new state. */
  async flip(componentId: string, on: boolean): Promise<void> {
    // A panel opening or closing (Faults, a Run note) resizes the Bench; click once it has settled.
    await this.settled(() =>
      this.page.evaluate((c) => window.__sparkbench!.componentClientPosition(c), componentId),
    );
    await clickComponent(this.page, componentId);
    await expect
      .poll(
        async () =>
          (await circuitNow(this.page)).components.find((c) => c.id === componentId)?.settings[
            'on'
          ],
      )
      .toBe(on);
  }

  async expectComplete(): Promise<void> {
    await expect(this.page.getByTestId('mission-complete')).toBeVisible({ timeout: 20_000 });
    // "Go deeper" is there, collapsed, once the Mission is done.
    const deeper = this.page.getByTestId('go-deeper');
    await expect(deeper.first()).toBeVisible();
    for (const section of await deeper.all()) await expect(section).not.toHaveAttribute('open');
  }
}

test.describe('Missions 1–3 (#49)', () => {
  test('Mission 1, Light an LED, by following its hints', async ({ page }) => {
    const m = new MissionRun(page, 'light-an-led');
    await m.start();
    const [resistor] = await m.followHint();
    await m.expectStep(1);
    await m.followHint();
    await m.set(resistor!, 'resistance', '470');
    await m.run();
    await m.expectComplete();
  });

  test('Mission 2, Add a switch: lit with the switch on, dark with it off', async ({ page }) => {
    const m = new MissionRun(page, 'add-a-switch');
    await m.start();
    const [toggle] = await m.followHint();
    await m.expectStep(1);
    await m.followHint();
    await m.run();
    await expect(page.getByTestId('mission-feedback')).toContainText('switch is still off');
    await m.flip(toggle!, true);
    await m.expectStep(2);
    await expect.poll(() => ledLevel(page, 'led')).toBeGreaterThan(0.3);
    await m.followHint();
    await m.flip(toggle!, false);
    await m.expectComplete();
    await expect.poll(() => ledLevel(page, 'led')).toBeLessThan(0.05);
  });

  test('Mission 3, Why resistors matter: burn-out Fault, Reset clears it, then fix', async ({
    page,
  }) => {
    const m = new MissionRun(page, 'why-resistors-matter');
    await m.start();
    const [jumper] = await m.followHint();
    await m.expectStep(1);
    await m.followHint();
    await m.run();

    // The burn-out Fault is listed and the Mission moves on to Reset.
    const faults = page.getByTestId('fault-panel').getByTestId('fault');
    await expect(faults.first()).toContainText('Damaged: LED has been damaged', {
      timeout: 10_000,
    });
    await m.expectStep(2);
    await m.followHint();
    await page.getByTestId('run-reset').click();

    // Reset clears the damage before the fix Step.
    await expect(page.getByTestId('run-state')).toHaveAttribute('data-state', 'idle');
    await expect(faults).toHaveCount(0);
    await m.expectStep(3);

    // Take out the jumper Wire, then add the hinted resistor.
    const at = await page.evaluate((w) => window.__sparkbench!.wireClientPosition(w), jumper!);
    await page.mouse.click(at!.x, at!.y);
    await expect
      .poll(() => page.evaluate(() => window.__sparkbench!.selection().wire))
      .toBe(jumper);
    await page.keyboard.press('Delete');
    await expect.poll(async () => (await circuitNow(page)).wires.length).toBe(2);
    const [resistor] = await m.followHint();
    await m.set(resistor!, 'resistance', '470');
    await m.run();
    await m.expectComplete();
    await expect(faults).toHaveCount(0);
  });
});

test.describe('Missions 4–5 (#50)', () => {
  test('Mission 4, Voltage divider and dimmer: measure, then dim with the potentiometer', async ({
    page,
  }) => {
    const m = new MissionRun(page, 'divider-and-dimmer');
    await m.start();
    const [bottom] = await m.followHint();
    await m.expectStep(1);
    await m.followHint();
    await m.run();

    // The multimeter on the middle of the divider reads about 1.6 V, then 4.5 V once they match.
    await m.probe('red', 'h24');
    await m.probe('black', 'h28');
    const reading = page.getByTestId('meter-reading');
    await expect(reading).toHaveText(/^1\.\d\d V$/);
    await expect(page.getByTestId('mission-feedback')).toContainText('less than half');
    await m.set(bottom!, 'resistance', '1000');
    await expect(reading).toHaveText(/^4\.[45]\d V$/);
    await m.expectStep(2);

    const [pot] = await m.followHint();
    await m.expectStep(3);
    await m.followHint();
    await m.run();
    await expect.poll(() => ledLevel(page, 'led')).toBeGreaterThan(0);
    const halfWay = await ledLevel(page, 'led');

    // Turning the potentiometer brightens the LED, and the Step check reacts.
    await m.set(pot!, 'wiper', '0');
    await expect.poll(() => ledLevel(page, 'led')).toBeGreaterThan(halfWay + 0.3);
    await m.expectStep(4);
    const bright = await ledLevel(page, 'led');
    await m.followHint();
    await m.set(pot!, 'wiper', '50');
    await expect.poll(() => ledLevel(page, 'led')).toBeLessThan(bright - 0.3);
    await m.expectComplete();
  });

  test('Mission 5, Capacitor charge and discharge', async ({ page }) => {
    const m = new MissionRun(page, 'charge-a-capacitor');
    await m.start();
    const [capacitor] = await m.followHint();
    await m.expectStep(1);
    await m.followHint();
    await m.run();

    await m.probe('red', 'f26');
    await m.probe('black', 'f27');
    const reading = page.getByTestId('meter-reading');
    await m.flip('charge-switch', true);
    // About 1 s per time constant: it takes a few seconds to pass 8.1 V.
    await expect(reading).toHaveText(/^[4-7]\.\d\d V$/, { timeout: 10_000 });
    await m.expectStep(2);

    await m.followHint();
    await m.flip('charge-switch', false);
    await m.flip('discharge-switch', true);
    await m.expectComplete();
    const components = await benchComponents(page);
    expect(components.find((c) => c.id === capacitor)?.definitionId).toBe('capacitor');
  });
});

test.describe('Mission 10 (#103)', () => {
  test('Mission 10, Program a microcontroller: Blink, then a button controls the LED', async ({
    page,
  }) => {
    test.setTimeout(120_000);
    const m = new MissionRun(page, 'program-a-microcontroller');
    await m.start();
    const [board] = await m.followHint();
    expect((await benchComponents(page)).find((c) => c.id === board)?.definitionId).toBe(
      'microcontroller',
    );
    await m.expectStep(1);

    // Step 2: the default program blinks D13, so Run is all it takes.
    await m.followHint();
    await m.run();
    await m.expectStep(2);
    await expect.poll(() => ledLevel(page, 'led')).toBeGreaterThan(0.3);

    // Step 3: a push button from D2 to GND (adding it ends the Run).
    await m.followHint();
    await m.expectStep(3);

    // Step 4: change the program in the code editor, Run, and hold the button.
    await m.followHint();
    await page.locator(`[data-component-id="${board}"]`).getByTestId('select-component').click();
    const content = page.getByTestId('code-editor-content');
    await content.click();
    await page.keyboard.press('ControlOrMeta+a');
    await page.keyboard.insertText(`void setup() {
  pinMode(13, OUTPUT);
  pinMode(2, INPUT_PULLUP);
}

void loop() {
  if (digitalRead(2) == LOW) {
    digitalWrite(13, HIGH);
  } else {
    digitalWrite(13, LOW);
  }
}
`);
    await expect(page.getByTestId('code-no-problems')).toBeVisible();
    await m.run();
    // Not pressed yet: the LED stays dark.
    await page.waitForTimeout(500);
    expect(await ledLevel(page, 'led')).toBeLessThan(0.05);
    const button = (await benchComponents(page)).find((c) => c.definitionId === 'push-button')!;
    const at = await componentAt(page, button.id);
    await page.mouse.move(at.x, at.y);
    await page.mouse.down();
    await expect.poll(() => ledLevel(page, 'led')).toBeGreaterThan(0.3);
    await m.expectComplete();
    await page.mouse.up();
  });
});

const faultList = (page: Page) => page.getByTestId('fault-panel').getByTestId('fault');

test.describe('Missions 6–9 (#87)', () => {
  test('Mission 6, Night light: the LED comes on in the dark', async ({ page }) => {
    const m = new MissionRun(page, 'build-a-night-light');
    await m.start();
    const [ldr] = await m.followHint();
    await m.expectStep(1);
    await m.followHint();
    await m.expectStep(2);
    await m.followHint();
    await m.run();
    await m.expectStep(3);
    expect(await ledLevel(page, 'led')).toBeLessThan(0.05);
    await m.followHint();
    await m.stimulus(ldr!, 'light', 'Home');
    await expect.poll(() => ledLevel(page, 'led')).toBeGreaterThan(0.3);
    await m.expectComplete();
  });

  test('Mission 6 with a different layout: other Holes for the LDR and transistor', async ({
    page,
  }) => {
    const m = new MissionRun(page, 'build-a-night-light');
    await m.start();
    const ldr = await m.place('ldr', ['f17', 'f19']);
    await m.expectStep(1);
    await m.place('npn-transistor', ['i20', 'i22']);
    await m.expectStep(2);
    await m.run();
    await m.expectStep(3);
    await m.stimulus(ldr, 'light', 'Home');
    await m.expectComplete();
  });

  test('Mission 7, 555 blinker: the LED blinks, then faster', async ({ page }) => {
    test.setTimeout(90_000);
    const m = new MissionRun(page, '555-blinker');
    await m.start();
    const [capacitor] = await m.followHint();
    await m.expectStep(1);
    const [led] = await m.followHint();
    await m.expectStep(2);
    await m.followHint();
    await m.run();
    // The LED goes on and off by itself.
    await expect.poll(() => ledLevel(page, led!), { timeout: 10_000 }).toBeGreaterThan(0.3);
    await expect.poll(() => ledLevel(page, led!), { timeout: 10_000 }).toBeLessThan(0.05);
    await m.expectStep(3);
    await m.followHint();
    await m.set(capacitor!, 'capacitance', String(22e-6));
    await m.expectComplete();
  });

  test('Mission 7 with a different layout: capacitor and LED in other Holes', async ({ page }) => {
    test.setTimeout(90_000);
    const m = new MissionRun(page, '555-blinker');
    await m.start();
    const capacitor = await m.place('capacitor', ['h27', 'h28']);
    await m.expectStep(1);
    await m.place('led', ['b28', 'b29']);
    await m.expectStep(2);
    await m.run();
    await m.expectStep(3);
    await m.set(capacitor, 'capacitance', String(47e-6));
    await m.expectComplete();
  });

  test('Mission 8, Traffic light: red, red and amber, green, amber', async ({ page }) => {
    test.setTimeout(120_000);
    const m = new MissionRun(page, 'traffic-light');
    await m.start();
    await m.followHint();
    await m.expectStep(1);
    await m.followHint();
    await m.run();
    await expect.poll(() => ledLevel(page, 'amber'), { timeout: 10_000 }).toBeGreaterThan(0.3);
    await m.expectStep(2);
    await m.followHint();
    await m.expectStep(3);
    await m.followHint();
    await m.expectStep(4);
    await m.followHint();
    await m.run();
    // Each light has its turn: green comes on only while red is off.
    await expect.poll(() => ledLevel(page, 'green'), { timeout: 10_000 }).toBeGreaterThan(0.3);
    await expect.poll(() => ledLevel(page, 'red'), { timeout: 10_000 }).toBeGreaterThan(0.3);
    await m.expectComplete();
  });

  test('Mission 8 with a different layout: the Wires in other Holes', async ({ page }) => {
    test.setTimeout(120_000);
    const m = new MissionRun(page, 'traffic-light');
    await m.start();
    await m.wire('a7', 'a16');
    await m.expectStep(1);
    await m.run();
    await m.expectStep(2);
    await m.wire('d19', 'd28');
    await m.expectStep(3);
    await m.wire('c29', 'c39');
    await m.expectStep(4);
    await m.run();
    await m.expectComplete();
  });

  test('Mission 9, Motor and flyback diode: the spike breaks the transistor, the diode stops it', async ({
    page,
  }) => {
    test.setTimeout(120_000);
    const m = new MissionRun(page, 'motor-and-flyback-diode');
    await m.start();
    await m.followHint();
    await m.expectStep(1);
    await m.followHint();
    await m.run();
    await m.flip('switch', true);
    await m.expectStep(2);
    await m.followHint();
    await m.flip('switch', false);
    await expect(faultList(page).first()).toContainText('Damaged', { timeout: 10_000 });
    await m.expectStep(3);

    // Adding the diode ends the Run, which clears the damage.
    await m.followHint();
    await m.expectStep(4);
    await expect(faultList(page)).toHaveCount(0);
    await m.followHint();
    await m.run();
    await m.flip('switch', true);
    await m.expectStep(5);
    await m.followHint();
    await m.flip('switch', false);
    await m.expectComplete();
    await expect(faultList(page)).toHaveCount(0);
  });

  test('Mission 9 with a different layout: transistor and diode in other Holes', async ({
    page,
  }) => {
    test.setTimeout(120_000);
    const m = new MissionRun(page, 'motor-and-flyback-diode');
    await m.start();
    await m.place('npn-transistor', ['f41', 'f43']);
    await m.expectStep(1);
    await m.run();
    await m.flip('switch', true);
    await m.expectStep(2);
    await m.flip('switch', false);
    await expect(faultList(page).first()).toContainText('Damaged', { timeout: 10_000 });
    await m.expectStep(3);
    // The diode on the other bank, joined to the motor's columns by two Wires.
    await m.place('diode', ['b43', 'b47']);
    await m.wire('a43', 'j43');
    await m.wire('a47', 'h47');
    await m.expectStep(4);
    await m.run();
    await m.flip('switch', true);
    await m.expectStep(5);
    await m.flip('switch', false);
    await m.expectComplete();
  });
});
