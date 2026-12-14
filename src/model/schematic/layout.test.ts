import { describe, expect, it } from 'vitest';

import type { Circuit } from '../circuit';
import { builtInComponents } from '../definitions/builtins';
import { builtInDefinitions } from '../definitions';
import { deriveNetlist } from '../netlist/deriveNetlist';
import { breadboardAt, circuit, hole, onBench, onBoard, pin, wire } from '../testing/builders';
import { layoutSchematic, type Point, type SchematicNet } from './layout';
import { hasSymbol, SYMBOLS, symbolFor } from './symbols';

/** #82: the automatic Schematic layout. */

/** 9 V → 470 Ω → LED → −, with a toggle switch in series and a pot as a divider. */
const ledCircuit = () =>
  circuit({
    boards: [breadboardAt()],
    components: [
      onBench('battery', 'battery', { voltage: 9 }),
      onBoard('resistor', 'resistor', { 1: 'a10', 2: 'a14' }, { resistance: 470 }),
      onBoard('toggle', 'toggle-switch', { 1: 'd14', 2: 'd16' }, { on: true }),
      onBoard('led', 'led', { anode: 'b16', cathode: 'b17' }, { colour: 'red' }),
      onBoard(
        'pot',
        'potentiometer',
        { 1: 'a30', wiper: 'a31', 2: 'a32' },
        { resistance: 10_000, wiper: 0.5 },
      ),
    ],
    wires: [
      wire('w1', pin('battery', 'positive'), hole('e10')),
      wire('w2', hole('e17'), pin('battery', 'negative')),
      wire('w3', hole('c10'), hole('c30')),
      wire('w4', hole('c32'), hole('c17')),
    ],
  });

/** An op-amp buffer with a function generator and a transistor: many-pin symbols. */
const opAmpCircuit = () =>
  circuit({
    boards: [breadboardAt()],
    components: [
      onBench('fg', 'function-generator', {
        waveform: 'sine',
        frequency: 50,
        amplitude: 1,
        offset: 2,
      }),
      onBench('supply', 'dc-supply', { voltage: 9, currentLimit: 1 }),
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
      onBench('gnd', 'ground', {}),
    ],
    wires: [
      wire('w1', pin('fg', 'positive'), hole('a22')),
      wire('w2', pin('fg', 'negative'), pin('gnd', 'gnd')),
      wire('w3', pin('supply', 'positive'), hole('j21')),
      wire('w4', pin('supply', 'negative'), hole('a23')),
      wire('w5', hole('a21'), hole('g22')),
      wire('w20', hole('a55'), hole('i26')),
      wire('w21', hole('a61'), hole('j21')),
      wire('w22', hole('j55'), hole('b23')),
      wire('w6', hole('h26'), hole('c41')),
      wire('w7', hole('c40'), pin('gnd', 'gnd')),
      wire('w8', hole('c42'), hole('h21')),
      wire('w9', pin('supply', 'negative'), pin('gnd', 'gnd')),
    ],
  });

const key = (p: Point) => `${p.x},${p.y}`;

/** Whether a net's lines form one connected drawing that reaches each of its Pins. */
function connected(net: SchematicNet, pinPoints: readonly Point[]): boolean {
  const parent = new Map<string, string>();
  const find = (k: string): string => {
    const p = parent.get(k) ?? k;
    if (p === k) return k;
    const root = find(p);
    parent.set(k, root);
    return root;
  };
  const union = (a: string, b: string) => parent.set(find(a), find(b));
  const points = new Set<string>();
  for (const s of net.segments) {
    points.add(key(s.from));
    points.add(key(s.to));
    union(key(s.from), key(s.to));
  }
  // A point lying on a segment (a T-junction) joins it.
  for (const s of net.segments)
    for (const k of points) {
      const [x, y] = k.split(',').map(Number) as [number, number];
      const onX = Math.min(s.from.x, s.to.x) <= x && x <= Math.max(s.from.x, s.to.x);
      const onY = Math.min(s.from.y, s.to.y) <= y && y <= Math.max(s.from.y, s.to.y);
      if (onX && onY) union(k, key(s.from));
    }
  for (const p of pinPoints) {
    if (net.segments.length === 0) return pinPoints.length === 1;
    if (!points.has(key(p))) return false;
  }
  const roots = new Set([...points].map(find));
  return roots.size === 1;
}

