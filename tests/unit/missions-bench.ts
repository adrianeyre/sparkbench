import { resolve } from 'node:path';
import { beforeAll, expect } from 'vitest';

import { readContent } from '../../scripts/content-files.ts';
import { parseItem } from '../../src/learning/content/schema';
import type { Ghost, Mission } from '../../src/learning/content/types';
import { MissionSession } from '../../src/learning/mission/session';
import type { SettingValue } from '../../src/model/circuit';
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
 * A learner's Bench for playing Missions against the real solver (#49), shared by
 * `missions-content.test.ts` and the `missions-plays-*.test.ts` parts it is split
 * into so CI can run them on separate machines.
 */
/** The physics engine, for robot Missions: their Runs are Arena Runs (#211). */
let createWorld: ArenaWorldFactory;
beforeAll(async () => {
  createWorld = await loadArenaPhysics();
});

export class Bench {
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

export const folders = readContent(resolve(import.meta.dirname, '../..'));

export function open(id: string): Bench {
  const folder = folders.find((f) => f.kind === 'missions' && f.id === id);
  const parsed = parseItem('missions', folder?.json);
  if (!parsed.ok) throw new Error(`${id}: ${parsed.errors.join('; ')}`);
  return new Bench(parsed.value as Mission);
}
