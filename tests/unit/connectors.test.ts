import { describe, expect, it } from 'vitest';

import type { Circuit } from '../../src/model/circuit';
import { applyCommand, CommandError, occupiedSeats } from '../../src/model/commands/commands';
import {
  builtInDefinitions as definitions,
  connectorComponents,
} from '../../src/model/definitions';
import { deriveNetlist, pinKey } from '../../src/model/netlist/deriveNetlist';
import { hasSymbol, SYMBOL_FOR, symbolFor } from '../../src/model/schematic/symbols';
import {
  breadboardAt,
  circuit,
  hole,
  onBench,
  onBoard,
  pin,
  wire,
} from '../../src/model/testing/builders';
import { runCircuit } from '../../src/sim/testing/run-circuit';

/**
 * Connectors (#290): each joins Nets with no behaviour of its own; a
 * crocodile clip grips any Pin, lead or Hole; a chip sits in an IC socket;
 * the power connectors bring in an off-Bench supply and are rated.
 */

const netOf = (c: Circuit, componentId: string, pinId: string) =>
  deriveNetlist(c, definitions).pinNet.get(pinKey(componentId, pinId));

/** An LED with a 470 Ω resistor between columns 20 and 30, fed from `plus` and `minus` Holes. */
function ledLoad(plus: string, minus: string) {
  return {
    components: [
      onBoard('r', 'resistor', { '1': 'a20', '2': 'a24' }, { resistance: 470 }),
      onBoard('led', 'led', { anode: 'b24', cathode: 'b26' }),
    ],
    wires: [wire('wp', hole(plus), hole('c20')), wire('wm', hole(minus), hole('c26'))],
  };
}

/** Current through the LED after a short Run, and the Faults. */
function run(c: Circuit) {
  const r = runCircuit(c);
  const samples = r.until(0.05);
  const last = samples.at(-1)!;
  const led = Object.entries(last.elements).find(([id]) => id.startsWith('led'))![1];
  return { current: led.current, faults: r.faults(), damaged: r.damaged() };
}

describe('connector definitions (#290)', () => {
  it('all nine are in the Connectors drawer group, with a schematic designator', () => {
    expect(connectorComponents.map((d) => d.id)).toEqual([
      'screw-terminal-2',
      'screw-terminal-3',
      'dc-barrel-jack',
      'usb-c-breakout',
      'battery-snap-9v',
      'dip-ic-socket',
      'crocodile-clip-leads',
      'jst-xh-leads',
      'banana-sockets',
    ]);
    for (const d of connectorComponents) {
      expect(d.group).toBe('connectors');
      expect(definitions.component(d.id)).toBe(d);
      expect(hasSymbol(d.id), d.id).toBe(true);
      const symbol = symbolFor(d.id, d.pins);
      for (const p of d.pins) expect(symbol.pins[p.id], `${d.id} ${p.id}`).toBeDefined();
    }
    expect(SYMBOL_FOR['battery-snap-9v']).toBe('battery');
  });

  it('terminal blocks sit at 5.08 mm pitch, two and three ways', () => {
    const ways = (id: string) => definitions.requireComponent(id).pins.map((p) => p.offset.x);
    expect(ways('screw-terminal-2')).toEqual([0, 2]);
    expect(ways('screw-terminal-3')).toEqual([0, 2, 4]);
  });

  it('a DIP socket has 16 contacts in the DIP order, pin 1 opposite pin 16', () => {
    const socket = definitions.requireComponent('dip-ic-socket');
    expect(socket.pins).toHaveLength(16);
    expect(socket.pins[0]!.offset).toEqual({ x: 0, z: 0 });
    expect(socket.pins[15]!.offset).toEqual({ x: 0, z: -3 });
    expect(socket.pins[8]!.offset).toEqual({ x: 7, z: -3 });
  });
});

