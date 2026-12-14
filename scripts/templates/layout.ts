/**
 * Lays out a Template Circuit on a breadboard from a netlist (ADR-0052).
 *
 * A spec names each Component, its Settings and which net every Pin joins.
 * The layout places Components one at a time: every Pin in a free Hole, no
 * strip shared by two nets, no body over another Component's body or Pins,
 * and at least one Hole on each strip left free for a Wire. It then joins
 * each net with Wires: power nets to the nearest rail, the rest as a minimum
 * spanning tree between strips. Nothing here runs in the app.
 *
 * Components that stand on the Bench (`mount: 'bench'`: the Robot chassis,
 * ADR-0072, and boards too wide for a breadboard, #178) go beside the
 * breadboard, and each of their Pins on a net gets a Wire to the nearest free
 * Hole of that net (or straight to another Bench part's Pin, for a net only
 * they share, such as a USB link).
 */
import { Group, type Object3D } from 'three/webgpu';

import type { ArenaDescription } from '../../src/model/arena';
import type { Circuit, Component, Wire } from '../../src/model/circuit';
import { breadboard, railColumn } from '../../src/model/definitions/breadboard';
import { builtInComponents } from '../../src/model/definitions';
import type { ComponentDefinition } from '../../src/model/definitions/types';
import type { ValueChip } from '../../src/model/value-chips';
import { rotateY } from '../../src/model/boards/holes';
import { GeometryCache } from '../../src/scene/geometry/cache';
import { componentTemplate } from '../../src/scene/geometry/components';
import { bodyBoundsOf } from '../../src/scene/overlays';
import { attachShield, type TemplateShield } from './shield-layout';

export type Settings = Record<string, number | string | boolean>;

/** A Component in a spec: `pins` maps each Pin to a net. `+` and `-` are the supply rails. */
export interface PartSpec {
  readonly id: string;
  readonly def: string;
  readonly pins: Readonly<Record<string, string>>;
  readonly settings?: Settings;
  /** Allowed rotations, in degrees; both ways along the rows by default. */
  readonly rotations?: readonly number[];
  /** A microcontroller board's program (#99); the board's own default otherwise. */
  readonly program?: string;
  /** The language of `program`, for a board that runs more than one; its first otherwise. */
  readonly programLanguage?: 'c' | 'python';
  /** Value chips in `program` (#251, ADR-0086): values a learner can tweak with a control. */
  readonly valueChips?: readonly ValueChip[];
}

/** A Component that stands on the Bench beside the board (a Robot chassis, a Pi-style board). */
function isBenchPart(part: PartSpec): boolean {
  return DEFS.get(part.def)?.mount === 'bench';
}

/** How far (mm) a Bench-standing Component keeps from the board. */
const BENCH_GAP = 30;

/**
 * A supply: a battery-like definition on tp1 and tn1, or, with `holes`, one
 * that stands on the rails at both ends (a breadboard power module, #246): its
 * Pins → rail Holes. It then powers the bottom rails itself, so they are not
 * joined to the top ones.
 */
export interface SupplySpec {
  readonly def: string;
  readonly settings?: Settings;
  readonly holes?: Readonly<Record<string, string>>;
}

export interface TemplateSpec {
  readonly id: string;
  readonly topic: string;
  readonly title: string;
  readonly summary: string;
  readonly run: string;
  /**
   * The supply across the top rails: a battery-like definition and its Settings.
   * `null` for none, when a part such as a mains supply powers the Circuit.
   */
  readonly supply?: SupplySpec | null;
  readonly parts: readonly PartSpec[];
  /** The Arena a robot Template drives in (#210); left out for the empty arena. */
  readonly arena?: ArenaDescription;
  /** #280 Shields: Shields stacked on the spec's Uno- or Mega-style boards. */
  readonly shields?: readonly TemplateShield[];
  /**
   * A hand-built Circuit used as it is, in place of the breadboard auto-layout,
   * for a Board the breadboard layout can't place (a stripboard, a mini
   * breadboard, #268; the perfboard, #304) or a chip in a socket (#290).
   * `parts` is then empty.
   */
  readonly circuit?: Circuit;
}

