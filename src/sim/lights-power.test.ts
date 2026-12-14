import { describe, expect, it } from 'vitest';
import {
  BB910,
  FLASHING_LED,
  GRAIN_OF_WHEAT,
  NEON,
  bb910,
  bpw34,
  electromagnetModule,
  flashingLed,
  grainOfWheat,
  irf520Module,
  junctionCapacitance,
  ky008,
  laserDiode,
  laserReceiver,
  ne2,
  relayModule4,
  slottedSwitch,
  starPowerLed,
} from '../model';
import { C, R, V } from './testing/elements';
import { partsNetlist, type Part } from './testing/parts';
import { OVER_VOLTAGE, REVERSED, supplyFaults } from './testing/supply-faults';
import { part, rmsCurrent, runMains, wired } from './testing/household';
import { Run } from './run';

/**
 * #273 and #244: diodes, lamps and light parts, and the power control and
 * output modules, against their datasheets' behaviour.
 */

const run = (parts: readonly Part[], extra: Parameters<typeof partsNetlist>[1], t = 0.005) => {
  const r = new Run(partsNetlist(parts, extra), { sampleInterval: 1e-3 });
  r.advance(t);
  return r;
};
const volts = (r: Run, node: string) => r.values().nodeVoltages[node] ?? 0;
const amps = (r: Run, element: string) => r.values().elements[element]?.current ?? 0;
const digital = (r: Run, component: string, t: number) =>
  r.advance(t).samples.at(-1)?.digital?.[component];
const faultKinds = (r: Run) => r.faults.map((f) => `${f.kind}:${f.severity}`);

describe('BPW34 photodiode (#273)', () => {
  /** Reverse biased from 5 V through 10 kΩ: the voltage across the resistor follows the light. */
  const reverse = (light: number) =>
    run(
      [{ id: 'D1', definition: bpw34, pins: { cathode: 'vcc', anode: 'out' }, stimuli: { light } }],
      [V('Vcc', 'vcc', '0', 5), R('load', 'out', '0', 10e3)],
    );

  it('reverse biased, its current follows the light: about 70 µA at 1000 lx', () => {
    expect(volts(reverse(1000), 'out')).toBeCloseTo(0.7, 1);
    expect(volts(reverse(100), 'out')).toBeCloseTo(0.07, 2);
  });

  it('on its own (photovoltaic) it makes about 0.35 V in bright light', () => {
    const r = run(
      [
        {
          id: 'D1',
          definition: bpw34,
          pins: { anode: 'out', cathode: '0' },
          stimuli: { light: 1000 },
        },
      ],
      [R('meter', 'out', '0', 10e6)],
    );
    expect(volts(r, 'out')).toBeGreaterThan(0.3);
    expect(volts(r, 'out')).toBeLessThan(0.4);
  });

  it('forward biased straight across 5 V it burns out', () => {
    const r = run(
      [{ id: 'D1', definition: bpw34, pins: { anode: 'vcc', cathode: '0' } }],
      [V('Vcc', 'vcc', '0', 5)],
    );
    expect(faultKinds(r)).toContain('overCurrent:damage');
  });
});

describe('650 nm laser diode (#273)', () => {
  const laser = (supply: number, resistor: number) =>
    run(
      [{ id: 'LD1', definition: laserDiode, pins: { common: 'a', ld: '0', pd: 'pd' } }],
      [
        V('Vcc', 'vcc', '0', supply),
        R('limit', 'vcc', 'a', resistor),
        V('Vpd', '0', 'pdb', 5),
        R('pdLoad', 'pd', 'pdb', 10e3),
      ],
      0.01,
    );

  it('lases above its threshold current and its beam lights', () => {
    const on = laser(5, 100);
    expect(amps(on, 'LD1/d')).toBeGreaterThan(0.025);
    expect(amps(on, 'LD1/d')).toBeLessThan(0.035);
    expect(digital(on, 'LD1', 0.02)?.lasing).toBe(true);
    expect(on.faults).toEqual([]);
  });

  it('below threshold it only glows: no beam', () => {
    const dim = laser(5, 270);
    expect(amps(dim, 'LD1/d')).toBeLessThan(0.02);
    expect(digital(dim, 'LD1', 0.02)?.lasing).toBe(false);
  });

  it('the monitor photodiode passes a current that follows the laser', () => {
    const on = laser(5, 100);
    // About 0.6 % of 30 mA through 10 kΩ.
    expect(Math.abs(volts(on, 'pd') - volts(on, 'pdb'))).toBeGreaterThan(1);
  });

  it('with no resistor its current is far over 40 mA: a Fault', () => {
    expect(faultKinds(laser(5, 1))).toContain('overCurrent:damage');
  });
});

