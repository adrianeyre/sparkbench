import { describe, expect, it } from 'vitest';
import {
  binaryCounter393,
  buildElectricalNetlist,
  definitions,
  type Circuit,
  type VoltageSourceElement,
  type Waveform,
} from '../model';
import { Run } from './run';
import { C, netlist, R, V } from './testing/elements';
import { partsNetlist } from './testing/parts';
import { TransientSimulation } from './transient';
import { waveformValue } from './waveform';

/** #63: the function generator Component and how the solver follows its waveform. */

const wave = (shape: Waveform['shape'], frequency = 1000, amplitude = 2, offset = 1): Waveform => ({
  shape,
  frequency,
  amplitude,
  offset,
});

const source = (waveform: Waveform): VoltageSourceElement => ({
  id: 'V1',
  kind: 'voltageSource',
  nodes: ['in', '0'],
  voltage: waveformValue(waveform, 0),
  waveform,
});

const generator = (settings: Record<string, string | number>): Circuit => ({
  boards: [],
  components: [
    {
      id: 'fg',
      definitionId: 'function-generator',
      placement: { type: 'bench', position: { x: 0, y: 0, z: 0 } },
      rotation: 0,
      settings,
    },
  ],
  wires: [],
});

/** Square-wave edges (50 % duty) at frequency f between two times. */
const edgesBetween = (f: number, from: number, to: number) => {
  const edges: number[] = [];
  for (let k = Math.ceil(from * 2 * f); k / (2 * f) <= to + 1e-12; k += 1) edges.push(k / (2 * f));
  return edges;
};

describe('the solver and a function generator waveform (#63)', () => {
  it('drives a resistor with the waveform value at every sample', () => {
    for (const shape of ['sine', 'square', 'triangle'] as const) {
      const w = wave(shape, 100);
      const sim = new TransientSimulation(netlist(source(w), R('R1', 'in', '0', 1000)), {
        sampleInterval: 1e-4,
      });
      for (const sample of sim.advance(0.03)) {
        const before = waveformValue(w, sample.time, 'left');
        const after = waveformValue(w, sample.time, 'right');
        const actual = sample.nodeVoltages['in']!;
        // At an exact square edge either side's level is right; a sine is interpolated.
        const error = Math.min(Math.abs(actual - before), Math.abs(actual - after));
        expect(error, `${shape} at ${sample.time}`).toBeLessThan(
          shape === 'sine' ? 0.01 * w.amplitude : 1e-6,
        );
      }
    }
  });

  it('never steps across a square-wave edge: every edge ends a step', () => {
    const sim = new TransientSimulation(
      netlist(
        source(wave('square', 1000, 2.5, 2.5)),
        R('R1', 'in', 'out', 1000),
        C('C1', 'out', '0', 100e-9),
      ),
      { sampleInterval: 1e-5, recordSteps: true },
    );
    sim.advance(5e-3);
    const edges = edgesBetween(1000, 0.5e-3, 4.5e-3);
    let previous = 0;
    for (const step of sim.steps) {
      for (const edge of edges)
        expect(
          previous < edge - 1e-12 && step.time > edge + 1e-12,
          `step ${previous} → ${step.time} spans the edge at ${edge}`,
        ).toBe(false);
      previous = step.time;
    }
    for (const edge of edges)
      expect(
        sim.steps.some((s) => Math.abs(s.time - edge) < 1e-12),
        `lands on ${edge}`,
      ).toBe(true);
  });

  it('a frequency change during a Run moves the edges the solver lands on at once', () => {
    const slow = buildElectricalNetlist(
      generator({ waveform: 'square', frequency: 10, amplitude: 2.5, offset: 2.5, duty: 50 }),
      definitions,
    );
    const load = R('load', slow.elements[0]!.nodes[0], slow.ground, 1000);
    const sim = new TransientSimulation(
      { ...slow, elements: [...slow.elements, load] },
      { sampleInterval: 1e-4, recordSteps: true },
    );
    sim.advance(0.02);
    const fast = buildElectricalNetlist(
      generator({ waveform: 'square', frequency: 1000, amplitude: 2.5, offset: 2.5, duty: 50 }),
      definitions,
    );
    sim.apply({ type: 'replaceElements', elements: fast.elements });
    const samples = sim.advance(0.025);
    // At 1 kHz the output now flips every 0.5 ms (10 Hz would stay high until 50 ms) …
    const levels = samples.map((s) => Math.round(s.elements['load']!.voltage));
    expect(new Set(levels).size).toBeGreaterThan(1);
    // … and every new edge is landed on exactly.
    for (const edge of edgesBetween(1000, 0.0205, 0.0245))
      expect(
        sim.steps.some((s) => Math.abs(s.time - edge) < 1e-9),
        `lands on ${edge}`,
      ).toBe(true);
  });

  it('the Run can change its sample interval without losing time (#62)', () => {
    const net = netlist(source(wave('sine', 50)), R('R1', 'in', '0', 1000));
    const run = new Run(net, { sampleInterval: 1e-3 });
    const first = run.advance(0.01).samples;
    run.setSampleInterval(1e-4);
    const second = run.advance(0.012).samples;
    // No time is lost or repeated, and from the next due sample on they come every 0.1 ms.
    expect(first.at(-1)!.time).toBeCloseTo(0.01, 9);
    expect(second[0]!.time).toBeGreaterThan(0.01);
    expect(second.at(-1)!.time).toBeGreaterThanOrEqual(0.012 - 1e-9);
    const gaps = second.slice(2).map((s, i) => s.time - second[i + 1]!.time);
    for (const gap of gaps) expect(gap).toBeCloseTo(1e-4, 9);
  });
});