describe('connectors only join Nets (#290)', () => {
  it('[unit] a screw terminal passes a Wire through to the Board: same Net either side', () => {
    const c = circuit({
      boards: [breadboardAt()],
      components: [onBoard('t', 'screw-terminal-2', { '1': 'e5', '2': 'e7' })],
      wires: [wire('w', pin('t', '1'), hole('j40'))],
    });
    const netlist = deriveNetlist(c, definitions);
    expect(netOf(c, 't', '1')).toBe(netlist.netOf.get('hole:bb:a5'));
    expect(netOf(c, 't', '1')).toBe(netlist.netOf.get('hole:bb:j40'));
    expect(netOf(c, 't', '1')).not.toBe(netOf(c, 't', '2'));
  });

  it('JST-XH leads join each lead to its header Pin, and banana sockets each join one Net', () => {
    const c = circuit({
      boards: [breadboardAt()],
      components: [
        onBoard('jst', 'jst-xh-leads', { '1': 'e1', '2': 'e2', lead1: 'i1', lead2: 'i2' }),
        onBoard('b', 'banana-sockets', { red: 'a30', black: 'a38' }),
      ],
    });
    expect(netOf(c, 'jst', '1')).toBe(netOf(c, 'jst', 'lead1'));
    expect(netOf(c, 'jst', '2')).toBe(netOf(c, 'jst', 'lead2'));
    expect(netOf(c, 'jst', '1')).not.toBe(netOf(c, 'jst', '2'));
    expect(netOf(c, 'b', 'red')).not.toBe(netOf(c, 'b', 'black'));
  });

  it('[unit] a crocodile clip lead joins whatever its two clips grip: a Pin and a lead in a Hole', () => {
    const c = circuit({
      boards: [breadboardAt()],
      components: [
        onBench('croc', 'crocodile-clip-leads'),
        onBench('bat', 'battery'),
        onBoard('r', 'resistor', { '1': 'a20', '2': 'a24' }),
      ],
      wires: [
        wire('w1', pin('croc', 'end1'), pin('bat', 'positive')),
        wire('w2', pin('croc', 'end2'), pin('r', '1')),
      ],
    });
    expect(netOf(c, 'bat', 'positive')).toBe(netOf(c, 'r', '1'));
  });

  it('a crocodile clip grips one thing: a second Wire on the same clip is refused', () => {
    const c = circuit({
      boards: [breadboardAt()],
      components: [onBench('croc', 'crocodile-clip-leads')],
      wires: [wire('w1', pin('croc', 'end1'), hole('a1'))],
    });
    expect(() =>
      applyCommand(c, { type: 'addWire', wire: wire('w2', pin('croc', 'end1'), hole('a5')) }),
    ).toThrow(CommandError);
    expect(() =>
      applyCommand(c, { type: 'addWire', wire: wire('w2', pin('croc', 'end2'), hole('a5')) }),
    ).not.toThrow();
  });
});

describe('a chip sits in a DIP IC socket (#290)', () => {
  const socket = onBoard(
    's',
    'dip-ic-socket',
    Object.fromEntries(
      Array.from({ length: 16 }, (_, i) => {
        const n = i + 1;
        return [String(n), n <= 8 ? `e${10 + i}` : `f${10 + 16 - n}`];
      }),
    ),
  );

  it('[unit] a 555 can go in the socket’s Holes, and its Pins join the socket’s contacts', () => {
    const c = circuit({ boards: [breadboardAt()], components: [socket] });
    const holes: Record<string, string> = {};
    for (let n = 1; n <= 8; n += 1) holes[String(n)] = n <= 4 ? `e${9 + n}` : `f${10 + 8 - n}`;
    const chip = applyCommand(c, {
      type: 'placeComponent',
      componentId: 'u',
      definitionId: 'timer-555',
      placement: {
        type: 'board',
        boardId: 'bb',
        pins: Object.fromEntries(
          Object.entries(holes).map(([p, h]) => [p, { type: 'hole' as const, holeId: h }]),
        ),
      },
      rotation: 0,
      settings: {},
    }).circuit;
    expect(netOf(chip, 'u', '1')).toBe(netOf(chip, 's', '1'));
    expect(netOf(chip, 'u', '8')).toBe(netOf(chip, 's', '16'));
    // The socket's contacts are not taken for a chip, but a second chip is refused.
    expect(occupiedSeats(c, 'bb').has('Hole e10')).toBe(false);
    expect(occupiedSeats(chip, 'bb').has('Hole e10')).toBe(true);
    expect(() =>
      applyCommand(chip, {
        type: 'placeComponent',
        componentId: 'r',
        definitionId: 'resistor',
        placement: {
          type: 'board',
          boardId: 'bb',
          pins: { '1': { type: 'hole', holeId: 'e10' }, '2': { type: 'hole', holeId: 'e30' } },
        },
        rotation: 0,
        settings: {},
      }),
    ).toThrow(CommandError);
  });
});

