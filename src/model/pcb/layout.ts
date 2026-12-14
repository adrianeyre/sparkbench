import type { Circuit } from '../circuit';
import type { DefinitionRegistry } from '../definitions/types';
import { deriveNetlist, pinKey } from '../netlist/deriveNetlist';
import { designators, layoutOrder } from '../schematic/layout';

/**
 * An illustrative PCB layout (#116), generated from the netlist: not
 * manufacturing output.
 *
 * Placement: footprints in rows, in the Schematic's order (sources first,
 * then along the nets). Routing: a maze router on a 1.27 mm grid with two
 * copper layers (top and bottom) joined by vias. Every grid cell on a layer
 * belongs to at most one net, and pads (through-hole, on both layers) keep the
 * cells around them for their own net, so traces of different nets can never
 * cross or touch on the same layer. Nets are routed one at a time, shortest
 * first; each grows a tree from one pad to the nearest unconnected pad until
 * all are joined. If a net can't be routed, the parts are spread further
 * apart and routing starts again.
 *
 * Everything is visited in sorted order, so the same Circuit always gives the
 * same board.
 */

/** Grid pitch (mm): half of the 2.54 mm pin pitch. */
export const PCB_CELL = 1.27;

export type CopperLayer = 'top' | 'bottom';

export interface PcbPoint {
  /** mm from the board's top-left corner. */
  readonly x: number;
  readonly y: number;
}

export interface PcbPad extends PcbPoint {
  readonly componentId: string;
  readonly pinId: string;
  /** The Net it belongs to, or null for an unconnected Pin. */
  readonly net: string | null;
}

export interface PcbFootprint {
  readonly componentId: string;
  readonly definitionId: string;
  readonly designator: string;
  /** Silkscreen outline: top-left corner and size (mm). */
  readonly outline: {
    readonly x: number;
    readonly y: number;
    readonly width: number;
    readonly height: number;
  };
  readonly pads: readonly PcbPad[];
}

/** A run of copper on one layer: a polyline through grid points. */
export interface PcbTrace {
  readonly net: string;
  readonly layer: CopperLayer;
  readonly points: readonly PcbPoint[];
}

export interface PcbVia extends PcbPoint {
  readonly net: string;
}

export interface PcbLayout {
  /** Board size (mm). */
  readonly width: number;
  readonly height: number;
  readonly footprints: readonly PcbFootprint[];
  readonly traces: readonly PcbTrace[];
  readonly vias: readonly PcbVia[];
  /** Nets with two or more pads, sorted. */
  readonly nets: readonly string[];
  /** Nets the router could not finish (empty for every Circuit the tests try). */
  readonly unrouted: readonly string[];
}

/** Pad offsets for a footprint, in grid cells, by Pin id. */
function footprint(
  definitionId: string,
  pinIds: readonly string[],
  geometry?: string,
): Record<string, [number, number]> {
  const pads: Record<string, [number, number]> = {};
  const dual = (perRow: number, pitch: number, rows: number) =>
    pinIds.forEach((id, i) => {
      // DIP numbering: pin 1 bottom left, counting anticlockwise.
      pads[id] = i < perRow ? [i * pitch, rows] : [(2 * perRow - 1 - i) * pitch, 0];
    });
  switch (definitionId) {
    case 'op-amp':
    case 'comparator':
      dual(4, 2, 6);
      return pads;
    case 'seven-segment-cc':
    case 'seven-segment-ca':
      dual(5, 2, 10);
      return pads;
    case 'push-button':
      return { '1': [0, 0], '2': [8, 0], '1b': [0, 6], '2b': [8, 6] };
    case 'resistor':
    case 'diode':
    case 'zener-diode':
      return { [pinIds[0]!]: [0, 0], [pinIds[1]!]: [8, 0] };
    case 'rgb-led-cc':
    case 'rgb-led-ca':
      pinIds.forEach((id, i) => (pads[id] = [i * 2, 0]));
      return pads;
    case 'level-shifter':
      // Two rows of six as on the breakout: the HV side along the bottom, LV along the top.
      pinIds.forEach((id, i) => (pads[id] = i < 6 ? [i * 2, 6] : [(i - 6) * 2, 0]));
      return pads;
    default:
      // Any other DIP IC (logic, the 555): two rows of n/2 at 2.54 mm, 7.62 mm apart.
      if (geometry === 'dip' || geometry === 'logicChip') {
        dual(Math.ceil(pinIds.length / 2), 2, 6);
        return pads;
      }
      pinIds.forEach((id, i) => (pads[id] = [i * 4, 0]));
      return pads;
  }
}