const P = 2.54;
const FIRST_COLUMN = 4;
const BODY_GAP = 1.2;
const WIRE_END_GAP = 1.0;
/** The same, beside a board as wide as the breadboard (the ESP32 DevKit-style). */
const WIDE_BOARD_WIRE_GAP = 0.5;
const CHIP_GAP = 4 * 2.54;
const isChip = (def: ComponentDefinition) =>
  def.pins.length >= 4 && def.pins.some((p) => p.offset.z === -3);
const SUPPLY_KINDS = new Set([
  'battery',
  'batterySnap',
  'dcSupply',
  'functionGenerator',
  'usbSupply',
]);
const DEFS = new Map(builtInComponents.map((d) => [d.id, d]));
const WIRE_COLOURS = ['#4433ee', '#88ee22', '#f0a020', '#f0f0f0', '#9b30d0', '#20b0c0', '#e060a0'];

interface Rect {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

interface HoleInfo {
  id: string;
  x: number;
  z: number;
  strip: string;
  /** Column (1–63) for terminal Holes and rail Holes alike. */
  column: number;
  rail: string | null;
}

const HOLES = new Map<string, HoleInfo>();
for (const [i, pos] of breadboard.layout.holes.entries()) {
  void i;
  const rail = /^(tp|tn|bp|bn)(\d+)$/.exec(pos.id);
  const column = rail ? railColumn(Number(rail[2])) : Number(pos.id.slice(1));
  const strip = rail ? rail[1]! : `${'abcde'.includes(pos.id[0]!) ? 'N' : 'F'}${pos.id.slice(1)}`;
  HOLES.set(pos.id, {
    id: pos.id,
    x: pos.x,
    z: pos.z,
    strip,
    column,
    rail: rail ? rail[1]! : null,
  });
}
const STRIP_HOLES = new Map<string, HoleInfo[]>();
for (const h of HOLES.values()) {
  const list = STRIP_HOLES.get(h.strip) ?? [];
  list.push(h);
  STRIP_HOLES.set(h.strip, list);
}
/** Find the Hole at a board point, if any. */
function holeAt(x: number, z: number): HoleInfo | null {
  for (const h of HOLES.values()) if (Math.abs(h.x - x) < 0.3 && Math.abs(h.z - z) < 0.3) return h;
  return null;
}

const cache = new GeometryCache();

function bodyRect(
  def: ComponentDefinition,
  settings: Settings,
  anchor: HoleInfo,
  rotation: number,
): Rect | null {
  if (SUPPLY_KINDS.has(def.geometry.kind)) return null;
  const object: Object3D = new Group();
  object.add(componentTemplate(cache, def, settings).clone());
  object.position.set(anchor.x, 8.5, anchor.z);
  object.rotation.y = (rotation * Math.PI) / 180;
  const box = bodyBoundsOf(object);
  return { minX: box.min.x, maxX: box.max.x, minZ: box.min.z, maxZ: box.max.z };
}

const grow = (r: Rect, d: number): Rect => ({
  minX: r.minX - d,
  maxX: r.maxX + d,
  minZ: r.minZ - d,
  maxZ: r.maxZ + d,
});
const overlaps = (a: Rect, b: Rect) =>
  a.minX < b.maxX && b.minX < a.maxX && a.minZ < b.maxZ && b.minZ < a.maxZ;
const inside = (r: Rect, x: number, z: number) =>
  x > r.minX && x < r.maxX && z > r.minZ && z < r.maxZ;

interface Placed {
  spec: PartSpec;
  def: ComponentDefinition;
  rotation: number;
  pins: Record<string, HoleInfo>;
  body: Rect | null;
  /** How close a Wire end may come to the body, if nearer than `WIRE_END_GAP`. */
  wireGap?: number;
}

class Layout {
  readonly placed: Placed[] = [];
  /** Hole id → what is in it. */
  readonly used = new Map<string, string>();
  /** Strip → net. */
  readonly stripNet = new Map<string, string>();

