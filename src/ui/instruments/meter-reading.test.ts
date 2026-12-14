import { describe, expect, it } from 'vitest';

import {
  builtInDefinitions,
  buildElectricalNetlist,
  deriveNetlist,
  type Circuit,
} from '../../model';
import {
  breadboardAt,
  circuit,
  hole,
  onBench,
  onBoard,
  pin,
  wire,
} from '../../model/testing/builders';
import { measureResistance } from '../../sim/instruments/multimeter';
import { Run } from '../../sim/run';
import {
  acRms,
  formatReading,
  meterView,
  readAmps,
  readVolts,
  shuntElement,
  SHUNT_ID,
} from './meter-reading';

const show = (d: { digits: string; unit: string }) => `${d.digits} ${d.unit}`.trim();
const netOf = (cct: Circuit, key: string) => deriveNetlist(cct, builtInDefinitions).netOf.get(key)!;

/** Runs a Circuit for 10 ms and returns the latest sample. */
function latest(cct: Circuit, extra: ReturnType<typeof shuntElement>[] = []) {
  const base = buildElectricalNetlist(cct, builtInDefinitions);
  const run = new Run({ ...base, elements: [...base.elements, ...extra] });
  const { samples } = run.advance(0.01);
  return samples.at(-1)!;
}

/** A 9 V bench supply (wired to the rails) with a 1 kΩ (a10–a14) and 2 kΩ (b14–b18) divider. */
function divider(): Circuit {
  return circuit({
    boards: [breadboardAt()],
    components: [
      onBench('psu', 'dc-supply', { voltage: 9 }),
      onBoard('r1', 'resistor', { 1: 'a10', 2: 'a14' }, { resistance: 1000 }),
      // 2 kΩ isn't an E12 value; the solver takes any resistance.
      onBoard('r2', 'resistor', { 1: 'b14', 2: 'b18' }, { resistance: 2000 }),
    ],
    wires: [
      wire('w+', pin('psu', 'positive'), hole('tp1')),
      wire('w-', pin('psu', 'negative'), hole('tn1')),
      wire('w1', hole('tp3'), hole('c10')),
      wire('w2', hole('c18'), hole('tn3')),
    ],
  });
}