describe('a step that ends just after an edge', () => {
  // The worker lands on wall-clock batch targets, which can fall a rounding
  // error after an edge; such a step must not see the old level again.
  it('sees the new level, not the old one', () => {
    const sim = new TransientSimulation(
      netlist(source(wave('square', 4, 2.5, 2.5)), R('R1', 'in', '0', 1000)),
      {
        sampleInterval: 1e-3,
      },
    );
    sim.advance(0.5); // a rising edge: high from here
    expect(sim.values().nodeVoltages['in']).toBeCloseTo(5, 6);
    const target = 0.5 + 2e-14;
    sim.landOn(target);
    sim.advance(target);
    expect(sim.time).toBe(target);
    expect(sim.values().nodeVoltages['in']).toBeCloseTo(5, 6);
  });

  it('so a 74HC393 clocked by a square wave counts falling edges only (#68)', () => {
    const sim = new TransientSimulation(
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
        [
          V('Vcc', 'vcc', '0', 5),
          V('Vmr', 'mr', '0', 0),
          { ...source(wave('square', 4, 2.5, 2.5)), nodes: ['cp', '0'] },
        ],
      ),
      { sampleInterval: 1e-3 },
    );
    const count = () =>
      [0, 1, 2, 3].reduce(
        (n, b) => n | ((sim.values().nodeVoltages[`q${b}`]! > 2.5 ? 1 : 0) << b),
        0,
      );
    // Batch boundaries just after every edge, as a paced Run can produce.
    for (let k = 1; k <= 8; k += 1) {
      const target = k * 0.125 + 2e-14;
      sim.landOn(target);
      sim.advance(target);
    }
    sim.advance(1.1);
    // Falling edges at 0.125, 0.375, 0.625 and 0.875 s.
    expect(count()).toBe(4);
  });
});

describe('the function generator Component (#63)', () => {
  it('is a time-varying voltage source with a 50 Ω output and its Settings as the waveform', () => {
    const [element] = buildElectricalNetlist(
      generator({ waveform: 'triangle', frequency: 50, amplitude: 3, offset: -1, duty: 50 }),
      definitions,
    ).elements;
    expect(element).toMatchObject({
      kind: 'voltageSource',
      seriesResistance: 50,
      waveform: { shape: 'triangle', frequency: 50, amplitude: 3, offset: -1 },
    });
  });
});

describe('an RC low-pass driven by a square wave', () => {
  it('charges towards the high level in each half period', () => {
    const sim = new TransientSimulation(
      netlist(
        source(wave('square', 1000, 2.5, 2.5)),
        R('R1', 'in', 'out', 1000),
        C('C1', 'out', '0', 100e-9),
      ),
      { sampleInterval: 1e-5 },
    );
    const samples = sim.advance(1e-3);
    const at = (t: number) => samples[Math.round(t / 1e-5)]!.nodeVoltages['out']!;
    expect(at(1e-4) / 5).toBeCloseTo(1 - Math.exp(-1), 2);
    expect(at(0.6e-3) / 5).toBeCloseTo(Math.exp(-1) * (1 - Math.exp(-5)), 2);
  });
});