  constructor(readonly spec: TemplateSpec) {}

  /** The supply's Holes: tp1 and tn1, or every rail Hole a rail-standing supply uses. */
  reserveSupply(): void {
    for (const hole of Object.values(
      this.spec.supply?.holes ?? { positive: 'tp1', negative: 'tn1' },
    ))
      this.used.set(hole, 'supply');
    this.used.set('tp1', 'supply');
    this.used.set('tn1', 'supply');
  }

  /** Holes a Wire end may use on a strip: free, and clear of every body. */
  freeHoles(strip: string, gap = WIRE_END_GAP, placed = this.placed): HoleInfo[] {
    return (STRIP_HOLES.get(strip) ?? []).filter(
      (h) =>
        !this.used.has(h.id) &&
        !placed.some(
          (p) => p.body && inside(grow(p.body, Math.min(gap, p.wireGap ?? gap)), h.x, h.z),
        ),
    );
  }

  place(part: PartSpec): void {
    // Room for two Wires on every strip if it can be had, else one; a board as
    // wide as the breadboard (the ESP32 DevKit-style, ADR-0065) covers the
    // strips of Pins it leaves unconnected, so last, those may have none.
    for (const spare of [2, 1]) if (this.#tryPlace(part, spare)) return;
    if (this.#tryPlace(part, 1, false)) return;
    throw new Error(`${this.spec.id}: no room for ${part.id}`);
  }

  #tryPlace(part: PartSpec, spare: number, unconnectedNeedRoom = true): boolean {
    const def = DEFS.get(part.def);
    if (!def) throw new Error(`${this.spec.id}: no definition "${part.def}"`);
    const settings = part.settings ?? {};
    const isDip = def.pins.length >= 4 && def.pins.some((p) => p.offset.z === -3);
    let best: { score: number; placed: Placed } | null = null;
    for (const rotation of part.rotations ?? [0, 180]) {
      const offsets = Object.fromEntries(
        def.pins.map((p) => [p.id, rotateY(p.offset.x * P, p.offset.z * P, rotation)]),
      );
      for (const anchor of HOLES.values()) {
        if (anchor.rail || anchor.column < FIRST_COLUMN) continue;
        if (isDip && rotation === 0 && anchor.id[0] !== 'e') continue;
        if (isDip && rotation === 180 && anchor.id[0] !== 'f') continue;
        const pins: Record<string, HoleInfo> = {};
        let ok = true;
        const nets = new Map<string, string>();
        for (const pin of def.pins) {
          const o = offsets[pin.id]!;
          const hole = holeAt(anchor.x + o.x, anchor.z + o.z);
          if (!hole || hole.rail || hole.column < FIRST_COLUMN || this.used.has(hole.id)) {
            ok = false;
            break;
          }
          const net = part.pins[pin.id] ?? `nc:${part.id}.${pin.id}`;
          const held = this.stripNet.get(hole.strip) ?? nets.get(hole.strip);
          if (held !== undefined && held !== net) {
            ok = false;
            break;
          }
          nets.set(hole.strip, net);
          pins[pin.id] = hole;
        }
        if (!ok) continue;
        const body = bodyRect(def, settings, anchor, rotation);
        const own = new Set(Object.values(pins).map((h) => h.id));
        if (body) {
          const padded = grow(body, BODY_GAP);
          if (this.placed.some((p) => p.body && overlaps(padded, p.body))) continue;
          // Chips keep a few columns apart, so their parts can sit beside them.
          const chipRoom = grow(body, CHIP_GAP);
          if (
            isDip &&
            this.placed.some((p) => p.body && isChip(p.def) && overlaps(chipRoom, p.body))
          )
            continue;
          // No other Component's Pin under this body...
          if (
            [...this.used.keys()].some((id) => inside(padded, HOLES.get(id)!.x, HOLES.get(id)!.z))
          )
            continue;
        }
        // ...and none of this one's Pins under another body.
        if (
          Object.values(pins).some((h) =>
            this.placed.some((p) => p.body && inside(grow(p.body, BODY_GAP), h.x, h.z)),
          )
        )
          continue;
        // A board as wide as the breadboard leaves only the row beside it for Wires.
        const candidate: Placed = {
          spec: part,
          def,
          rotation,
          pins,
          body,
          ...(!unconnectedNeedRoom && { wireGap: WIDE_BOARD_WIRE_GAP }),
        };
        // Every strip this touches keeps a Hole free for a Wire.
        const trial = [...this.placed, candidate];
        const strips = new Set([...nets.keys(), ...this.stripNet.keys()]);
        const starved = [...strips].some((s) => {
          if (/^(tp|tn|bp|bn)$/.test(s)) return false;
          const net = nets.get(s) ?? this.stripNet.get(s);
          if (!unconnectedNeedRoom && net?.startsWith('nc:')) return false;
          const free = (STRIP_HOLES.get(s) ?? []).filter(
            (h) =>
              !this.used.has(h.id) &&
              !own.has(h.id) &&
              !trial.some(
                (p) => p.body && inside(grow(p.body, p.wireGap ?? WIRE_END_GAP), h.x, h.z),
              ),
          );
          return free.length < spare;
        });
        if (starved) continue;
        const score = this.#score(part, pins, nets);
        if (!best || score < best.score) best = { score, placed: candidate };
      }
    }
    if (!best) return false;
    this.placed.push(best.placed);
    for (const [pinId, hole] of Object.entries(best.placed.pins)) {
      this.used.set(hole.id, `${part.id}.${pinId}`);
      this.stripNet.set(hole.strip, part.pins[pinId] ?? `nc:${part.id}.${pinId}`);
    }
    return true;
  }

  #score(part: PartSpec, pins: Record<string, HoleInfo>, nets: Map<string, string>): number {
    let score = 0;
    let columns = 0;
    for (const [pinId, hole] of Object.entries(pins)) {
      const net = part.pins[pinId];
      columns += hole.column;
      if (!net) continue;
      if (this.stripNet.get(hole.strip) === net) {
        score -= 60;
        continue;
      }
      if (net === '+' || net === '-') {
        // Power: the row next to the rail keeps its Wire short.
        score += 2;
        continue;
      }
      const others = [...this.stripNet.entries()].filter(([, n]) => n === net);
      if (others.length > 0) {
        const near = Math.min(
          ...others.map(([s]) => {
            const h = STRIP_HOLES.get(s)![0]!;
            return Math.abs(h.column - hole.column) + (h.strip[0] === hole.strip[0] ? 0 : 4);
          }),
        );
        score += near * 2;
      }
    }
    void nets;
    return score + (columns / Object.keys(pins).length) * 0.6;
  }

