import { describe, expect, it } from 'vitest';
import {
  builtInDefinitions,
  lampHolder,
  mainsSupply,
  pushButton,
  type ComponentDefinition,
} from '../model';
import { Run } from './run';
import { C, R, V } from './testing/elements';
import { partsNetlist, type Part } from './testing/parts';
import { TransientSimulation, type Sample } from './transient';

/**
 * #271 discrete MOSFETs and JFETs, #272 thyristors: each Catalogue entry built
 * from its real definition and run through the solver.
 */

const def = (id: string): ComponentDefinition => builtInDefinitions.requireComponent(id);
const part = (id: string, definitionId: string, pins: Record<string, string>): Part => ({
  id,
  definition: def(definitionId),
  pins,
});

function run(parts: readonly Part[], extra: Parameters<typeof partsNetlist>[1], seconds: number) {
  const sim = new TransientSimulation(partsNetlist(parts, extra), { sampleInterval: 1e-3 });
  const samples = sim.advance(seconds);
  expect(sim.result.status).toBe('ok');
  return { sim, samples, last: samples.at(-1)! };
}

const faultsOf = (parts: readonly Part[], extra: Parameters<typeof partsNetlist>[1]) => {
  const r = new Run(partsNetlist(parts, extra), { sampleInterval: 1e-3 });
  r.advance(0.02);
  return r.faults.filter((f) => f.components.includes('Q'));
};

/** Drain current and drain–source voltage of a MOSFET `Q` switching `load` Ω from `supply` V. */
function lowSide(id: string, gateVolts: number, load: number, supply = 12) {
  const { last } = run(
    [part('Q', id, { drain: 'd', gate: 'g', source: '0' })],
    [V('vdd', 'vdd', '0', supply), R('load', 'vdd', 'd', load), V('vg', 'g', '0', gateVolts)],
    0.01,
  );
  const current = last.elements['load']!.current;
  const vds = last.nodeVoltages['d']!;
  return { current, vds, rds: vds / current };
}

