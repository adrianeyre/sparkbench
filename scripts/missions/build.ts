/**
 * Builds a Mission from its spec (see `types.ts`): lays the whole reference
 * build out on a breadboard with the Template auto-layout (ADR-0052), takes
 * the learner's parts and their Wires out of the start Circuit as Ghost hints,
 * writes the cumulative Step checks, and plays the Mission against the real
 * solver as a learner would, so the generator refuses a Mission whose Steps
 * don't fail before and pass after their Ghost hints. Nothing here runs in the app.
 */
import { Group } from 'three/webgpu';

import { checkReasons, evaluateCheck } from '../../src/model/checks/evaluate';
import type { Check, CheckResult } from '../../src/model/checks/types';
import { selectorLabel } from '../../src/model/checks/selectors';
import type {
  Circuit,
  Component,
  ConnectionPointRef,
  SettingValue,
  SolderJoint,
  Wire,
} from '../../src/model/circuit';
import { builtInComponents, builtInDefinitions } from '../../src/model/definitions';
import { breadboard } from '../../src/model/definitions/breadboard';
import { defaultSettings } from '../../src/model/definitions/params';
import { stimulusValueProblem } from '../../src/model/definitions/stimulus-colour';
import type { StimulusValue } from '../../src/model/definitions/types';
import { requiredSections } from '../../src/learning/content/validate';
import type { Ghost, Mission } from '../../src/learning/content/types';
import { GeometryCache } from '../../src/scene/geometry/cache';
import { componentTemplate } from '../../src/scene/geometry/components';
import { bodyBoundsOf } from '../../src/scene/overlays';
import type { ArenaWorldFactory, CollisionEvent } from '../../src/sim/arena/types';
import { runCircuit, type CircuitRun } from '../../src/sim/testing/run-circuit';
import type { Sample } from '../../src/sim/transient';
import { RunOutputLog } from '../../src/ui/simulation/run-output';
import { fleschKincaid, plainText } from '../readability';
import { layoutTemplate, type PartSpec } from '../templates/layout';
import type { Action, MissionSpec } from './types';

/** What the generic test does for one Step (`plays.json`). */
export interface StepPlay {
  readonly id: string;
  /** The spec id of each Ghost hint's part, in order (null for a Wire). */
  readonly ghosts: readonly (string | null)[];
  readonly play: readonly Action[];
}

export interface MissionPlay {
  readonly steps: readonly StepPlay[];
  readonly damage: boolean;
}

export interface Built {
  readonly spec: MissionSpec;
  readonly mission?: Omit<Mission, 'order' | 'requires'>;
  readonly play?: MissionPlay;
  readonly markdown?: (order: number) => string;
  readonly problems: readonly string[];
  /** Readings at the end of each Step's play, for choosing bands. */
  readonly notes: readonly string[];
}

const DEFS = new Map(builtInComponents.map((d) => [d.id, d]));
const HOLES = new Map(breadboard.layout.holes.map((h) => [h.id, h]));
const SUPPLIES = new Set(['battery', 'batterySnap', 'dcSupply', 'functionGenerator', 'usbSupply']);
const cache = new GeometryCache();

function stripOf(holeId: string): string {
  const rail = /^(tp|tn|bp|bn)\d+$/.exec(holeId);
  if (rail) return rail[1]!;
  return `${'abcde'.includes(holeId[0]!) ? 'N' : 'F'}${holeId.slice(1)}`;
}

