/**
 * Builds each Quiz from its spec (`node scripts/generate-quizzes.ts`): lays
 * out every Circuit on a breadboard, puts each spot-the-fault question's
 * fault into its working Circuit, and checks every question in the solver
 * before anything is written. Nothing here runs in the app.
 */
import { Group, type Object3D } from 'three/webgpu';

import { parseItem } from '../../src/learning/content/schema';
import { measurementCheck } from '../../src/learning/quiz/predict-output';
import { applyFix, type FaultFix, type FaultTarget } from '../../src/learning/quiz/spot-the-fault';
import type { PartSelector } from '../../src/model/checks/types';
import { selectsKind } from '../../src/model/checks/selectors';
import { liveMeasurement } from '../../src/model/checks';
import type { Circuit, Component, Wire } from '../../src/model/circuit';
import { rotateY } from '../../src/model/boards/holes';
import { breadboard, railColumn } from '../../src/model/definitions/breadboard';
import { builtInDefinitions as definitions } from '../../src/model/definitions';
import { serialise } from '../../src/model/persistence/serialise';
import { GeometryCache } from '../../src/scene/geometry/cache';
import { componentTemplate } from '../../src/scene/geometry/components';
import { bodyBoundsOf } from '../../src/scene/overlays';
import { layoutTemplate } from '../templates/layout';
import type { BoardSpec, FaultSpec, Point, QuizSpec, WireRef } from './types';
import { misbehaves, simulate, works } from './verify';

const P = 2.54;
const WIRE_END_GAP = 1.0;

interface Hole {
  readonly id: string;
  readonly x: number;
  readonly z: number;
  /** `N5` (rows a–e), `F5` (rows f–j), or a rail: `tp`, `tn`, `bp`, `bn`. */
  readonly strip: string;
  readonly column: number;
}

const HOLES = new Map<string, Hole>();
for (const pos of breadboard.layout.holes) {
  const rail = /^(tp|tn|bp|bn)(\d+)$/.exec(pos.id);
  HOLES.set(pos.id, {
    id: pos.id,
    x: pos.x,
    z: pos.z,
    strip: rail ? rail[1]! : `${'abcde'.includes(pos.id[0]!) ? 'N' : 'F'}${pos.id.slice(1)}`,
    column: rail ? railColumn(Number(rail[2])) : Number(pos.id.slice(1)),
  });
}
const hole = (id: string) => {
  const h = HOLES.get(id);
  if (!h) throw new Error(`no Hole ${id}`);
  return h;
};
const isRail = (strip: string) => /^(tp|tn|bp|bn)$/.test(strip);

/** Lays out a board spec, with the supply on the top rails. */
export function layoutBoard(id: string, board: BoardSpec): Circuit {
  return layoutTemplate({
    id,
    topic: 'basics',
    title: '',
    summary: '',
    run: '',
    ...(board.supply !== undefined ? { supply: board.supply } : {}),
    ...(board.shields && { shields: board.shields }),
    parts: board.parts,
    ...(board.circuit && { circuit: board.circuit }),
  });
}

