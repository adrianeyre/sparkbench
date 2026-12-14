import { describe, expect, it } from 'vitest';
import {
  buildElectricalNetlist,
  builtInDefinitions,
  type Circuit,
  type Component,
  type Wire,
} from '../../model';
import { circuit, onBench, pin, wire } from '../../model/testing/builders';
import { Run } from '../../sim/run';
import { liveReadout, toleranceReadout } from './readout';

const def = (id: string) => builtInDefinitions.component(id)!;
const W = (n: string, a: string, b: string): Wire => {
  const [x, xp] = a.split('.') as [string, string];
  const [y, yp] = b.split('.') as [string, string];
  return wire(n, pin(x, xp), pin(y, yp));
};
const sampleOf = (c: Circuit) => {
  const run = new Run(buildElectricalNetlist(c, builtInDefinitions));
  run.advance(0.005);
  return { ...run.values(), time: run.time };
};

describe('toleranceReadout (#78)', () => {
  const r = onBench('r1', 'resistor', { resistance: 1000 });

  it('shows nominal and actual, with the tolerance band, when tolerances are on', () => {
    const readout = toleranceReadout(r, def('resistor'), 5, true)!;
    expect(readout).toMatchObject({ unit: 'Ω', nominal: 1000, percent: 5 });
    expect(readout.actual).not.toBe(1000);
    expect(Math.abs(readout.actual - 1000)).toBeLessThanOrEqual(50);
  });

  it('actual equals nominal when tolerances are off', () => {
    expect(toleranceReadout(r, def('resistor'), 5, false)).toMatchObject({
      nominal: 1000,
      actual: 1000,
    });
  });

  it('is undefined for a Component without a tolerance', () => {
    expect(toleranceReadout(onBench('b', 'battery'), def('battery'), 5, true)).toBeUndefined();
  });
});

describe('liveReadout', () => {
  it('reports a 7-segment display showing 7 with segments a, b and c lit (#69)', () => {
    const components: Component[] = [
      onBench('bat', 'battery'),
      onBench('disp', 'seven-segment-cc'),
    ];
    const wires: Wire[] = [W('c', 'disp.com1', 'bat.negative')];
    for (const s of ['a', 'b', 'c']) {
      components.push(onBench(`r${s}`, 'resistor', { resistance: 470 }));
      wires.push(W(`p${s}`, 'bat.positive', `r${s}.1`), W(`s${s}`, `r${s}.2`, `disp.${s}`));
    }
    const disp = components[1]!;
    const readout = liveReadout(
      disp,
      def('seven-segment-cc'),
      builtInDefinitions,
      sampleOf(circuit({ components, wires })),
    );
    expect(readout.display).toEqual({ character: '7', point: false, segments: ['a', 'b', 'c'] });
  });

  it('lists the lit channels of an RGB LED (#77)', () => {
    const components = [
      onBench('bat', 'battery'),
      onBench('r', 'resistor', { resistance: 470 }),
      onBench('rgb', 'rgb-led-cc'),
    ];
    const wires = [
      W('1', 'bat.positive', 'r.1'),
      W('2', 'r.2', 'rgb.green'),
      W('3', 'rgb.common', 'bat.negative'),
    ];
    const readout = liveReadout(
      components[2]!,
      def('rgb-led-cc'),
      builtInDefinitions,
      sampleOf(circuit({ components, wires })),
    );
    expect(readout.lit).toEqual(['green']);
  });

  it('says whether a single LED is lit, so the state is in words (#106)', () => {
    const led = (resistance: number) => {
      const components = [
        onBench('bat', 'battery'),
        onBench('r', 'resistor', { resistance }),
        onBench('led', 'led'),
      ];
      const wires = [
        W('1', 'bat.positive', 'r.1'),
        W('2', 'r.2', 'led.anode'),
        W('3', 'led.cathode', 'bat.negative'),
      ];
      return liveReadout(
        components[2]!,
        def('led'),
        builtInDefinitions,
        sampleOf(circuit({ components, wires })),
      ).lit;
    };
    expect(led(470)).toHaveLength(1);
    expect(led(10_000_000)).toEqual([]);
  });

  it('gives voltage, current and power for a single-element Component', () => {
    const components = [onBench('bat', 'battery'), onBench('r', 'resistor', { resistance: 1000 })];
    const wires = [W('1', 'bat.positive', 'r.1'), W('2', 'r.2', 'bat.negative')];
    const readout = liveReadout(
      components[1]!,
      def('resistor'),
      builtInDefinitions,
      sampleOf(circuit({ components, wires })),
    );
    expect(readout.voltage).toBeCloseTo(9, 1);
    expect(readout.current).toBeCloseTo(0.009, 3);
    expect(readout.power).toBeCloseTo(0.081, 2);
  });
});
