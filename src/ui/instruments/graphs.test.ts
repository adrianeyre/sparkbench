import { describe, expect, it } from 'vitest';

import { buildElectricalNetlist, builtInDefinitions, deriveNetlist } from '../../model';
import {
  breadboardAt,
  circuit,
  hole,
  onBench,
  onBoard,
  pin,
  wire,
} from '../../model/testing/builders';
import { Run } from '../../sim/run';
import { autoScale, GRAPH_MAX_POINTS, GRAPH_WINDOW, graphValue, GraphSeries } from './graphs';

/** #64: the live graph panel's values and series. */

/** A function generator (sine) across a 1 kΩ resistor, so V and I change every sample. */
const generatorAndResistor = () =>
  circuit({
    boards: [breadboardAt()],
    components: [
      onBench('fg', 'function-generator', {
        waveform: 'sine',
        frequency: 50,
        amplitude: 4,
        offset: 1,
      }),
      onBoard('r1', 'resistor', { 1: 'a10', 2: 'a14' }, { resistance: 1000 }),
    ],
    wires: [
      wire('w+', pin('fg', 'positive'), hole('c10')),
      wire('w-', pin('fg', 'negative'), hole('c14')),
    ],
  });

describe('live graph values (#64)', () => {
  it('power is computed as V × I per sample for a resistor', () => {
    const c = generatorAndResistor();
    const r1 = c.components.find((x) => x.id === 'r1')!;
    const definition = builtInDefinitions.requireComponent('resistor');
    const netlist = deriveNetlist(c, builtInDefinitions);
    const run = new Run(buildElectricalNetlist(c, builtInDefinitions), { sampleInterval: 1e-3 });
    const { samples } = run.advance(0.04);
    expect(samples.length).toBeGreaterThan(30);
    const powers = new Set<number>();
    for (const sample of samples) {
      const v = graphValue(r1, definition, netlist, sample, 'voltage');
      const i = graphValue(r1, definition, netlist, sample, 'current');
      const p = graphValue(r1, definition, netlist, sample, 'power');
      expect(p).toBeCloseTo(Math.abs(v) * i, 12);
      // And V / I is the resistance, so these are the resistor's own values.
      if (i > 1e-6) expect(Math.abs(v) / i).toBeCloseTo(1000, 6);
      powers.add(Number(p.toPrecision(6)));
    }
    expect(powers.size).toBeGreaterThan(10);
  });
});

describe('graph series (#64)', () => {
  it('keeps a rolling window of simulated time', () => {
    const series = new GraphSeries();
    for (let k = 0; k <= 3000; k += 1) series.push(k * 0.01, k);
    expect(series.times.at(-1)).toBeCloseTo(30, 9);
    expect(series.times[0]!).toBeGreaterThanOrEqual(30 - GRAPH_WINDOW - 0.011);
    expect(series.latest).toBe(3000);
    expect(series.times.length).toBeGreaterThan(900);
    expect(series.times.length).toBeLessThanOrEqual(GRAPH_MAX_POINTS + 1);
    // Samples much denser than the spacing are thinned but keep advancing.
    const dense = new GraphSeries();
    for (let k = 0; k <= 1000; k += 1) dense.push(k * 1e-3, k);
    expect(dense.times.length).toBeGreaterThan(150);
    expect(dense.times.length).toBeLessThan(260);
    expect(dense.latest).toBe(1000);
    series.clear();
    expect(series.latest).toBeNull();
  });

  it('auto-scales to nice bounds that include zero', () => {
    expect(autoScale([0.0031, 0.0072])).toEqual({ min: 0, max: 0.01 });
    expect(autoScale([-3.2, 1.4])).toEqual({ min: -5, max: 2 });
    expect(autoScale([0, 0])).toEqual({ min: -1e-3, max: 1e-3 });
  });
});
