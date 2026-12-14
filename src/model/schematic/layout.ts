import type { Circuit, Component } from '../circuit';
import type { DefinitionRegistry } from '../definitions/types';
import { deriveNetlist, pinKey, type Netlist } from '../netlist/deriveNetlist';
import { DESIGNATOR_PREFIX, symbolFor, type PinSide, type SymbolShape } from './symbols';

/**
 * Automatic Schematic layout (#82), derived from the netlist only, so it never
 * depends on where parts sit on the Bench.
 *
 * Components stand in one row, ordered by following the nets out from the
 * power sources (so a circuit reads from its supply along its loop). Every net
 * is one horizontal track, in a channel above or below the row, with a
 * vertical line down (or up) to each of its Pins; a dot marks a junction.
 * Tracks whose spans don't overlap share a height, to keep the drawing short.
 * A Pin facing away from its net's channel reaches it by a lane beside its
 * Component. Lines that cross without a dot are not connected, as on any
 * schematic.
 *
 * The result depends only on the Circuit's Components, Settings-free Pins and
 * nets, all visited in sorted order, so the same Circuit always gives the same
 * Schematic (whatever order its arrays are in).
 */

export interface Point {
  readonly x: number;
  readonly y: number;
}

/** A straight line between two points (always horizontal or vertical). */
export interface Segment {
  readonly from: Point;
  readonly to: Point;
}

export interface PlacedSymbol {
  readonly componentId: string;
  readonly definitionId: string;
  /** R1, C1, LED1 … numbered in layout order per prefix. */
  readonly designator: string;
  /** Centre of the symbol. */
  readonly x: number;
  readonly y: number;
  readonly shape: SymbolShape;
  /** Where each Pin's lead ends, in Schematic coordinates. */
  readonly pins: Readonly<Record<string, Point>>;
}

export interface SchematicNet {
  /** The netlist's Net id. */
  readonly id: string;
  /** Lines that draw the net: its track, and the lines out to its Pins. */
  readonly segments: readonly Segment[];
  /** Junction dots, where three or more lines meet. */
  readonly junctions: readonly Point[];
  /** `componentId:pinId` of the Pins it connects, sorted. */
  readonly pins: readonly string[];
}

export interface SchematicLayout {
  readonly width: number;
  readonly height: number;
  readonly symbols: readonly PlacedSymbol[];
  /** One entry per Net that has at least one Component Pin, sorted by id. */
  readonly nets: readonly SchematicNet[];
}

/** Grid spacing between tracks, and the gaps around the row. */
const TRACK_GAP = 10;
const ROW_MARGIN = 10;
const COLUMN_GAP = 16;
/**
 * Room left of each symbol for its designator and value ("R12", "4.70 kΩ"),
 * so neither text runs over a neighbour or the lanes beside it.
 */
export const LABEL_ROOM = 40;
const LANE_GAP = 6;
const PAGE_MARGIN = 40;

const SOURCE_FIRST = ['battery', 'dc-supply', 'function-generator'];

/**
 * The order Components are laid out in: power sources first (by id), then a
 * breadth-first walk along shared nets, visiting neighbours by id; anything
 * not reached follows by id, with ground symbols last. Shared with the PCB
 * layout (#116).
 */
export function layoutOrder(
  circuit: Circuit,
  netlist: Netlist,
  definitions: DefinitionRegistry,
): Component[] {
  const byId = [...circuit.components].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  // A Component's nets in its Pins' order (so a source is followed from + first).
  const netsOf = new Map<string, string[]>();
  const membersOf = new Map<string, string[]>();
  for (const net of netlist.nets)
    membersOf.set(net.id, [...new Set(net.pins.map((p) => p.componentId))].sort());
  for (const c of byId) {
    const pins = definitions.component(c.definitionId)?.pins ?? [];
    const nets = pins
      .map((p) => netlist.pinNet.get(pinKey(c.id, p.id)))
      .filter((id): id is string => id !== undefined);
    netsOf.set(c.id, [...new Set(nets)]);
  }
  const rank = (c: Component) => {
    const source = SOURCE_FIRST.indexOf(c.definitionId);
    return source >= 0 ? 0 : c.definitionId === 'ground' ? 2 : 1;
  };
  const seeds = byId.filter((c) => rank(c) === 0);
  const order: Component[] = [];
  const seen = new Set<string>();
  const component = new Map(byId.map((c) => [c.id, c]));
  const visit = (start: Component) => {
    const queue = [start];
    seen.add(start.id);
    while (queue.length > 0) {
      const next = queue.shift()!;
      order.push(next);
      for (const netId of netsOf.get(next.id) ?? [])
        for (const id of membersOf.get(netId) ?? []) {
          const neighbour = component.get(id)!;
          if (seen.has(id) || rank(neighbour) === 2) continue;
          seen.add(id);
          queue.push(neighbour);
        }
    }
  };
  for (const seed of seeds) if (!seen.has(seed.id)) visit(seed);
  for (const c of byId) if (!seen.has(c.id) && rank(c) !== 2) visit(c);
  for (const c of byId) if (!seen.has(c.id)) order.push(c);
  return order;
}