describe('multimeter readings (#41)', () => {
  it('voltage across the 2 kΩ resistor in a 9 V, 1 kΩ + 2 kΩ divider reads 6.00 V', () => {
    const cct = divider();
    const red = netOf(cct, 'hole:bb:d14');
    const black = netOf(cct, 'hole:bb:d18');
    const volts = readVolts(latest(cct), red, black);
    expect(show(formatReading(volts, 'volts', 'V'))).toBe('6.00 V');
  });

  it('series current in a 9 V + 1 kΩ circuit reads 9.00 mA (shunt effect below display resolution)', () => {
    // The 1 kΩ resistor's far end (a14) and the − rail are left apart: the meter bridges the break.
    const cct = circuit({
      boards: [breadboardAt()],
      components: [
        onBench('psu', 'dc-supply', { voltage: 9 }),
        onBoard('r1', 'resistor', { 1: 'a10', 2: 'a14' }, { resistance: 1000 }),
      ],
      wires: [
        wire('w+', pin('psu', 'positive'), hole('tp1')),
        wire('w-', pin('psu', 'negative'), hole('tn1')),
        wire('w1', hole('tp3'), hole('c10')),
      ],
    });
    const red = netOf(cct, 'hole:bb:e14');
    const black = netOf(cct, 'hole:bb:tn5');
    const sample = latest(cct, [shuntElement(red, black)]);
    expect(sample.elements[SHUNT_ID]).toBeDefined();
    expect(show(formatReading(readAmps(sample), 'amps', 'A'))).toBe('9.00 mA');
  });

  it('ohms on a lone 4.7 kΩ resistor reads 4.70 kΩ', () => {
    const cct = circuit({
      boards: [breadboardAt()],
      components: [onBoard('r1', 'resistor', { 1: 'a20', 2: 'a24' }, { resistance: 4700 })],
    });
    const result = measureResistance(
      buildElectricalNetlist(cct, builtInDefinitions),
      netOf(cct, 'hole:bb:b20'),
      netOf(cct, 'hole:bb:b24'),
    );
    expect(result.status).toBe('ok');
    if (result.status !== 'ok') return;
    expect(show(formatReading(result.ohms, 'ohms', 'Ω'))).toBe('4.70 kΩ');
  });

  it('ohms with a source connected: during a Run it asks to stop the Run; stopped, it reads 4.70 kΩ with the source removed', () => {
    const cct = circuit({
      boards: [breadboardAt()],
      components: [
        onBench('bat', 'battery', { voltage: 9 }),
        onBoard('r1', 'resistor', { 1: 'a20', 2: 'a24' }, { resistance: 4700 }),
      ],
      wires: [
        wire('w+', pin('bat', 'positive'), hole('c20')),
        wire('w-', pin('bat', 'negative'), hole('c24')),
      ],
    });
    const redNet = netOf(cct, 'hole:bb:b20');
    const blackNet = netOf(cct, 'hole:bb:b24');
    const units = { volt: 'V', amp: 'A', ohm: 'Ω' };
    const base = { redNet, blackNet, units, latest: latest(cct) } as const;
    const resistance = measureResistance(
      buildElectricalNetlist(cct, builtInDefinitions),
      redNet,
      blackNet,
    );
    for (const mode of ['ohms', 'continuity'] as const) {
      expect(meterView({ ...base, mode, runActive: true, resistance })).toEqual({
        kind: 'stopRun',
      });
    }
    const stopped = meterView({ ...base, mode: 'ohms', runActive: false, resistance });
    expect(stopped.kind === 'reading' && show(stopped.display)).toBe('4.70 kΩ');
    expect(meterView({ ...base, mode: 'continuity', runActive: false, resistance })).toMatchObject({
      kind: 'reading',
      continuity: false,
    });
    // Volts need a Run; without probes nothing is measured.
    expect(meterView({ ...base, mode: 'volts', runActive: false, resistance: null })).toEqual({
      kind: 'needsRun',
    });
    expect(
      meterView({ ...base, redNet: null, mode: 'volts', runActive: true, resistance: null }),
    ).toEqual({ kind: 'needsProbes' });
  });

  it('continuity beeps below 50 Ω', () => {
    const view = (ohms: number) =>
      meterView({
        mode: 'continuity',
        runActive: false,
        redNet: 'a',
        blackNet: 'b',
        latest: null,
        resistance: { status: 'ok', ohms },
        units: { volt: 'V', amp: 'A', ohm: 'Ω' },
      });
    expect(view(10)).toMatchObject({ continuity: true });
    expect(view(220)).toMatchObject({ continuity: false });
  });

  it('ohms ignores sources and loose parts elsewhere, and reads OL with no path between the probes', () => {
    const cct = divider();
    const netlist = buildElectricalNetlist(cct, builtInDefinitions);
    const r2 = measureResistance(netlist, netOf(cct, 'hole:bb:d14'), netOf(cct, 'hole:bb:d18'));
    // With the supply removed, the 1 kΩ hangs off one end only: the meter sees the 2 kΩ alone.
    expect(r2).toEqual({ status: 'ok', ohms: expect.closeTo(2000, 6) });
    expect(
      measureResistance(netlist, netOf(cct, 'hole:bb:d14'), netOf(cct, 'hole:bb:d40')),
    ).toEqual({ status: 'open' });
  });

  it('auto-ranges with three significant figures: 0.0123 A is 12.3 mA and 1.5e6 Ω is 1.50 MΩ', () => {
    expect(show(formatReading(0.0123, 'amps', 'A'))).toBe('12.3 mA');
    expect(show(formatReading(1.5e6, 'ohms', 'Ω'))).toBe('1.50 MΩ');
    expect(show(formatReading(0.0000421, 'amps', 'A'))).toBe('42.1 µA');
    expect(show(formatReading(0.9996, 'volts', 'V'))).toBe('1.00 V');
    expect(show(formatReading(0.25, 'volts', 'V'))).toBe('250 mV');
    expect(show(formatReading(0, 'volts', 'V'))).toBe('0.00 V');
    expect(show(formatReading(-5.5, 'volts', 'V'))).toBe('-5.50 V');
  });

  it('shows OL beyond each range', () => {
    expect(formatReading(50e6, 'ohms', 'Ω')).toEqual({ digits: 'OL', unit: '', overload: true });
    expect(formatReading(12, 'amps', 'A').overload).toBe(true);
    expect(formatReading(Infinity, 'volts', 'V').overload).toBe(true);
  });
});

describe('RMS on AC (#192)', () => {
  const sine = (peak: number, hz: number, dc = 0) =>
    Array.from({ length: 300 }, (_, i) => {
      const time = i * 1e-3;
      return {
        time,
        nodeVoltages: { a: dc + peak * Math.sin(2 * Math.PI * hz * time), b: 0 },
        elements: {},
        components: {},
      };
    });
  const units = { volt: 'V', amp: 'A', ohm: 'Ω' };
  const view = (recent: ReturnType<typeof sine>) =>
    meterView({
      mode: 'volts',
      runActive: true,
      redNet: 'a',
      blackNet: 'b',
      latest: recent.at(-1)!,
      recent,
      resistance: null,
      units,
    });

  it('reads 230 V RMS from a 325 V peak 50 Hz sine, marked AC', () => {
    const v = view(sine(230 * Math.SQRT2, 50));
    expect(v.kind === 'reading' && v.display.ac).toBe(true);
    expect(v.kind === 'reading' && Number(v.display.digits)).toBeCloseTo(230, -1);
  });

  it('reads 120 V RMS at 60 Hz', () => {
    const v = view(sine(120 * Math.SQRT2, 60));
    expect(v.kind === 'reading' && Number(v.display.digits)).toBeCloseTo(120, -1);
  });

  it('a steady DC reading is not AC', () => {
    expect(acRms(sine(0, 50, 5), (s) => s.nodeVoltages.a ?? 0)).toBeNull();
  });
});