  /** Slides everything placed along the board so the Circuit sits in the middle. */
  centre(): void {
    const columns = this.placed.flatMap((p) => Object.values(p.pins).map((h) => h.column));
    const lo = Math.min(...columns);
    const hi = Math.max(...columns);
    // Never past the breadboard's last column (63): a Circuit as wide as the board stays put.
    const shift = Math.min(
      63 - hi,
      Math.max(FIRST_COLUMN + 2 - lo, Math.round((63 + 1 - (lo + hi)) / 2)),
    );
    if (shift <= 0) return;
    const moved = (h: HoleInfo) => HOLES.get(`${h.id[0]}${h.column + shift}`)!;
    this.used.clear();
    this.stripNet.clear();
    this.reserveSupply();
    for (const p of this.placed) {
      for (const pin of Object.keys(p.pins)) {
        p.pins[pin] = moved(p.pins[pin]!);
        this.used.set(p.pins[pin]!.id, `${p.spec.id}.${pin}`);
        this.stripNet.set(p.pins[pin]!.strip, p.spec.pins[pin] ?? `nc:${p.spec.id}.${pin}`);
      }
      if (p.body)
        p.body = { ...p.body, minX: p.body.minX + shift * P, maxX: p.body.maxX + shift * P };
    }
  }

  wires(): Wire[] {
    const wires: Wire[] = [];
    const byNet = new Map<string, Set<string>>();
    for (const p of this.placed)
      for (const [pinId, hole] of Object.entries(p.pins)) {
        const net = p.spec.pins[pinId];
        if (!net) continue;
        const set = byNet.get(net) ?? new Set();
        set.add(hole.strip);
        byNet.set(net, set);
      }
    const colours = new Map<string, string>();
    let next = 0;
    const colourOf = (net: string) => {
      if (net === '+') return '#d62828';
      if (net === '-') return '#1a1a1a';
      // Household wiring keeps the cable colours: brown live, blue neutral.
      if (net.startsWith('live')) return '#7a4a21';
      if (net.startsWith('neutral')) return '#2456c8';
      if (net.startsWith('earth')) return '#3c9a3c';
      if (!colours.has(net)) colours.set(net, WIRE_COLOURS[next++ % WIRE_COLOURS.length]!);
      return colours.get(net)!;
    };
    const add = (id: string, from: HoleInfo, to: HoleInfo, net: string) => {
      this.used.set(from.id, `wire:${id}`);
      this.used.set(to.id, `wire:${id}`);
      this.runs.push({ a: from, b: to });
      wires.push({
        id,
        from: { type: 'hole', boardId: 'bb', holeId: from.id },
        to: { type: 'hole', boardId: 'bb', holeId: to.id },
        bendPoints: [],
        colour: colourOf(net),
      });
    };
    const railsUsed = new Set<string>();
    const ids = new Set<string>();
    const wireId = (base: string) => {
      let id = base;
      for (let n = 2; ids.has(id); n += 1) id = `${base}-${n}`;
      ids.add(id);
      return id;
    };
    const benchParts = this.bench();
    for (const [net, strips] of byNet) {
      if (net === '+' || net === '-') {
        for (const strip of [...strips].sort(byColumn)) {
          const far = strip[0] === 'F';
          const rail = far ? (net === '+' ? 'tp' : 'tn') : net === '+' ? 'bp' : 'bn';
          void far;
          let pair: [HoleInfo, HoleInfo] | null = null;
          let bestCost = Infinity;
          for (const from of this.freeHoles(strip))
            for (const to of this.freeHoles(rail, WIRE_END_GAP)) {
              if (to.id === 'tp1' || to.id === 'tn1') continue;
              const cost = this.#cost(from, to);
              if (cost < bestCost) {
                bestCost = cost;
                pair = [from, to];
              }
            }
          if (!pair) throw new Error(`${this.spec.id}: no free Holes from ${strip} to ${rail}`);
          const [from, to] = pair;
          railsUsed.add(rail);
          add(wireId(`${net === '+' ? 'plus' : 'minus'}-${from.id}`), from, to, net);
        }
        continue;
      }
      const list = [...strips];
      if (list.length < 2) continue;
      // Prim's minimum spanning tree over strips.
      const inTree = new Set([list[0]!]);
      while (inTree.size < list.length) {
        let bestEdge: { a: string; b: string; d: number } | null = null;
        for (const a of inTree)
          for (const b of list) {
            if (inTree.has(b)) continue;
            const freeA = this.freeHoles(a).length;
            const freeB = this.freeHoles(b).length;
            if (freeA === 0 || freeB === 0) continue;
            // Joining two strips that each have one Hole left leaves neither
            // room for another Wire: while more strips are to join, prefer
            // any other edge (two parts sharing a board's bus Pin, #238).
            const deadEnd = freeA === 1 && freeB === 1 && inTree.size + 1 < list.length;
            const d = stripDistance(a, b) + (deadEnd ? 1e6 : 0);
            if (!bestEdge || d < bestEdge.d) bestEdge = { a, b, d };
          }
        if (!bestEdge) throw new Error(`${this.spec.id}: no free Holes left to join ${net}`);
        const { a, b } = bestEdge;
        inTree.add(b);
        const pair = this.#closestPair(a, b);
        if (!pair) throw new Error(`${this.spec.id}: no free Holes to join ${a} and ${b} (${net})`);
        add(wireId(`${net}-${pair[0].id}`), pair[0], pair[1], net);
      }
    }
    // A Bench-standing Component's Pins each get a Wire to the nearest free Hole on their net.
    const pinOnly = new Map<string, { part: PartSpec; pinId: string }[]>();
    for (const { part, position } of benchParts) {
      const def = DEFS.get(part.def)!;
      for (const pin of def.pins) {
        const net = part.pins[pin.id];
        if (!net) continue;
        const at = { x: position.x + pin.offset.x * P, z: position.z + pin.offset.z * P };
        const strips = [...(byNet.get(net) ?? [])];
        if (net === '+') strips.push('tp', 'bp');
        if (net === '-') strips.push('tn', 'bn');
        if (strips.length === 0) {
          // A net only Bench parts share (a USB link, ADR-0071): Pin to Pin, below.
          pinOnly.set(net, [...(pinOnly.get(net) ?? []), { part, pinId: pin.id }]);
          continue;
        }
        let best: { hole: HoleInfo; d: number } | null = null;
        for (const strip of strips)
          for (const hole of this.freeHoles(strip)) {
            if (hole.id === 'tp1' || hole.id === 'tn1') continue;
            const d = Math.hypot(hole.x - at.x, hole.z - at.z) + this.#clutterTo(hole) * 4 * P;
            if (!best || d < best.d) best = { hole, d };
          }
        if (!best)
          throw new Error(`${this.spec.id}: no free Hole for ${part.id}.${pin.id} (${net})`);
        if (best.hole.rail) railsUsed.add(best.hole.rail);
        const id = wireId(`${part.id}-${pin.id}`);
        this.used.set(best.hole.id, `wire:${id}`);
        wires.push({
          id,
          from: { type: 'pin', componentId: part.id, pinId: pin.id },
          to: { type: 'hole', boardId: 'bb', holeId: best.hole.id },
          bendPoints: [],
          colour: colourOf(net),
        });
      }
    }
    for (const [net, ends] of pinOnly)
      for (let i = 1; i < ends.length; i++) {
        const [a, b] = [ends[i - 1]!, ends[i]!];
        wires.push({
          id: wireId(`${a.part.id}-${a.pinId}-${b.part.id}`),
          from: { type: 'pin', componentId: a.part.id, pinId: a.pinId },
          to: { type: 'pin', componentId: b.part.id, pinId: b.pinId },
          bendPoints: [],
          colour: colourOf(net),
        });
      }
    // The supply sits on the top rails; join them to the bottom rails when those are used.
    if (!this.spec.supply?.holes) {
      if (railsUsed.has('bp')) this.#link('tp', 'bp', '+', add, wireId);
      if (railsUsed.has('bn')) this.#link('tn', 'bn', '-', add, wireId);
    }
    return wires;
  }