describe('the power connectors (#290)', () => {
  it('[unit] a DC barrel jack with a 9 V centre-positive adapter lights an LED', () => {
    const c = circuit({
      boards: [breadboardAt()],
      components: [
        onBoard('jack', 'dc-barrel-jack', { tip: 'c1', sleeve: 'c3', switch: 'a2' }),
        ...ledLoad('e1', 'e3').components,
      ],
      wires: ledLoad('e1', 'e3').wires,
    });
    const ok = run(c);
    expect(ok.current).toBeGreaterThan(0.01);
    expect(ok.faults).toEqual([]);
  });

  it('[unit] a centre-negative adapter feeds it backwards: the LED stays dark', () => {
    const c = circuit({
      boards: [breadboardAt()],
      components: [
        onBoard(
          'jack',
          'dc-barrel-jack',
          { tip: 'c1', sleeve: 'c3', switch: 'a2' },
          { polarity: 'centre-negative' },
        ),
        ...ledLoad('e1', 'e3').components,
      ],
      wires: ledLoad('e1', 'e3').wires,
    });
    expect(Math.abs(run(c).current)).toBeLessThan(1e-4);
  });

  it('[unit] a short across the jack is over its 2 A rating: a Fault', () => {
    const c = circuit({
      boards: [breadboardAt()],
      components: [onBoard('jack', 'dc-barrel-jack', { tip: 'c1', sleeve: 'c3', switch: 'a2' })],
      wires: [wire('short', hole('e1'), hole('e3'))],
    });
    const r = runCircuit(c);
    r.until(0.05);
    expect(r.faults().some((f) => f.components.includes('jack'))).toBe(true);
  });

  it('[unit] a USB-C breakout gives 5 V with the cable in and nothing without it', () => {
    const base = (cable: boolean) =>
      circuit({
        boards: [breadboardAt()],
        components: [
          onBoard(
            'usb',
            'usb-c-breakout',
            { vbus: 'a1', gnd: 'a2', cc1: 'a3', cc2: 'a4', dp: 'a5', dm: 'a6' },
            { cable },
          ),
          ...ledLoad('e1', 'e2').components,
        ],
        wires: ledLoad('e1', 'e2').wires,
      });
    expect(run(base(true)).current).toBeGreaterThan(0.003);
    expect(Math.abs(run(base(false)).current)).toBeLessThan(1e-4);
  });

  it('[unit] a 9 V battery snap powers the LED only with its battery clipped on', () => {
    const base = (battery: boolean) =>
      circuit({
        boards: [breadboardAt()],
        components: [
          onBoard('snap', 'battery-snap-9v', { positive: 'tp1', negative: 'tn1' }, { battery }),
          ...ledLoad('tp5', 'tn5').components,
        ],
        wires: ledLoad('tp5', 'tn5').wires,
      });
    expect(run(base(true)).current).toBeGreaterThan(0.01);
    expect(Math.abs(run(base(false)).current)).toBeLessThan(1e-4);
  });
});
