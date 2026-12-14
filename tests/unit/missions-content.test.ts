import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';

import { readContent } from '../../scripts/content-files.ts';
import type { MissionPlay } from '../../scripts/missions/build.ts';
import { parseItem } from '../../src/learning/content/schema';
import type { Ghost, Mission } from '../../src/learning/content/types';
import { MissionSession } from '../../src/learning/mission/session';
import type { Circuit, Component, SettingValue, Wire } from '../../src/model/circuit';
import { evaluateCheck } from '../../src/model/checks/evaluate';
import { createHistory } from '../../src/model/commands/history';
import { builtInDefinitions as definitions } from '../../src/model/definitions';
import type { StimulusValue } from '../../src/model/definitions/types';
import { createCircuitStore } from '../../src/model/store';
import { onBoard } from '../../src/model/testing/builders';
import { loadArenaPhysics } from '../../src/sim/arena/loader';
import type { ArenaWorldFactory, CollisionEvent } from '../../src/sim/arena/types';
import { runCircuit, type CircuitRun } from '../../src/sim/testing/run-circuit';
import type { Sample } from '../../src/sim/transient';
import { RunOutputLog } from '../../src/ui/simulation/run-output';

/**
 * Missions 1–10 (#49, #50, #87, #103) played end to end against the real
 * solver: follow each Step's Ghost hint, Run, change Settings and Stimuli live
 * and Reset, as a learner would, and check the Mission advances and completes.
 * For Missions 6–9 each Step's check must also fail on the Bench as the
 * previous Step left it, and pass for a layout in other Holes. The e2e specs
 * do the same through the UI.
 */
/** The physics engine, for robot Missions: their Runs are Arena Runs (#211). */
let createWorld: ArenaWorldFactory;
beforeAll(async () => {
  createWorld = await loadArenaPhysics();
});

class Bench {
  readonly store;
  readonly history;
  readonly session: MissionSession;
  samples: Sample[] = [];
  damaged: ReadonlySet<string> = new Set();
  collisions: readonly CollisionEvent[] = [];
  /** What the Run's boards printed, drew and sent, for the serial, screen and network checks (#184). */
  output: RunOutputLog | undefined;
  #run: CircuitRun | null = null;
  #stimuli = new Map<string, { componentId: string; name: string; value: StimulusValue }>();
  #time = 0;
  #ids = 0;

  constructor(readonly mission: Mission) {
    this.store = createCircuitStore(mission.circuit);
    this.history = createHistory(this.store);
    this.session = new MissionSession({
      mission,
      store: this.store,
      definitions,
      samples: () => this.samples,
      damaged: () => this.damaged,
      collisions: () => this.collisions,
      output: () => this.output,
    });
    this.session.evaluate('model');
  }

  get step(): string | undefined {
    return this.session.snapshot.completed ? 'complete' : this.session.snapshot.step?.id;
  }

  get feedback(): string | null {
    return this.session.snapshot.feedback;
  }

  /** Places what the current Step's Ghost hint shows. Returns the new ids. */
  followHint(): string[] {
    const ghosts = this.session.snapshot.step?.ghost ?? [];
    expect(ghosts.length, `Step ${this.step} has a Ghost hint`).toBeGreaterThan(0);
    return ghosts.map((g) => this.place(g));
  }