  #link(
    top: string,
    bottom: string,
    net: string,
    add: (id: string, a: HoleInfo, b: HoleInfo, net: string) => void,
    wireId: (base: string) => string,
  ): void {
    // Near the right-hand end if it can be, else anywhere along the rails.
    for (let n = 50; n >= 1; n -= 1) {
      const a = HOLES.get(`${top}${n}`)!;
      const b = HOLES.get(`${bottom}${n}`)!;
      const ok = (h: HoleInfo) => this.freeHoles(h.strip).some((f) => f.id === h.id);
      if (ok(a) && ok(b)) {
        add(wireId(`rail-${net === '+' ? 'plus' : 'minus'}`), a, b, net);
        return;
      }
    }
    throw new Error(`${this.spec.id}: no room for the ${net} rail link`);
  }

  /** Bench-standing Components: beside the board on the right, level with its middle. */
  bench(): { part: PartSpec; position: { x: number; y: number; z: number } }[] {
    const xs = [...HOLES.values()].map((h) => h.x);
    const zs = [...HOLES.values()].map((h) => h.z);
    const right = Math.max(...xs) + BENCH_GAP;
    const middle = (Math.min(...zs) + Math.max(...zs)) / 2;
    let x = right;
    return this.spec.parts.filter(isBenchPart).map((part) => {
      const def = DEFS.get(part.def)!;
      const box = bodyBoundsOf(componentTemplate(cache, def, part.settings ?? {}));
      const position = {
        x: Math.round(x - box.min.x),
        y: 0,
        z: Math.round(middle - (box.min.z + box.max.z) / 2),
      };
      x += box.max.x - box.min.x + BENCH_GAP;
      return { part, position };
    });
  }