describe('#271 MOSFETs: threshold, on-resistance by gate drive, body diode, gate capacitance', () => {
  it('[unit] the IRLZ44N is fully on from 5 V: about 25 mΩ, and about 20 mΩ at 10 V', () => {
    expect(lowSide('irlz44n-mosfet', 5, 2).rds).toBeCloseTo(0.025, 3);
    expect(lowSide('irlz44n-mosfet', 10, 2).rds).toBeLessThan(0.022);
    expect(lowSide('irlz44n-mosfet', 4, 2).rds).toBeLessThan(0.035);
  });

  it('[unit] the IRF540N is only fully on from 10 V; from 5 V it drops far more, and from 3.3 V it starves the load', () => {
    const at10 = lowSide('irf540n-mosfet', 10, 2);
    const at5 = lowSide('irf540n-mosfet', 5, 2);
    const at33 = lowSide('irf540n-mosfet', 3.3, 2);
    expect(at10.rds).toBeLessThan(0.05);
    expect(at5.rds).toBeGreaterThan(3 * lowSide('irlz44n-mosfet', 5, 2).rds);
    // Saturated: it passes only a fraction of an amp and drops most of the supply.
    expect(at33.current).toBeLessThan(0.5);
    expect(at33.vds).toBeGreaterThan(10);
  });

  it('[unit] the AO3400 is on from 2.5 V; the 2N7000 and BS170 need more, and all are off at 0 V', () => {
    expect(lowSide('ao3400-breakout', 2.5, 10).rds).toBeLessThan(0.07);
    for (const id of ['2n7000-mosfet', 'bs170-mosfet']) {
      expect(lowSide(id, 10, 1000).rds).toBeLessThan(1.5);
      expect(lowSide(id, 0, 1000).current).toBeLessThan(1e-6);
    }
    expect(lowSide('ao3400-breakout', 0, 10).current).toBeLessThan(1e-6);
  });

  it('[unit] the IRF9540 P-channel switches the + side when its gate is pulled 10 V below its source', () => {
    const high = (gate: number) =>
      run(
        [part('Q', 'irf9540-mosfet', { source: 'vdd', gate: 'g', drain: 'out' })],
        [V('vdd', 'vdd', '0', 12), R('load', 'out', '0', 12), V('vg', 'g', '0', gate)],
        0.01,
      ).last;
    expect(high(12).nodeVoltages['out']!).toBeLessThan(0.01);
    expect(high(2).nodeVoltages['out']!).toBeGreaterThan(11.5);
  });

  it('[unit] the body diode conducts when the drain is pulled below the source', () => {
    const { last } = run(
      [part('Q', 'irlz44n-mosfet', { drain: 'd', gate: '0', source: '0' })],
      [V('v', 'v', '0', -5), R('r', 'v', 'd', 100)],
      0.01,
    );
    expect(last.nodeVoltages['d']!).toBeGreaterThan(-0.9);
    expect(last.nodeVoltages['d']!).toBeLessThan(-0.4);
  });

  it('[unit] the gate capacitance delays switching: through 10 kΩ the IRLZ44N takes microseconds to turn on', () => {
    const sim = new TransientSimulation(
      partsNetlist(
        [part('Q', 'irlz44n-mosfet', { drain: 'd', gate: 'g', source: '0' })],
        [
          V('vdd', 'vdd', '0', 12),
          R('load', 'vdd', 'd', 12),
          V('vg', 'in', '0', 5),
          R('rg', 'in', 'g', 10e3),
        ],
      ),
      { sampleInterval: 1e-6 },
    );
    const samples = sim.advance(100e-6);
    const at = (t: number) => samples.find((s) => s.time >= t - 1e-12)!;
    // τ = 10 kΩ × 1.7 nF = 17 µs: still off at 2 µs, fully on by 100 µs.
    expect(at(2e-6).nodeVoltages['d']!).toBeGreaterThan(11);
    expect(at(100e-6).nodeVoltages['d']!).toBeLessThan(0.1);
  });

  it('[unit] a floating gate drifts: the MOSFET creeps on by itself over a few seconds', () => {
    const { samples } = run(
      [part('Q', 'irlz44n-mosfet', { drain: 'd', source: '0' })],
      [V('vdd', 'vdd', '0', 12), R('load', 'vdd', 'd', 12)],
      6,
    );
    const at = (t: number) => samples.find((s) => s.time >= t - 1e-9)!;
    expect(at(0.05).elements['load']!.current).toBeLessThan(0.01);
    expect(at(6).elements['load']!.current).toBeGreaterThan(0.5);
  });

  it('[unit] a 10 kΩ pull-down stops the drift', () => {
    const { last } = run(
      [part('Q', 'irlz44n-mosfet', { drain: 'd', gate: 'g', source: '0' })],
      [V('vdd', 'vdd', '0', 12), R('load', 'vdd', 'd', 12), R('pull', 'g', '0', 10e3)],
      6,
    );
    expect(last.elements['load']!.current).toBeLessThan(1e-3);
  });

  it('[unit] over gate–source voltage is a Fault: 25 V on a ±20 V gate damages it', () => {
    const faults = faultsOf(
      [part('Q', '2n7000-mosfet', { drain: 'd', gate: 'g', source: '0' })],
      [V('vdd', 'vdd', '0', 5), R('load', 'vdd', 'd', 1000), V('vg', 'g', '0', 25)],
    );
    expect(faults.map((f) => [f.kind, f.severity, f.channel])).toContainEqual([
      'overVoltage',
      'damage',
      'gate',
    ]);
  });

  it('[unit] so is a gate pulled too far negative, and too much drain current', () => {
    const reversed = faultsOf(
      [part('Q', 'ao3400-breakout', { drain: 'd', gate: 'g', source: '0' })],
      [V('vdd', 'vdd', '0', 5), R('load', 'vdd', 'd', 1000), V('vg', 'g', '0', -16)],
    );
    expect(reversed.some((f) => f.kind === 'overVoltage' && f.values.reverse)).toBe(true);
    // A 2N7000 is good for 200 mA: a 10 Ω load from 12 V asks for over 1 A.
    const over = faultsOf(
      [part('Q', '2n7000-mosfet', { drain: 'd', gate: 'g', source: '0' })],
      [V('vdd', 'vdd', '0', 12), R('load', 'vdd', 'd', 10), V('vg', 'g', '0', 10)],
    );
    expect(over.some((f) => f.kind === 'overCurrent' && f.severity === 'damage')).toBe(true);
  });

  it('[unit] a 60 V MOSFET across 80 V is an over-voltage Fault', () => {
    const faults = faultsOf(
      [part('Q', 'bs170-mosfet', { drain: 'd', gate: '0', source: '0' })],
      [V('vdd', 'vdd', '0', 80), R('load', 'vdd', 'd', 1e4)],
    );
    expect(faults.some((f) => f.kind === 'overVoltage' && f.severity === 'damage')).toBe(true);
  });

  it('[unit] the 2N7000 and BS170 have their drain and source legs swapped', () => {
    const legs = (id: string) => def(id).pins.map((p) => p.id);
    expect(legs('2n7000-mosfet')).toEqual(['source', 'gate', 'drain']);
    expect(legs('bs170-mosfet')).toEqual(['drain', 'gate', 'source']);
  });
});