/** R1, R2, C1 … by layout order. */
export function designators(order: readonly Component[]): Map<string, string> {
  const counts = new Map<string, number>();
  const names = new Map<string, string>();
  for (const c of order) {
    const prefix = DESIGNATOR_PREFIX[c.definitionId] ?? 'X';
    if (prefix === 'GND') {
      names.set(c.id, 'GND');
      continue;
    }
    const n = (counts.get(prefix) ?? 0) + 1;
    counts.set(prefix, n);
    names.set(c.id, `${prefix}${n}`);
  }
  return names;
}

interface PinEnd {
  readonly key: string;
  readonly componentIndex: number;
  readonly point: Point;
  readonly side: PinSide;
}

/** Lays out the Schematic for a Circuit. */
export function layoutSchematic(
  circuit: Circuit,
  definitions: DefinitionRegistry,
): SchematicLayout {
  const netlist = deriveNetlist(circuit, definitions);
  const order = layoutOrder(circuit, netlist, definitions);
  const names = designators(order);

  const shapes = order.map((c) => symbolOf(c, definitions));
  const indexOf = new Map(order.map((c, i) => [c.id, i]));

  // 1. Each net's Pins, and the channel its track goes in: the side most of its Pins face.
  const netPins = netlist.nets
    .map((net) => {
      const pins = net.pins
        .filter((ref) => shapes[indexOf.get(ref.componentId) ?? -1]?.pins[ref.pinId])
        .map((ref) => {
          const componentIndex = indexOf.get(ref.componentId)!;
          return {
            ref,
            componentIndex,
            side: shapes[componentIndex]!.pins[ref.pinId]!.side,
          };
        });
      const tops = pins.filter((p) => p.side === 'top').length;
      const channel: PinSide = tops * 2 >= pins.length ? 'top' : 'bottom';
      return { id: net.id, pins, channel };
    })
    .filter((n) => n.pins.length > 0);

  // 2. Pins facing away from their net's channel need a lane right of their Component.
  const lanesOf = new Map<number, number>();
  const laneIndex = new Map<string, number>();
  for (const net of netPins)
    for (const pin of net.pins) {
      if (pin.side === net.channel) continue;
      const used = lanesOf.get(pin.componentIndex) ?? 0;
      lanesOf.set(pin.componentIndex, used + 1);
      laneIndex.set(`${pin.ref.componentId}:${pin.ref.pinId}`, used + 1);
    }

  // 3. Symbols in a row, centred on y = 0, with room after each for its lanes.
  const rowHalf = Math.max(30, ...shapes.map((shape) => shape.halfHeight));
  const symbols: PlacedSymbol[] = [];
  let x = 0;
  order.forEach((c, i) => {
    const shape = shapes[i]!;
    const cx = x + LABEL_ROOM + shape.halfWidth;
    const pins: Record<string, Point> = {};
    for (const [id, pin] of Object.entries(shape.pins)) pins[id] = { x: cx + pin.x, y: pin.y };
    symbols.push({
      componentId: c.id,
      definitionId: c.definitionId,
      designator: names.get(c.id)!,
      x: cx,
      y: 0,
      shape,
      pins,
    });
    x = cx + shape.halfWidth + COLUMN_GAP + (lanesOf.get(i) ?? 0) * LANE_GAP;
  });
  const rowWidth = Math.max(0, x - COLUMN_GAP);

  const nets = netPins.map((net) => {
    const ends: PinEnd[] = net.pins.map((p) => ({
      key: `${p.ref.componentId}:${p.ref.pinId}`,
      componentIndex: p.componentIndex,
      point: symbols[p.componentIndex]!.pins[p.ref.pinId]!,
      side: p.side,
    }));
    ends.sort((a, b) => a.point.x - b.point.x || (a.key < b.key ? -1 : 1));
    return { id: net.id, ends, channel: net.channel };
  });
  const laneX = new Map<string, number>();
  for (const [key, lane] of laneIndex) {
    const symbol = symbols[indexOf.get(key.slice(0, key.lastIndexOf(':')))!]!;
    laneX.set(key, symbol.x + symbol.shape.halfWidth + LANE_GAP * lane);
  }

  // 4. Tracks: pack nets into heights, nearest the row first, where spans don't overlap.
  const span = (net: (typeof nets)[number]) => {
    const xs = net.ends.map((e) => laneX.get(e.key) ?? e.point.x);
    return { from: Math.min(...xs), to: Math.max(...xs) };
  };
  const trackY = new Map<string, number>();
  for (const channel of ['top', 'bottom'] as const) {
    const levels: { to: number }[] = [];
    const inChannel = nets
      .filter((n) => n.channel === channel)
      .sort((a, b) => span(a).from - span(b).from || (a.id < b.id ? -1 : 1));
    for (const net of inChannel) {
      const s = span(net);
      let level = levels.findIndex((l) => l.to + TRACK_GAP <= s.from);
      if (level < 0) {
        level = levels.length;
        levels.push({ to: s.to });
      } else levels[level] = { to: s.to };
      const offset = rowHalf + ROW_MARGIN + level * TRACK_GAP;
      trackY.set(net.id, channel === 'top' ? -offset : offset);
    }
  }

  // 5. Segments and junctions.
  const laid: SchematicNet[] = nets.map((net) => {
    const y = trackY.get(net.id)!;
    const segments: Segment[] = [];
    const touches: number[] = [];
    for (const end of net.ends) {
      const lane = laneX.get(end.key);
      if (lane === undefined) {
        segments.push({ from: end.point, to: { x: end.point.x, y } });
        touches.push(end.point.x);
      } else {
        // Out of the row on the Pin's own side, across to the lane, then to the track.
        const edge = end.side === 'top' ? -(rowHalf + ROW_MARGIN / 2) : rowHalf + ROW_MARGIN / 2;
        segments.push(
          { from: end.point, to: { x: end.point.x, y: edge } },
          { from: { x: end.point.x, y: edge }, to: { x: lane, y: edge } },
          { from: { x: lane, y: edge }, to: { x: lane, y } },
        );
        touches.push(lane);
      }
    }
    const from = Math.min(...touches);
    const to = Math.max(...touches);
    if (to > from) segments.unshift({ from: { x: from, y }, to: { x: to, y } });
    // A dot where a line meets the track away from its ends, or where three or more meet.
    const junctions = [...new Set(touches)]
      .filter((t) => (t > from && t < to) || touches.filter((u) => u === t).length > 1)
      .sort((a, b) => a - b)
      .map((t) => ({ x: t, y }));
    return {
      id: net.id,
      segments: segments.filter((s) => s.from.x !== s.to.x || s.from.y !== s.to.y),
      junctions,
      pins: net.ends.map((e) => e.key).sort(),
    };
  });
  laid.sort((a, b) => (a.id < b.id ? -1 : 1));

  // 6. Move everything so the drawing starts at the page margin.
  const ys = [...trackY.values(), -rowHalf, rowHalf];
  const minY = Math.min(...ys) - PAGE_MARGIN;
  const maxY = Math.max(...ys) + PAGE_MARGIN + 14; // room for designators under the row
  const maxLane = Math.max(rowWidth, ...laneX.values());
  const dx = PAGE_MARGIN;
  const dy = -minY;
  const move = (p: Point): Point => ({ x: p.x + dx, y: p.y + dy });
  return {
    width: Math.max(maxLane, 0) + 2 * PAGE_MARGIN,
    height: maxY - minY,
    symbols: symbols.map((s) => ({
      ...s,
      x: s.x + dx,
      y: s.y + dy,
      pins: Object.fromEntries(Object.entries(s.pins).map(([id, p]) => [id, move(p)])),
    })),
    nets: laid.map((n) => ({
      ...n,
      segments: n.segments.map((s) => ({ from: move(s.from), to: move(s.to) })),
      junctions: n.junctions.map(move),
    })),
  };
}

function symbolOf(component: Component, definitions: DefinitionRegistry): SymbolShape {
  const definition = definitions.component(component.definitionId);
  return symbolFor(component.definitionId, definition?.pins ?? []);
}