  /** Used Holes right beside a Hole: a Wire end there is cramped. */
  #clutterTo(hole: HoleInfo): number {
    let n = 0;
    for (const id of this.used.keys()) {
      const h = HOLES.get(id);
      if (h && h !== hole && Math.hypot(h.x - hole.x, h.z - hole.z) < 1.5 * P) n += 1;
    }
    return n;
  }

  /** Wire runs so far, so a new Wire keeps off them. */
  readonly runs: { a: HoleInfo; b: HoleInfo }[] = [];

  /**
   * What a Wire from `a` to `b` would pass over: used Holes, other Wires' runs and
   * Component bodies. Each counts as much as several Holes of extra length.
   */
  #clutter(a: HoleInfo, b: HoleInfo): number {
    let hits = 0;
    for (const id of this.used.keys()) {
      const h = HOLES.get(id)!;
      if (h === a || h === b) continue;
      if (nearSegment(h, a, b, 1.3)) hits += 1;
    }
    for (const run of this.runs) {
      if (nearSegment(run.a, a, b, 1.3) || nearSegment(run.b, a, b, 1.3)) hits += 1;
      if (nearSegment(a, run.a, run.b, 1.3) || nearSegment(b, run.a, run.b, 1.3)) hits += 2;
      if (crosses(a, b, run.a, run.b)) hits += 1;
    }
    for (const p of this.placed) if (p.body && segmentHitsRect(a, b, p.body)) hits += 2;
    return hits;
  }

  #cost(a: HoleInfo, b: HoleInfo): number {
    // Wires run along a column or a row on a tidy breadboard: a slant costs extra.
    const slant = Math.min(Math.abs(a.x - b.x), Math.abs(a.z - b.z));
    return Math.hypot(a.x - b.x, a.z - b.z) + slant * 2 + this.#clutter(a, b) * 4 * P;
  }

  #closestPair(a: string, b: string): [HoleInfo, HoleInfo] | null {
    let best: [HoleInfo, HoleInfo] | null = null;
    let bestD = Infinity;
    for (const x of this.freeHoles(a))
      for (const y of this.freeHoles(b)) {
        const d = this.#cost(x, y);
        if (d < bestD) {
          bestD = d;
          best = [x, y];
        }
      }
    return best;
  }
}

