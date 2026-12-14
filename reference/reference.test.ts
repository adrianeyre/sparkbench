import { describe, expect, it } from 'vitest';
import { TransientSimulation } from '../src/sim/transient';
import { compareWithFixture, loadReferenceSet, timing } from './harness';
import { DCDC_CASES, frozenElements, settle } from './dcdc-circuits';
import { POWER_SWITCHING_CIRCUITS } from './power-switching-circuits';

// [ref] Every reference circuit matches its committed ngspice fixture within 1%
// (absolute floor 1 µV / 1 nA). Runs in ordinary `pnpm test`; ngspice is not needed.
describe('SPICE reference circuits', () => {
  const set = loadReferenceSet();

  it('has a committed fixture for every reference circuit', () => {
    expect(set.filter((entry) => !entry.fixture).map((entry) => entry.circuit.name)).toEqual([]);
  });

  it.each(set.map((entry) => [entry.circuit.name, entry] as const))(
    '%s matches ngspice within 1%%',
    (_name, entry) => {
      const mismatches = compareWithFixture(entry.circuit, entry.fixture!);
      expect(mismatches.map((m) => m.message)).toEqual([]);
    },
  );
});

// [ref] The 555 timer (#70) against its ngspice fixtures, by timing rather than sample by sample.
describe('555 timer reference circuits', () => {
  const set = loadReferenceSet();
  const entry = (name: string) => set.find((e) => e.circuit.name === name)!;
  const ours = (name: string) => {
    const { circuit, fixture } = entry(name);
    const { sampleInterval, times } = fixture!.tran!;
    const sim = new TransientSimulation(circuit.netlist, { sampleInterval });
    const samples = sim.advance(times[times.length - 1]!);
    return timing(
      samples.map((s) => s.time),
      samples.map((s) => s.nodeVoltages['out']!),
      2.5,
    );
  };
  const spice = (name: string) => {
    const tran = entry(name).fixture!.tran!;
    return timing(tran.times, tran.nodeVoltages['out']!, 2.5);
  };

  it('astable, R1 = 1 kΩ, R2 = 10 kΩ, C = 10 µF: frequency and duty cycle within 2% of ngspice (≈ 6.9 Hz)', () => {
    const a = ours('timer555-astable');
    const b = spice('timer555-astable');
    const frequency = 1 / a.period!;
    const expected = 1 / b.period!;
    expect(expected).toBeGreaterThan(6.7);
    expect(expected).toBeLessThan(7.1);
    expect(Math.abs(frequency - expected) / expected).toBeLessThan(0.02);
    const duty = a.highTime! / a.period!;
    const expectedDuty = b.highTime! / b.period!;
    expect(Math.abs(duty - expectedDuty) / expectedDuty).toBeLessThan(0.02);
  });

  it('monostable, R = 10 kΩ, C = 10 µF: pulse width within 2% of 1.1·R·C (and of ngspice)', () => {
    const width = ours('timer555-monostable').highTime!;
    const formula = 1.1 * 10e3 * 10e-6;
    expect(Math.abs(width - formula) / formula).toBeLessThan(0.02);
    const expected = spice('timer555-monostable').highTime!;
    expect(Math.abs(width - expected) / expected).toBeLessThan(0.02);
  });
});

// [ref] #74: a motor switched off by a transistor kicks the collector far above the supply
// without a flyback diode, and not with one; both match their ngspice fixtures (above).
describe('DC motor inductive kick (#74)', () => {
  const set = loadReferenceSet();
  const peak = (name: string) => {
    const { circuit, fixture } = set.find((e) => e.circuit.name === name)!;
    const sim = new TransientSimulation(circuit.netlist, {
      sampleInterval: fixture!.tran!.sampleInterval,
    });
    let ours = 0;
    sim.advance(circuit.tran!.stop, {
      onStep: () => (ours = Math.max(ours, sim.values().nodeVoltages['c']!)),
    });
    const spice = Math.max(...fixture!.tran!.nodeVoltages['c']!);
    return { ours, spice };
  };

  it('without a flyback diode the collector spikes to tens of volts above the 6 V supply', () => {
    const { ours, spice } = peak('motor-npn-no-flyback');
    expect(spice).toBeGreaterThan(40);
    // Our steps land on the switching edge, so our peak is at least ngspice's sampled one.
    expect(ours).toBeGreaterThan(spice * 0.99);
    expect(ours).toBeLessThan(spice * 1.25);
  });

  it('with a flyback diode the collector stays within a diode drop of the supply', () => {
    const { ours, spice } = peak('motor-npn-flyback');
    expect(spice).toBeLessThan(7.2);
    expect(ours).toBeLessThan(7.2);
    expect(Math.abs(ours - spice)).toBeLessThan(0.07);
  });
});

