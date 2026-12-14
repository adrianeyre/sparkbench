import { describe, expect, it } from 'vitest';
import {
  binaryCounter393,
  COUNTER_393_PINOUT,
  dFlipFlop,
  jkFlipFlop,
  timer555,
  type Waveform,
} from '../model';
import { C, R, V } from './testing/elements';
import { partsNetlist } from './testing/parts';
import { TransientSimulation } from './transient';

const VCC = 5;
const supply = () => V('Vcc', 'vcc', '0', VCC);
const high = (sim: TransientSimulation, node: string) => sim.values().nodeVoltages[node]! > VCC / 2;

describe('D flip-flop (#68)', () => {
  it('latches D on the rising clock edge only', () => {
    // 74HC74 half 1: CLR=1, D=2, CLK=3, PRE=4, Q=5, Q̄=6.
    const sim = new TransientSimulation(
      partsNetlist(
        [
          {
            id: 'U1',
            definition: dFlipFlop,
            pins: { '2': 'd', '3': 'clk', '5': 'q', '6': 'qn', '7': '0', '14': 'vcc' },
          },
        ],
        [supply(), V('Vd', 'd', '0', 0), V('Vclk', 'clk', '0', 0), R('Rq', 'q', '0', 10e3)],
      ),
      { sampleInterval: 1e-6 },
    );
    const set = (id: string, node: string, volts: number, at: number) =>
      sim.schedule(at, { type: 'replaceElements', elements: [V(id, node, '0', volts)] });
    sim.advance(10e-6);
    expect(high(sim, 'q')).toBe(false);
    expect(high(sim, 'qn')).toBe(true);
    // D goes high with the clock low: nothing happens.
    set('Vd', 'd', VCC, 20e-6);
    sim.advance(40e-6);
    expect(high(sim, 'q')).toBe(false);
    // Rising edge: Q takes D.
    set('Vclk', 'clk', VCC, 50e-6);
    sim.advance(60e-6);
    expect(high(sim, 'q')).toBe(true);
    // D changes while the clock is high: Q holds.
    set('Vd', 'd', 0, 70e-6);
    sim.advance(80e-6);
    expect(high(sim, 'q')).toBe(true);
    // Falling edge: Q still holds.
    set('Vclk', 'clk', 0, 90e-6);
    sim.advance(100e-6);
    expect(high(sim, 'q')).toBe(true);
    // Next rising edge latches the new D (low).
    set('Vclk', 'clk', VCC, 110e-6);
    sim.advance(120e-6);
    expect(high(sim, 'q')).toBe(false);
    expect(high(sim, 'qn')).toBe(true);
  });

  it('active-low clear and preset override the clock', () => {
    const sim = new TransientSimulation(
      partsNetlist(
        [
          {
            id: 'U1',
            definition: dFlipFlop,
            pins: { '1': 'clr', '4': 'pre', '5': 'q', '7': '0', '14': 'vcc' },
          },
        ],
        [supply(), V('Vpre', 'pre', '0', 0), V('Vclr', 'clr', '0', VCC)],
      ),
      { sampleInterval: 1e-6 },
    );
    sim.advance(5e-6);
    expect(high(sim, 'q')).toBe(true);
    sim.schedule(10e-6, {
      type: 'replaceElements',
      elements: [V('Vpre', 'pre', '0', VCC), V('Vclr', 'clr', '0', 0)],
    });
    sim.advance(15e-6);
    expect(high(sim, 'q')).toBe(false);
  });
});

describe('JK flip-flop (#68)', () => {
  it('toggles on each falling clock edge with J = K = 1', () => {
    // 74HC112 half 1: CLK=1, K=2, J=3, Q=5. J and K tied high.
    const clock: Waveform = { shape: 'square', frequency: 1000, amplitude: 2.5, offset: 2.5 };
    const sim = new TransientSimulation(
      partsNetlist(
        [
          {
            id: 'U1',
            definition: jkFlipFlop,
            pins: { '1': 'clk', '2': 'vcc', '3': 'vcc', '5': 'q', '8': '0', '16': 'vcc' },
          },
        ],
        [supply(), { ...V('Vclk', 'clk', '0', 0), waveform: clock }],
      ),
      { sampleInterval: 1e-4 },
    );
    const qs: boolean[] = [];
    for (let k = 0; k < 4; k += 1) {
      sim.advance(0.00075 + k * 1e-3); // Clock low, after the falling edge at k + 0.5 ms.
      qs.push(high(sim, 'q'));
    }
    expect(qs).toEqual([true, false, true, false]);
  });
});

