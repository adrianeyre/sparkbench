import { describe, expect, it } from 'vitest';

import type { Circuit } from '../circuit';
import { builtInDefinitions } from '../definitions';
import { breadboardAt, circuit, hole, onBench, onBoard, pin, wire } from '../testing/builders';
import { layoutPcb, type CopperLayer, type PcbLayout, type PcbPoint } from './layout';

/** #116: the illustrative PCB layout. */

/** The LED Circuit: 9 V battery → 470 Ω → red LED → battery −. */
const ledCircuit = () =>
  circuit({
    boards: [breadboardAt()],
    components: [
      onBench('battery', 'battery', { voltage: 9 }),
      onBoard('resistor', 'resistor', { 1: 'a10', 2: 'a14' }, { resistance: 470 }),
      onBoard('led', 'led', { anode: 'b14', cathode: 'b15' }, { colour: 'red' }),
    ],
    wires: [
      wire('w1', pin('battery', 'positive'), hole('e10')),
      wire('w2', hole('e15'), pin('battery', 'negative')),
    ],
  });

/** A busier board: an op-amp, a transistor, a seven-segment display and a push button. */
const busyCircuit = () =>
  circuit({
    boards: [breadboardAt()],
    components: [
      onBench('supply', 'dc-supply', { voltage: 9, currentLimit: 1 }),
      onBench('fg', 'function-generator', {
        waveform: 'square',
        frequency: 1,
        amplitude: 2,
        offset: 2,
      }),
      onBoard(
        'u1',
        'op-amp',
        {
          null1: 'e20',
          inm: 'e21',
          inp: 'e22',
          vneg: 'e23',
          null2: 'f23',
          out: 'f22',
          vpos: 'f21',
          nc: 'f20',
        },
        {},
      ),
      onBoard('q1', 'npn-transistor', { emitter: 'a40', base: 'a41', collector: 'a42' }, {}),
      onBoard('r1', 'resistor', { 1: 'j22', 2: 'j26' }, { resistance: 1000 }),
      onBoard(
        'u2',
        'and-gate',
        {
          1: 'e55',
          2: 'e56',
          3: 'e57',
          4: 'e58',
          5: 'e59',
          6: 'e60',
          7: 'e61',
          8: 'f61',
          9: 'f60',
          10: 'f59',
          11: 'f58',
          12: 'f57',
          13: 'f56',
          14: 'f55',
        },
        {},
      ),
      onBoard('r2', 'resistor', { 1: 'a5', 2: 'a9' }, { resistance: 220 }),
      onBoard(
        'ds',
        'seven-segment-cc',
        {
          e: 'e50',
          d: 'e51',
          com1: 'e52',
          c: 'e53',
          dp: 'e54',
          b: 'f54',
          a: 'f53',
          com2: 'f52',
          f: 'f51',
          g: 'f50',
        },
        {},
      ),
      onBoard('sw', 'push-button', { 1: 'e30', 2: 'e32', '1b': 'f30', '2b': 'f32' }, {}),
    ],
    wires: [
      wire('w1', pin('fg', 'positive'), hole('a22')),
      wire('w2', pin('fg', 'negative'), hole('a23')),
      wire('w3', pin('supply', 'positive'), hole('j21')),
      wire('w4', pin('supply', 'negative'), hole('a23')),
      wire('w5', hole('a21'), hole('g22')),
      wire('w20', hole('a55'), hole('i26')),
      wire('w21', hole('a61'), hole('j21')),
      wire('w22', hole('j55'), hole('b23')),
      wire('w6', hole('h26'), hole('c41')),
      wire('w7', hole('c40'), hole('b23')),
      wire('w8', hole('c42'), hole('b5')),
      wire('w9', hole('b9'), hole('a50')),
      wire('w10', hole('a51'), hole('j53')),
      wire('w11', hole('a52'), hole('d23')),
      wire('w12', hole('g52'), hole('d30')),
      wire('w13', hole('d32'), hole('c23')),
      wire('w14', hole('g21'), hole('g54')),
    ],
  });

type Seg = { a: PcbPoint; b: PcbPoint; net: string; layer: CopperLayer };

const segments = (layout: PcbLayout): Seg[] =>
  layout.traces.flatMap((t) =>
    t.points.slice(1).map((b, i) => ({ a: t.points[i]!, b, net: t.net, layer: t.layer })),
  );

const onSegment = (p: PcbPoint, s: { a: PcbPoint; b: PcbPoint }) =>
  Math.min(s.a.x, s.b.x) - 1e-9 <= p.x &&
  p.x <= Math.max(s.a.x, s.b.x) + 1e-9 &&
  Math.min(s.a.y, s.b.y) - 1e-9 <= p.y &&
  p.y <= Math.max(s.a.y, s.b.y) + 1e-9 &&
  Math.abs((s.b.x - s.a.x) * (p.y - s.a.y) - (s.b.y - s.a.y) * (p.x - s.a.x)) < 1e-9;