describe('BB910 varactor (#273)', () => {
  it('its capacitance falls as the reverse voltage rises (38 pF at 1 V, about 2.6 pF at 28 V)', () => {
    const j = { potential: BB910.potential, grading: BB910.grading };
    expect(junctionCapacitance(BB910.cjo, j, -1) * 1e12).toBeCloseTo(38, -1);
    expect(junctionCapacitance(BB910.cjo, j, -28) * 1e12).toBeGreaterThan(2);
    expect(junctionCapacitance(BB910.cjo, j, -28) * 1e12).toBeLessThan(3.2);
  });

  it('charged through 1 MΩ, it charges faster at higher reverse voltage', () => {
    // Time to reach 63 % of the step from 0 V: a smaller capacitance charges sooner.
    const charge = (volts: number) => {
      const r = new Run(
        partsNetlist(
          [{ id: 'D1', definition: bb910, pins: { anode: '0', cathode: 'k' } }],
          [V('Vb', 'vb', '0', volts), R('feed', 'vb', 'k', 1e6)],
        ),
        { sampleInterval: 1e-6 },
      );
      const samples = r.advance(200e-6).samples;
      return samples.find((s) => (s.nodeVoltages.k ?? 0) >= 0.63 * volts)?.time ?? Infinity;
    };
    expect(charge(25)).toBeLessThan(charge(2));
  });

  it('more than 30 V reverse across it: a Fault', () => {
    const r = run(
      [{ id: 'D1', definition: bb910, pins: { anode: '0', cathode: 'k' } }],
      [V('Vb', 'vb', '0', 36), R('feed', 'vb', 'k', 10e3)],
    );
    expect(faultKinds(r).some((k) => k.startsWith('overVoltage'))).toBe(true);
  });
});

describe('NE-2 neon lamp (#273)', () => {
  const neon = (supply: number, t = 0.05) =>
    run(
      [{ id: 'N1', definition: ne2, pins: { a: 'a', b: '0' } }],
      [V('Vs', 'vs', '0', supply), R('ballast', 'vs', 'a', 100e3)],
      t,
    );

  it('stays dark below its 90 V strike voltage', () => {
    const r = neon(80);
    expect(Math.abs(amps(r, 'N1/arc'))).toBeLessThan(1e-6);
    expect(volts(r, 'a')).toBeGreaterThan(79);
  });

  it('strikes above 90 V and then holds about 60 V', () => {
    const r = neon(120);
    expect(volts(r, 'a')).toBeGreaterThan(57);
    expect(volts(r, 'a')).toBeLessThan(64);
    expect(amps(r, 'N1/arc')).toBeGreaterThan(0.0004);
  });

  it('on DC only the negative electrode glows', () => {
    const r = neon(120);
    expect(amps(r, 'N1/glowB')).toBeGreaterThan(1e-4);
    expect(amps(r, 'N1/glowA')).toBeLessThan(0);
  });

  it('with a capacitor across it and a big resistor, it flashes (a relaxation oscillator)', () => {
    const r = new Run(
      partsNetlist(
        [{ id: 'N1', definition: ne2, pins: { a: 'a', b: '0' } }],
        [V('Vs', 'vs', '0', 120), R('ballast', 'vs', 'a', 10e6), C('cap', 'a', '0', 0.1e-6)],
      ),
      { sampleInterval: 1e-4 },
    );
    const samples = r.advance(4).samples;
    let flashes = 0;
    let lit = false;
    for (const s of samples) {
      const now = (s.elements['N1/arc']?.current ?? 0) > 1e-4;
      if (now && !lit) flashes += 1;
      lit = now;
    }
    // 1.6 s to charge to 90 V at first, then about 0.9 s from 60 V back up each time.
    expect(flashes).toBeGreaterThanOrEqual(3);
    expect(flashes).toBeLessThanOrEqual(5);
    expect(Math.max(...samples.map((s) => s.nodeVoltages.a ?? 0))).toBeLessThan(
      NEON.strikeVoltage + 2,
    );
    expect(r.faults).toEqual([]);
  });

  it('with no resistor it takes far too much current: a Fault', () => {
    const r = run(
      [{ id: 'N1', definition: ne2, pins: { a: 'vs', b: '0' } }],
      [V('Vs', 'vs', '0', 120, 10)],
      0.02,
    );
    expect(faultKinds(r)).toContain('overCurrent:damage');
  });
});