/** True when point `p` lies within `d` mm of the segment from `a` to `b` (ends excluded). */
function nearSegment(
  p: { x: number; z: number },
  a: { x: number; z: number },
  b: { x: number; z: number },
  d: number,
): boolean {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const len2 = dx * dx + dz * dz;
  if (len2 === 0) return false;
  const t = ((p.x - a.x) * dx + (p.z - a.z) * dz) / len2;
  if (t <= 0.02 || t >= 0.98) return false;
  return Math.hypot(a.x + t * dx - p.x, a.z + t * dz - p.z) < d;
}

/** True when two segments properly cross (sharing an end does not count). */
function crosses(
  a: { x: number; z: number },
  b: { x: number; z: number },
  c: { x: number; z: number },
  d: { x: number; z: number },
): boolean {
  const side = (p: typeof a, q: typeof a, r: typeof a) =>
    Math.sign((q.x - p.x) * (r.z - p.z) - (q.z - p.z) * (r.x - p.x));
  return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
}

/** True when the segment from `a` to `b` crosses the rectangle. */
function segmentHitsRect(
  a: { x: number; z: number },
  b: { x: number; z: number },
  r: Rect,
): boolean {
  for (let i = 1; i < 20; i += 1) {
    const t = i / 20;
    if (inside(r, a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t)) return true;
  }
  return false;
}