describe('#271 JFETs: I_DSS and pinch-off', () => {
  const drain = (id: string, gate: number) =>
    run(
      [part('Q', id, { drain: 'd', gate: 'g', source: '0' })],
      [V('vdd', 'vdd', '0', 9), R('rd', 'vdd', 'd', 100), V('vg', 'g', '0', gate)],
      0.01,
    ).last.elements['rd']!.current;

  it('[unit] with the gate on the source, I_DSS flows: about 0.6 mA in a J201, 3 mA in a 2N5457', () => {
    expect(drain('j201-jfet', 0)).toBeGreaterThan(0.55e-3);
    expect(drain('j201-jfet', 0)).toBeLessThan(0.7e-3);
    expect(drain('2n5457-jfet', 0)).toBeGreaterThan(2.8e-3);
    expect(drain('2n5457-jfet', 0)).toBeLessThan(3.4e-3);
  });

  it('[unit] a negative gate turns it down, and past the pinch-off it is off', () => {
    expect(drain('2n5457-jfet', -0.9)).toBeCloseTo(3e-3 * 0.25 * 1.09, 4);
    expect(drain('j201-jfet', -1)).toBeLessThan(1e-8);
    expect(drain('2n5457-jfet', -2)).toBeLessThan(1e-8);
  });

  it('[unit] a self-biased JFET is a constant-current source for an LED', () => {
    const current = (supply: number) =>
      run(
        [
          part('Q', '2n5457-jfet', { drain: 'd', gate: '0', source: 's' }),
          part('led', 'led', { anode: 'vdd', cathode: 'd' }),
        ],
        [V('vdd', 'vdd', '0', supply), R('rs', 's', '0', 100)],
        0.01,
      ).last.elements['rs']!.current;
    expect(Math.abs(current(12) - current(6)) / current(6)).toBeLessThan(0.1);
  });
});

/** The SCR `Q` in a 9 V alarm: 470 Ω load, gate through 1 kΩ from a held button. */
function scrAlarm() {
  const parts: Part[] = [
    part('Q', 'c106-scr', { anode: 'a', cathode: '0', gate: 'g' }),
    { id: 'btn', definition: pushButton, pins: { '1': 'vdd', '2': 'press' } },
  ];
  const r = new Run(
    partsNetlist(parts, [
      V('vdd', 'vdd', '0', 9),
      R('load', 'vdd', 'a', 470),
      R('rg', 'press', 'g', 1000),
    ]),
    { sampleInterval: 1e-3 },
  );
  const load = () => r.values().elements['load']!.current;
  return { r, load };
}