interface Placed {
  readonly componentId: string;
  readonly definitionId: string;
  readonly designator: string;
  /** Pad grid cells (absolute). */
  readonly pads: readonly { pinId: string; gx: number; gy: number; net: string | null }[];
  readonly box: { gx: number; gy: number; w: number; h: number };
}

const MARGIN = 4;

function place(
  circuit: Circuit,
  definitions: DefinitionRegistry,
  gap: number,
): { placed: Placed[]; width: number; height: number } {
  const netlist = deriveNetlist(circuit, definitions);
  const order = layoutOrder(circuit, netlist, definitions);
  const names = designators(order);
  const shapes = order.map((c) => {
    const definition = definitions.component(c.definitionId);
    const pinIds = definition?.pins.map((p) => p.id) ?? [];
    const pads = footprint(c.definitionId, pinIds, definition?.geometry.kind);
    const xs = Object.values(pads).map((p) => p[0]);
    const ys = Object.values(pads).map((p) => p[1]);
    return {
      component: c,
      pads,
      w: Math.max(...xs, 0) + 1,
      h: Math.max(...ys, 0) + 1,
    };
  });
  const area = shapes.reduce((sum, s) => sum + (s.w + gap) * (s.h + gap), 0);
  const rowWidth = Math.max(24, Math.ceil(Math.sqrt(area) * 1.5));
  const placed: Placed[] = [];
  let x = MARGIN + 2;
  let y = MARGIN + 2;
  let rowHeight = 0;
  let width = 0;
  for (const s of shapes) {
    if (x > MARGIN + 2 && x + s.w > rowWidth + MARGIN) {
      x = MARGIN + 2;
      y += rowHeight + gap;
      rowHeight = 0;
    }
    placed.push({
      componentId: s.component.id,
      definitionId: s.component.definitionId,
      designator: names.get(s.component.id)!,
      pads: Object.entries(s.pads).map(([pinId, [dx, dy]]) => ({
        pinId,
        gx: x + dx,
        gy: y + dy,
        net: netlist.pinNet.get(pinKey(s.component.id, pinId)) ?? null,
      })),
      box: { gx: x, gy: y, w: s.w, h: s.h },
    });
    width = Math.max(width, x + s.w);
    rowHeight = Math.max(rowHeight, s.h);
    x += s.w + gap;
  }
  return { placed, width: width + MARGIN + 2, height: y + rowHeight + MARGIN + 2 };
}

const DIRS = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
] as const;
const STEP = 2;
const TURN = 3;
const VIA = 12;

interface RouteResult {
  readonly paths: { net: string; cells: { cell: number; layer: 0 | 1 }[] }[];
  readonly unrouted: string[];
}