describe('74HC393 binary counter (#68)', () => {
  it('Pinout in the Component definition matches the 74HC393 datasheet', () => {
    // Datasheet (Nexperia 74HC393, DIP-14): pin number → name.
    const datasheet: Record<number, string> = {
      1: '1CP̄',
      2: '1MR',
      3: '1Q0',
      4: '1Q1',
      5: '1Q2',
      6: '1Q3',
      7: 'GND',
      8: '2Q3',
      9: '2Q2',
      10: '2Q1',
      11: '2Q0',
      12: '2MR',
      13: '2CP̄',
      14: 'VCC',
    };
    expect(binaryCounter393.pins.map((p) => [Number(p.id), p.name])).toEqual(
      Object.entries(datasheet).map(([n, name]) => [Number(n), name]),
    );
    expect(COUNTER_393_PINOUT).toHaveLength(14);
    // And the electrical model uses those Pins for those signals.
    const [first, second] = binaryCounter393.electrical;
    expect(first).toMatchObject({
      inputs: { clk: { terminal: '1' }, mr: { terminal: '2' } },
      outputs: {
        q0: { terminal: '3' },
        q1: { terminal: '4' },
        q2: { terminal: '5' },
        q3: { terminal: '6' },
      },
      power: { vcc: '14', gnd: '7' },
    });
    expect(second).toMatchObject({
      inputs: { clk: { terminal: '13' }, mr: { terminal: '12' } },
      outputs: {
        q0: { terminal: '11' },
        q1: { terminal: '10' },
        q2: { terminal: '9' },
        q3: { terminal: '8' },
      },
    });
    // Pin 1 is at the anchor; Pins 8–14 come back along the far row.
    expect(binaryCounter393.pins[0]!.offset).toEqual({ x: 0, z: 0 });
    expect(binaryCounter393.pins[7]!.offset).toEqual({ x: 6, z: -3 });
    expect(binaryCounter393.pins[13]!.offset).toEqual({ x: 0, z: -3 });
  });

  const counter = (mr: number) => {
    const clock: Waveform = { shape: 'square', frequency: 1000, amplitude: 2.5, offset: 2.5 };
    return new TransientSimulation(
      partsNetlist(
        [
          {
            id: 'U1',
            definition: binaryCounter393,
            pins: {
              '1': 'cp',
              '2': 'mr',
              '3': 'q0',
              '4': 'q1',
              '5': 'q2',
              '6': 'q3',
              '7': '0',
              '14': 'vcc',
            },
          },
        ],
        [supply(), { ...V('Vclk', 'cp', '0', 0), waveform: clock }, V('Vmr', 'mr', '0', mr)],
      ),
      { sampleInterval: 1e-4 },
    );
  };
  const value = (sim: TransientSimulation) =>
    [0, 1, 2, 3].reduce((n, bit) => n | ((high(sim, `q${bit}`) ? 1 : 0) << bit), 0);

  it('counts 0–15 on falling clock edges and wraps', () => {
    const sim = counter(0);
    sim.advance(0.0002);
    expect(value(sim)).toBe(0);
    const seen: number[] = [];
    // A falling edge at (k + 0.5) ms; read just before the next one.
    for (let k = 0; k < 18; k += 1) {
      sim.advance(0.0009 + k * 1e-3);
      seen.push(value(sim));
    }
    expect(seen).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 0, 1, 2]);
  });

  it('clear (MR high) resets to 0 and holds it there', () => {
    const sim = counter(0);
    sim.advance(0.0059);
    expect(value(sim)).toBe(6);
    sim.schedule(0.006, { type: 'replaceElements', elements: [V('Vmr', 'mr', '0', VCC)] });
    sim.advance(0.0063);
    expect(value(sim)).toBe(0);
    sim.advance(0.0099);
    expect(value(sim)).toBe(0);
    sim.schedule(0.01, { type: 'replaceElements', elements: [V('Vmr', 'mr', '0', 0)] });
    sim.advance(0.0119);
    expect(value(sim)).toBe(2);
  });

  it('ripple outputs follow the datasheet sequence: 7 → 6 → 4 → 0 → 8', () => {
    const sim = counter(0);
    sim.advance(0.0072); // Count 7 (0111); the next falling edge is at 7.5 ms.
    expect(value(sim)).toBe(7);
    const start = 0.0075;
    sim.advance(0.0077);
    const outs = sim.digitalEvents.filter((e) => e.time >= start && e.signal.startsWith('out:'));
    const order = outs.map((e) => `${e.signal.slice(4)}=${e.value}`);
    expect(order).toEqual(['q0=low', 'q1=low', 'q2=low', 'q3=high']);
    // Each stage switches after the one before it.
    for (let i = 1; i < outs.length; i += 1)
      expect(outs[i]!.time).toBeGreaterThan(outs[i - 1]!.time);
    // So the outputs pass through 6, 4 and 0 on the way to 8.
    let n = 7;
    const states = [n];
    for (const e of outs) {
      const bit = Number(e.signal.slice(5));
      n = e.value === 'high' ? n | (1 << bit) : n & ~(1 << bit);
      states.push(n);
    }
    expect(states).toEqual([7, 6, 4, 0, 8]);
  });
});