describe('grain-of-wheat bulb (#273)', () => {
  it('a cold filament draws a surge, then settles at 60 mA as it heats', () => {
    const r = new Run(
      partsNetlist(
        [{ id: 'L1', definition: grainOfWheat, pins: { '1': 'v', '2': '0' } }],
        [V('Vs', 'v', '0', GRAIN_OF_WHEAT.voltage)],
      ),
      { sampleInterval: 1e-3 },
    );
    const samples = r.advance(0.5).samples;
    const current = (i: number) => samples[i]!.elements['L1/filament']!.current;
    expect(current(0)).toBeGreaterThan(0.3);
    expect(current(samples.length - 1)).toBeCloseTo(GRAIN_OF_WHEAT.current, 2);
    expect(samples.at(-1)!.digital?.L1?.glow).toBeGreaterThan(0.9);
  });

  it('burns out above 130 % of its 12 V', () => {
    const r = new Run(
      partsNetlist(
        [{ id: 'L1', definition: grainOfWheat, pins: { '1': 'v', '2': '0' } }],
        [V('Vs', 'v', '0', 18)],
      ),
    );
    r.advance(0.3);
    expect(r.isDamaged('L1')).toBe(true);
  });
});

describe('flashing LED (#273)', () => {
  it('blinks on its own about twice a second', () => {
    const r = new Run(
      partsNetlist(
        [{ id: 'F1', definition: flashingLed, pins: { anode: 'a', cathode: '0' } }],
        [V('Vs', 'vs', '0', 9), R('limit', 'vs', 'a', 330)],
      ),
      { sampleInterval: 1e-3 },
    );
    const samples = r.advance(2).samples;
    const lit = samples.map((s) => (s.elements['F1/d']?.current ?? 0) > 0.005);
    let edges = 0;
    for (let i = 1; i < lit.length; i++) if (lit[i] && !lit[i - 1]) edges += 1;
    // About 2 Hz: 3 to 5 turn-ons in 2 s.
    expect(edges).toBeGreaterThanOrEqual(3);
    expect(edges).toBeLessThanOrEqual(5);
    expect(FLASHING_LED.halfPeriod * 2).toBeCloseTo(0.5, 6);
    expect(r.faults).toEqual([]);
  });

  it('straight across 9 V with no resistor it takes too much current: a Fault', () => {
    const r = run(
      [{ id: 'F1', definition: flashingLed, pins: { anode: 'vs', cathode: '0' } }],
      [V('Vs', 'vs', '0', 9)],
      0.05,
    );
    expect(faultKinds(r)).toContain('overCurrent:damage');
  });
});

describe('1 W / 3 W star power LED (#273)', () => {
  const star = (power: string, resistor: number) =>
    run(
      [
        {
          id: 'P1',
          definition: starPowerLed,
          pins: { anode: 'a', cathode: '0' },
          settings: { power },
        },
      ],
      [V('Vs', 'vs', '0', 9), R('limit', 'vs', 'a', resistor)],
    );

  it('runs at about 350 mA (1 W) behind an 18 Ω resistor from 9 V', () => {
    const r = star('1W', 18);
    expect(amps(r, 'P1/d')).toBeGreaterThan(0.28);
    expect(amps(r, 'P1/d')).toBeLessThan(0.4);
    expect(r.faults.filter((f) => f.severity === 'damage')).toEqual([]);
  });

  it('a 3 W die takes more current than a 1 W die at the same voltage', () => {
    expect(amps(star('3W', 33), 'P1/d')).toBeGreaterThan(amps(star('1W', 33), 'P1/d'));
  });

  it('with no current limit it burns out', () => {
    expect(faultKinds(star('1W', 0.1))).toContain('overCurrent:damage');
  });
});

describe('slotted optical switch (#273)', () => {
  const slot = (blocked: boolean) =>
    run(
      [
        {
          id: 'U1',
          definition: slottedSwitch,
          pins: { a: 'led', k: '0', c: 'out', e: '0' },
          stimuli: { blocked },
        },
      ],
      [V('Vcc', 'vcc', '0', 5), R('rled', 'vcc', 'led', 220), R('pull', 'vcc', 'out', 10e3)],
    );

  it('with the slot clear its output is pulled low; blocked it goes high', () => {
    expect(volts(slot(false), 'out')).toBeLessThan(0.5);
    expect(volts(slot(true), 'out')).toBeGreaterThan(4.5);
  });

  it('a blocked Stimulus during a Run moves the output', () => {
    const r = slot(false);
    r.setStimulus('U1', 'blocked', true);
    r.advance(0.01);
    expect(volts(r, 'out')).toBeGreaterThan(4.5);
  });
});

