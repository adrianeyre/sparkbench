/**
 * Lays out a household Circuit (#197): a breadboard at the origin, as every
 * Circuit has, and the household Components in tidy rows on the Bench in
 * front of it, each Component's Pins with room for its body around them and
 * never overlapping another. Wires join Pin to Pin, coloured by what they
 * carry: brown live, blue neutral, green-and-yellow earth (`MAINS_WIRE_COLOURS`),
 * and palette colours for low-voltage Wires. Nothing here runs in the app.
 */
import type { Circuit, Component, ConnectionPointRef, Wire } from '../../src/model/circuit';
import { builtInDefinitions } from '../../src/model/definitions';
import { MAINS_WIRE_COLOURS } from '../../src/model/definitions/household';
import { defaultSettings } from '../../src/model/definitions/params';
import type { ComponentDefinition } from '../../src/model/definitions/types';
import { mainsWireHex, WIRE_PALETTE } from '../../src/model/wires';
import { layoutTemplate } from '../templates/layout';
import type { BenchSpec, BoardCircuit, End, Link, PartSpec } from './types';

const P = 2.54;
/** Room for a Component's body around its Pins (mm). */
export const BODY_MARGIN = 20;
/** Space between two Components' bodies (mm). */
const GAP = 8;
/** The near edge of the first row: the breadboard's front edge is at about z = 28 mm. */
const FIRST_ROW = 60;
/** Rows run from here to `-LEFT` (mm). */
const LEFT = -150;

export interface Footprint {
  readonly id: string;
  readonly minX: number;
  readonly maxX: number;
  readonly minZ: number;
  readonly maxZ: number;
}

function definition(def: string): ComponentDefinition {
  const found = builtInDefinitions.component(def);
  if (!found) throw new Error(`unknown Component "${def}"`);
  return found;
}

/** A Component's Pin extent relative to its first Pin (mm). */
function pinExtent(def: ComponentDefinition) {
  const first = def.pins[0]!.offset;
  const xs = def.pins.map((p) => (p.offset.x - first.x) * P);
  const zs = def.pins.map((p) => (p.offset.z - first.z) * P);
  return {
    minX: Math.min(...xs),
    maxX: Math.max(...xs),
    minZ: Math.min(...zs),
    maxZ: Math.max(...zs),
  };
}

/** Where each Bench part goes: rows front to back, parts left to right. */
function place(spec: BenchSpec): Map<string, { x: number; z: number }> {
  const bench = spec.parts.filter((p) => !p.holes);
  const byId = new Map(bench.map((p) => [p.id, p]));
  let rows: PartSpec[][];
  if (spec.rows) {
    rows = spec.rows.map((row) =>
      row.map((id) => {
        const part = byId.get(id);
        if (!part) throw new Error(`row names "${id}", not a Bench part`);
        return part;
      }),
    );
    const placed = new Set(spec.rows.flat());
    const missing = bench.filter((p) => !placed.has(p.id));
    if (missing.length > 0)
      throw new Error(`rows leave out ${missing.map((p) => p.id).join(', ')}`);
  } else {
    rows = [[]];
    let x = LEFT;
    for (const part of bench) {
      const e = pinExtent(definition(part.def));
      const width = e.maxX - e.minX + 2 * BODY_MARGIN;
      if (x + width > -LEFT && rows.at(-1)!.length > 0) {
        rows.push([]);
        x = LEFT;
      }
      rows.at(-1)!.push(part);
      x += width + GAP;
    }
  }
  const out = new Map<string, { x: number; z: number }>();
  let top = FIRST_ROW;
  for (const row of rows) {
    let x = LEFT;
    let bottom = top;
    for (const part of row) {
      const e = pinExtent(definition(part.def));
      const px = x + BODY_MARGIN - e.minX;
      const pz = top + BODY_MARGIN - e.minZ;
      out.set(part.id, { x: Math.round(px * 100) / 100, z: Math.round(pz * 100) / 100 });
      x += e.maxX - e.minX + 2 * BODY_MARGIN + GAP;
      bottom = Math.max(bottom, pz + e.maxZ + BODY_MARGIN);
    }
    if (x - GAP > -LEFT) throw new Error(`row ${row.map((p) => p.id).join(', ')} is too wide`);
    top = bottom + GAP;
  }
  return out;
}

/** Each Bench Component's footprint: its Pins with room for its body. */
export function footprints(circuit: Circuit): Footprint[] {
  const out: Footprint[] = [];
  for (const c of circuit.components) {
    if (c.placement.type !== 'bench') continue;
    const def = builtInDefinitions.component(c.definitionId);
    if (!def || def.mount !== 'bench') continue;
    const e = pinExtent(def);
    const { x, z } = c.placement.position;
    out.push({
      id: c.id,
      minX: x + e.minX - BODY_MARGIN,
      maxX: x + e.maxX + BODY_MARGIN,
      minZ: z + e.minZ - BODY_MARGIN,
      maxZ: z + e.maxZ + BODY_MARGIN,
    });
  }
  return out;
}

/** Bench footprints that overlap each other or the breadboard. */
export function benchClashes(circuit: Circuit): string[] {
  const prints = footprints(circuit);
  const board: Footprint = { id: 'breadboard', minX: -83, maxX: 83, minZ: -28, maxZ: 28 };
  const clashes: string[] = [];
  const overlaps = (a: Footprint, b: Footprint) =>
    a.minX < b.maxX && b.minX < a.maxX && a.minZ < b.maxZ && b.minZ < a.maxZ;
  prints.forEach((a, i) => {
    if (overlaps(a, board)) clashes.push(`${a.id} overlaps the breadboard`);
    for (const b of prints.slice(i + 1))
      if (overlaps(a, b)) clashes.push(`${a.id} overlaps ${b.id}`);
  });
  return clashes;
}

