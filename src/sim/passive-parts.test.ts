import { describe, expect, it } from 'vitest';
import { passivePartComponents } from '../model/definitions/passive-parts';
import { validateComponentDefinition } from '../model/definitions';
import { analyseClocks, deriveNetlist, pinKey } from '../model/netlist';
import { builtInDefinitions } from '../model/definitions';
import { netCircuit, type NetPart } from '../model/testing/net-circuit';
import { runCircuit } from './testing/run-circuit';
import type { Sample } from './transient';

/** The Node a named net ends up as. */
function nodeOf(parts: readonly NetPart[], net: string): string {
  const netlist = deriveNetlist(netCircuit(parts), builtInDefinitions);
  for (const p of parts)
    for (const [pin, n] of Object.entries(p.pins))
      if (n === net) return netlist.pinNet.get(pinKey(p.id, pin))!;
  throw new Error(`No net '${net}'`);
}

const volts = (parts: readonly NetPart[], s: Sample, net: string, ref = 'gnd') =>
  (s.nodeVoltages[nodeOf(parts, net)] ?? 0) - (s.nodeVoltages[nodeOf(parts, ref)] ?? 0);

const battery = (v: number): NetPart => ({
  id: 'bat',
  def: 'battery',
  pins: { positive: 'vcc', negative: 'gnd' },
  settings: { voltage: v },
});