interface Rect {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

const cache = new GeometryCache();

/** The footprint of each Component body on the board, as the layout sees it. */
function bodies(circuit: Circuit): Rect[] {
  const out: Rect[] = [];
  for (const c of circuit.components) {
    if (c.id === 'supply' || c.placement.type !== 'board') continue;
    const def = definitions.component(c.definitionId)!;
    const [pinId, seat] = Object.entries(c.placement.pins)[0]!;
    if (seat.type !== 'hole') continue;
    const pin = def.pins.find((p) => p.id === pinId)!;
    const o = rotateY(pin.offset.x * P, pin.offset.z * P, c.rotation);
    const at = hole(seat.holeId);
    const object: Object3D = new Group();
    object.add(componentTemplate(cache, def, c.settings as never).clone());
    object.position.set(at.x - o.x, 8.5, at.z - o.z);
    object.rotation.y = (c.rotation * Math.PI) / 180;
    const box = bodyBoundsOf(object);
    out.push({ minX: box.min.x, maxX: box.max.x, minZ: box.min.z, maxZ: box.max.z });
  }
  return out;
}

/** Every Hole with something in it. */
function usedHoles(circuit: Circuit): Set<string> {
  const used = new Set<string>();
  for (const c of circuit.components)
    if (c.placement.type === 'board')
      for (const seat of Object.values(c.placement.pins))
        if (seat.type === 'hole') used.add(seat.holeId);
  for (const w of circuit.wires)
    for (const end of [w.from, w.to]) if (end.type === 'hole') used.add(end.holeId);
  return used;
}

/** Free Holes on a strip, clear of every body, nearest `column` first. */
function freeHoles(circuit: Circuit, strip: string, column: number): Hole[] {
  const used = usedHoles(circuit);
  const rects = bodies(circuit);
  return [...HOLES.values()]
    .filter(
      (h) =>
        h.strip === strip &&
        !used.has(h.id) &&
        !rects.some(
          (r) =>
            h.x > r.minX - WIRE_END_GAP &&
            h.x < r.maxX + WIRE_END_GAP &&
            h.z > r.minZ - WIRE_END_GAP &&
            h.z < r.maxZ + WIRE_END_GAP,
        ),
    )
    .sort(
      (a, b) => Math.abs(a.column - column) - Math.abs(b.column - column) || (a.id < b.id ? -1 : 1),
    );
}

function pinHole(circuit: Circuit, part: string, pin: string): Hole {
  const c = circuit.components.find((x) => x.id === part);
  if (!c || c.placement.type !== 'board') throw new Error(`no board part ${part}`);
  const seat = c.placement.pins[pin];
  if (!seat || seat.type !== 'hole') throw new Error(`${part} has no Pin ${pin} in a Hole`);
  return hole(seat.holeId);
}

/** The Wire with an end on the strip of a part's Pin. */
function findWire(circuit: Circuit, ref: WireRef): { wire: Wire; end: 'from' | 'to' } {
  const strip = pinHole(circuit, ref.part, ref.pin).strip;
  for (const wire of circuit.wires)
    for (const end of ['from', 'to'] as const) {
      const e = wire[end];
      if (e.type === 'hole' && hole(e.holeId).strip === strip) return { wire, end };
    }
  throw new Error(`no Wire on the strip of ${ref.part}.${ref.pin}`);
}

/** A free Hole in a strip of its own, near `near`, in the same row. */
function emptyStripHole(circuit: Circuit, near: Hole): Hole {
  const used = usedHoles(circuit);
  const half = near.strip[0];
  for (const step of [1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6, 7, -7, 8, -8]) {
    const column = near.column + step;
    if (column < 1 || column > 63) continue;
    const strip = `${half}${column}`;
    const stripHoles = [...HOLES.values()].filter((h) => h.strip === strip);
    if (stripHoles.some((h) => used.has(h.id))) continue;
    const free = freeHoles(circuit, strip, column);
    const same = free.find((h) => h.id[0] === near.id[0]) ?? free[0];
    if (same) return same;
  }
  throw new Error(`no empty strip near ${near.id}`);
}

function setEnd(wire: Wire, end: 'from' | 'to', holeId: string): Wire {
  return { ...wire, [end]: { type: 'hole', boardId: 'bb', holeId } };
}

function pointHole(circuit: Circuit, point: Point, column: number): Hole {
  if (point === '+' || point === '-') {
    const free = freeHoles(circuit, point === '+' ? 'tp' : 'tn', column);
    if (!free[0]) throw new Error(`no free Hole on the ${point} rail`);
    return free[0];
  }
  const at = pinHole(circuit, point.part, point.pin);
  const free = freeHoles(circuit, at.strip, column);
  if (!free[0]) throw new Error(`no free Hole by ${point.part}.${point.pin}`);
  return free[0];
}

export interface Broken {
  readonly circuit: Circuit;
  readonly answer: FaultTarget;
  readonly fix: FaultFix;
}

/** Puts one fault into a working Circuit. */
export function breakCircuit(circuit: Circuit, fault: FaultSpec): Broken {
  const swapComponent = (id: string, change: (c: Component) => Component): Circuit => {
    if (!circuit.components.some((c) => c.id === id)) throw new Error(`no part ${id}`);
    return {
      ...circuit,
      components: circuit.components.map((c) => (c.id === id ? change(c) : c)),
    };
  };
  const movePin = (part: string, pin: string, to: Hole): Circuit =>
    swapComponent(part, (c) => {
      if (c.placement.type !== 'board') throw new Error(`${part} is not on the board`);
      return {
        ...c,
        placement: {
          ...c.placement,
          pins: { ...c.placement.pins, [pin]: { type: 'hole', holeId: to.id } },
        },
      };
    });
  switch (fault.type) {
    case 'reverse': {
      const broken = swapComponent(fault.part, (c) => {
        if (c.placement.type !== 'board') throw new Error(`${fault.part} is not on the board`);
        const [a, b, ...rest] = Object.keys(c.placement.pins);
        if (!a || !b || rest.length > 0) throw new Error(`${fault.part} needs two Pins`);
        const pins = { ...c.placement.pins, [a]: c.placement.pins[b]!, [b]: c.placement.pins[a]! };
        return { ...c, placement: { ...c.placement, pins } };
      });
      return {
        circuit: broken,
        answer: { type: 'component', id: fault.part },
        fix: { type: 'reverse' },
      };
    }
    case 'setting': {
      const original = circuit.components.find((c) => c.id === fault.part)?.settings[fault.setting];
      if (original === undefined) throw new Error(`${fault.part} has no ${fault.setting}`);
      return {
        circuit: swapComponent(fault.part, (c) => ({
          ...c,
          settings: { ...c.settings, [fault.setting]: fault.value },
        })),
        answer: { type: 'component', id: fault.part },
        fix: { type: 'setting', setting: fault.setting, value: original as number },
      };
    }
    case 'unplug': {
      const { wire, end } = findWire(circuit, fault.wire);
      const at = wire[end];
      if (at.type !== 'hole') throw new Error('a Wire end on a Pin');
      const to = emptyStripHole(circuit, hole(at.holeId));
      return {
        circuit: {
          ...circuit,
          wires: circuit.wires.map((w) => (w === wire ? setEnd(w, end, to.id) : w)),
        },
        answer: { type: 'wire', id: wire.id },
        fix: { type: 'moveWire', [end]: at.holeId },
      };
    }
    case 'otherRail': {
      const { wire, end } = findWire(circuit, fault.wire);
      const railEnd = end === 'from' ? 'to' : 'from';
      const at = wire[railEnd];
      if (at.type !== 'hole' || !isRail(hole(at.holeId).strip))
        throw new Error(`${wire.id} does not go to a rail`);
      const h = hole(at.holeId);
      const other = { tp: 'tn', tn: 'tp', bp: 'bn', bn: 'bp' }[h.strip]!;
      const to = freeHoles(circuit, other, h.column)[0];
      if (!to) throw new Error(`no free Hole on ${other}`);
      return {
        circuit: {
          ...circuit,
          wires: circuit.wires.map((w) => (w === wire ? setEnd(w, railEnd, to.id) : w)),
        },
        answer: { type: 'wire', id: wire.id },
        fix: { type: 'moveWire', [railEnd]: at.holeId },
      };
    }
    case 'extraWire': {
      const guess =
        fault.from !== '+' && fault.from !== '-'
          ? pinHole(circuit, fault.from.part, fault.from.pin).column
          : fault.to !== '+' && fault.to !== '-'
            ? pinHole(circuit, fault.to.part, fault.to.pin).column
            : 30;
      const a = pointHole(circuit, fault.from, guess);
      const b = pointHole(circuit, fault.to, a.column);
      const wire: Wire = {
        id: `wire-${a.id}`,
        from: { type: 'hole', boardId: 'bb', holeId: a.id },
        to: { type: 'hole', boardId: 'bb', holeId: b.id },
        bendPoints: [],
        colour: fault.colour ?? '#f0a020',
      };
      return {
        circuit: { ...circuit, wires: [...circuit.wires, wire] },
        answer: { type: 'wire', id: wire.id },
        fix: { type: 'removeWire' },
      };
    }
    case 'sameStrip': {
      const from = pinHole(circuit, fault.part, fault.pin);
      const target = pinHole(circuit, fault.part, fault.to);
      const to = freeHoles(circuit, target.strip, target.column)[0];
      if (!to) throw new Error(`no free Hole by ${fault.part}.${fault.to}`);
      return {
        circuit: movePin(fault.part, fault.pin, to),
        answer: { type: 'component', id: fault.part },
        fix: { type: 'movePins', pins: { [fault.pin]: from.id } },
      };
    }
    case 'loosePin': {
      const from = pinHole(circuit, fault.part, fault.pin);
      const to = emptyStripHole(circuit, from);
      return {
        circuit: movePin(fault.part, fault.pin, to),
        answer: { type: 'component', id: fault.part },
        fix: { type: 'movePins', pins: { [fault.pin]: from.id } },
      };
    }
  }
}

/** Whether a Component matches a selector (its kind, and its Settings in band). */
export function matches(c: Component, part: PartSelector): boolean {
  if (!selectsKind(part, c.definitionId)) return false;
  for (const [key, constraint] of Object.entries(part.settings ?? {})) {
    const value = c.settings[key];
    if ('oneOf' in constraint) {
      if (!constraint.oneOf.includes(value as string | boolean)) return false;
    } else {
      if (typeof value !== 'number') return false;
      if (constraint.min !== undefined && value < constraint.min) return false;
      if (constraint.max !== undefined && value > constraint.max) return false;
    }
  }
  return true;
}

/** The Quiz's `<id>.json` content and `en.md`, or the problems that stop it being written. */
export interface BuiltQuiz {
  readonly spec: QuizSpec;
  readonly json: Record<string, unknown>;
  readonly markdown: string;
  readonly problems: readonly string[];
}

const section = (key: string, text: string) => `## ${key}\n\n${text.trim()}\n`;

export function buildQuiz(spec: QuizSpec, order: number): BuiltQuiz {
  const built = buildUnchecked(spec, order);
  if (built.problems.length > 0) return built;
  const parsed = parseItem('quizzes', built.json);
  return parsed.ok ? built : { ...built, problems: parsed.errors };
}

function buildUnchecked(spec: QuizSpec, order: number): BuiltQuiz {
  const problems: string[] = [];
  const base = { id: spec.id, type: spec.type, order, topic: spec.topic, requires: [] };
  const words = [section('title', spec.title), section('summary', spec.summary)];
  const fail = (where: string, error: unknown) =>
    problems.push(`${where}: ${error instanceof Error ? error.message : String(error)}`);

  if (spec.type === 'colour-bands') {
    return {
      spec,
      json: { ...base, questionCount: spec.questionCount },
      markdown: words.join('\n'),
      problems,
    };
  }

  if (spec.type === 'find-the-part') {
    let circuit: Circuit | null = null;
    try {
      circuit = layoutBoard(spec.id, spec.board);
    } catch (error) {
      fail('layout', error);
    }
    const questions = spec.ask.map((id) => {
      const c = circuit?.components.find((x) => x.id === id);
      if (circuit && !c) problems.push(`asks for "${id}", which is not in the Circuit`);
      const kind = c?.definitionId ?? id;
      const same = circuit?.components.filter((x) => x.definitionId === kind).length ?? 1;
      if (same !== 1) problems.push(`asks for a ${kind}, but the Circuit has ${same}`);
      return { id: kind, answer: id };
    });
    return {
      spec,
      json: { ...base, circuit: circuit ? serialise(circuit) : null, questions },
      markdown: words.join('\n'),
      problems,
    };
  }

  if (spec.type === 'spot-the-fault') {
    const questions = [];
    for (const q of spec.questions) {
      const where = `question "${q.id}"`;
      try {
        const working = layoutBoard(`${spec.id}-${q.id}`, q.board);
        const before = simulate(working);
        if (!works(working, before))
          problems.push(
            `${where}: the working Circuit doesn't work ${JSON.stringify(before.outputs)} ${before.faults.join(',')}`,
          );
        const broken = breakCircuit(working, q.fault);
        const faulty = simulate(broken.circuit);
        if (!misbehaves(broken.circuit, faulty) || works(broken.circuit, faulty))
          problems.push(`${where}: the fault doesn't break it ${JSON.stringify(faulty.outputs)}`);
        const mended = applyFix({ ...broken });
        if (!works(mended))
          problems.push(
            `${where}: the fix doesn't mend it ${JSON.stringify(simulate(mended).outputs)}`,
          );
        questions.push({
          id: q.id,
          circuit: serialise(broken.circuit),
          answer: broken.answer,
          fix: broken.fix,
        });
      } catch (error) {
        fail(where, error);
      }
      words.push(section(`question:${q.id}`, q.question));
      words.push(section(`hint:${q.id}`, q.hint));
      words.push(section(`explain:${q.id}`, q.explain));
    }
    return { spec, json: { ...base, questions }, markdown: words.join('\n'), problems };
  }

  const questions = [];
  for (const q of spec.questions) {
    const where = `question "${q.id}"`;
    const tolerance = q.tolerance ?? 0.1;
    try {
      const circuit = layoutBoard(`${spec.id}-${q.id}`, q.board);
      const part =
        'part' in q.target ? q.target.part : 'part' in q.target.at ? q.target.at.part : null;
      const count = part ? circuit.components.filter((c) => matches(c, part)).length : 1;
      if (count !== 1) problems.push(`${where}: the target matches ${count} parts`);
      const result = simulate(circuit, 0.02);
      if (result.broken) problems.push(`${where}: Faults ${result.faults.join(', ')}`);
      const live = liveMeasurement(measurementCheck(q.target), {
        circuit,
        definitions,
        samples: result.samples,
      });
      const actual = live?.value;
      if (typeof actual !== 'number' || actual === 0) problems.push(`${where}: nothing to measure`);
      else if (Math.abs(q.byHand - actual) > Math.abs(actual) * tolerance)
        problems.push(
          `${where}: worked answer ${q.byHand} is not within ${tolerance} of ${actual}`,
        );
      questions.push({ id: q.id, circuit: serialise(circuit), target: q.target, tolerance });
    } catch (error) {
      fail(where, error);
    }
    words.push(section(`question:${q.id}`, q.question));
    words.push(section(`explain:${q.id}`, q.explain));
  }
  return { spec, json: { ...base, questions }, markdown: words.join('\n'), problems };
}