/** A Wire end as a connection point. */
export function endRef(end: End): ConnectionPointRef {
  if (end.startsWith('bb:')) return { type: 'hole', boardId: 'bb', holeId: end.slice(3) };
  const [componentId, pinId] = end.split('.') as [string, string];
  if (!componentId || !pinId) throw new Error(`bad Wire end "${end}"`);
  return { type: 'pin', componentId, pinId };
}

type Role = keyof typeof MAINS_WIRE_COLOURS | 'switched' | 'low';

/** What a Pin carries, from its name: live, neutral, earth, a switch's line terminal, or low voltage. */
function pinRole(spec: BenchSpec, end: End): Role {
  if (end.startsWith('bb:')) return 'low';
  const [id, pinId] = end.split('.') as [string, string];
  const part = spec.parts.find((p) => p.id === id);
  if (!part) throw new Error(`Wire end "${end}" names no part`);
  const pin = definition(part.def).pins.find((p) => p.id === pinId);
  if (!pin) throw new Error(`Wire end "${end}": ${part.def} has no Pin "${pinId}"`);
  const key = pin.nameKey ?? '';
  if (/earth/i.test(key)) return 'earth';
  if (/neutral|primary2/i.test(key)) return 'neutral';
  if (/live|primary1|supplySide|loadSide/i.test(key)) return 'live';
  if (/common|\.l[12]$|\.[ab][12]$|normallyClosed/i.test(key)) return 'switched';
  return 'low';
}

const LOW_COLOURS = [WIRE_PALETTE[2]!.hex, WIRE_PALETTE[6]!.hex, WIRE_PALETTE[5]!.hex];

/** A Wire's colour: earth, then neutral, then live wins; low-voltage Wires take palette colours. */
export function wireColourFor(spec: BenchSpec, link: Link, index: number): string {
  const roles = link.map((end) => pinRole(spec, end));
  if (roles.includes('earth')) return mainsWireHex(MAINS_WIRE_COLOURS.earth);
  if (roles.includes('neutral')) return mainsWireHex(MAINS_WIRE_COLOURS.neutral);
  if (roles.includes('live') || roles.includes('switched'))
    return mainsWireHex(MAINS_WIRE_COLOURS.live);
  return LOW_COLOURS[index % LOW_COLOURS.length]!;
}

export const wireId = (index: number) => `w${index + 1}`;

/** Lays out a Bench spec: the breadboard at the origin, the parts in rows in front of it. */
export function layoutBench(spec: BenchSpec): Circuit {
  const ids = new Set<string>();
  for (const part of spec.parts) {
    if (ids.has(part.id)) throw new Error(`two parts are called "${part.id}"`);
    ids.add(part.id);
  }
  const positions = place(spec);
  const components: Component[] = spec.parts.map((part) => {
    const def = definition(part.def);
    const settings = { ...defaultSettings(def), ...(part.settings ?? {}) };
    for (const key of Object.keys(part.settings ?? {}))
      if (!(key in def.settings))
        throw new Error(`${part.id}: ${part.def} has no Setting "${key}"`);
    if (part.holes) {
      if (def.mount === 'bench') throw new Error(`${part.id}: a Bench Component can't go in Holes`);
      return {
        id: part.id,
        definitionId: part.def,
        placement: {
          type: 'board',
          boardId: 'bb',
          pins: Object.fromEntries(
            Object.entries(part.holes).map(([pin, holeId]) => [pin, { type: 'hole', holeId }]),
          ),
        },
        rotation: 0,
        settings,
      };
    }
    if (def.mount !== 'bench') throw new Error(`${part.id}: ${part.def} needs Holes`);
    const { x, z } = positions.get(part.id)!;
    return {
      id: part.id,
      definitionId: part.def,
      placement: { type: 'bench', position: { x, y: 0, z } },
      rotation: 0,
      settings,
    };
  });
  const seen = new Set<string>();
  const wires: Wire[] = spec.wires.map((link, i) => {
    const key = [...link].sort().join('|');
    if (seen.has(key)) throw new Error(`Wire ${link.join('–')} is there twice`);
    seen.add(key);
    if (link[0] === link[1]) throw new Error(`Wire ${link[0]} joins a Pin to itself`);
    return {
      id: wireId(i),
      from: endRef(link[0]),
      to: endRef(link[1]),
      bendPoints: [],
      colour: wireColourFor(spec, link, i),
    };
  });
  const circuit: Circuit = {
    boards: [{ id: 'bb', kind: 'breadboard', position: { x: 0, y: 0, z: 0 }, rotation: 0 }],
    components,
    wires,
  };
  const clashes = benchClashes(circuit);
  if (clashes.length > 0) throw new Error(clashes.join('; '));
  return circuit;
}

/** Lays out a low-voltage breadboard Circuit with the Template auto-layout. */
export function layoutBoard(id: string, spec: BoardCircuit): Circuit {
  return layoutTemplate({
    id,
    topic: 'household-wiring',
    title: '',
    summary: '',
    run: '',
    ...(spec.board.supply && { supply: spec.board.supply }),
    parts: spec.board.parts,
  });
}

export const isBoard = (c: BenchSpec | BoardCircuit): c is BoardCircuit => 'board' in c;

/** Either kind of Circuit spec, laid out. */
export function layoutAny(id: string, c: BenchSpec | BoardCircuit): Circuit {
  return isBoard(c) ? layoutBoard(id, c) : layoutBench(c);
}