interface Rect {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

function bodyOf(c: Component): Rect | null {
  const def = DEFS.get(c.definitionId);
  if (!def || SUPPLIES.has(def.geometry.kind) || c.placement.type !== 'board') return null;
  const first = c.placement.pins[def.pins[0]!.id];
  const anchor = first?.type === 'hole' ? HOLES.get(first.holeId) : undefined;
  if (!anchor) return null;
  const object = new Group();
  object.add(componentTemplate(cache, def, c.settings).clone());
  object.position.set(anchor.x, 8.5, anchor.z);
  object.rotation.y = (c.rotation * Math.PI) / 180;
  const box = bodyBoundsOf(object);
  return { minX: box.min.x, maxX: box.max.x, minZ: box.min.z, maxZ: box.max.z };
}

const inside = (r: Rect, x: number, z: number, gap = 0) =>
  x > r.minX - gap && x < r.maxX + gap && z > r.minZ - gap && z < r.maxZ + gap;

// Breadboard Holes only: a Shield's fitted parts (#280) sit in the Shield's own Holes.
const holesOf = (c: Component): string[] =>
  c.placement.type === 'board' && c.placement.boardId === 'bb'
    ? Object.values(c.placement.pins).flatMap((s) => (s.type === 'hole' ? [s.holeId] : []))
    : [];

function clashes(circuit: Circuit): string[] {
  const out: string[] = [];
  const bodies = circuit.components.map((c) => ({ c, r: bodyOf(c) }));
  for (const [i, a] of bodies.entries()) {
    if (!a.r) continue;
    for (const b of bodies.slice(i + 1))
      if (
        b.r &&
        a.r.minX < b.r.maxX &&
        b.r.minX < a.r.maxX &&
        a.r.minZ < b.r.maxZ &&
        b.r.minZ < a.r.maxZ
      )
        out.push(`${a.c.id} overlaps ${b.c.id}`);
    for (const other of circuit.components) {
      if (other === a.c) continue;
      for (const h of holesOf(other)) {
        const p = HOLES.get(h)!;
        if (inside(a.r, p.x, p.z)) out.push(`${a.c.id} covers ${other.id} at ${h}`);
      }
    }
  }
  return out;
}

/** True if the check measures anything (it can only pass during a Run). */
function measures(check: Check): boolean {
  switch (check.type) {
    case 'all':
    case 'any':
      return check.checks.some(measures);
    case 'not':
      return measures(check.check);
    case 'measure':
    case 'timeToReach':
    case 'damaged':
    case 'reachGoal':
    case 'noCollision':
    case 'robotMotion':
    case 'onLine':
    case 'lapTime':
    case 'serialContains':
    case 'screenShows':
    case 'ledsLit':
    case 'networkPosted':
    case 'typedContains':
    case 'decodedByte':
    case 'sdCardHolds':
      return true;
    default:
      return false;
  }
}

/** Every measurement leaf, for the readings in the notes. */
function measureLeaves(check: Check): Check[] {
  switch (check.type) {
    case 'all':
    case 'any':
      return check.checks.flatMap(measureLeaves);
    case 'not':
      return measureLeaves(check.check);
    case 'measure':
    case 'timeToReach':
    case 'reachGoal':
    case 'noCollision':
    case 'robotMotion':
    case 'onLine':
    case 'lapTime':
      return [check];
    default:
      return [];
  }
}

/** A learner's Bench, as `tests/unit/missions-content.test.ts` plays it. */
class Bench {
  circuit: Circuit;
  samples: Sample[] = [];
  damaged: ReadonlySet<string> = new Set();
  collisions: CollisionEvent[] = [];
  run: CircuitRun | null = null;
  time = 0;
  stimuli = new Map<string, [string, string, StimulusValue]>();
  passed = false;
  /** What the Run's boards printed, drew and lit, for the serial, screen and LED checks. */
  output: RunOutputLog | undefined;

  constructor(
    start: Circuit,
    readonly check: () => Check | null,
    /** The physics engine, for a robot Mission's Arena Runs (#211). */
    readonly createWorld?: ArenaWorldFactory,
  ) {
    this.circuit = start;
  }

  evaluate(check = this.check()): CheckResult | null {
    if (!check) return null;
    const result = evaluateCheck(check, {
      circuit: this.circuit,
      definitions: builtInDefinitions,
      samples: this.samples,
      damaged: this.damaged,
      collisions: this.collisions,
      ...(this.output && { output: this.output }),
    });
    if (result.pass) this.passed = true;
    return result;
  }

  reset(): void {
    this.run?.run.dispose();
    this.run = null;
    this.time = 0;
    this.samples = [];
    this.damaged = new Set();
    this.collisions = [];
    this.output = undefined;
  }

  /** A Hole or Pad id on a Board, as the Board has it (a stripboard has only Pads, #268). */
  seat(boardId: string, id: string): ConnectionPointRef {
    const kind = this.circuit.boards.find((b) => b.id === boardId)?.kind;
    const pads = kind ? (builtInDefinitions.board(kind)?.pads ?? []) : [];
    return pads.includes(id)
      ? { type: 'pad', boardId, padId: id }
      : { type: 'hole', boardId, holeId: id };
  }