// [ref] #163: the MOSFET primitive. The DC operating points and the low-side switch's
// transient match ngspice (above); here, the BSS138-style level-shift channel shifts both ways.
describe('MOSFET level-shift channel (#163)', () => {
  const set = loadReferenceSet();
  const op = (name: string) => {
    const { circuit } = set.find((e) => e.circuit.name === name)!;
    const sim = new TransientSimulation(circuit.netlist, { sampleInterval: 1e-3 });
    return sim.values().nodeVoltages;
  };

  it('pulls the 5 V side low when the 3.3 V side is driven low', () => {
    const v = op('level-shift-low-side-driven');
    expect(v['lv']!).toBeLessThan(0.4);
    expect(v['hv']!).toBeLessThan(0.4);
  });

  it('pulls the 3.3 V side low when the 5 V side is driven low', () => {
    const v = op('level-shift-high-side-driven');
    expect(v['hv']!).toBeLessThan(0.4);
    expect(v['lv']!).toBeLessThan(0.4);
  });

  it('leaves each side at its own supply when neither is driven', () => {
    const v = op('level-shift-idle');
    expect(v['lv']!).toBeCloseTo(3.3, 2);
    expect(v['hv']!).toBeCloseTo(5, 2);
  });
});

// [ref] #271, #272: the MOSFET, JFET and thyristor reference circuits are the real Component
// definitions (so a model change needs the circuit and fixture regenerated), and their
// ngspice fixtures show each behaviour the issues ask for.
describe('MOSFETs, JFETs and thyristors (#271, #272)', () => {
  const set = loadReferenceSet();
  const entry = (name: string) => set.find((e) => e.circuit.name === name)!;
  const spiceOp = (name: string) => entry(name).fixture!.op!;
  const spiceTran = (name: string) => entry(name).fixture!.tran!;
  const at = (name: string, node: string, time: number) => {
    const tran = spiceTran(name);
    const i = tran.times.findIndex((t) => t >= time - 1e-9);
    return tran.nodeVoltages[node]![i]!;
  };

  it.each(Object.keys(POWER_SWITCHING_CIRCUITS))(
    '%s is built from the current Component definitions',
    (name) => {
      expect(entry(name).circuit.netlist.elements).toEqual(POWER_SWITCHING_CIRCUITS[name]);
    },
  );

  it('on-resistance falls with gate drive: the IRLZ44N at 5 V beats the IRF540N at 5 V; the IRF540N at 3.3 V starves its load', () => {
    const { currents, nodeVoltages } = spiceOp('mosfet-gate-drive');
    const rds = (n: number) => nodeVoltages[`d${n}`]! / currents[`RL${n}`]!;
    expect(rds(1)).toBeLessThan(0.03);
    expect(rds(2)).toBeGreaterThan(3 * rds(1));
    expect(currents['RL3']!).toBeLessThan(0.5);
    // The P-channel IRF9540 high side: its drain within a few tenths of a volt of 12 V.
    expect(nodeVoltages['d7']!).toBeGreaterThan(11.5);
  });

  it('a JFET passes I_DSS with its gate on its source and less with its gate negative', () => {
    const { currents } = spiceOp('jfet-characteristics');
    expect(currents['RD1']!).toBeCloseTo(3e-3, 3);
    expect(currents['RD2']!).toBeGreaterThan(0.55e-3);
    expect(currents['RD2']!).toBeLessThan(0.7e-3);
    expect(currents['RD3']!).toBeLessThan(currents['RD1']! / 2);
    expect(currents['RD4']!).toBeLessThan(currents['RD1']!);
  });

  it('the SCR blocks, latches on its gate, stays on after the gate drive ends and lets go below its holding current', () => {
    expect(at('scr-latch-triangle', 'a', 0.05)).toBeCloseTo(
      at('scr-latch-triangle', 'va', 0.05),
      1,
    );
    expect(at('scr-latch-triangle', 'a', 0.25)).toBeLessThan(1.2);
    expect(at('scr-latch-triangle', 'va', 0.25)).toBeGreaterThan(4);
    expect(at('scr-latch-triangle', 'a', 0.31)).toBeCloseTo(
      at('scr-latch-triangle', 'va', 0.31),
      1,
    );
  });

  it('the TRIAC conducts in both half-cycles once the DIAC fires it', () => {
    const tran = spiceTran('triac-diac-dimmer');
    const across = tran.nodeVoltages['m2']!;
    const line = tran.nodeVoltages['l']!;
    const on = (sign: number) =>
      across.some((v, i) => Math.abs(v) < 2 && sign * line[i]! > 100 && tran.times[i]! > 0.02);
    expect(on(1)).toBe(true);
    expect(on(-1)).toBe(true);
  });

  it('the DIAC breaks over at about 32 V and snaps back by several volts', () => {
    const x = spiceTran('diac-breakover').nodeVoltages['x']!;
    expect(Math.max(...x)).toBeGreaterThan(29);
    expect(Math.max(...x)).toBeLessThan(35);
    expect(at('diac-breakover', 'x', 0.025)).toBeLessThan(Math.max(...x) - 4);
    expect(Math.min(...x)).toBeLessThan(-29);
  });

  it('the opto-TRIAC conducts both ways while its LED is lit, and blocks once it is out', () => {
    const tran = spiceTran('opto-triac-ac');
    const window = (from: number, to: number) =>
      tran.nodeVoltages['m2']!.filter((_, i) => tran.times[i]! > from && tran.times[i]! < to);
    expect(Math.max(...window(0.06, 0.1).map(Math.abs))).toBeLessThan(2);
    expect(Math.max(...window(0.11, 0.15).map(Math.abs))).toBeGreaterThan(30);
  });

  it('the UJT relaxation oscillator runs at about 225 Hz', () => {
    const tran = spiceTran('ujt-relaxation');
    const { period } = timing(tran.times, tran.nodeVoltages['e']!, 5);
    expect(1 / period!).toBeGreaterThan(180);
    expect(1 / period!).toBeLessThan(270);
  });
});