/** Routes every net on a W × H grid. */
function route(placed: readonly Placed[], width: number, height: number): RouteResult {
  const size = width * height;
  const owner = [new Int32Array(size).fill(-1), new Int32Array(size).fill(-1)];
  const netIds = [
    ...new Set(placed.flatMap((p) => p.pads.map((q) => q.net)).filter((n) => n !== null)),
  ].sort();
  const netIndex = new Map(netIds.map((n, i) => [n, i]));
  const cell = (gx: number, gy: number) => gy * width + gx;

  // Pads own their cell on both layers; their neighbours are kept for the same net.
  let unconnected = netIds.length;
  for (const p of placed)
    for (const pad of p.pads) {
      const index = pad.net === null ? unconnected++ : netIndex.get(pad.net)!;
      for (const layer of [0, 1]) owner[layer]![cell(pad.gx, pad.gy)] = index;
    }
  for (const p of placed)
    for (const pad of p.pads) {
      const index = owner[0]![cell(pad.gx, pad.gy)]!;
      for (const [dx, dy] of DIRS) {
        const c = cell(pad.gx + dx, pad.gy + dy);
        for (const layer of [0, 1]) if (owner[layer]![c] === -1) owner[layer]![c] = index;
      }
    }

  const padsOf = new Map<string, number[]>();
  for (const p of placed)
    for (const pad of p.pads)
      if (pad.net !== null)
        padsOf.set(pad.net, [...(padsOf.get(pad.net) ?? []), cell(pad.gx, pad.gy)]);
  const spread = (cells: readonly number[]) => {
    const xs = cells.map((c) => c % width);
    const ys = cells.map((c) => Math.floor(c / width));
    return Math.max(...xs) - Math.min(...xs) + Math.max(...ys) - Math.min(...ys);
  };
  const order = netIds
    .filter((n) => (padsOf.get(n)?.length ?? 0) >= 2)
    .sort((a, b) => spread(padsOf.get(a)!) - spread(padsOf.get(b)!) || (a < b ? -1 : 1));

  const paths: RouteResult['paths'] = [];
  const unrouted: string[] = [];
  const states = size * 2 * 4;
  const cost = new Float64Array(states);
  const from = new Int32Array(states);

  for (const net of order) {
    const me = netIndex.get(net)!;
    const pads = [...padsOf.get(net)!].sort((a, b) => a - b);
    const tree = new Set<number>([pads[0]!]); // cells, either layer
    const treeLayers = new Map<number, Set<number>>([[pads[0]!, new Set([0, 1])]]);
    const left = new Set(pads.slice(1));
    let failed = false;
    while (left.size > 0) {
      cost.fill(Infinity);
      from.fill(-1);
      // A simple binary heap of [cost, state].
      const heap: [number, number][] = [];
      const push = (c: number, s: number) => {
        heap.push([c, s]);
        let i = heap.length - 1;
        while (i > 0) {
          const parent = (i - 1) >> 1;
          if (heap[parent]![0] < c || (heap[parent]![0] === c && heap[parent]![1] <= s)) break;
          [heap[parent], heap[i]] = [heap[i]!, heap[parent]!];
          i = parent;
        }
      };
      const pop = (): [number, number] => {
        const top = heap[0]!;
        const last = heap.pop()!;
        if (heap.length > 0) {
          heap[0] = last;
          let i = 0;
          for (;;) {
            const l = 2 * i + 1;
            const r = l + 1;
            let m = i;
            const less = (a: number, b: number) =>
              heap[a]![0] < heap[b]![0] ||
              (heap[a]![0] === heap[b]![0] && heap[a]![1] < heap[b]![1]);
            if (l < heap.length && less(l, m)) m = l;
            if (r < heap.length && less(r, m)) m = r;
            if (m === i) break;
            [heap[m], heap[i]] = [heap[i]!, heap[m]!];
            i = m;
          }
        }
        return top;
      };
      const state = (c: number, layer: number, dir: number) => (c * 2 + layer) * 4 + dir;
      for (const c of [...tree].sort((a, b) => a - b))
        for (const layer of treeLayers.get(c)!)
          for (let dir = 0; dir < 4; dir += 1) {
            const s = state(c, layer, dir);
            cost[s] = 0;
            push(0, s);
          }
      let reached = -1;
      while (heap.length > 0) {
        const [c0, s] = pop();
        if (c0 > cost[s]!) continue;
        const dir = s % 4;
        const layer = Math.floor(s / 4) % 2;
        const c = Math.floor(s / 8);
        if (left.has(c)) {
          reached = s;
          break;
        }
        const gx = c % width;
        const gy = Math.floor(c / width);
        for (let d = 0; d < 4; d += 1) {
          const nx = gx + DIRS[d]![0];
          const ny = gy + DIRS[d]![1];
          if (nx < 1 || ny < 1 || nx >= width - 1 || ny >= height - 1) continue;
          const nc = cell(nx, ny);
          const o = owner[layer]![nc]!;
          if (o !== -1 && o !== me) continue;
          const step = c0 + STEP + (d === dir ? 0 : TURN);
          const ns = state(nc, layer, d);
          if (step < cost[ns]!) {
            cost[ns] = step;
            from[ns] = s;
            push(step, ns);
          }
        }
        // A via to the other layer, if this cell is free (or ours) there too.
        const other = 1 - layer;
        const o = owner[other]![c]!;
        if (o === -1 || o === me) {
          const ns = state(c, other, dir);
          const step = c0 + VIA;
          if (step < cost[ns]!) {
            cost[ns] = step;
            from[ns] = s;
            push(step, ns);
          }
        }
      }
      if (reached < 0) {
        failed = true;
        break;
      }
      const cells: { cell: number; layer: 0 | 1 }[] = [];
      for (let s = reached; s >= 0; s = from[s]!) {
        const c = Math.floor(s / 8);
        const layer = (Math.floor(s / 4) % 2) as 0 | 1;
        const previous = cells.at(-1);
        if (!previous || previous.cell !== c || previous.layer !== layer)
          cells.push({ cell: c, layer });
      }
      cells.reverse();
      for (const { cell: c, layer } of cells) {
        owner[layer]![c] = me;
        tree.add(c);
        treeLayers.set(c, new Set([...(treeLayers.get(c) ?? []), layer]));
      }
      const target = Math.floor(reached / 8);
      left.delete(target);
      treeLayers.set(target, new Set([0, 1]));
      paths.push({ net, cells });
    }
    if (failed) unrouted.push(net);
  }
  return { paths, unrouted };
}