describe('4-channel relay module (#244)', () => {
  const module = (inputs: Readonly<Record<string, string>>, jdVccJumper = true) =>
    run(
      [
        {
          id: 'K',
          definition: relayModule4,
          pins: { gnd: '0', vcc: 'v5', no1: 'lamp', com1: 'v5', ...inputs },
          settings: { jdVccJumper },
        },
      ],
      [V('V5', 'v5', '0', 5), R('lamp', 'lamp', '0', 100)],
      0.05,
    );

  it('active low: IN1 pulled low closes relay 1', () => {
    expect(volts(module({ in1: '0' }), 'lamp')).toBeGreaterThan(4.9);
  });

  it('IN1 high (or left open) leaves relay 1 off', () => {
    expect(volts(module({ in1: 'v5' }), 'lamp')).toBeLessThan(0.1);
  });

  it('with the JD-VCC jumper off and nothing on JD-VCC, the relays have no power', () => {
    expect(volts(module({ in1: '0' }, false), 'lamp')).toBeLessThan(0.1);
  });

  it('a reversed or too-high VCC gives a Fault', () => {
    expect(supplyFaults(relayModule4, 'vcc', 12)).toContainEqual(OVER_VOLTAGE);
    expect(supplyFaults(relayModule4, 'vcc', -5)).toContainEqual(REVERSED);
  });
});

describe('solid-state relay (#244)', () => {
  /** Mains → SSR 1 → SSR 2 → lamp → neutral; a battery on the input. */
  const ssrCircuit = (inputOn: boolean) =>
    runMains(
      wired(
        [
          part('mains', 'mains-supply'),
          part('ssr', 'solid-state-relay'),
          part('lamp', 'lamp-holder', { wattage: 60 }),
          part('bat', 'battery', { voltage: inputOn ? 9 : 1.5 }),
        ],
        [
          ['mains.L', 'ssr.load1'],
          ['ssr.load2', 'lamp.L'],
          ['lamp.N', 'mains.N'],
          ['bat.positive', 'ssr.plus'],
          ['bat.negative', 'ssr.minus'],
        ],
      ),
    );

  it('with its input on, it switches a mains lamp on', () => {
    const r = ssrCircuit(true);
    r.until(0.2);
    expect(rmsCurrent(r, 'lamp/filament')).toBeGreaterThan(0.2);
    expect(r.faults().filter((f) => f.severity === 'damage')).toEqual([]);
  });

  it('with its input off (1.5 V is below its 3 V turn-on), the lamp stays off', () => {
    const r = ssrCircuit(false);
    r.until(0.2);
    expect(rmsCurrent(r, 'lamp/filament')).toBeLessThan(0.01);
  });

  it('turned on at a peak of the mains, it waits for the next zero crossing', () => {
    const r = ssrCircuit(false);
    // 50 Hz peaks 5 ms after each zero crossing: turn the input on at a peak.
    r.until(0.105);
    r.setSetting('bat', 'voltage', 9);
    const waiting = r.until(0.109).filter((s) => s.time > 0.1052);
    expect(waiting.length).toBeGreaterThan(0);
    for (const s of waiting)
      expect(Math.abs(s.elements['lamp/filament']?.current ?? 0)).toBeLessThan(0.001);
    const after = r.until(0.13).filter((s) => s.time > 0.112);
    expect(after.some((s) => Math.abs(s.elements['lamp/filament']?.current ?? 0) > 0.2)).toBe(true);
  });
});

describe('IRF520 MOSFET module (#244)', () => {
  const motor = (signal: number) =>
    run(
      [
        {
          id: 'Q',
          definition: irf520Module,
          pins: { sig: 'sig', gnd: '0', vin: 'v12', vplus: 'v12', vminus: 'm', gndIn: '0' },
        },
      ],
      [V('Vsig', 'sig', '0', signal), V('V12', 'v12', '0', 12), R('motor', 'v12', 'm', 24)],
    );

  it('from a 5 V Pin it turns on well: most of 12 V reaches the load', () => {
    expect(12 - volts(motor(5), 'm')).toBeGreaterThan(10);
  });

  it('from a 3.3 V Pin it barely turns on: only tens of milliamps', () => {
    const r = motor(3.3);
    const current = (12 - volts(r, 'm')) / 24;
    expect(current).toBeLessThan(0.05);
    expect(current).toBeGreaterThan(0.001);
  });

  it('more than 24 V on VIN, or VIN reversed: a Fault', () => {
    expect(supplyFaults(irf520Module, 'vin', 30)).toContainEqual(OVER_VOLTAGE);
    expect(supplyFaults(irf520Module, 'vin', -12)).toContainEqual(REVERSED);
  });
});