// [ref] #246: the LM2596 buck and MT3608 boost modules' averaged converter. Its control loop
// can't run in ngspice, so each circuit is the module's real definition with the loop's settled
// values frozen in; the full simulation, loop and all, must settle within 1% of ngspice.
describe('DC-DC buck and boost modules (#246)', () => {
  const set = loadReferenceSet();
  const entry = (name: string) => set.find((e) => e.circuit.name === name)!;
  const names = Object.keys(DCDC_CASES);
  const near = (actual: number, expected: number) =>
    Math.abs(actual - expected) <= Math.max(0.01 * Math.abs(expected), 1e-6);

  it.each(names)('%s is built from the current Component definitions', (name) => {
    const committed = entry(name).circuit.netlist.elements;
    const fresh = frozenElements(name);
    expect(committed.map((e) => [e.id, e.kind])).toEqual(fresh.map((e) => [e.id, e.kind]));
    // The frozen values: the input current and output EMF the loop settles to.
    for (const [a, b] of committed.map((e, i) => [e, fresh[i]!] as const)) {
      if (a.kind === 'currentSource' && b.kind === 'currentSource')
        expect(near(b.current, a.current)).toBe(true);
      if (a.kind === 'voltageSource' && b.kind === 'voltageSource')
        expect(near(b.voltage, a.voltage)).toBe(true);
    }
  });

  it.each(names)('%s: the full simulation settles within 1%% of ngspice', (name) => {
    const { nodeVoltages, currents } = entry(name).fixture!.op!;
    const values = settle(name).values();
    for (const node of ['in', 'out'])
      expect(near(values.nodeVoltages[node]!, nodeVoltages[node]!), `V(${node})`).toBe(true);
    for (const id of ['V1', 'RL'])
      expect(near(values.elements[id]!.current, currents[id]!), `I(${id})`).toBe(true);
  });

  it('regulates: 12 V bucked to 5 V, dropout follows the input, a 3.7 V cell boosted to 12 V', () => {
    const out = (name: string) => entry(name).fixture!.op!.nodeVoltages['out']!;
    expect(out('dcdc-buck-12v-to-5v')).toBeCloseTo(4.95, 1);
    expect(out('dcdc-buck-dropout')).toBeLessThan(4.5);
    expect(out('dcdc-boost-3v7-to-12v')).toBeCloseTo(11.97, 1);
    // Power in is power out over the efficiency: the cell gives about 1.84 A for 6 W.
    expect(-entry('dcdc-boost-3v7-to-12v').fixture!.op!.currents['V1']!).toBeCloseTo(1.84, 1);
  });
});