/** Lays out and routes a PCB for a Circuit. */
export function layoutPcb(circuit: Circuit, definitions: DefinitionRegistry): PcbLayout {
  let gap = 6;
  let attempt = place(circuit, definitions, gap);
  let routed = route(attempt.placed, attempt.width, attempt.height);
  for (let tries = 0; routed.unrouted.length > 0 && tries < 4; tries += 1) {
    gap += 4;
    attempt = place(circuit, definitions, gap);
    routed = route(attempt.placed, attempt.width, attempt.height);
  }
  const { placed, width, height } = attempt;
  const mm = (g: number) => Math.round(g * PCB_CELL * 1000) / 1000;
  const point = (c: number): PcbPoint => ({ x: mm(c % width), y: mm(Math.floor(c / width)) });

  const traces: PcbTrace[] = [];
  const vias: PcbVia[] = [];
  for (const path of routed.paths) {
    let run: PcbPoint[] = [];
    let runLayer = path.cells[0]!.layer;
    const flush = () => {
      if (run.length >= 2)
        traces.push({
          net: path.net,
          layer: runLayer === 0 ? 'top' : 'bottom',
          points: simplify(run),
        });
      run = [];
    };
    for (const { cell: c, layer } of path.cells) {
      if (layer !== runLayer) {
        // A via: the run ends here and the next starts here on the other layer.
        flush();
        vias.push({ net: path.net, ...point(c) });
        runLayer = layer;
      }
      run.push(point(c));
    }
    flush();
  }

  const pinCount = new Map<string, number>();
  for (const p of placed)
    for (const pad of p.pads) if (pad.net) pinCount.set(pad.net, (pinCount.get(pad.net) ?? 0) + 1);

  return {
    width: mm(width),
    height: mm(height),
    footprints: placed.map((p) => ({
      componentId: p.componentId,
      definitionId: p.definitionId,
      designator: p.designator,
      outline: {
        x: mm(p.box.gx - 1.5),
        y: mm(p.box.gy - 1.5),
        width: mm(p.box.w + 2),
        height: mm(p.box.h + 2),
      },
      pads: p.pads.map((pad) => ({
        componentId: p.componentId,
        pinId: pad.pinId,
        net: pad.net,
        x: mm(pad.gx),
        y: mm(pad.gy),
      })),
    })),
    traces,
    vias: dedupe(vias),
    nets: [...pinCount]
      .filter(([, n]) => n >= 2)
      .map(([net]) => net)
      .sort(),
    unrouted: routed.unrouted,
  };
}

/** Drops points in the middle of straight runs. */
function simplify(points: readonly PcbPoint[]): PcbPoint[] {
  const out: PcbPoint[] = [];
  for (const p of points) {
    const a = out.at(-2);
    const b = out.at(-1);
    if (a && b && ((a.x === b.x && b.x === p.x) || (a.y === b.y && b.y === p.y)))
      out[out.length - 1] = p;
    else out.push(p);
  }
  return out;
}

function dedupe(vias: readonly PcbVia[]): PcbVia[] {
  const seen = new Set<string>();
  return vias.filter((v) => {
    const key = `${v.net}@${v.x},${v.y}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