  /** The Pads of a Board on the Bench: a Ghost on a stripboard seats on Pads (#268). */
  #pads(boardId: string): readonly string[] {
    const kind = this.store.get().boards.find((b) => b.id === boardId)?.kind;
    return (kind && definitions.board(kind)?.pads) || [];
  }

  place(ghost: Ghost): string {
    this.reset(); // A structural edit ends the Run (WB-16).
    const id = `added-${++this.#ids}`;
    if (ghost.type === 'component') {
      const pads = this.#pads(ghost.boardId);
      const component = onBoard(id, ghost.definitionId, ghost.pins, {}, ghost.boardId);
      const pins = Object.fromEntries(
        Object.entries(ghost.pins).map(([pin, h]) => [
          pin,
          pads.includes(h)
            ? { type: 'pad' as const, padId: h }
            : { type: 'hole' as const, holeId: h },
        ]),
      );
      this.history.apply({
        type: 'addComponent',
        component: { ...component, placement: { type: 'board', boardId: ghost.boardId, pins } },
      });
    } else if (ghost.type === 'benchComponent') {
      this.history.apply({
        type: 'addComponent',
        component: {
          id,
          definitionId: ghost.definitionId,
          placement: { type: 'bench', position: { x: ghost.x, y: 0, z: ghost.z } },
          rotation: ghost.rotation,
          settings: {},
        },
      });
    } else if (ghost.type === 'headerWire') {
      const board = this.store.get().components.find((c) => c.definitionId === ghost.definitionId);
      expect(board, `a ${ghost.definitionId} on the Bench`).toBeDefined();
      this.history.apply({
        type: 'addWire',
        wire: {
          id,
          from: { type: 'hole', boardId: ghost.boardId, holeId: ghost.from },
          to: { type: 'pin', componentId: board!.id, pinId: ghost.pin },
          bendPoints: [],
          colour: '#4433ee',
        },
      });
    } else {
      const pads = this.#pads(ghost.boardId);
      const hole = (holeId: string) =>
        pads.includes(holeId)
          ? { type: 'pad' as const, boardId: ghost.boardId, padId: holeId }
          : { type: 'hole' as const, boardId: ghost.boardId, holeId };
      this.history.apply({
        type: 'addWire',
        wire: { id, from: hole(ghost.from), to: hole(ghost.to), bendPoints: [], colour: '#4433ee' },
      });
    }
    return id;
  }

  /** Places a Component at Holes of our choosing (not the Ghost hint's). */
  component(definitionId: string, pins: Record<string, string>): string {
    return this.place({ type: 'component', definitionId, boardId: 'bb', pins, rotation: 0 });
  }

  /** Adds a Wire between two Holes of our choosing. */
  wire(from: string, to: string): string {
    return this.place({ type: 'wire', boardId: 'bb', from, to });
  }

  /** Solders every Pin of a Component that sits on a Pad (#268). */
  solder(componentId: string): void {
    this.reset();
    const c = this.store.get().components.find((x) => x.id === componentId);
    const pins = c?.placement.type === 'board' ? Object.entries(c.placement.pins) : [];
    this.history.apply({
      type: 'solder',
      joints: pins.flatMap(([pinId, s]) =>
        s.type === 'pad' ? [{ id: `j-${componentId}-${pinId}`, componentId, pinId }] : [],
      ),
    });
  }

  /** Cuts a stripboard's strip at a Hole (#268). */
  cut(boardId: string, hole: string): void {
    this.reset();
    this.history.apply({ type: 'addCut', cut: { id: `cut-${++this.#ids}`, boardId, hole } });
  }

  removeWire(id: string): void {
    this.reset();
    this.history.apply({ type: 'removeWire', wireId: id });
  }

  /** Changes a Setting; during a Run it applies live (ADR-0022). */
  set(componentId: string, settingId: string, value: SettingValue): void {
    this.history.apply({ type: 'changeSetting', componentId, settingId, value });
    this.#run?.setSetting(componentId, settingId, value);
  }

  /** Replaces a microcontroller Board's program (#100): a structural edit, so the Run ends. */
  program(componentId: string, program: string): void {
    this.reset();
    this.history.apply({ type: 'setProgram', componentId, program });
  }

  /** Holds or releases a push button (a Stimulus, live during a Run). */
  press(componentId: string, held: boolean): void {
    this.stimulus(componentId, 'pressed', held);
  }

  /** Sets a Stimulus, e.g. the light on an LDR: Run state, live during a Run (ADR-0022). */
  stimulus(componentId: string, name: string, value: StimulusValue): void {
    this.#stimuli.set(`${componentId}\u0000${name}`, { componentId, name, value });
    this.#run?.stimulus(componentId, name, value);
  }

  /** Runs (or carries on running) for this much simulated time, re-checking as samples arrive. */
  runFor(seconds: number): void {
    if (!this.#run) {
      // A robot drives in the Arena, as the learner Runs it there (#211).
      this.#run = runCircuit(this.store.get(), definitions, { createWorld });
      for (const { componentId, name, value } of this.#stimuli.values())
        this.#run.stimulus(componentId, name, value);
      this.output = new RunOutputLog();
    }
    const end = this.#time + seconds;
    while (this.#time < end - 1e-9) {
      this.#time = Math.min(end, this.#time + 0.05);
      // Keep as many samples as the app does (KEEP_SAMPLES in run-controller.svelte.ts).
      this.samples = this.#run.until(this.#time).slice(-5000);
      this.damaged = this.#run.damaged();
      this.collisions = [...this.#run.collisions];
      this.output!.append(this.#run.run.takeMessages().messages);
      this.session.evaluate('run');
    }
  }

  /** Reset: clears simulated time, samples and damage. */
  reset(): void {
    if (!this.#run) return;
    this.#run.run.dispose();
    this.#run = null;
    this.#time = 0;
    this.samples = [];
    this.damaged = new Set();
    this.collisions = [];
    this.output = undefined;
    this.session.evaluate('model');
  }

  /** Whether a Step's check passes on the Bench as it is now (whatever Step the Mission is on). */
  passes(stepId: string): boolean {
    const step = this.mission.steps.find((s) => s.id === stepId);
    if (!step) throw new Error(`No Step ${stepId}`);
    return evaluateCheck(step.check, {
      circuit: this.store.get(),
      definitions,
      samples: this.samples,
      damaged: this.damaged,
      collisions: this.collisions,
      ...(this.output && { output: this.output }),
    }).pass;
  }

  /**
   * The Step the Mission is on fails on the Bench as the previous Step left it,
   * then `act` does what the Step asks and it passes (#87).
   */
  completeStep(stepId: string, act: () => void): void {
    expect(this.step, 'Mission is on this Step').toBe(stepId);
    expect(this.passes(stepId), `${stepId} fails on the previous Step's Circuit`).toBe(false);
    act();
    expect(this.passes(stepId), `${stepId} passes on the reference solution`).toBe(true);
    expect(this.step).not.toBe(stepId);
  }

  latest(key: string): { voltage: number; current: number } {
    return this.samples.at(-1)!.elements[key]!;
  }
}

const folders = readContent(resolve(import.meta.dirname, '../..'));

function open(id: string): Bench {
  const folder = folders.find((f) => f.kind === 'missions' && f.id === id);
  const parsed = parseItem('missions', folder?.json);
  if (!parsed.ok) throw new Error(`${id}: ${parsed.errors.join('; ')}`);
  return new Bench(parsed.value as Mission);
}

describe('Mission 1: Light an LED (#49)', () => {
  it('passes on topology, then LED current within 5–20 mA during a Run', () => {
    const b = open('light-an-led');
    const [resistor] = b.followHint();
    expect(b.step).toBe('run-it');
    b.runFor(0.1);
    expect(b.feedback).toBe('too-bright'); // 220 Ω: about 32 mA
    b.set(resistor!, 'resistance', 470);
    b.runFor(0.1);
    expect(b.step).toBe('complete');
  });
});

describe('Mission 2: Add a switch (#49)', () => {
  it('passes when the LED is lit with the switch on and dark with it off', () => {
    const b = open('add-a-switch');
    const [toggle] = b.followHint();
    expect(b.step).toBe('switch-on');
    b.runFor(0.1);
    expect(b.feedback).toBe('switch-is-off');
    b.set(toggle!, 'on', true);
    b.runFor(0.1);
    expect(b.step).toBe('switch-off');
    expect(b.latest('led/d').current).toBeGreaterThan(0.005);
    b.set(toggle!, 'on', false);
    b.runFor(0.1);
    expect(b.latest('led/d').current).toBeLessThan(1e-4);
    expect(b.step).toBe('complete');
  });
});

describe('Mission 3: Why resistors matter (#49)', () => {
  it('burns the LED out, Reset clears the damage, and a resistor fixes it', () => {
    const b = open('why-resistors-matter');
    const [jumper] = b.followHint();
    expect(b.step).toBe('burn-it');
    b.runFor(0.05);
    expect(b.damaged.has('led')).toBe(true);
    expect(b.step).toBe('reset-it');
    b.runFor(0.05);
    expect(b.feedback).toBe('still-damaged');

    b.reset();
    expect(b.damaged.size).toBe(0);
    expect(b.step).toBe('fix-it');

    // With the jumper still in place the current goes round the resistor.
    const [resistor] = b.followHint();
    b.set(resistor!, 'resistance', 470);
    b.runFor(0.1);
    expect(b.feedback).toBe('not-in-series');
    b.removeWire(jumper!);
    b.runFor(0.1);
    expect(b.damaged.size).toBe(0);
    expect(b.step).toBe('complete');
  });
});

describe('Mission 4: Voltage divider and potentiometer dimmer (#50)', () => {
  it('measures the divider midpoint, then dims an LED with the potentiometer', () => {
    const b = open('divider-and-dimmer');
    const [bottom] = b.followHint();
    expect(b.step).toBe('measure-middle');
    b.runFor(0.05);
    expect(b.feedback).toBe('middle-too-low'); // 1 kΩ over 220 Ω: about 1.6 V
    b.set(bottom!, 'resistance', 1000);
    b.runFor(0.05);
    expect(b.step).toBe('add-pot');

    const [pot] = b.followHint();
    expect(b.step).toBe('brighten');
    b.runFor(0.05);
    expect(b.feedback).toBe('still-dim'); // Wiper half way: under 1 mA
    const dim = b.latest('led/d').current;

    b.set(pot!, 'wiper', 0);
    b.runFor(0.05);
    const bright = b.latest('led/d').current;
    expect(bright).toBeGreaterThan(dim * 10);
    expect(b.step).toBe('dim');

    b.set(pot!, 'wiper', 0.5);
    b.runFor(0.05);
    expect(b.step).toBe('complete');
  });
});

describe('Mission 5: Capacitor charge and discharge (#50)', () => {
  it('charges to ≥ 90% of the supply, then discharges to ≤ 10%, over a few seconds each', () => {
    const b = open('charge-a-capacitor');
    const [capacitor] = b.followHint();
    expect(b.step).toBe('charge');
    b.runFor(0.2);
    expect(b.feedback).toBe('still-charging');

    b.set('charge-switch', 'on', true);
    b.runFor(1);
    // One time constant (10 kΩ × 100 µF = 1 s): about 63% full, still visibly rising.
    const after1s = b.latest(`${capacitor}/c`).voltage;
    expect(after1s).toBeGreaterThan(5);
    expect(after1s).toBeLessThan(6.5);
    expect(b.step).toBe('charge');
    b.runFor(2);
    expect(b.step).toBe('discharge');

    b.set('charge-switch', 'on', false);
    b.set('discharge-switch', 'on', true);
    b.runFor(1);
    expect(b.step).toBe('discharge');
    b.runFor(2);
    expect(b.latest(`${capacitor}/c`).voltage).toBeLessThan(0.9);
    expect(b.step).toBe('complete');
  });

  it("doesn't count the discharge Step while the discharge switch is off", () => {
    const b = open('charge-a-capacitor');
    b.followHint();
    b.set('charge-switch', 'on', true);
    b.runFor(3);
    expect(b.step).toBe('discharge');
    b.set('charge-switch', 'on', false);
    b.runFor(0.2);
    expect(b.feedback).toBe('discharge-switch-off');
  });
});

describe('Mission 10: Program a microcontroller (#103)', () => {
  const BUTTON_PROGRAM = `void setup() {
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
`;

  /** Plays the Mission with the reference solution: each Step's Ghost hint, then Run. */
  function reference(): { b: Bench; button: string; board: string } {
    const b = open('program-a-microcontroller');
    expect(b.step).toBe('wire-led');
    const [board] = b.followHint();
    expect(b.step).toBe('run-blink');
    // The default program blinks D13: on for the first second.
    b.runFor(0.3);
    expect(b.step).toBe('add-button');
    const [button] = b.followHint();
    expect(b.step).toBe('button-controls-led');
    return { b, button: button!, board: board! };
  }

  it('passes every Step for the reference solution, the button holding the LED on', () => {
    const { b, button, board } = reference();
    b.program(board, BUTTON_PROGRAM);
    // Not pressed: the LED is off, so the Step isn't passed.
    b.runFor(1.6);
    expect(b.step).toBe('button-controls-led');
    expect(b.feedback).toBe('led-off-while-held');
    // Held for the whole window: passed.
    b.press(button, true);
    b.runFor(1.6);
    expect(b.step).toBe('complete');
  });

  it('the default blink program does not pass the last Step: the LED must stay lit', () => {
    const { b, button } = reference();
    b.press(button, true);
    b.runFor(4);
    expect(b.step).toBe('button-controls-led');
  });

  /** A Circuit with each Step's reference parts, a Run's samples and the check result. */
  function check(stepIndex: number, circuit: Circuit, program?: string, held = false): boolean {
    const mission = parsed();
    const step = mission.steps[stepIndex]!;
    const withProgram = program
      ? {
          ...circuit,
          components: circuit.components.map((c) =>
            c.definitionId === 'microcontroller' ? { ...c, program } : c,
          ),
        }
      : circuit;
    const run = runCircuit(withProgram);
    for (const c of withProgram.components)
      if (c.definitionId === 'push-button') run.stimulus(c.id, 'pressed', held);
    // Blink is on for its first second; the last Step's 1.5 s window needs a longer Run.
    const samples = run.until(program ? 1.8 : 0.5).slice(-2000);
    return evaluateCheck(step.check, {
      circuit: withProgram,
      definitions,
      samples,
      damaged: run.damaged(),
    }).pass;
  }

  function parsed(): Mission {
    const folder = folders.find(
      (f) => f.kind === 'missions' && f.id === 'program-a-microcontroller',
    );
    const result = parseItem('missions', folder?.json);
    if (!result.ok) throw new Error(result.errors.join('; '));
    return result.value as Mission;
  }

  /** The reference build after `upTo` Steps' Ghost hints, with the LED and resistor where given. */
  function build(
    upTo: number,
    {
      led = { anode: 'c34', cathode: 'c35' },
      resistor = { '1': 'e30', '2': 'e34' },
      signal = 'a30',
      ground = 'a35',
    } = {},
  ): Circuit {
    const mission = parsed();
    const start = mission.circuit;
    const components: Component[] = [
      onBoard('resistor', 'resistor', resistor, { resistance: 220 }),
      onBoard('led', 'led', led, { colour: 'red' }),
    ];
    const wires: Wire[] = [];
    let n = 0;
    for (const step of mission.steps.slice(0, upTo)) {
      for (const g of step.ghost ?? []) {
        if (g.type === 'component')
          components.push(onBoard(`g${++n}`, g.definitionId, g.pins, {}, g.boardId));
        else if (g.type === 'wire') {
          // The LED's own wires follow it when it moves.
          const at = (h: string) => (h === 'a30' ? signal : h === 'a35' ? ground : h);
          const hole = (holeId: string) => ({
            type: 'hole' as const,
            boardId: g.boardId,
            holeId: at(holeId),
          });
          wires.push({
            id: `w${++n}`,
            from: hole(g.from),
            to: hole(g.to),
            bendPoints: [],
            colour: '#4433ee',
          });
        }
      }
    }
    return { ...start, components, wires };
  }

  const reversed = { led: { anode: 'c35', cathode: 'c34' } };
  /** LED and resistor in other Holes (rows and columns), still in series from D13 to GND. */
  const moved = {
    resistor: { '1': 'b50', '2': 'b54' },
    led: { anode: 'd54', cathode: 'd56' },
    signal: 'a50',
    ground: 'a56',
  };

  it('each Step passes for the reference solution and fails with the LED reversed', () => {
    // Steps 1 and 3 check topology; 2 and 4 also measure the LED's current during a Run.
    expect(check(0, build(1))).toBe(true);
    expect(check(0, build(1, reversed))).toBe(false);
    expect(check(1, build(1))).toBe(true);
    expect(check(1, build(1, reversed))).toBe(false);
    expect(check(2, build(3))).toBe(true);
    expect(check(2, build(3, reversed))).toBe(false);
    expect(check(3, build(3), BUTTON_PROGRAM, true)).toBe(true);
    expect(check(3, build(3, reversed), BUTTON_PROGRAM, true)).toBe(false);
  });

  it('Step checks pass with the LED and resistor in different Holes from the Ghost hint', () => {
    expect(check(0, build(1, moved))).toBe(true);
    expect(check(1, build(1, moved))).toBe(true);
    expect(check(2, build(3, moved))).toBe(true);
    expect(check(3, build(3, moved), BUTTON_PROGRAM, true)).toBe(true);
    expect(check(3, build(3, moved), BUTTON_PROGRAM, false)).toBe(false);
  });
});

describe('Mission 6: Night light (#87)', () => {
  it('passes each Step with a different layout: other Holes, the LDR reversed', () => {
    const b = open('build-a-night-light');
    let ldr = '';
    b.completeStep('add-ldr', () => (ldr = b.component('ldr', { '1': 'f19', '2': 'f17' })));
    b.completeStep('add-transistor', () =>
      b.component('npn-transistor', { emitter: 'i20', base: 'i21', collector: 'i22' }),
    );
    b.completeStep('run-in-light', () => b.runFor(0.1));
    b.completeStep('make-dark', () => {
      b.stimulus(ldr, 'light', 5);
      b.runFor(0.1);
    });
    expect(b.step).toBe('complete');
  });

  it('each Step fails on the previous Step and passes on the reference solution', () => {
    const b = open('build-a-night-light');
    let ldr = '';
    b.completeStep('add-ldr', () => (ldr = b.followHint()[0]!));
    b.completeStep('add-transistor', () => b.followHint());
    b.completeStep('run-in-light', () => b.runFor(0.1));
    expect(b.latest('led/d').current).toBeLessThan(1e-4);
    b.completeStep('make-dark', () => {
      b.stimulus(ldr, 'light', 1);
      b.runFor(0.1);
    });
    expect(b.step).toBe('complete');
    expect(b.latest('led/d').current).toBeGreaterThan(0.005);
    expect(b.damaged.size).toBe(0);
  });
});

describe('Mission 7: 555 blinker (#87)', () => {
  it('passes each Step with the capacitor and LED in other Holes', () => {
    const b = open('555-blinker');
    let capacitor = '';
    b.completeStep('add-capacitor', () => {
      capacitor = b.component('capacitor', { positive: 'h27', negative: 'h28' });
    });
    b.completeStep('add-led', () => b.component('led', { anode: 'b28', cathode: 'b29' }));
    b.completeStep('run-it', () => b.runFor(2.5));
    b.completeStep('speed-up', () => {
      b.set(capacitor, 'capacitance', 47e-6);
      b.runFor(1.2);
    });
  });

  it('does not count the LED the wrong way round', () => {
    const b = open('555-blinker');
    b.followHint();
    b.component('led', { anode: 'b29', cathode: 'b28' });
    expect(b.step).toBe('add-led');
    expect(b.passes('add-led')).toBe(false);
  });

  it('each Step fails on the previous Step and passes on the reference solution', () => {
    const b = open('555-blinker');
    let capacitor = '';
    b.completeStep('add-capacitor', () => (capacitor = b.followHint()[0]!));
    expect(b.passes('run-it')).toBe(false);
    b.completeStep('add-led', () => b.followHint());
    b.runFor(1);
    expect(b.feedback).toBe('keep-running');
    b.completeStep('run-it', () => b.runFor(1.5));
    expect(b.passes('speed-up')).toBe(false);
    b.completeStep('speed-up', () => {
      b.set(capacitor, 'capacitance', 22e-6);
      b.runFor(1.2);
    });
    expect(b.step).toBe('complete');
  });
});

describe('Mission 8: Traffic light (#87)', () => {
  it('passes each Step with the Wires in other Holes', () => {
    const b = open('traffic-light');
    b.completeStep('connect-clock', () => b.wire('a7', 'a16'));
    b.completeStep('run-count', () => b.runFor(2.5));
    b.completeStep('wire-red', () => b.wire('d19', 'd28'));
    b.completeStep('wire-green', () => b.wire('c29', 'c39'));
    b.completeStep('run-sequence', () => b.runFor(4));
    expect(b.step).toBe('complete');
  });

  it('does not count a Wire to the wrong counter output', () => {
    const b = open('traffic-light');
    b.wire('a7', 'a16');
    b.runFor(2.5);
    b.wire('d18', 'd28'); // Q0, not Q1
    expect(b.step).toBe('wire-red');
    expect(b.passes('wire-red')).toBe(false);
  });

  it('each Step fails on the previous Step and passes on the reference solution', () => {
    const b = open('traffic-light');
    b.completeStep('connect-clock', () => b.followHint());
    b.completeStep('run-count', () => b.runFor(2.5));
    b.completeStep('wire-red', () => b.followHint());
    b.completeStep('wire-green', () => b.followHint());
    b.completeStep('run-sequence', () => b.runFor(4));
    expect(b.step).toBe('complete');
    expect(b.damaged.size).toBe(0);
  });
});

describe('Mission 9: Motor with transistor and flyback diode (#87)', () => {
  it('passes each Step with the transistor and diode in other Holes', () => {
    const b = open('motor-and-flyback-diode');
    b.completeStep('add-transistor', () =>
      b.component('npn-transistor', { emitter: 'f41', base: 'f42', collector: 'f43' }),
    );
    b.completeStep('switch-on', () => {
      b.set('switch', 'on', true);
      b.runFor(0.3);
    });
    b.completeStep('switch-off', () => {
      b.set('switch', 'on', false);
      b.runFor(0.1);
    });
    b.completeStep('add-diode', () => {
      // On the other bank, joined to the motor's columns by two Wires.
      b.component('diode', { anode: 'b43', cathode: 'b47' });
      b.wire('a43', 'j43');
      b.wire('a47', 'h47');
    });
    b.completeStep('switch-on-again', () => {
      b.set('switch', 'on', true);
      b.runFor(0.3);
    });
    b.completeStep('switch-off-safely', () => {
      b.set('switch', 'on', false);
      b.runFor(0.1);
    });
    expect(b.step).toBe('complete');
  });

  it('does not count a diode the wrong way round', () => {
    const b = open('motor-and-flyback-diode');
    b.followHint();
    b.set('switch', 'on', true);
    b.runFor(0.3);
    b.set('switch', 'on', false);
    b.runFor(0.1);
    b.component('diode', { anode: 'h47', cathode: 'h43' });
    expect(b.step).toBe('add-diode');
    expect(b.passes('add-diode')).toBe(false);
  });

  it('each Step fails on the previous Step and passes on the reference solution', () => {
    const b = open('motor-and-flyback-diode');
    b.completeStep('add-transistor', () => b.followHint());
    b.runFor(0.1);
    expect(b.feedback).toBe('motor-not-spinning');
    b.completeStep('switch-on', () => {
      b.set('switch', 'on', true);
      b.runFor(0.3);
    });
    b.completeStep('switch-off', () => {
      b.set('switch', 'on', false);
      b.runFor(0.1);
    });
    expect(
      b.damaged.has(b.store.get().components.find((c) => c.definitionId === 'npn-transistor')!.id),
    ).toBe(true);
    b.completeStep('add-diode', () => b.followHint());
    expect(b.damaged.size).toBe(0);
    b.completeStep('switch-on-again', () => {
      b.set('switch', 'on', true);
      b.runFor(0.3);
    });
    b.completeStep('switch-off-safely', () => {
      b.set('switch', 'on', false);
      b.runFor(0.1);
    });
    expect(b.damaged.size).toBe(0);
    expect(b.step).toBe('complete');
  });
});

describe('Solder a perfboard light (#304)', () => {
  const bridge = (b: Bench, id: string, from: string, to: string) =>
    b.history.apply({ type: 'addBridge', bridge: { id, boardId: 'pb', from, to } });
  const solder = (b: Bench, component: string, pins: string[]) =>
    b.history.apply({
      type: 'solder',
      joints: pins.map((pin) => ({
        id: `${component}-${pin}`,
        componentId: component,
        pinId: pin,
      })),
    });

  it('passes each Step once the legs are soldered and the Pads bridged, then lights the LED', () => {
    const b = open('solder-a-perfboard-light');
    expect(b.step).toBe('solder-resistor');
    b.completeStep('solder-resistor', () => {
      solder(b, 'r1', ['1', '2']);
      bridge(b, 'br1', 'b1', 'a1');
    });
    b.completeStep('join-led', () => {
      solder(b, 'led', ['anode', 'cathode']);
      bridge(b, 'br2', 'a5', 'a6');
    });
    b.completeStep('close-loop', () => bridge(b, 'br3', 'a7', 'b7'));
    b.completeStep('run-it', () => b.runFor(0.2));
    expect(b.step).toBe('complete');
  });

  it('does not join the resistor until its legs are soldered', () => {
    const b = open('solder-a-perfboard-light');
    bridge(b, 'br1', 'b1', 'a1');
    expect(b.passes('solder-resistor')).toBe(false);
    solder(b, 'r1', ['1']);
    expect(b.passes('solder-resistor')).toBe(true);
  });
});

/**
 * Missions 11 onwards are written by `scripts/generate-missions.ts`, which also
 * writes what a learner does in each Step (`scripts/missions/plays.json`): the
 * spec id of each Ghost hint's part, then the Settings, Stimuli and Runs the
 * Step's words ask for. Each is played here as the bespoke tests above play
 * theirs: every Step fails on the Bench as the previous Step left it, passes
 * once its Ghost hint is placed and its words followed, and the Mission ends
 * complete with nothing damaged (unless the Mission is about damage).
 */
describe('Missions without a bespoke test, played from their Ghost hints', () => {
  const BESPOKE = new Set([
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
    'solder-a-perfboard-light',
  ]);
  // The Microcontroller boards Missions (#185) come from scripts/generate-board-content.ts.
  const read = (file: string) =>
    JSON.parse(readFileSync(resolve(import.meta.dirname, '../..', file), 'utf8')) as Record<
      string,
      MissionPlay
    >;
  const plays = { ...read('scripts/missions/plays.json'), ...read('scripts/boards/plays.json') };
  // Household wiring Missions (#197) have no Ghost hints: `household-content.test.ts` plays them.
  const generic = folders.filter(
    (f) =>
      f.kind === 'missions' &&
      !BESPOKE.has(f.id) &&
      (f.json as { topic?: string }).topic !== 'household-wiring',
  );

  it('every Mission has a bespoke test or a play', () => {
    expect(generic.length).toBeGreaterThan(0);
    for (const f of generic) expect(plays[f.id], `${f.id} has a play`).toBeDefined();
  });

  for (const { id, json } of generic) {
    // A robot Mission drives in the Arena for a few simulated seconds per Run (#211).
    const robot = JSON.stringify(json).includes('"robot-chassis"');
    // Three audio-rate oscillators (#276) need many small time steps per Run.
    const audio = id === 'tones-and-oscillators';
    it(
      `${id}: each Step fails before and passes after its Ghost hint`,
      { timeout: robot ? 180_000 : audio ? 120_000 : undefined },
      () => {
        const play = plays[id]!;
        const b = open(id);
        expect(play.steps.map((s) => s.id)).toEqual(b.mission.steps.map((s) => s.id));
        // Spec ids of parts the learner placed → their ids on the Bench.
        const ids = new Map<string, string>();
        const at = (part: string) => ids.get(part) ?? part;
        for (const step of play.steps) {
          b.completeStep(step.id, () => {
            // A Step with nothing to place (Run it in the Arena) has a tip, not a Ghost hint.
            const added = step.ghosts.length > 0 ? b.followHint() : [];
            expect(added).toHaveLength(step.ghosts.length);
            step.ghosts.forEach((part, i) => {
              if (part) ids.set(part, added[i]!);
            });
            for (const action of step.play) {
              if ('set' in action) b.set(at(action.set[0]), action.set[1], action.set[2]);
              else if ('stimulus' in action)
                b.stimulus(at(action.stimulus[0]), action.stimulus[1], action.stimulus[2]);
              else if ('solder' in action) b.solder(at(action.solder));
              else if ('cut' in action) b.cut(action.cut[0], action.cut[1]);
              else b.runFor(action.run);
            }
          });
        }
        expect(b.step).toBe('complete');
        if (!play.damage) expect([...b.damaged]).toEqual([]);
      },
    );
  }
});