/** Whether two segments share any point (they cross, touch or overlap). */
function meet(s: Seg, t: Seg): boolean {
  const cross = (o: PcbPoint, a: PcbPoint, b: PcbPoint) =>
    (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const d1 = cross(t.a, t.b, s.a);
  const d2 = cross(t.a, t.b, s.b);
  const d3 = cross(s.a, s.b, t.a);
  const d4 = cross(s.a, s.b, t.b);
  if (((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0)))
    return true;
  return onSegment(s.a, t) || onSegment(s.b, t) || onSegment(t.a, s) || onSegment(t.b, s);
}

/** Whether a net's pads are all joined by its traces and vias. */
function netConnected(layout: PcbLayout, net: string): boolean {
  const pads = layout.footprints.flatMap((f) => f.pads).filter((p) => p.net === net);
  const segs = segments(layout).filter((s) => s.net === net);
  const vias = layout.vias.filter((v) => v.net === net);
  // Nodes: each pad (both layers), each via (both layers), each segment (its layer).
  const nodes: { kind: 'pad' | 'via' | 'seg'; index: number }[] = [
    ...pads.map((_, index) => ({ kind: 'pad' as const, index })),
    ...vias.map((_, index) => ({ kind: 'via' as const, index })),
    ...segs.map((_, index) => ({ kind: 'seg' as const, index })),
  ];
  const parent = nodes.map((_, i) => i);
  const find = (i: number): number => (parent[i] === i ? i : (parent[i] = find(parent[i]!)));
  const union = (a: number, b: number) => (parent[find(a)] = find(b));
  const offset = { pad: 0, via: pads.length, seg: pads.length + vias.length };
  segs.forEach((s, i) => {
    pads.forEach((p, j) => onSegment(p, s) && union(offset.seg + i, offset.pad + j));
    vias.forEach((v, j) => onSegment(v, s) && union(offset.seg + i, offset.via + j));
    segs.forEach(
      (t, j) => t.layer === s.layer && meet(s, t) && union(offset.seg + i, offset.seg + j),
    );
  });
  return new Set(pads.map((_, j) => find(offset.pad + j))).size === 1;
}

describe('PCB layout (#116)', () => {
  for (const [name, make] of [
    ['LED Circuit', ledCircuit],
    ['busy Circuit', busyCircuit],
  ] as const) {
    it(`connects every Net of the ${name} with traces`, () => {
      const layout = layoutPcb(make(), builtInDefinitions);
      expect(layout.unrouted).toEqual([]);
      expect(layout.nets.length).toBeGreaterThan(0);
      for (const net of layout.nets) expect(netConnected(layout, net), net).toBe(true);
    });

    it(`has no traces of different nets crossing on the same layer (${name})`, () => {
      const layout = layoutPcb(make(), builtInDefinitions);
      const segs = segments(layout);
      for (let i = 0; i < segs.length; i += 1)
        for (let j = i + 1; j < segs.length; j += 1) {
          const s = segs[i]!;
          const t = segs[j]!;
          if (s.layer !== t.layer || s.net === t.net) continue;
          expect(meet(s, t), `${s.net} × ${t.net} on ${s.layer}`).toBe(false);
        }
      // Nor does a trace run over another net's pad.
      const pads = layout.footprints.flatMap((f) => f.pads);
      for (const s of segs)
        for (const p of pads) if (p.net !== s.net) expect(onSegment(p, s)).toBe(false);
    });

    it(`is deterministic for the ${name}`, () => {
      const c: Circuit = make();
      const reversed: Circuit = {
        ...c,
        components: [...c.components].reverse(),
        wires: [...c.wires].reverse(),
      };
      expect(layoutPcb(reversed, builtInDefinitions)).toEqual(layoutPcb(c, builtInDefinitions));
    });
  }

  it('places a footprint with a pad for every Pin, inside the board', () => {
    const c = busyCircuit();
    const layout = layoutPcb(c, builtInDefinitions);
    for (const component of c.components) {
      const f = layout.footprints.find((x) => x.componentId === component.id)!;
      const pins = builtInDefinitions.component(component.definitionId)!.pins.map((p) => p.id);
      expect(f.pads.map((p) => p.pinId).sort()).toEqual([...pins].sort());
      for (const p of f.pads) {
        expect(p.x).toBeGreaterThan(0);
        expect(p.y).toBeGreaterThan(0);
        expect(p.x).toBeLessThan(layout.width);
        expect(p.y).toBeLessThan(layout.height);
      }
    }
    expect(layout.footprints.map((f) => f.designator)).toContain('U1');
  });
});