describe('passive parts (#274)', () => {
  it.each(passivePartComponents)('$id is a valid definition', (def) => {
    expect(validateComponentDefinition(def)).toEqual([]);
  });

  describe('a Pierce oscillator with a 74HC04 (ADR-0100)', () => {
    const pierce = (extra: readonly NetPart[] = []): NetPart[] => [
      battery(5),
      { id: 'inv', def: 'not-gate', pins: { '14': 'vcc', '7': 'gnd', '1': 'in', '2': 'out' } },
      { id: 'x', def: 'watch-crystal', pins: { '1': 'in', '2': 'out' } },
      ...extra,
    ];
    const complete = pierce([
      {
        id: 'rf',
        def: 'resistor',
        pins: { '1': 'in', '2': 'out' },
        settings: { resistance: 10e6 },
      },
      {
        id: 'c1',
        def: 'ceramic-capacitor',
        pins: { '1': 'in', '2': 'gnd' },
        settings: { capacitance: 22e-12 },
      },
      {
        id: 'c2',
        def: 'ceramic-capacitor',
        pins: { '1': 'out', '2': 'gnd' },
        settings: { capacitance: 22e-12 },
      },
    ]);

    it('oscillates at the crystal frequency once it has its feedback resistor and load capacitors', () => {
      const circuit = netCircuit(complete);
      const clocks = analyseClocks(
        circuit,
        builtInDefinitions,
        deriveNetlist(circuit, builtInDefinitions),
      );
      expect(clocks.pierce).toEqual([
        expect.objectContaining({ crystal: 'x', inverter: 'inv', hz: 32_768 }),
      ]);
      expect(clocks.pierce[0]?.missing).toBeUndefined();

      const run = runCircuit(circuit);
      const samples = run.until(0.02);
      expect(run.faults()).toEqual([]);
      const out = samples.filter((s) => s.time > 0.01).map((s) => volts(complete, s, 'out'));
      expect(Math.max(...out)).toBeGreaterThan(4);
      expect(Math.min(...out)).toBeLessThan(1);
      const report = Object.values(samples.at(-1)?.digital ?? {}).find(
        (d) => (d as { frequency?: number }).frequency !== undefined,
      ) as { frequency: number; oscillating: boolean } | undefined;
      expect(report).toMatchObject({ frequency: 32_768, oscillating: true });
    });

    it('does not oscillate without its feedback resistor', () => {
      const parts = pierce([
        {
          id: 'c1',
          def: 'ceramic-capacitor',
          pins: { '1': 'in', '2': 'gnd' },
          settings: { capacitance: 22e-12 },
        },
        {
          id: 'c2',
          def: 'ceramic-capacitor',
          pins: { '1': 'out', '2': 'gnd' },
          settings: { capacitance: 22e-12 },
        },
      ]);
      const circuit = netCircuit(parts);
      const clocks = analyseClocks(
        circuit,
        builtInDefinitions,
        deriveNetlist(circuit, builtInDefinitions),
      );
      expect(clocks.pierce[0]?.missing).toBe('feedback');
      const samples = runCircuit(circuit).until(0.02);
      const out = samples.filter((s) => s.time > 0.01).map((s) => volts(parts, s, 'out'));
      expect(Math.max(...out) - Math.min(...out)).toBeLessThan(0.5);
    });
  });

  it('a crystal oscillator can reports its frequency; its MHz edges are implied, not simulated', () => {
    const parts: NetPart[] = [
      battery(5),
      {
        id: 'osc',
        def: 'crystal-oscillator',
        pins: { '14': 'vcc', '7': 'gnd', '8': 'out' },
        settings: { frequency: 1e6 },
      },
      {
        id: 'r',
        def: 'resistor',
        pins: { '1': 'out', '2': 'gnd' },
        settings: { resistance: 10e3 },
      },
    ];
    const run = runCircuit(netCircuit(parts));
    const samples = run.until(0.001);
    expect(run.faults()).toEqual([]);
    expect(samples.at(-1)?.digital?.osc).toMatchObject({
      frequency: 1e6,
      oscillating: true,
      implied: true,
    });
  });

  describe('surge protectors clamp a surge', () => {
    const surged = (def: string, setting: Record<string, number>, amps: number) => {
      const parts: NetPart[] = [
        { id: 'p', def, pins: { '1': 'line', '2': 'gnd' }, settings: setting },
        {
          id: 'load',
          def: 'resistor',
          pins: { '1': 'line', '2': 'gnd' },
          settings: { resistance: 10e3 },
        },
      ];
      const run = runCircuit(netCircuit(parts));
      run.until(0.001);
      run.stimulus('p', 'surge', amps);
      const samples = run.until(0.01);
      return { v: Math.abs(volts(parts, samples.at(-1)!, 'line')), run };
    };

    it('a varistor holds a 1 A surge near its rated voltage (10 kV without it)', () => {
      const { v, run } = surged('varistor', { varistorVoltage: 18 }, 1);
      expect(v).toBeGreaterThan(14);
      expect(v).toBeLessThan(30);
      expect(run.damaged().size).toBe(0);
    });

    it('a gas discharge tube fires at its spark-over voltage', () => {
      const { v } = surged('gas-discharge-tube', { sparkoverVoltage: 90 }, 1);
      expect(v).toBeGreaterThan(80);
      expect(v).toBeLessThan(140);
    });

    /** A surge protector straight across a battery, run for `seconds`. */
    const across = (def: string, setting: Record<string, number>, supply: number) => {
      const parts: NetPart[] = [
        battery(supply),
        { id: 'p', def, pins: { '1': 'vcc', '2': 'gnd' }, settings: setting },
      ];
      const run = runCircuit(netCircuit(parts));
      const samples = run.until(0.5);
      return { run, vcc: volts(parts, samples.at(-1)!, 'vcc') };
    };

    it('a varistor on a supply below its rating carries no current and is not damaged', () => {
      const { run, vcc } = across('varistor', { varistorVoltage: 18 }, 12);
      expect(run.faults()).toEqual([]);
      expect(run.damaged().size).toBe(0);
      expect(vcc).toBeCloseTo(12, 3);
    });

    it('a varistor on a supply above its rating burns out, short', () => {
      const { run, vcc } = across('varistor', { varistorVoltage: 18 }, 30);
      expect([...run.damaged()]).toEqual(['p']);
      expect(run.faults()).toContainEqual(
        expect.objectContaining({ kind: 'overCurrent', severity: 'damage', components: ['p'] }),
      );
      // Failed short, it pulls the battery down to almost nothing.
      expect(vcc).toBeLessThan(0.5);
      expect(run.faults()).toContainEqual(
        expect.objectContaining({ kind: 'shortCircuit', components: ['bat'] }),
      );
    });

    it('a gas discharge tube on a supply below its spark-over voltage stays open, undamaged', () => {
      const { run, vcc } = across('gas-discharge-tube', { sparkoverVoltage: 90 }, 48);
      expect(run.faults()).toEqual([]);
      expect(run.damaged().size).toBe(0);
      expect(vcc).toBeCloseTo(48, 3);
    });

    it('a gas discharge tube on a supply above its spark-over voltage burns out, short', () => {
      const { run, vcc } = across('gas-discharge-tube', { sparkoverVoltage: 90 }, 150);
      expect([...run.damaged()]).toEqual(['p']);
      expect(run.faults()).toContainEqual(
        expect.objectContaining({ kind: 'overCurrent', severity: 'damage', components: ['p'] }),
      );
      expect(vcc).toBeLessThan(1);
      expect(run.faults()).toContainEqual(
        expect.objectContaining({ kind: 'shortCircuit', components: ['bat'] }),
      );
    });
  });

  it('an inrush NTC starts at its cold resistance and falls as the current warms it', () => {
    const parts: NetPart[] = [
      battery(1.5),
      {
        id: 'ntc',
        def: 'inrush-ntc',
        pins: { '1': 'vcc', '2': 'gnd' },
        settings: { resistance: 5 },
      },
    ];
    const run = runCircuit(netCircuit(parts));
    const samples = run.until(20);
    const resistance = (s: Sample) =>
      volts(parts, s, 'vcc') / Math.abs(s.elements['ntc/r']?.current ?? 1);
    expect(resistance(samples[1]!)).toBeCloseTo(5 * Math.exp(2800 * (1 / 293.15 - 1 / 298.15)), 1);
    expect(resistance(samples.at(-1)!)).toBeLessThan(3);
    expect(run.faults()).toEqual([]);
  });

  it('the resistor networks have their real resistor layouts', () => {
    const sip: NetPart[] = [
      battery(5),
      {
        id: 'rn',
        def: 'sip-resistor-array',
        // COM (Pin 1) on +, each resistor's own Pin on −.
        pins: Object.fromEntries(
          Array.from({ length: 9 }, (_, i) => [String(i + 1), i === 0 ? 'vcc' : 'gnd']),
        ),
        settings: { resistance: 1000 },
      },
    ];
    const dip: NetPart[] = [
      battery(5),
      {
        id: 'rn',
        def: 'dip-resistor-network',
        // Pins 1–8 on +, 9–16 on −: each resistor from Pin n to Pin 17 − n.
        pins: Object.fromEntries(
          Array.from({ length: 16 }, (_, i) => [String(i + 1), i < 8 ? 'vcc' : 'gnd']),
        ),
        settings: { resistance: 1000 },
      },
    ];
    for (const parts of [sip, dip]) {
      const run = runCircuit(netCircuit(parts));
      const s = run.until(0.001).at(-1)!;
      expect(run.faults()).toEqual([]);
      // Eight 1 kΩ resistors in parallel across 5 V.
      expect(Math.abs(s.elements['bat/source']?.current ?? 0)).toBeCloseTo(0.04, 2);
      for (let r = 1; r <= 8; r += 1)
        expect(Math.abs(s.elements[`rn/r${r}`]?.current ?? 0)).toBeCloseTo(0.005, 3);
    }
  });

  it('a centre-tapped transformer and two diodes make a full-wave rectifier', () => {
    const parts: NetPart[] = [
      {
        id: 'gen',
        def: 'function-generator',
        pins: { positive: 'mains', negative: 'n' },
        settings: { waveform: 'sine', frequency: 50, amplitude: 8.5, offset: 0 },
      },
      {
        id: 't',
        def: 'centre-tap-transformer',
        pins: { P1: 'mains', P2: 'n', S1: 'a', CT: 'gnd', S2: 'b' },
        settings: { primaryVoltage: 6, secondaryVoltage: 3 },
      },
      { id: 'd1', def: 'diode', pins: { anode: 'a', cathode: 'out' } },
      { id: 'd2', def: 'diode', pins: { anode: 'b', cathode: 'out' } },
      {
        id: 'load',
        def: 'resistor',
        pins: { '1': 'out', '2': 'gnd' },
        settings: { resistance: 1000 },
      },
    ];
    const run = runCircuit(netCircuit(parts));
    const samples = run.until(0.1).filter((s) => s.time > 0.06);
    expect(run.faults()).toEqual([]);
    const out = samples.map((s) => volts(parts, s, 'out'));
    // ~4.2 V peaks less a diode drop, never below zero…
    expect(Math.max(...out)).toBeGreaterThan(2.8);
    expect(Math.min(...out)).toBeGreaterThan(-0.1);
    // …and a peak every half cycle (100 Hz): both halves of each cycle conduct.
    const d1 = samples.map((s) => Math.abs(s.elements['d1/d']?.current ?? 0));
    const d2 = samples.map((s) => Math.abs(s.elements['d2/d']?.current ?? 0));
    expect(Math.max(...d1)).toBeGreaterThan(1e-3);
    expect(Math.max(...d2)).toBeGreaterThan(1e-3);
  });

  it('a transformer blocks DC', () => {
    const parts: NetPart[] = [
      battery(9),
      {
        id: 't',
        def: 'centre-tap-transformer',
        pins: { P1: 'vcc', P2: 'gnd', S1: 'a', CT: 'ct', S2: 'b' },
      },
      { id: 'load', def: 'resistor', pins: { '1': 'a', '2': 'b' }, settings: { resistance: 1000 } },
      {
        id: 'ref',
        def: 'resistor',
        pins: { '1': 'b', '2': 'gnd' },
        settings: { resistance: 1000 },
      },
    ];
    const run = runCircuit(netCircuit(parts));
    const samples = run.until(1);
    expect(Math.abs(volts(parts, samples.at(-1)!, 'a', 'b'))).toBeLessThan(0.05);
  });

  it('an audio output transformer steps a 1 kΩ drive down to an 8 Ω speaker', () => {
    const parts: NetPart[] = [
      {
        id: 'gen',
        def: 'function-generator',
        pins: { positive: 'in', negative: 'gnd' },
        settings: { waveform: 'sine', frequency: 730, amplitude: 5, offset: 0 },
      },
      {
        id: 't',
        def: 'audio-output-transformer',
        pins: { P1: 'in', P2: 'gnd', S1: 's1', S2: 's2' },
      },
      { id: 'spk', def: 'resistor', pins: { '1': 's1', '2': 's2' }, settings: { resistance: 8 } },
    ];
    const run = runCircuit(netCircuit(parts));
    const samples = run.until(0.01).filter((s) => s.time > 0.005);
    const out = samples.map((s) => Math.abs(volts(parts, s, 's1', 's2')));
    // About √(8/1000) of the drive: well under a volt across the speaker.
    expect(Math.max(...out)).toBeGreaterThan(0.2);
    expect(Math.max(...out)).toBeLessThan(0.6);
  });

  describe('a common-mode choke', () => {
    const choke = (mode: 'differential' | 'common'): number => {
      const parts: NetPart[] = [
        {
          id: 'gen',
          def: 'function-generator',
          pins: { positive: 'in', negative: 'gnd' },
          settings: { waveform: 'sine', frequency: 7300, amplitude: 2, offset: 0 },
        },
        {
          id: 'l',
          def: 'common-mode-choke',
          pins:
            mode === 'differential'
              ? { '1': 'in', '2': 'a', '4': 'b', '3': 'gnd' }
              : { '1': 'in', '2': 'a', '3': 'in', '4': 'b' },
        },
        {
          id: 'ra',
          def: 'resistor',
          pins: { '1': 'a', '2': mode === 'differential' ? 'b' : 'gnd' },
          settings: { resistance: 100 },
        },
        ...(mode === 'common'
          ? [
              {
                id: 'rb',
                def: 'resistor',
                pins: { '1': 'b', '2': 'gnd' },
                settings: { resistance: 100 },
              },
            ]
          : []),
      ];
      const samples = runCircuit(netCircuit(parts))
        .until(0.002)
        .filter((s) => s.time > 0.001);
      return Math.max(...samples.map((s) => Math.abs(s.elements['ra/r']?.current ?? 0)));
    };

    it('passes a differential signal but chokes off common-mode current', () => {
      const differential = choke('differential');
      const common = choke('common');
      expect(differential).toBeGreaterThan(0.005);
      expect(common).toBeLessThan(differential / 5);
    });
  });

  it('a reed relay closes its contact on 5 V and its coil is too much at 9 V', () => {
    const parts = (v: number): NetPart[] => [
      battery(v),
      { id: 'k', def: 'reed-relay', pins: { '1': 'vcc', '8': 'gnd', '4': 'vcc', '5': 'lamp' } },
      {
        id: 'r',
        def: 'resistor',
        pins: { '1': 'lamp', '2': 'gnd' },
        settings: { resistance: 1000 },
      },
    ];
    const run = runCircuit(netCircuit(parts(5)));
    const s = run.until(0.05).at(-1)!;
    expect(volts(parts(5), s, 'lamp')).toBeGreaterThan(4.5);
    expect(run.faults()).toEqual([]);
    const over = runCircuit(netCircuit(parts(9)));
    over.until(0.05);
    expect(over.faults().length).toBeGreaterThan(0);
  });

  it('trimmer and tuning capacitors are capacitors of their Setting', () => {
    for (const [def, c] of [
      ['trimmer-capacitor', 30e-12],
      ['tuning-capacitor', 365e-12],
    ] as const) {
      const d = builtInDefinitions.component(def)!;
      expect(d.settings.capacitance).toMatchObject({ max: c });
      expect(d.electrical[0]).toMatchObject({
        kind: 'capacitor',
        capacitance: { setting: 'capacitance' },
      });
    }
  });
});