describe('#272 SCR: latches on, and stays on until its current falls below the holding current', () => {
  it('[unit] off until the gate is pulsed, then on after the pulse ends', () => {
    const { r, load } = scrAlarm();
    r.advance(0.05);
    expect(load()).toBeLessThan(1e-4);
    r.setStimulus('btn', 'pressed', true);
    r.advance(0.06);
    expect(load()).toBeGreaterThan(0.015);
    r.setStimulus('btn', 'pressed', false);
    r.advance(0.2);
    expect(load()).toBeGreaterThan(0.015);
    expect(r.faults).toEqual([]);
  });

  it('[unit] it lets go once the anode current falls below about 1 mA, and needs the gate again', () => {
    // A falling ramp: the anode current drops through the holding current.
    const sim = new TransientSimulation(
      partsNetlist(
        [part('Q', 'c106-scr', { anode: 'a', cathode: '0', gate: 'g' })],
        [
          {
            id: 'va',
            kind: 'voltageSource',
            nodes: ['va', '0'],
            voltage: 12,
            waveform: { shape: 'triangle', frequency: 5, amplitude: -6, offset: 6 },
          },
          R('load', 'va', 'a', 470),
          {
            id: 'vg',
            kind: 'voltageSource',
            nodes: ['gin', '0'],
            voltage: 0,
            waveform: { shape: 'square', frequency: 5, amplitude: -2.5, offset: 2.5, duty: 0.6 },
          },
          R('rg', 'gin', 'g', 10e3),
        ],
      ),
      { sampleInterval: 1e-3 },
    );
    const samples = sim.advance(0.4);
    const at = (t: number) => samples.find((s) => s.time >= t - 1e-9)!;
    const current = (t: number) => at(t).elements['load']!.current;
    // No gate yet: blocking at 12 V.
    expect(current(0.05)).toBeLessThan(1e-5);
    // Gated at 0.12 s and held on after the gate drive ends at 0.2 s.
    expect(current(0.25)).toBeGreaterThan(5e-3);
    // Off by the trough (the current fell below I_H), and still off as the supply rises again.
    expect(current(0.3)).toBeLessThan(1e-5);
    expect(current(0.31)).toBeLessThan(1e-5);
    // Find the holding current: the last current before it let go.
    const held = samples.filter((s) => s.time > 0.25 && s.time < 0.3);
    const lastOn = [...held].reverse().find((s) => s.elements['load']!.current > 1e-4)!;
    expect(lastOn.elements['load']!.current).toBeLessThan(3e-3);
  });

  it('[unit] over 400 V across it, either way, is a Fault', () => {
    const faults = (volts: number) =>
      faultsOf(
        [part('Q', 'c106-scr', { anode: 'a', cathode: '0', gate: '0' })],
        [V('v', 'v', '0', volts), R('load', 'v', 'a', 1e5)],
      );
    expect(faults(500).some((f) => f.kind === 'overVoltage' && !f.values.reverse)).toBe(true);
    expect(faults(-500).some((f) => f.kind === 'overVoltage' && f.values.reverse)).toBe(true);
    expect(faults(300)).toEqual([]);
  });
});

/** Mean power in the lamp over the last 0.1 s of `samples`, over 60 W. */
function lampFraction(samples: readonly Sample[]) {
  const window = samples.filter((s) => s.time > samples.at(-1)!.time - 0.1);
  const power = window.reduce((sum, s) => {
    const filament = s.elements['lamp/filament']!;
    return sum + filament.current * filament.voltage;
  }, 0);
  return power / window.length / 60;
}

/** A TRIAC–DIAC lamp dimmer on the Mains supply, the pot set to `pot` Ω. */
function dimmer(pot: number) {
  const parts: Part[] = [
    { id: 'mains', definition: mainsSupply, pins: { L: 'L', N: '0', E: '0' } },
    { id: 'lamp', definition: lampHolder, pins: { L: 'L', N: 'mt2' } },
    part('T', 'bt136-triac', { mt2: 'mt2', mt1: '0', gate: 'g' }),
    part('D', 'db3-diac', { a1: 'c', a2: 'g' }),
  ];
  const sim = new TransientSimulation(
    partsNetlist(parts, [R('pot', 'mt2', 'c', pot), C('ct', 'c', '0', 100e-9)]),
    { sampleInterval: 1e-4 },
  );
  const samples = sim.advance(0.3);
  expect(sim.result.status).toBe('ok');
  return samples;
}