/** NE555 Pins: GND=1, TRIG=2, OUT=3, RESET=4, CTRL=5, THR=6, DIS=7, VCC=8. */
export function astable555(r1: number, r2: number, c: number) {
  return partsNetlist(
    [
      {
        id: 'U1',
        definition: timer555,
        pins: { '1': '0', '2': 'cap', '3': 'out', '6': 'cap', '7': 'dis', '8': 'vcc' },
      },
    ],
    [
      supply(),
      R('R1', 'vcc', 'dis', r1),
      R('R2', 'dis', 'cap', r2),
      C('C1', 'cap', '0', c),
      R('Rload', 'out', '0', 10e3),
    ],
  );
}

/** Rising-edge times and high times of `node` from samples. */
export function edges(
  samples: readonly { time: number; nodeVoltages: Record<string, number> }[],
  node: string,
  threshold: number,
) {
  const rises: number[] = [];
  const falls: number[] = [];
  for (let i = 1; i < samples.length; i += 1) {
    const a = samples[i - 1]!;
    const b = samples[i]!;
    const va = a.nodeVoltages[node]! - threshold;
    const vb = b.nodeVoltages[node]! - threshold;
    if (va < 0 && vb >= 0) rises.push(a.time + ((b.time - a.time) * -va) / (vb - va));
    if (va >= 0 && vb < 0) falls.push(a.time + ((b.time - a.time) * va) / (va - vb));
  }
  return { rises, falls };
}

describe('555 timer (#70)', () => {
  it('astable: frequency and duty cycle follow 1.44 / ((R1 + 2·R2)·C)', () => {
    const sim = new TransientSimulation(astable555(1e3, 10e3, 10e-6), { sampleInterval: 1e-5 });
    const samples = sim.advance(1);
    expect(sim.result.status).toBe('ok');
    const { rises, falls } = edges(samples, 'out', 2.5);
    const periods = rises.slice(2).map((t, i) => t - rises[i + 1]!);
    const period = periods.reduce((a, b) => a + b, 0) / periods.length;
    const ideal = Math.LN2 * (1e3 + 2 * 10e3) * 10e-6;
    expect(Math.abs(period - ideal) / ideal).toBeLessThan(0.02);
    const highTime = falls.find((f) => f > rises[2]!)! - rises[2]!;
    expect(highTime / period).toBeCloseTo(11 / 21, 1);
  });

  it('Reset held low keeps the output low', () => {
    const netlist = partsNetlist(
      [
        {
          id: 'U1',
          definition: timer555,
          pins: { '1': '0', '2': 'cap', '3': 'out', '4': '0', '6': 'cap', '7': 'dis', '8': 'vcc' },
        },
      ],
      [
        supply(),
        R('R1', 'vcc', 'dis', 1e3),
        R('R2', 'dis', 'cap', 10e3),
        C('C1', 'cap', '0', 10e-6),
        R('Rload', 'out', '0', 10e3),
      ],
    );
    const sim = new TransientSimulation(netlist, { sampleInterval: 1e-4 });
    const samples = sim.advance(0.5);
    expect(sim.result.status).toBe('ok');
    expect(Math.max(...samples.map((s) => s.nodeVoltages['out']!))).toBeLessThan(0.1);
  });

  it('monostable: one pulse of 1.1·R·C per trigger', () => {
    // Trigger held high by the generator, pulsed low for 5 ms once a second.
    const trigger: Waveform = {
      shape: 'square',
      frequency: 1,
      amplitude: 2.5,
      offset: 2.5,
      duty: 0.995,
    };
    const netlist = partsNetlist(
      [
        {
          id: 'U1',
          definition: timer555,
          pins: { '1': '0', '2': 'trig', '3': 'out', '6': 'cap', '7': 'cap', '8': 'vcc' },
        },
      ],
      [
        supply(),
        { ...V('Vtrig', 'trig', '0', 0), waveform: trigger },
        R('R1', 'vcc', 'cap', 10e3),
        C('C1', 'cap', '0', 10e-6),
        R('Rload', 'out', '0', 10e3),
      ],
    );
    const sim = new TransientSimulation(netlist, { sampleInterval: 1e-5 });
    sim.advance(1.5);
    expect(sim.result.status).toBe('ok');
    const outs = sim.digitalEvents.filter((e) => e.signal === 'out:out' && e.time > 0.5);
    expect(outs.map((e) => e.value)).toEqual(['high', 'low']);
    const width = outs[1]!.time - outs[0]!.time;
    expect(Math.abs(width - 1.1 * 10e3 * 10e-6) / (1.1 * 10e3 * 10e-6)).toBeLessThan(0.02);
  });
});
