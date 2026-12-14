import { describe, expect, it } from 'vitest';
import type { Component, Wire } from '../circuit';
import {
  breadboard,
  builtInDefinitions,
  BREADBOARD_COLUMNS,
  createRegistry,
  type ComponentDefinition,
} from '../definitions';
import { breadboardAt, circuit, hole, onBench, onBoard, pin, wire } from '../testing/builders';
import { deriveNetlist, pinKey } from './deriveNetlist';

const defs = builtInDefinitions;
const netOfPin = (netlist: ReturnType<typeof deriveNetlist>, componentId: string, pinId: string) =>
  netlist.pinNet.get(pinKey(componentId, pinId));

describe('deriveNetlist', () => {
  it('puts two resistors in the same 5-Hole strip in one Net, and adjacent strips in different Nets', () => {
    const sameStrip = circuit({
      boards: [breadboardAt()],
      components: [
        onBoard('r1', 'resistor', { '1': 'a1', '2': 'a10' }),
        onBoard('r2', 'resistor', { '1': 'e10', '2': 'e20' }),
      ],
    });
    const same = deriveNetlist(sameStrip, defs);
    expect(netOfPin(same, 'r1', '2')).toBe(netOfPin(same, 'r2', '1'));

    const adjacent = circuit({
      boards: [breadboardAt()],
      components: [
        onBoard('r1', 'resistor', { '1': 'a1', '2': 'a10' }),
        onBoard('r2', 'resistor', { '1': 'e11', '2': 'e20' }),
      ],
    });
    const apart = deriveNetlist(adjacent, defs);
    expect(netOfPin(apart, 'r1', '2')).not.toBe(netOfPin(apart, 'r2', '1'));
  });

  it('never joins Holes across the centre gap', () => {
    const c = circuit({
      boards: [breadboardAt()],
      components: [
        onBoard('r1', 'resistor', { '1': 'e5', '2': 'e9' }),
        onBoard('r2', 'resistor', { '1': 'f5', '2': 'f9' }),
      ],
    });
    const netlist = deriveNetlist(c, defs);
    expect(netOfPin(netlist, 'r1', '1')).not.toBe(netOfPin(netlist, 'r2', '1'));
  });

  it('merges the Nets of two Holes joined by a Wire', () => {
    const components = [
      onBoard('r1', 'resistor', { '1': 'a1', '2': 'a10' }),
      onBoard('r2', 'resistor', { '1': 'a20', '2': 'a30' }),
    ];
    const unwired = deriveNetlist(circuit({ boards: [breadboardAt()], components }), defs);
    expect(netOfPin(unwired, 'r1', '2')).not.toBe(netOfPin(unwired, 'r2', '1'));

    const wired = deriveNetlist(
      circuit({
        boards: [breadboardAt()],
        components,
        wires: [wire('w1', hole('c10'), hole('d20'))],
      }),
      defs,
    );
    expect(netOfPin(wired, 'r1', '2')).toBe(netOfPin(wired, 'r2', '1'));
    expect(wired.netOf.get('hole:bb:e10')).toBe(wired.netOf.get('hole:bb:a20'));
  });

  it('a Wire straight to a Pin joins it to that Net', () => {
    const c = circuit({
      boards: [breadboardAt()],
      components: [onBench('bat', 'battery'), onBoard('r1', 'resistor', { '1': 'a1', '2': 'a5' })],
      wires: [wire('w1', pin('bat', 'positive'), hole('b1'))],
    });
    const netlist = deriveNetlist(c, defs);
    expect(netOfPin(netlist, 'bat', 'positive')).toBe(netOfPin(netlist, 'r1', '1'));
  });

  it('changes Net membership when a Pin moves one Hole along to the next strip', () => {
    const fixed = onBoard('r2', 'resistor', { '1': 'a10', '2': 'a20' });
    const before = deriveNetlist(
      circuit({
        boards: [breadboardAt()],
        components: [onBoard('r1', 'resistor', { '1': 'a1', '2': 'b10' }), fixed],
      }),
      defs,
    );
    expect(netOfPin(before, 'r1', '2')).toBe(netOfPin(before, 'r2', '1'));

    const after = deriveNetlist(
      circuit({
        boards: [breadboardAt()],
        components: [onBoard('r1', 'resistor', { '1': 'a1', '2': 'b11' }), fixed],
      }),
      defs,
    );
    expect(netOfPin(after, 'r1', '2')).not.toBe(netOfPin(after, 'r2', '1'));
    expect(after.netOf.get('hole:bb:a11')).toBe(netOfPin(after, 'r1', '2'));
  });

  it('joins Pins shorted inside a Component (e.g. a four-leg push button)', () => {
    const button: ComponentDefinition = {
      id: 'four-leg-button',
      nameKey: 'test',
      descriptionKey: 'test',
      category: 'switch',
      group: 'switches',
      geometry: { kind: 'pushButton' },
      pins: ['a1', 'a2', 'b1', 'b2'].map((id) => ({
        id,
        name: id,
        nameKey: 'pin.lead1',
        offset: { x: 0, z: 0 },
      })),
      settings: {},
      electrical: [
        { id: 's', kind: 'switch', terminals: ['a1', 'b1'], closed: 0, stimulus: 'pressed' },
      ],
      internalShorts: [
        ['a1', 'a2'],
        ['b1', 'b2'],
      ],
    };
    const registry = createRegistry([button], [breadboard]);
    const c = circuit({
      boards: [breadboardAt()],
      components: [
        {
          id: 'pb',
          definitionId: 'four-leg-button',
          rotation: 0,
          settings: {},
          placement: {
            type: 'board',
            boardId: 'bb',
            pins: {
              a1: { type: 'hole', holeId: 'e10' },
              a2: { type: 'hole', holeId: 'e12' },
              b1: { type: 'hole', holeId: 'f10' },
              b2: { type: 'hole', holeId: 'f12' },
            },
          },
        },
      ],
    });
    const netlist = deriveNetlist(c, registry);
    expect(netOfPin(netlist, 'pb', 'a1')).toBe(netOfPin(netlist, 'pb', 'a2'));
    expect(netlist.netOf.get('hole:bb:a10')).toBe(netlist.netOf.get('hole:bb:a12'));
    expect(netOfPin(netlist, 'pb', 'a1')).not.toBe(netOfPin(netlist, 'pb', 'b1'));
  });

  it('gives stable Net ids: equal Circuits give identical ids', () => {
    const build = () =>
      circuit({
        boards: [breadboardAt()],
        components: [
          onBoard('r1', 'resistor', { '1': 'a1', '2': 'a10' }),
          onBench('bat', 'battery'),
        ],
        wires: [
          wire('w1', pin('bat', 'positive'), hole('tp1')),
          wire('w2', hole('tp5'), hole('c1')),
        ],
      });
    const first = deriveNetlist(build(), defs);
    const second = deriveNetlist(build(), defs);
    expect(second.nets.map((n) => n.id)).toEqual(first.nets.map((n) => n.id));
    expect([...second.pinNet]).toEqual([...first.pinNet]);
    expect(netOfPin(first, 'bat', 'positive')).toBe('net:hole:bb:a1');
  });

  it('memoises by Circuit identity', () => {
    const c = circuit({ boards: [breadboardAt()] });
    expect(deriveNetlist(c, defs)).toBe(deriveNetlist(c, defs));
  });

  it('yields one Net per strip on an empty breadboard', () => {
    const netlist = deriveNetlist(circuit({ boards: [breadboardAt()] }), defs);
    expect(netlist.nets).toHaveLength(BREADBOARD_COLUMNS * 2 + 4);
    expect(netlist.floatingNets).toEqual([]);
  });

  it('reports unconnected Pins and floating Nets', () => {
    const c = circuit({
      boards: [breadboardAt()],
      components: [
        onBench('loose', 'resistor'),
        onBoard('half', 'resistor', { '1': 'a1' }),
        onBench('bat', 'battery'),
      ],
      wires: [wire('w1', pin('bat', 'positive'), hole('b1'))],
    });
    const netlist = deriveNetlist(c, defs);
    expect(netlist.unconnectedPins).toEqual([
      { type: 'pin', componentId: 'loose', pinId: '1' },
      { type: 'pin', componentId: 'loose', pinId: '2' },
      { type: 'pin', componentId: 'half', pinId: '2' },
      { type: 'pin', componentId: 'bat', pinId: 'negative' },
    ]);
    expect(netlist.floatingNets).toEqual([
      'net:pin:bat:negative',
      'net:pin:half:2',
      'net:pin:loose:1',
      'net:pin:loose:2',
    ]);
  });

  it('derives a 200-Component, 400-Wire Circuit in under 5 ms', () => {
    // Four breadboards, 50 resistors on each, and 400 Wires between strips.
    const boards = [0, 1, 2, 3].map((i) => breadboardAt(`bb${i}`));
    const components: Component[] = [];
    const wires: Wire[] = [];
    for (let b = 0; b < 4; b += 1) {
      for (let i = 0; i < 50; i += 1) {
        const column = (i % 60) + 1;
        components.push(
          onBoard(
            `r${b}-${i}`,
            'resistor',
            { a: `${i % 2 ? 'a' : 'f'}${column}`, b: `${i % 2 ? 'b' : 'g'}${column + 3}` },
            {},
            `bb${b}`,
          ),
        );
      }
      for (let i = 0; i < 100; i += 1) {
        const from = hole(`c${(i % 63) + 1}`, `bb${b}`);
        const to = hole(`h${((i * 7) % 63) + 1}`, `bb${(b + 1) % 4}`);
        wires.push(wire(`w${b}-${i}`, from, to));
      }
    }
    const big = () => circuit({ boards, components, wires });
    expect(components).toHaveLength(200);
    expect(wires).toHaveLength(400);

    for (let i = 0; i < 5; i += 1) deriveNetlist(big(), defs); // Warm up the JIT.
    const runs: number[] = [];
    for (let i = 0; i < 60; i += 1) {
      const c = big(); // A new Circuit object each time, so memoisation can't help.
      const start = performance.now();
      deriveNetlist(c, defs);
      runs.push(performance.now() - start);
    }
    // Budget is 5 ms; a run is typically ~1 ms locally. The fastest of the runs is what
    // deriveNetlist itself costs: in CI other test workers share the machine, and that
    // can only add time, which pushed even the median past 5 ms (and, over 15 runs, once
    // the fastest too). Sixty runs, a few milliseconds each, give a quiet moment.
    const fastest = Math.min(...runs);
    expect(fastest).toBeLessThan(5);
  });
});