describe('Schematic layout (#82)', () => {
  for (const [name, make] of [
    ['LED circuit', ledCircuit],
    ['op-amp circuit', opAmpCircuit],
  ] as const) {
    it(`is deterministic for the ${name}, whatever order the Circuit lists things in`, () => {
      const a = layoutSchematic(make(), builtInDefinitions);
      const b = layoutSchematic(make(), builtInDefinitions);
      expect(b).toEqual(a);
      const c = make();
      const shuffled: Circuit = {
        ...c,
        components: [...c.components].reverse(),
        wires: [...c.wires].reverse(),
      };
      expect(layoutSchematic(shuffled, builtInDefinitions)).toEqual(a);
    });

    it(`draws every net of the ${name} exactly once, connected to all its Pins`, () => {
      const c = make();
      const netlist = deriveNetlist(c, builtInDefinitions);
      const layout = layoutSchematic(c, builtInDefinitions);
      const withPins = netlist.nets.filter((n) => n.pins.length > 0);
      expect(layout.nets.map((n) => n.id)).toEqual(withPins.map((n) => n.id));
      expect(new Set(layout.nets.map((n) => n.id)).size).toBe(layout.nets.length);
      for (const net of withPins) {
        const drawn = layout.nets.find((n) => n.id === net.id)!;
        expect(drawn.pins).toEqual(net.pins.map((p) => `${p.componentId}:${p.pinId}`).sort());
        // Each Pin belongs to one net only.
        for (const other of layout.nets)
          if (other !== drawn) for (const p of drawn.pins) expect(other.pins).not.toContain(p);
        const points = net.pins.map(
          (p) => layout.symbols.find((s) => s.componentId === p.componentId)!.pins[p.pinId]!,
        );
        expect(connected(drawn, points), net.id).toBe(true);
      }
      // Every Component has its symbol.
      expect(layout.symbols.map((s) => s.componentId).sort()).toEqual(
        c.components.map((x) => x.id).sort(),
      );
    });
  }

  it('starts from the power source and numbers designators in layout order', () => {
    const layout = layoutSchematic(ledCircuit(), builtInDefinitions);
    expect(layout.symbols.map((s) => s.designator)).toEqual(['BT1', 'RV1', 'R1', 'LED1', 'SW1']);
    const op = layoutSchematic(opAmpCircuit(), builtInDefinitions);
    expect(op.symbols[0]!.componentId).toBe('fg');
    expect(op.symbols.at(-1)!.designator).toBe('GND');
  });

  it('moving a resistor leg to another Hole changes its connections', () => {
    const before = ledCircuit();
    const moved: Circuit = {
      ...before,
      components: before.components.map((c) =>
        c.id === 'resistor' && c.placement.type === 'board'
          ? {
              ...c,
              placement: {
                ...c.placement,
                pins: { ...c.placement.pins, 2: { type: 'hole', holeId: 'a12' } },
              },
            }
          : c,
      ),
    };
    const netOf = (layout: ReturnType<typeof layoutSchematic>, p: string) =>
      layout.nets.find((n) => n.pins.includes(p))?.pins;
    const a = layoutSchematic(before, builtInDefinitions);
    const b = layoutSchematic(moved, builtInDefinitions);
    expect(netOf(a, 'resistor:2')).toContain('toggle:1');
    expect(netOf(b, 'resistor:2')).toEqual(['resistor:2']);
  });
});

describe('Schematic symbols (#82)', () => {
  it('every built-in Component has a symbol with all of its Pins', () => {
    for (const definition of builtInComponents) {
      expect(hasSymbol(definition.id), definition.id).toBe(true);
      const shape = symbolFor(definition.id, definition.pins);
      expect(Object.keys(shape.pins).sort(), definition.id).toEqual(
        definition.pins.map((p) => p.id).sort(),
      );
    }
  });

  it('every Pin leaves its symbol at the top or bottom edge, clear of the body', () => {
    for (const [kind, shape] of Object.entries(SYMBOLS))
      for (const [id, pin] of Object.entries(shape.pins)) {
        expect(Math.abs(pin.y), `${kind}.${id}`).toBe(shape.halfHeight);
        expect(pin.side, `${kind}.${id}`).toBe(pin.y < 0 ? 'top' : 'bottom');
        expect(Math.abs(pin.x), `${kind}.${id}`).toBeLessThanOrEqual(shape.halfWidth);
      }
  });

  it('an unknown Component gets a block symbol from its Pins', () => {
    expect(Object.keys(symbolFor('mystery', [{ id: 'a' }, { id: 'b' }, { id: 'c' }]).pins)).toEqual(
      ['a', 'b', 'c'],
    );
  });
});