describe('lasers and the laser receiver (#244, #273)', () => {
  const tripwire = (options: { laser?: number; aimed?: boolean; blocked?: boolean } = {}) =>
    run(
      [
        { id: 'L', definition: ky008, pins: { s: 's', gnd: '0' } },
        {
          id: 'RX',
          definition: laserReceiver,
          pins: { out: 'out', vcc: 'v5', gnd: '0' },
          settings: { aimed: options.aimed ?? true },
          stimuli: { blocked: options.blocked ?? false },
        },
      ],
      [V('V5', 'v5', '0', 5), V('Vs', 's', '0', options.laser ?? 5)],
      0.01,
    );

  it('the KY-008 lases from a 5 V or a 3.3 V Pin', () => {
    expect(digital(tripwire(), 'L', 0.02)?.lasing).toBe(true);
    expect(digital(tripwire({ laser: 3.3 }), 'L', 0.02)?.lasing).toBe(true);
    expect(digital(tripwire({ laser: 0 }), 'L', 0.02)?.lasing).toBe(false);
  });

  it("the receiver's OUT is HIGH while a lit laser is aimed at it", () => {
    expect(volts(tripwire(), 'out')).toBeGreaterThan(4);
  });

  it('OUT is LOW with the laser off, not aimed, or the beam blocked', () => {
    expect(volts(tripwire({ laser: 0 }), 'out')).toBeLessThan(0.5);
    expect(volts(tripwire({ aimed: false }), 'out')).toBeLessThan(0.5);
    expect(volts(tripwire({ blocked: true }), 'out')).toBeLessThan(0.5);
  });

  it('blocking the beam during a Run drops OUT, and clearing it brings it back', () => {
    const r = tripwire();
    r.setStimulus('RX', 'blocked', true);
    r.advance(0.02);
    expect(volts(r, 'out')).toBeLessThan(0.5);
    r.setStimulus('RX', 'blocked', false);
    r.advance(0.03);
    expect(volts(r, 'out')).toBeGreaterThan(4);
  });

  it('the KY-008 on 9 V: a supply Fault', () => {
    expect(supplyFaults(ky008, 's', 9)).toContainEqual(OVER_VOLTAGE);
  });
});

describe('electromagnet module (#244)', () => {
  const magnet = (signal: number) => {
    const r = new Run(
      partsNetlist(
        [{ id: 'EM', definition: electromagnetModule, pins: { s: 's', vcc: 'v5', gnd: '0' } }],
        [V('V5', 'v5', '0', 5), V('Vs', 's', '0', signal)],
      ),
      { sampleInterval: 1e-3 },
    );
    return r;
  };

  it('S high: about 200 mA in the coil, and it holds the steel puck', () => {
    const r = magnet(5);
    const state = r.advance(0.1).samples.at(-1)!.digital?.EM;
    expect(amps(r, 'EM/coil')).toBeGreaterThan(0.15);
    expect(state?.energised).toBe(true);
  });

  it('S low: no current and it lets go', () => {
    const r = magnet(0);
    const state = r.advance(0.1).samples.at(-1)!.digital?.EM;
    expect(Math.abs(amps(r, 'EM/coil'))).toBeLessThan(0.001);
    expect(state?.energised).toBe(false);
  });

  it('its built-in flyback diode clamps the kick when the coil switches off', () => {
    const r = new Run(
      partsNetlist(
        [{ id: 'EM', definition: electromagnetModule, pins: { s: 's', vcc: 'v5', gnd: '0' } }],
        [V('V5', 'v5', '0', 5), V('Vs', 's', '0', 5)],
      ),
      { sampleInterval: 1e-4 },
    );
    r.advance(0.1);
    r.setElements([V('Vs', 's', '0', 0)]);
    const samples = r.advance(0.12).samples;
    const peak = Math.max(...samples.map((s) => s.nodeVoltages['EM#c'] ?? 0));
    expect(peak).toBeLessThan(6.5);
    expect(r.faults.filter((f) => f.severity === 'damage')).toEqual([]);
  });

  it('a reversed supply gives a Fault', () => {
    expect(supplyFaults(electromagnetModule, 'vcc', -5)).toContainEqual(REVERSED);
  });
});