describe('#272 TRIAC and DIAC: phase-angle dimming on the Mains supply (ADR-0067)', () => {
  it('[unit] the TRIAC conducts both ways: the lamp gets current in both half-cycles', () => {
    const samples = dimmer(47e3);
    const window = samples.filter((s) => s.time > 0.2);
    const currents = window.map((s) => s.elements['lamp/filament']!.current);
    expect(Math.max(...currents)).toBeGreaterThan(0.2);
    expect(Math.min(...currents)).toBeLessThan(-0.2);
  });

  it('[unit] more resistance fires it later in each half-cycle, so the lamp is dimmer', () => {
    const bright = lampFraction(dimmer(47e3));
    const dim = lampFraction(dimmer(220e3));
    expect(bright).toBeGreaterThan(0.6);
    expect(dim).toBeLessThan(bright - 0.2);
    expect(dim).toBeGreaterThan(0.02);
  });

  it('[unit] the DB3 breaks over at about 32 V and snaps back by several volts, either way', () => {
    const sim = new TransientSimulation(
      partsNetlist(
        [part('D', 'db3-diac', { a1: 'x', a2: '0' })],
        [
          {
            id: 'v',
            kind: 'voltageSource',
            nodes: ['v', '0'],
            voltage: 0,
            sine: { amplitude: 40, frequency: 10 },
          },
          R('r', 'v', 'x', 10e3),
        ],
      ),
      { sampleInterval: 1e-4 },
    );
    const samples = sim.advance(0.1);
    const x = samples.map((s) => s.nodeVoltages['x']!);
    expect(Math.max(...x)).toBeGreaterThan(29);
    expect(Math.max(...x)).toBeLessThan(35);
    expect(Math.min(...x)).toBeLessThan(-29);
    // At the source's peak it is conducting, well below its breakover voltage.
    const peak = samples.find((s) => s.time >= 0.025)!.nodeVoltages['x']!;
    expect(peak).toBeLessThan(Math.max(...x) - 4);
  });

  it('[unit] a TRIAC fired by a steady gate current conducts both half-cycles; with none it blocks', () => {
    const lamp = (gate: boolean) => {
      const parts: Part[] = [
        { id: 'mains', definition: mainsSupply, pins: { L: 'L', N: '0', E: '0' } },
        { id: 'lamp', definition: lampHolder, pins: { L: 'L', N: 'mt2' } },
        part('T', 'bt136-triac', { mt2: 'mt2', mt1: '0', gate: 'g' }),
      ];
      const sim = new TransientSimulation(
        partsNetlist(parts, gate ? [R('rg', 'mt2', 'g', 1000)] : [R('rg', 'g', '0', 1000)]),
        { sampleInterval: 1e-4 },
      );
      return lampFraction(sim.advance(0.2));
    };
    expect(lamp(true)).toBeGreaterThan(0.9);
    expect(lamp(false)).toBeLessThan(0.01);
  });
});

describe('#272 MOC3021 opto-TRIAC', () => {
  const opto = (ledVolts: number) => {
    const parts: Part[] = [
      part('U', 'moc3021-opto-triac', { '1': 'in', '2': '0', '4': '0', '6': 'm' }),
    ];
    const sim = new TransientSimulation(
      partsNetlist(parts, [
        {
          id: 'vac',
          kind: 'voltageSource',
          nodes: ['l', '0'],
          voltage: 0,
          sine: { amplitude: 34, frequency: 50 },
        },
        R('load', 'l', 'm', 1000),
        V('vin', 'vin', '0', ledVolts),
        R('rin', 'vin', 'in', 220),
      ]),
      { sampleInterval: 1e-4 },
    );
    const window = sim.advance(0.1).filter((s) => s.time > 0.06);
    return window.map((s) => s.elements['load']!.current);
  };

  it('[unit] about 15 mA in its LED fires its TRIAC both ways; with the LED off it blocks', () => {
    const on = opto(5);
    expect(Math.max(...on)).toBeGreaterThan(0.025);
    expect(Math.min(...on)).toBeLessThan(-0.025);
    const off = opto(0);
    expect(Math.max(...off.map(Math.abs))).toBeLessThan(1e-4);
  });
});

describe('#272 2N2646 UJT', () => {
  it('[unit] a relaxation oscillator: R = 47 kΩ and C = 100 nF flash at about 200 Hz', () => {
    const sim = new TransientSimulation(
      partsNetlist(
        [part('U', '2n2646-ujt', { emitter: 'e', b1: 'b1', b2: 'b2' })],
        [
          V('v', 'v', '0', 12),
          R('r2', 'v', 'b2', 470),
          R('r1', 'b1', '0', 47),
          R('re', 'v', 'e', 47e3),
          C('ce', 'e', '0', 100e-9),
        ],
      ),
      { sampleInterval: 2e-5 },
    );
    const samples = sim.advance(0.05);
    // Count firings: the emitter voltage collapsing.
    let firings = 0;
    for (let i = 1; i < samples.length; i += 1)
      if (samples[i - 1]!.nodeVoltages['e']! - samples[i]!.nodeVoltages['e']! > 2) firings += 1;
    const frequency = firings / 0.05;
    expect(frequency).toBeGreaterThan(150);
    expect(frequency).toBeLessThan(300);
    // It fires at η·V_BB + a diode drop: about 0.65 of 12 V.
    const peak = Math.max(...samples.filter((s) => s.time > 0.01).map((s) => s.nodeVoltages['e']!));
    expect(peak).toBeGreaterThan(7);
    expect(peak).toBeLessThan(9);
  });
});