function stripDistance(a: string, b: string): number {
  const ha = STRIP_HOLES.get(a)![0]!;
  const hb = STRIP_HOLES.get(b)![0]!;
  return Math.abs(ha.column - hb.column) + (a[0] === b[0] ? 0 : 4);
}
const byColumn = (a: string, b: string) =>
  STRIP_HOLES.get(a)![0]!.column - STRIP_HOLES.get(b)![0]!.column;

/** Size order: big bodies first, so small ones fill the gaps. */
function placementOrder(parts: readonly PartSpec[]): PartSpec[] {
  const area = (part: PartSpec) => {
    const def = DEFS.get(part.def);
    if (!def) return 0;
    const r = bodyRect(def, part.settings ?? {}, HOLES.get('e30')!, 0);
    return r ? (r.maxX - r.minX) * (r.maxZ - r.minZ) : 0;
  };
  return parts
    .map((part, i) => ({ part, i, a: area(part) }))
    .sort((x, y) => {
      // Chips anchor the layout; then large bodies; then spec order.
      const chip = (p: PartSpec) => (DEFS.get(p.def)?.pins.some((q) => q.offset.z === -3) ? 1 : 0);
      return chip(y.part) - chip(x.part) || (chip(x.part) ? x.i - y.i : y.a - x.a || x.i - y.i);
    })
    .map((x) => x.part);
}

export function layoutTemplate(spec: TemplateSpec): Circuit {
  if (spec.circuit) return spec.circuit;
  const layout = new Layout(spec);
  layout.reserveSupply();
  for (const part of placementOrder(spec.parts.filter((p) => !isBenchPart(p)))) layout.place(part);
  layout.centre();
  const wires = layout.wires();
  const supply =
    spec.supply === undefined ? { def: 'battery', settings: { voltage: 9 } } : spec.supply;
  const components: Component[] = [];
  if (supply)
    components.push({
      id: 'supply',
      definitionId: supply.def,
      placement: {
        type: 'board',
        boardId: 'bb',
        pins: Object.fromEntries(
          Object.entries(supply.holes ?? { positive: 'tp1', negative: 'tn1' }).map(
            ([pin, holeId]) => [pin, { type: 'hole' as const, holeId }],
          ),
        ),
      },
      rotation: 0,
      settings: { ...(supply.settings ?? {}) },
    });
  const bench = layout.bench();
  for (const part of spec.parts) {
    const standing = bench.find((b) => b.part === part);
    if (standing) {
      components.push({
        id: part.id,
        definitionId: part.def,
        placement: { type: 'bench', position: standing.position },
        rotation: 0,
        settings: { ...(part.settings ?? {}) },
        ...(part.program !== undefined && { program: part.program }),
        ...(part.programLanguage && { programLanguage: part.programLanguage }),
        ...(part.valueChips && { valueChips: part.valueChips }),
      });
      continue;
    }
    const p = layout.placed.find((q) => q.spec === part)!;
    components.push({
      id: part.id,
      definitionId: part.def,
      placement: {
        type: 'board',
        boardId: 'bb',
        pins: Object.fromEntries(
          Object.entries(p.pins).map(([pin, h]) => [pin, { type: 'hole', holeId: h.id }]),
        ),
      },
      rotation: p.rotation,
      settings: { ...(part.settings ?? {}) },
      ...(part.program !== undefined && { program: part.program }),
      ...(part.programLanguage && { programLanguage: part.programLanguage }),
      ...(part.valueChips && { valueChips: part.valueChips }),
    });
  }
  const laid = {
    boards: [{ id: 'bb', kind: 'breadboard', position: { x: 0, y: 0, z: 0 }, rotation: 0 }],
    components,
    wires,
    ...(spec.arena && { arena: spec.arena }),
  } as unknown as Circuit;
  // #280 Shields
  return (spec.shields ?? []).reduce((c, shield) => attachShield(c, spec.parts, shield), laid);
}