  addComponent(c: Component): void {
    this.reset();
    this.circuit = { ...this.circuit, components: [...this.circuit.components, c] };
    this.evaluate();
  }

  addWire(w: Wire): void {
    this.reset();
    this.circuit = { ...this.circuit, wires: [...this.circuit.wires, w] };
    this.evaluate();
  }

  act(action: Action): void {
    if ('set' in action) {
      const [id, setting, value] = action.set;
      this.circuit = {
        ...this.circuit,
        components: this.circuit.components.map((c) =>
          c.id === id ? { ...c, settings: { ...c.settings, [setting]: value as SettingValue } } : c,
        ),
      };
      this.run?.setSetting(id, setting, value as SettingValue);
      this.evaluate();
    } else if ('stimulus' in action) {
      const [id, name, value] = action.stimulus;
      this.stimuli.set(`${id}\u0000${name}`, [id, name, value]);
      this.run?.stimulus(id, name, value);
    } else if ('solder' in action) {
      this.reset();
      const c = this.circuit.components.find((x) => x.id === action.solder);
      const joints: SolderJoint[] =
        c?.placement.type === 'board'
          ? Object.entries(c.placement.pins).flatMap(([pinId, s]) =>
              s.type === 'pad' ? [{ id: `j-${c.id}-${pinId}`, componentId: c.id, pinId }] : [],
            )
          : [];
      this.circuit = { ...this.circuit, joints: [...(this.circuit.joints ?? []), ...joints] };
      this.evaluate();
    } else if ('cut' in action) {
      this.reset();
      const [boardId, hole] = action.cut;
      const cuts = this.circuit.cuts ?? [];
      this.circuit = {
        ...this.circuit,
        cuts: [...cuts, { id: `k${cuts.length + 1}`, boardId, hole }],
      };
      this.evaluate();
    } else {
      if (!this.run) {
        this.run = runCircuit(this.circuit, builtInDefinitions, {
          ...(this.createWorld && { createWorld: this.createWorld }),
        });
        for (const [id, name, value] of this.stimuli.values()) this.run.stimulus(id, name, value);
        this.output = new RunOutputLog();
      }
      const end = this.time + action.run;
      while (this.time < end - 1e-9) {
        this.time = Math.min(end, this.time + 0.05);
        this.samples = this.run.until(this.time).slice(-5000);
        this.damaged = this.run.damaged();
        this.collisions = this.run.collisions;
        this.output!.append(this.run.run.takeMessages().messages);
        this.evaluate();
      }
    }
  }
}

function reading(check: Check, bench: Bench): string {
  if (check.type === 'measure') {
    const probe = { ...check, band: { min: 1e12 }, tooLow: undefined, tooHigh: undefined };
    const r = bench.evaluate(probe as Check);
    const what =
      check.quantity === 'netVoltage' ? 'net' : `${check.quantity} ${selectorLabel(check.part)}`;
    const value = r && !r.pass ? r.measured : undefined;
    return `${check.reason}: ${what} = ${value === undefined ? '?' : value.toPrecision(4)} (band ${check.band.min ?? ''}..${check.band.max ?? ''})`;
  }
  if (check.type === 'timeToReach') {
    const probe = { ...check, band: { max: -1 }, tooLow: undefined, tooHigh: undefined };
    const r = bench.evaluate(probe as Check);
    const value = r && !r.pass ? r.measured : undefined;
    return `${check.reason}: reaches ${check.threshold} at ${value === undefined ? 'never' : value.toPrecision(4)} s (band ${check.band.min ?? ''}..${check.band.max ?? ''})`;
  }
  if (check.type === 'robotMotion') {
    const probe = {
      ...check,
      band: { min: 1e12 },
      within: 0,
      tooLow: undefined,
      tooHigh: undefined,
    };
    const r = bench.evaluate(probe as Check);
    const value = r && !r.pass ? r.measured : undefined;
    return `${check.reason}: ${check.quantity} = ${value === undefined ? '?' : value.toPrecision(4)} (band ${check.band.min ?? ''}..${check.band.max ?? ''})`;
  }
  if (check.type === 'lapTime') {
    const probe = { ...check, band: { max: -1 }, tooLow: undefined, tooHigh: undefined };
    const r = bench.evaluate(probe as Check);
    const value = r && !r.pass ? r.measured : undefined;
    return `${check.reason}: lap in ${value === undefined ? 'never' : value.toPrecision(4)} s (band ${check.band.min ?? ''}..${check.band.max ?? ''})`;
  }
  if (check.type === 'onLine') {
    const r = bench.evaluate(check);
    const off =
      r && !r.pass && r.measured !== undefined ? ` (${(r.measured * 1000).toFixed(0)} mm off)` : '';
    return `${check.reason}: ${r?.pass ? 'passes' : 'fails'} at ${bench.samples.at(-1)?.time.toFixed(2) ?? '?'} s${off}`;
  }
  if (check.type === 'reachGoal' || check.type === 'noCollision') {
    const r = bench.evaluate(check);
    const at = bench.samples.at(-1)?.time.toFixed(2) ?? '?';
    return `${check.reason}: ${r?.pass ? 'passes' : 'fails'} at ${at} s (${bench.collisions.filter((c) => c.started).length} contacts)`;
  }
  return '';
}

/**
 * Builds a Mission. A robot Mission's Runs are Arena Runs, which need the
 * physics engine: pass `createWorld` (from `loadArenaPhysics`).
 */
export function buildMission(spec: MissionSpec, createWorld?: ArenaWorldFactory): Built {
  const problems: string[] = [];
  const notes: string[] = [];
  let full: Circuit;
  const handBuilt = spec.build !== undefined;
  if (handBuilt && spec.parts.length > 0) problems.push('a hand-built Mission lists no parts');
  const parts: readonly PartSpec[] = spec.build
    ? spec.build.components.map((c) => ({
        id: c.id,
        def: c.definitionId,
        pins: {},
        settings: c.settings as PartSpec['settings'],
      }))
    : spec.parts;
  try {
    full =
      spec.build ??
      layoutTemplate({
        id: spec.id,
        topic: spec.topic,
        title: spec.title,
        summary: spec.summary,
        run: '',
        ...(spec.supply !== undefined && { supply: spec.supply }),
        ...(spec.arena && { arena: spec.arena }),
        ...(spec.shields && { shields: spec.shields }),
        parts: spec.parts,
      });
  } catch (error) {
    return { spec, problems: [`layout: ${(error as Error).message}`], notes };
  }

  // Which Step adds each part (0: it's in the start Circuit).
  const stepOfPart = new Map<string, number>();
  spec.steps.forEach((step, i) => {
    for (const id of step.add ?? []) {
      if (!parts.some((p) => p.id === id)) problems.push(`step ${step.id} adds unknown ${id}`);
      if (stepOfPart.has(id)) problems.push(`${id} is added twice`);
      stepOfPart.set(id, i + 1);
    }
  });
  const stepOf = (componentId: string) => stepOfPart.get(componentId) ?? 0;

  // Each Stimulus a Step sets is one its part has, of the right kind and in range (ADR-0088).
  for (const step of spec.steps)
    for (const action of step.play ?? []) {
      if (!('stimulus' in action)) continue;
      const [partId, name, value] = action.stimulus;
      const part = parts.find((p) => p.id === partId);
      // #280 Shields: or a part fitted to a Shield, by its id in the Circuit.
      const kind = part?.def ?? full.components.find((c) => c.id === partId)?.definitionId;
      const schema = kind !== undefined ? DEFS.get(kind)?.stimuli?.[name] : undefined;
      const problem = schema ? stimulusValueProblem(schema, value) : 'missing';
      if (problem) problems.push(`step ${step.id}: Stimulus ${partId}.${name} is ${problem}`);
    }

  // The Step from which each strip has something in it (rails: from the start).
  const stripStep = new Map<string, number>();
  for (const rail of ['tp', 'tn', 'bp', 'bn']) stripStep.set(rail, 0);
  for (const c of full.components)
    for (const h of holesOf(c)) {
      const s = stripOf(h);
      stripStep.set(s, Math.min(stripStep.get(s) ?? Infinity, stepOf(c.id)));
    }
  // A Wire into a strip with something in it from the start is in the start Circuit
  // (waiting for the learner's part); one between two empty strips comes with the
  // Step that fills the first of them, so that Step's part is joined to its net.
  const wireStep = (w: Wire): number => {
    if (handBuilt) return spec.steps.findIndex((s) => s.wires?.includes(w.id)) + 1;
    // A Wire from a Shield's Hole (#280) is in the start Circuit, as one from a board's Pin.
    const ends = [w.from, w.to].map((e) =>
      e.type === 'hole' && e.boardId === 'bb' ? (stripStep.get(stripOf(e.holeId)) ?? Infinity) : 0,
    );
    return Math.min(...ends);
  };

  // Nets by strip, for the learner's own Wires (`link`).
  const stripNet = new Map<string, string>();
  for (const part of handBuilt ? [] : spec.parts) {
    const c = full.components.find((x) => x.id === part.id)!;
    if (c.placement.type !== 'board') continue;
    for (const [pinId, seat] of Object.entries(c.placement.pins))
      if (seat.type === 'hole' && part.pins[pinId])
        stripNet.set(stripOf(seat.holeId), part.pins[pinId]);
  }
  const usedRails = new Set(
    full.wires.flatMap((w) =>
      [w.from, w.to].flatMap((e) => (e.type === 'hole' ? [stripOf(e.holeId)] : [])),
    ),
  );
  stripNet.set('tp', '+');
  stripNet.set('tn', '-');
  if (usedRails.has('bp')) stripNet.set('bp', '+');
  if (usedRails.has('bn')) stripNet.set('bn', '-');

  const used = new Set<string>(['tp1', 'tn1']);
  for (const c of full.components) for (const h of holesOf(c)) used.add(h);
  for (const w of full.wires)
    for (const e of [w.from, w.to]) if (e.type === 'hole') used.add(e.holeId);
  const bodies = full.components.map(bodyOf).filter((r): r is Rect => r !== null);
  const freeOn = (net: string) =>
    breadboard.layout.holes.filter(
      (h) =>
        stripNet.get(stripOf(h.id)) === net &&
        !used.has(h.id) &&
        !bodies.some((r) => inside(r, h.x, h.z, 1.0)),
    );

  const ghosts: Ghost[][] = spec.steps.map(() => []);
  const ghostIds: (string | null)[][] = spec.steps.map(() => []);
  spec.steps.forEach((step, i) => {
    for (const id of step.add ?? []) {
      const c = full.components.find((x) => x.id === id);
      if (!c || c.placement.type !== 'board') continue;
      ghosts[i]!.push({
        type: 'component',
        definitionId: c.definitionId,
        boardId: c.placement.boardId,
        pins: Object.fromEntries(
          Object.entries(c.placement.pins).flatMap(([pinId, s]) =>
            s.type === 'hole' ? [[pinId, s.holeId]] : s.type === 'pad' ? [[pinId, s.padId]] : [],
          ),
        ),
        rotation: c.rotation,
      });
      ghostIds[i]!.push(id);
    }
    for (const w of full.wires) {
      if (wireStep(w) !== i + 1) continue;
      // A Wire from a Hole to a Pin (a crocodile clip's jaw, #290): a header Wire Ghost.
      const [hole, onPin] = w.to.type === 'pin' ? [w.from, w.to] : [w.to, w.from];
      if (onPin.type === 'pin') {
        const owner = full.components.find((x) => x.id === onPin.componentId);
        if (hole.type !== 'hole' || !owner || stepOf(owner.id) !== 0) {
          problems.push(`step ${step.id}: Wire ${w.id} must join a Hole to a part on the Bench`);
          continue;
        }
        ghosts[i]!.push({
          type: 'headerWire',
          boardId: hole.boardId,
          from: hole.holeId,
          definitionId: owner.definitionId,
          pin: onPin.pinId,
        });
        ghostIds[i]!.push(null);
        continue;
      }
      if (w.from.type === 'pin' || w.to.type === 'pin') continue;
      if (w.from.boardId !== w.to.boardId)
        problems.push(`step ${step.id}: Wire ${w.id} must join two Holes of one Board`);
      const end = (e: ConnectionPointRef) =>
        e.type === 'hole' ? e.holeId : e.type === 'pad' ? e.padId : '';
      ghosts[i]!.push({ type: 'wire', boardId: w.from.boardId, from: end(w.from), to: end(w.to) });
      ghostIds[i]!.push(null);
    }
    if (handBuilt && (step.link ?? []).length > 0)
      problems.push(`step ${step.id}: a hand-built Mission names its Wires, not links`);
    for (const [a, b] of step.link ?? []) {
      let best: [string, string] | null = null;
      let bestCost = Infinity;
      for (const x of freeOn(a))
        for (const y of freeOn(b)) {
          const slant = Math.min(Math.abs(x.x - y.x), Math.abs(x.z - y.z));
          const cost = Math.hypot(x.x - y.x, x.z - y.z) + slant * 2;
          if (cost < bestCost) {
            bestCost = cost;
            best = [x.id, y.id];
          }
        }
      if (!best) {
        problems.push(`step ${step.id}: no free Holes to join ${a} and ${b}`);
        continue;
      }
      used.add(best[0]);
      used.add(best[1]);
      ghosts[i]!.push({ type: 'wire', boardId: 'bb', from: best[0], to: best[1] });
      ghostIds[i]!.push(null);
    }
    if (ghosts[i]!.length === 0 && !step.tip)
      problems.push(`step ${step.id} has no Ghost hint and no tip`);
    if (ghosts[i]!.length > 0 && step.tip)
      problems.push(`step ${step.id} has a Ghost hint and a tip`);
  });

  const start: Circuit = {
    ...full,
    components: full.components.filter((c) => stepOf(c.id) === 0),
    wires: full.wires.filter((w) => wireStep(w) === 0),
    ...(full.joints && {
      joints: full.joints.filter((j) => stepOf(j.componentId) === 0),
    }),
  };

  // Cumulative checks: each Step keeps the earlier Steps' topology.
  const checks: Check[] = [];
  const carried: Check[] = [];
  for (const step of spec.steps) {
    checks.push({ type: 'all', checks: [...carried, ...step.check] });
    if (step.carry !== false) carried.push(...step.check.filter((c) => !measures(c)));
  }

  // Hints and sections.
  const mission: Omit<Mission, 'order' | 'requires'> = {
    id: spec.id,
    topic: spec.topic,
    circuit: start,
    steps: spec.steps.map((s, i) => ({ id: s.id, check: checks[i]!, ghost: ghosts[i]! })),
    deeper: Object.keys(spec.deeper),
    ...(spec.programs && { programs: spec.programs }),
  };
  for (const id of Object.keys(spec.programs ?? {}))
    if (!start.components.some((c) => c.id === id))
      problems.push(`programs: no board "${id}" in the start Circuit`);
  const reasons = new Set(checks.flatMap(checkReasons));
  for (const r of reasons) if (!spec.hints[r]) problems.push(`no hint for reason "${r}"`);
  for (const r of Object.keys(spec.hints)) if (!reasons.has(r)) problems.push(`unused hint "${r}"`);
  if (Object.keys(spec.deeper).length === 0) problems.push('needs a deeper section');
  if (spec.steps.length < 2 || spec.steps.length > 4) problems.push('needs 2–4 Steps');

  const sections: Record<string, string> = {
    title: spec.title,
    summary: spec.summary,
    complete: spec.complete,
    ...Object.fromEntries(spec.steps.map((s) => [`step:${s.id}`, s.text])),
    ...Object.fromEntries(spec.steps.flatMap((s) => (s.tip ? [[`tip:${s.id}`, s.tip]] : []))),
    ...Object.fromEntries(Object.entries(spec.hints).map(([r, t]) => [`hint:${r}`, t])),
    ...Object.fromEntries(Object.entries(spec.deeper).map(([d, t]) => [`deeper:${d}`, t])),
  };
  const keys = requiredSections('missions', { ...mission, order: 0, requires: [] } as Mission);
  const markdown = (order: number) =>
    [
      `<!-- Mission ${order}. Words only: the circuit and checks are in ${spec.id}.json. -->`,
      ...keys.flatMap((k) => [`## ${k}`, sections[k]!.trim()]),
    ].join('\n\n') + '\n';

  const main = [
    spec.summary,
    spec.complete,
    ...spec.steps.map((s) => s.text),
    ...spec.steps.flatMap((s) => (s.tip ? [s.tip] : [])),
  ]
    .map(plainText)
    .join('\n');
  const grade = fleschKincaid(main).grade;
  if (grade > 7) problems.push(`reads at grade ${grade.toFixed(1)} (max 7)`);

  // Layout: nothing on top of anything else, Ghost hints included.
  // (A hand-built Mission is laid out by hand: its Boards aren't the one breadboard.)
  if (!handBuilt) for (const c of clashes(full)) problems.push(`layout: ${c}`);

  // Play it as a learner would.
  let index = 0;
  const bench = new Bench(start, () => mission.steps[index]?.check ?? null, createWorld);
  if (spec.arena && !createWorld) problems.push('a robot Mission needs the physics engine to play');
  let added = 0;
  for (const [i, step] of spec.steps.entries()) {
    index = i;
    bench.passed = false;
    const before = bench.evaluate();
    if (before?.pass) problems.push(`step ${step.id} passes before its Ghost hint`);
    bench.passed = false;
    for (const [g, ghost] of ghosts[i]!.entries()) {
      const id = ghostIds[i]![g] ?? `w${++added}`;
      if (ghost.type === 'component') {
        const def = DEFS.get(ghost.definitionId)!;
        const seat = (h: string) => {
          const s = bench.seat(ghost.boardId, h);
          return s.type === 'pad'
            ? { type: 'pad' as const, padId: s.padId }
            : { type: 'hole' as const, holeId: h };
        };
        bench.addComponent({
          id,
          definitionId: ghost.definitionId,
          placement: {
            type: 'board',
            boardId: ghost.boardId,
            pins: Object.fromEntries(Object.entries(ghost.pins).map(([p, h]) => [p, seat(h)])),
          },
          rotation: ghost.rotation,
          settings: defaultSettings(def),
        });
      } else if (ghost.type === 'headerWire') {
        const owner = bench.circuit.components.find((x) => x.definitionId === ghost.definitionId);
        if (!owner) problems.push(`step ${step.id}: no ${ghost.definitionId} on the Bench`);
        else
          bench.addWire({
            id,
            from: bench.seat(ghost.boardId, ghost.from),
            to: { type: 'pin', componentId: owner.id, pinId: ghost.pin },
            bendPoints: [],
            colour: '#4433ee',
          });
      } else if (ghost.type === 'wire') {
        bench.addWire({
          id,
          from: bench.seat(ghost.boardId, ghost.from),
          to: bench.seat(ghost.boardId, ghost.to),
          bendPoints: [],
          colour: '#4433ee',
        });
      }
    }
    for (const action of step.play ?? []) bench.act(action);
    const after = bench.evaluate();
    const leaves = measureLeaves(mission.steps[i]!.check);
    if (leaves.length > 0)
      notes.push(`${step.id}: ${leaves.map((l) => reading(l, bench)).join('; ')}`);
    if (!bench.passed || !after?.pass)
      problems.push(
        `step ${step.id} doesn't pass after its play: ${after && !after.pass ? `${after.reason}${after.measured !== undefined ? ` (measured ${after.measured.toPrecision(4)})` : ''}` : ''}`,
      );
    if (!spec.damage && bench.damaged.size > 0)
      problems.push(`step ${step.id} damages ${[...bench.damaged].join(', ')}`);
  }
  // Each board's Program in its other language (#253) passes the last Step too.
  const last = mission.steps.at(-1)!.check;
  for (const [boardId, programs] of Object.entries(spec.programs ?? {}))
    for (const [language, program] of Object.entries(programs)) {
      const board = bench.circuit.components.find((x) => x.id === boardId);
      if (!board || board.program === program) continue;
      const other = new Bench(
        {
          ...bench.circuit,
          components: bench.circuit.components.map((x) =>
            x.id === boardId ? { ...x, program, programLanguage: language as 'c' | 'python' } : x,
          ),
        },
        () => last,
        createWorld,
      );
      for (const step of spec.steps) for (const action of step.play ?? []) other.act(action);
      if (!other.passed) {
        const r = other.evaluate();
        const reason = r && !r.pass ? r.reason : '';
        problems.push(`the ${language} Program fails the last Step: ${reason}`);
      }
      if (!spec.damage && other.damaged.size > 0)
        problems.push(`the ${language} Program damages ${[...other.damaged].join(', ')}`);
    }
  // The learner's parts end with the spec's Settings.
  for (const part of parts) {
    if (stepOf(part.id) === 0) continue;
    const c = bench.circuit.components.find((x) => x.id === part.id);
    for (const [k, v] of Object.entries(part.settings ?? {}))
      if (c && c.settings[k] !== v)
        problems.push(`${part.id}.${k} is ${String(c.settings[k])} at the end, not ${String(v)}`);
  }

  const play: MissionPlay = {
    steps: spec.steps.map((s, i) => ({ id: s.id, ghosts: ghostIds[i]!, play: s.play ?? [] })),
    damage: spec.damage ?? false,
  };
  return { spec, mission, play, markdown, problems, notes };
}
