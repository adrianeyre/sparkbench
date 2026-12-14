import { describe, expect, it } from 'vitest';
import {
  andGate,
  nandGate,
  norGate,
  notGate,
  orGate,
  xorGate,
  type ComponentDefinition,
  type Waveform,
} from '../model';
import { C, R, V } from './testing/elements';
import { partsNetlist } from './testing/parts';
import { TransientSimulation } from './transient';

const VCC = 5;
const supply = () => V('Vcc', 'vcc', '0', VCC);

/** Gate 1 of a quad 2-input IC (74HC08 pinout: 1A=1, 1B=2, 1Y=3), inputs driven by ideal sources. */
function quadGate(definition: ComponentDefinition, a: boolean, b: boolean) {
  const yPin = definition.id === 'nor-gate' ? '1' : '3';
  const aPin = definition.id === 'nor-gate' ? '2' : '1';
  const bPin = definition.id === 'nor-gate' ? '3' : '2';
  return {
    netlist: partsNetlist(
      [
        {
          id: 'U1',
          definition,
          pins: { [aPin]: 'a', [bPin]: 'b', [yPin]: 'y', '7': '0', '14': 'vcc' },
        },
      ],
      [
        supply(),
        V('Va', 'a', '0', a ? VCC : 0),
        V('Vb', 'b', '0', b ? VCC : 0),
        R('Rload', 'y', '0', 10e3),
      ],
    ),
  };
}

const outputHigh = (netlist: ReturnType<typeof quadGate>['netlist']) => {
  const sim = new TransientSimulation(netlist, { sampleInterval: 1e-6 });
  sim.advance(5e-6);
  expect(sim.result.status).toBe('ok');
  const y = sim.values().nodeVoltages['y']!;
  // A logic level, well clear of the middle.
  expect(y < 0.5 || y > 4.5, `y = ${y} V`).toBe(true);
  return y > 2.5;
};

describe('logic gates (#67)', () => {
  const table: [string, ComponentDefinition, (a: boolean, b: boolean) => boolean][] = [
    ['AND', andGate, (a, b) => a && b],
    ['OR', orGate, (a, b) => a || b],
    ['NAND', nandGate, (a, b) => !(a && b)],
    ['NOR', norGate, (a, b) => !(a || b)],
    ['XOR', xorGate, (a, b) => a !== b],
  ];
  for (const [name, definition, expected] of table) {
    it(`${name} truth table, driven by ideal sources`, () => {
      for (const a of [false, true])
        for (const b of [false, true])
          expect(outputHigh(quadGate(definition, a, b).netlist), `${name}(${a}, ${b})`).toBe(
            expected(a, b),
          );
    });
  }

  it('NOT truth table, driven by an ideal source', () => {
    for (const a of [false, true]) {
      const netlist = partsNetlist(
        [{ id: 'U1', definition: notGate, pins: { '1': 'a', '2': 'y', '7': '0', '14': 'vcc' } }],
        [supply(), V('Va', 'a', '0', a ? VCC : 0), R('Rload', 'y', '0', 10e3)],
      );
      expect(outputHigh({ ...netlist } as never), `NOT(${a})`).toBe(!a);
    }
  });

  it('an unpowered gate leaves its output floating', () => {
    const netlist = partsNetlist(
      [{ id: 'U1', definition: notGate, pins: { '1': 'a', '2': 'y' } }],
      [V('Va', 'a', '0', 0), R('Rpull', 'y', 'half', 1e3), V('Vhalf', 'half', '0', 2.5)],
    );
    const sim = new TransientSimulation(netlist, { sampleInterval: 1e-6 });
    sim.advance(5e-6);
    expect(sim.result.status).toBe('ok');
    // Nothing drives y, so the 1 kΩ pull to 2.5 V wins.
    expect(sim.values().nodeVoltages['y']).toBeCloseTo(2.5, 2);
  });

  it('hysteresis: an input slowly ramping through the threshold changes the output exactly once', () => {
    // A slow triangle ramp (0 → 5 V over 0.5 s) with 0.3 V of fast ripple on top: without
    // hysteresis the ripple would make the output chatter at every threshold crossing.
    const ramp: Waveform = { shape: 'triangle', frequency: 1, amplitude: 2.5, offset: 2.5 };
    const ripple: Waveform = { shape: 'sine', frequency: 200, amplitude: 0.3, offset: 0 };
    const netlist = partsNetlist(
      [{ id: 'U1', definition: notGate, pins: { '1': 'a', '2': 'y', '7': '0', '14': 'vcc' } }],
      [
        supply(),
        { ...V('Vramp', 'r', '0', 0), waveform: ramp },
        { ...V('Vripple', 'a', 'r', 0), waveform: ripple },
        R('Rload', 'y', '0', 10e3),
      ],
    );
    const sim = new TransientSimulation(netlist, { sampleInterval: 1e-3 });
    // Ramp up only (the triangle peaks at 0.5 s).
    sim.advance(0.45);
    const changes = sim.digitalEvents.filter((e) => e.signal === 'out:y' && e.time > 1e-6);
    expect(changes).toHaveLength(1);
    expect(changes[0]!.value).toBe('low');
    const inputs = sim.digitalEvents.filter((e) => e.signal === 'in:a');
    expect(inputs).toHaveLength(1);
  });

  it('event ordering is deterministic: the same circuit gives identical event logs (ADR-0003)', () => {
    const clock: Waveform = { shape: 'square', frequency: 1000, amplitude: 2.5, offset: 2.5 };
    const build = () =>
      partsNetlist(
        [
          {
            id: 'U1',
            definition: notGate,
            pins: { '1': 'clk', '2': 'n1', '3': 'n1', '4': 'n2', '7': '0', '14': 'vcc' },
          },
          {
            id: 'U2',
            definition: andGate,
            pins: { '1': 'clk', '2': 'n2', '3': 'y', '7': '0', '14': 'vcc' },
          },
        ],
        [
          supply(),
          { ...V('Vclk', 'clk', '0', 0, 50), waveform: clock },
          R('R1', 'y', 'c', 1e3),
          C('C1', 'c', '0', 1e-7),
        ],
      );
    const run = () => {
      const sim = new TransientSimulation(build(), { sampleInterval: 1e-4 });
      sim.advance(0.01);
      return sim.digitalEvents.map((e) => ({ ...e }));
    };
    const first = run();
    expect(first.length).toBeGreaterThan(40);
    expect(run()).toEqual(first);
  });
});

describe('a landing a whisker after the last one (#87)', () => {
  // A NOT gate's input left floating (held only by its 1 GΩ leak) next to a big
  // capacitor: a step of a picosecond makes C ÷ step so large that the Node
  // looked singular, and the Run stopped with "couldn't settle". A paced Run
  // asks for such landings when its wall-clock target rounds just past the
  // solver's time.
  const netlist = () =>
    partsNetlist(
      [{ id: 'U1', definition: notGate, pins: { '1': 'float', '2': 'y', '7': '0', '14': 'vcc' } }],
      [supply(), R('Rload', 'y', '0', 10e3), R('Rc', 'vcc', 'c', 1e3), C('C1', 'c', '0', 1000e-6)],
    );

  it.each([1e-10, 1e-12, 1e-14])('carries on after a landing %s s ahead', (gap) => {
    const sim = new TransientSimulation(netlist());
    sim.advance(0.5);
    sim.landOn(sim.time + gap);
    sim.advance(sim.time + gap);
    sim.landOn(0.6);
    sim.advance(0.6);
    expect(sim.result.status).toBe('ok');
    expect(sim.time).toBe(0.6);
  });
});
