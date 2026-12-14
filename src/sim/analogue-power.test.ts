import { describe, expect, it } from 'vitest';
import {
  builtInComponents,
  cd4046Pll,
  functionGenerator,
  icl7660Inverter,
  led,
  lm2596Module,
  lm3914Driver,
  lm3914LedPin,
  mb102Module,
  mt3608Module,
  ne567Decoder,
  pam8403Module,
  regulator7905,
  regulator7912,
  regulatorLm317,
  regulatorLm337,
  regulatorMcp1700,
  speaker,
  tda2030Amplifier,
  tl431Reference,
  tp4056Module,
  xr2206Generator,
  type ComponentDefinition,
} from '../model';
import { solveDc } from './dc';
import { CHARGER } from './analogue-power';
import { Run } from './run';
import { C, R, S, V } from './testing/elements';
import { partsNetlist, type Part } from './testing/parts';
import { OVER_VOLTAGE, REVERSED, supplyFaults } from './testing/supply-faults';

/**
 * The analogue and power chips (#276) and power modules (#246), each against
 * its real Component definition.
 */

type Extra = Parameters<typeof partsNetlist>[1];
type Digital = Record<string, Record<string, number | boolean>>;

function run(parts: Part[], extra: Extra, until: number, sampleInterval = 1e-3) {
  const r = new Run(partsNetlist(parts, extra), { sampleInterval });
  r.advance(until);
  const digital = (r as unknown as { sim: { digitalState(): Digital } }).sim.digitalState() ?? {};
  return { run: r, v: r.values().nodeVoltages, digital };
}

const def = (id: string): ComponentDefinition => builtInComponents.find((d) => d.id === id)!;
const lm317 = (pins: Record<string, string> = {}): Part => ({
  id: 'U',
  definition: regulatorLm317,
  pins: { input: 'in', output: 'out', adj: 'adj', ...pins },
});
const fg = (frequency: number, amplitude: number, offset = 0): Part => ({
  id: 'G',
  definition: functionGenerator,
  pins: { positive: 'sig', negative: '0' },
  settings: { waveform: 'sine', frequency, amplitude, offset },
});

describe('LM317 and LM337 adjustable regulators', () => {
  const divider: Extra = [R('r1', 'out', 'adj', 240), R('r2', 'adj', '0', 720)];

  it('sets OUT to 1.25 V × (1 + R2/R1), plus the ADJ current through R2', () => {
    const { run: r, v } = run(
      [lm317()],
      [V('s', 'in', '0', 12), ...divider, R('l', 'out', '0', 50)],
      0.02,
    );
    expect(r.ok).toBe(true);
    expect(v.out).toBeCloseTo(5.04, 1);
    expect(v.out! - v.adj!).toBeCloseTo(1.25, 1);
  });

  it('drops out when IN is less than about 2 V above OUT', () => {
    const { v } = run([lm317()], [V('s', 'in', '0', 6), ...divider, R('l', 'out', '0', 10)], 0.02);
    expect(v.out).toBeLessThan(4.8);
    expect(v.out).toBeGreaterThan(4.2);
  });

  it('limits a short circuit to about 2 A', () => {
    const { v } = run(
      [lm317()],
      [V('s', 'in', '0', 12), ...divider, R('l', 'out', '0', 0.1)],
      0.02,
    );
    expect(v.out! / 0.1).toBeGreaterThan(1.5);
    expect(v.out! / 0.1).toBeLessThan(2.5);
  });

  it('shuts down when it overheats, then recovers to a lower duty', () => {
    const { digital, v } = run(
      [lm317()],
      [V('s', 'in', '0', 20), ...divider, R('l', 'out', '0', 5)],
      15,
      0.05,
    );
    expect(digital.U?.shutdown === true || (digital.U?.temperature as number) > 120).toBe(true);
    expect(v.out).toBeLessThan(5);
  });

  it('LM337 makes the mirror image from a negative input', () => {
    const { v } = run(
      [{ id: 'U', definition: regulatorLm337, pins: { input: 'in', output: 'out', adj: 'adj' } }],
      [V('s', '0', 'in', 12), ...divider, R('l', 'out', '0', 50)],
      0.02,
    );
    expect(v.out).toBeCloseTo(-5.05, 1);
  });

  it('solves with no load and any input', () => {
    for (const vin of [0, 0.5, 2, 4, 6.5, 9, 15, 30]) {
      const net = partsNetlist([lm317()], [V('s', 'in', '0', vin), ...divider]);
      expect(solveDc(net).status, `${vin} V`).toBe('ok');
    }
  });

  it('is damaged by over 40 V or a reversed input', () => {
    expect(supplyFaults(regulatorLm317, 'input', 50, 'output')).toContainEqual(OVER_VOLTAGE);
    expect(supplyFaults(regulatorLm317, 'input', -5, 'output')).toContainEqual(REVERSED);
  });
});

describe('7905 and 7912 negative regulators', () => {
  const neg = (definition: ComponentDefinition, vin: number, load: number) =>
    run(
      [{ id: 'U', definition, pins: { ground: '0', input: 'in', output: 'out' } }],
      [V('s', '0', 'in', vin), R('l', 'out', '0', load)],
      0.02,
    ).v;

  it('give −5 V and −12 V on the GND, IN, OUT pinout', () => {
    expect(regulator7905.pins.map((p) => p.id)).toEqual(['ground', 'input', 'output']);
    expect(neg(regulator7905, 9, 50).out).toBeCloseTo(-5, 1);
    expect(neg(regulator7912, 15, 100).out).toBeCloseTo(-12, 1);
  });

  it('follow the input below their dropout', () => {
    expect(neg(regulator7912, 10, 100).out).toBeGreaterThan(-9.5);
  });

  it('are damaged by a reversed input', () => {
    expect(supplyFaults(regulator7905, 'input', 5, 'ground')).toContainEqual(REVERSED);
  });
});

describe('MCP1700 low-dropout regulator', () => {
  const mcp = (vin: number, load: number, outputVoltage = 3.3) =>
    run(
      [
        {
          id: 'U',
          definition: regulatorMcp1700,
          pins: { ground: '0', vin: 'in', vout: 'out' },
          settings: { outputVoltage },
        },
      ],
      [V('s', 'in', '0', vin), R('l', 'out', '0', load)],
      0.02,
    ).v;

  it('holds its chosen output with only a few hundred millivolts to spare', () => {
    expect(mcp(3.7, 33).out).toBeCloseTo(3.3, 1);
    expect(mcp(3.5, 13.2).out).toBeGreaterThan(3.15);
    expect(mcp(5, 100, 1.8).out).toBeCloseTo(1.8, 1);
  });

  it('is damaged above 6 V', () => {
    expect(supplyFaults(regulatorMcp1700, 'vin', 9, 'ground')).toContainEqual(OVER_VOLTAGE);
  });
});

describe('TL431 shunt reference', () => {
  it('holds REF at 2.495 V, and a divider sets a higher voltage', () => {
    const alone = run(
      [{ id: 'U', definition: tl431Reference, pins: { ref: 'k', cathode: 'k', anode: '0' } }],
      [V('s', 'in', '0', 9), R('rs', 'in', 'k', 1000)],
      0.01,
    ).v;
    expect(alone.k).toBeCloseTo(2.495, 2);
    const divided = run(
      [{ id: 'U', definition: tl431Reference, pins: { ref: 'r', cathode: 'k', anode: '0' } }],
      [
        V('s', 'in', '0', 9),
        R('rs', 'in', 'k', 470),
        R('ra', 'k', 'r', 10e3),
        R('rb', 'r', '0', 10e3),
      ],
      0.01,
    ).v;
    expect(divided.k).toBeCloseTo(5, 1);
  });
});

describe('ICL7660 voltage inverter', () => {
  it('makes about −5 V from +5 V, sagging under load', () => {
    const at = (load: number) =>
      run(
        [{ id: 'U', definition: icl7660Inverter, pins: { '8': 'v', '3': '0', '5': 'out' } }],
        [V('s', 'v', '0', 5), R('l', 'out', '0', load)],
        0.02,
      ).v.out!;
    expect(at(100e3)).toBeCloseTo(-5, 0);
    expect(at(1000)).toBeLessThan(-4.5);
    expect(at(200)).toBeGreaterThan(at(1000));
  });

  it('is damaged above 10.5 V', () => {
    expect(supplyFaults(icl7660Inverter, '8', 15, '3')).toContainEqual(OVER_VOLTAGE);
  });
});

describe('TP4056 Li-ion charger', () => {
  const charger: Part = {
    id: 'U',
    definition: tp4056Module,
    pins: { inp: 'in', inn: '0', bp: 'b', bn: '0', outp: 'b' },
  };
  const cell = (voltage: number, capacity = 20): Part => ({
    id: 'B',
    definition: def('cell-18650'),
    pins: { positive: 'b', negative: '0' },
    settings: { voltage, capacity },
  });

  it('charges a Li-ion cell at the programmed current, so its voltage rises', () => {
    const { run: r, v, digital } = run([charger, cell(3.6)], [V('s', 'in', '0', 5)], 2, 0.01);
    expect(r.ok).toBe(true);
    expect(digital.U?.charging).toBe(true);
    expect(digital.U?.current as number).toBeCloseTo(1, 1);
    // 1 A for 2 s into 20 mAh: 0.56 mAh, 1.2 V × 0.56 / 20 = 33 mV, plus the cell's resistance.
    expect(v.b).toBeGreaterThan(3.6 + 0.03);
  });

  it('sets the current with the program resistor', () => {
    const slow: Part = { ...charger, settings: { programResistor: 10000 } };
    const { digital } = run([slow, cell(3.6)], [V('s', 'in', '0', 5)], 0.5, 0.01);
    expect(digital.U?.current as number).toBeCloseTo(0.12, 1);
  });

  it('holds 4.2 V, then stops once the current falls', () => {
    const { v, digital } = run([charger, cell(4)], [V('s', 'in', '0', 5)], 30, 0.1);
    expect(digital.U?.charged).toBe(true);
    expect(digital.U?.charging).toBe(false);
    expect(v.b).toBeGreaterThan(4.1);
    expect(v.b).toBeLessThan(4.25);
  });

  it('is damaged by more than 8 V at IN', () => {
    expect(supplyFaults(tp4056Module, 'inp', 12, 'inn')).toContainEqual(OVER_VOLTAGE);
  });

  describe('its DW01A protection, between B− and OUT−', () => {
    // The load is on OUT+ (B+) and OUT−, so its current goes through the protection switch.
    const protectedCharger: Part = { ...charger, pins: { ...charger.pins, outn: 'out' } };
    const state = (r: Run) => {
      const digital = (r as unknown as { sim: { digitalState(): Digital } }).sim.digitalState();
      const values = r.values();
      return {
        connected: digital?.U?.connected,
        cell: values.nodeVoltages.b ?? 0,
        load: Math.abs(values.elements.l?.current ?? 0),
      };
    };

    it('disconnects OUT− when the load runs the cell below 2.5 V, and reconnects once it is charged above 3 V', () => {
      // A 5 V USB supply, not yet plugged in to IN.
      const r = new Run(
        partsNetlist(
          [protectedCharger, cell(3)],
          [V('s', 'usb', '0', 5), S('plug', 'usb', 'in', false), R('l', 'b', 'out', 1.5)],
        ),
        { sampleInterval: 0.1 },
      );
      r.advance(1);
      expect(state(r)).toMatchObject({ connected: true });
      expect(state(r).load).toBeGreaterThan(1.5);

      r.advance(20);
      const cut = state(r);
      expect(cut.connected).toBe(false);
      expect(cut.cell).toBeLessThan(CHARGER.overDischarge + 0.1);
      expect(cut.load).toBeLessThan(1e-6);
      // Disconnected, the cell no longer runs down.
      r.advance(25);
      expect(state(r).cell).toBeCloseTo(cut.cell, 2);

      // Plugged in, it charges the cell with the load still cut off until it is above 3 V.
      r.setElements([S('plug', 'usb', 'in', true)]);
      r.advance(35);
      expect(state(r)).toMatchObject({ connected: false });
      expect(state(r).load).toBeLessThan(1e-6);
      r.advance(70);
      expect(state(r).connected).toBe(true);
      expect(state(r).load).toBeGreaterThan(1.5);
      expect(r.ok).toBe(true);
    });

    it('disconnects OUT− when the cell is pushed above 4.3 V, and reconnects once it falls back', () => {
      // A faulty 5 V charger straight on to B+, and a load on the cell itself to run it down after.
      const r = new Run(
        partsNetlist(
          [protectedCharger, cell(4.2)],
          [
            V('x', 'x', '0', 5, 0.2),
            S('sw', 'x', 'b', true),
            R('d', 'b', '0', 4),
            R('l', 'b', 'out', 10),
          ],
        ),
        { sampleInterval: 0.1 },
      );
      r.advance(2);
      const cut = state(r);
      expect(cut.cell).toBeGreaterThan(CHARGER.overCharge);
      expect(cut.connected).toBe(false);
      expect(cut.load).toBeLessThan(1e-6);

      r.setElements([S('sw', 'x', 'b', false)]);
      r.advance(4);
      const back = state(r);
      expect(back.cell).toBeLessThanOrEqual(CHARGER.overCharge);
      expect(back.connected).toBe(true);
      expect(back.load).toBeCloseTo(back.cell / 10, 2);
    });
  });
});

describe('Li-ion cells with a capacity', () => {
  it('discharge under a load: the voltage falls with the charge taken out', () => {
    const { v } = run(
      [
        {
          id: 'B',
          definition: def('cell-18650'),
          pins: { positive: 'b', negative: '0' },
          settings: { voltage: 3.7, capacity: 20 },
        },
      ],
      [R('l', 'b', '0', 3.7)],
      5,
      0.01,
    );
    // About 1 A for 5 s out of 20 mAh: 1.2 V × 1.39 / 20 = 83 mV, plus 50 mV in the cell.
    expect(v.b).toBeLessThan(3.7 - 0.1);
    expect(v.b).toBeGreaterThan(3.7 - 0.2);
  });
});

describe('MT3608 boost and LM2596 buck modules', () => {
  it('MT3608 raises 3.7 V to its setpoint, taking more current in than it gives out', () => {
    const { v, run: r } = run(
      [
        {
          id: 'U',
          definition: mt3608Module,
          pins: { vinp: 'in', vinn: '0', voutp: 'out', voutn: '0' },
          settings: { outputVoltage: 5 },
        },
      ],
      [V('s', 'in', '0', 3.7, 0.05), R('l', 'out', '0', 10)],
      0.3,
    );
    expect(v.out).toBeCloseTo(5, 1);
    const elements = r.values().elements;
    expect(Math.abs(elements['s']!.current)).toBeGreaterThan(0.5);
  });

  it('MT3608 soft-starts: it boosts one 3.7 V cell to 12 V under a 0.5 A load and stays running', () => {
    const { v, digital } = run(
      [
        {
          id: 'U',
          definition: mt3608Module,
          pins: { vinp: 'in', vinn: '0', voutp: 'out', voutn: '0' },
          settings: { outputVoltage: 12 },
        },
      ],
      [V('s', 'in', '0', 3.7, 0.05), R('l', 'out', '0', 24)],
      0.5,
    );
    expect(digital['U']?.running).toBe(true);
    expect(v.out).toBeCloseTo(12, 0);
  });

  it('MT3608 cannot give less than its input', () => {
    const { v } = run(
      [
        {
          id: 'U',
          definition: mt3608Module,
          pins: { vinp: 'in', vinn: '0', voutp: 'out', voutn: '0' },
          settings: { outputVoltage: 5 },
        },
      ],
      [V('s', 'in', '0', 9, 0.05), R('l', 'out', '0', 100)],
      0.3,
    );
    expect(v.out).toBeGreaterThan(8);
  });

  it('LM2596 lowers 12 V to 5 V and follows its input in dropout', () => {
    const buck = (vin: number) =>
      run(
        [
          {
            id: 'U',
            definition: lm2596Module,
            pins: { inp: 'in', inn: '0', outp: 'out', outn: '0' },
          },
        ],
        [V('s', 'in', '0', vin, 0.05), R('l', 'out', '0', 5)],
        0.3,
      ).v;
    expect(Math.abs(buck(12).out! - 5)).toBeLessThan(0.1);
    expect(buck(6).out).toBeLessThan(4.7);
  });
});

describe('MB102 breadboard power module', () => {
  const mb = (settings: Record<string, string | number | boolean>) =>
    run(
      [
        {
          id: 'U',
          definition: mb102Module,
          pins: {
            tp1: 'tp',
            tp2: 'tp',
            tn1: '0',
            tn2: '0',
            bn1: '0',
            bn2: '0',
            bp1: 'bp',
            bp2: 'bp',
          },
          settings,
        },
      ],
      [R('l1', 'tp', '0', 100), R('l2', 'bp', '0', 100)],
      0.05,
    ).v;

  it('sets each side to 5 V or 3.3 V with its jumper', () => {
    const v = mb({ topRail: '5V', bottomRail: '3.3V' });
    expect(v.tp).toBeCloseTo(5, 1);
    expect(v.bp).toBeCloseTo(3.3, 1);
  });

  it('runs from the barrel jack too', () => {
    const v = mb({ input: 'barrel', barrelVoltage: 9, topRail: '3.3V', bottomRail: '5V' });
    expect(v.tp).toBeCloseTo(3.3, 1);
    expect(v.bp).toBeCloseTo(5, 1);
  });

  it('gives nothing when switched off or with the jumper off', () => {
    expect(mb({ on: false }).tp).toBeLessThan(0.05);
    expect(mb({ topRail: 'off' }).tp).toBeLessThan(0.05);
  });
});

describe('PAM8403 and TDA2030 amplifiers', () => {
  it('PAM8403 plays a tone through a speaker across its bridged outputs', () => {
    const { digital } = run(
      [
        fg(440, 0.1),
        {
          id: 'U',
          definition: pam8403Module,
          pins: { vcc: 'v', gnd: '0', l: 'sig', lp: 'lp', ln: 'ln' },
        },
        { id: 'S', definition: speaker, pins: { positive: 'lp', negative: 'ln' } },
      ],
      [V('s', 'v', '0', 5)],
      0.2,
    );
    expect(digital.S?.tone).toBeCloseTo(440, 0);
  });

  it('PAM8403 is damaged above 5.5 V', () => {
    expect(supplyFaults(pam8403Module, 'vcc', 9, 'gnd')).toContainEqual(OVER_VOLTAGE);
  });

  it('TDA2030 drives a speaker with the gain its resistors set', () => {
    const { digital } = run(
      [
        fg(440, 0.2),
        {
          id: 'U',
          definition: tda2030Amplifier,
          pins: { inp: 'sig', inm: 'fb', vpos: 'vp', vneg: 'vn', out: 'o' },
        },
        { id: 'S', definition: speaker, pins: { positive: 'o', negative: '0' } },
      ],
      [
        V('s1', 'vp', '0', 12),
        V('s2', '0', 'vn', 12),
        R('rf', 'o', 'fb', 22e3),
        R('rg', 'fb', '0', 2200),
      ],
      0.2,
    );
    expect(digital.S?.tone).toBeCloseTo(440, 0);
  });
});

describe('LM3914 bar graph driver', () => {
  const lm3914 = (signal: number, bar: boolean) => {
    const leds: Part[] = Array.from({ length: 10 }, (_, i) => ({
      id: `L${i + 1}`,
      definition: led,
      pins: { anode: 'v', cathode: `l${i + 1}` },
    }));
    const pins: Record<string, string> = {
      '2': '0',
      '3': 'v',
      '4': '0',
      '5': 'sig',
      '6': 'ro',
      '7': 'ro',
      '8': '0',
      ...Object.fromEntries(
        Array.from({ length: 10 }, (_, i) => [lm3914LedPin(i + 1), `l${i + 1}`]),
      ),
    };
    if (bar) pins['9'] = 'v';
    const { run: r, digital } = run(
      [{ id: 'U', definition: lm3914Driver, pins }, ...leds],
      [V('s', 'v', '0', 9), V('sg', 'sig', '0', signal), R('r1', 'ro', '0', 1200)],
      0.05,
    );
    const elements = r.values().elements;
    const lit = Array.from(
      { length: 10 },
      (_, i) => (elements[`L${i + 1}/d`]?.current ?? 0) > 1e-3,
    );
    return { lit, digital };
  };

  it('lights one more LED for each 125 mV step, at about 10 mA set by R1', () => {
    const { lit, digital } = lm3914(0.6, true);
    expect(digital.U?.level).toBe(4);
    expect(lit).toEqual([true, true, true, true, false, false, false, false, false, false]);
  });

  it('lights only the top LED in dot mode', () => {
    const { lit } = lm3914(0.6, false);
    expect(lit.filter(Boolean)).toHaveLength(1);
    expect(lit[3]).toBe(true);
  });
});

describe('NE567, CD4046 and XR2206', () => {
  const ne567 = (frequency: number) =>
    run(
      [
        fg(frequency, 0.2, 2.5),
        {
          id: 'U',
          definition: ne567Decoder,
          pins: {
            '3': 'sig',
            '4': 'v',
            '7': '0',
            '5': 'r5',
            '6': 'c6',
            '8': 'out',
            '1': 'f1',
            '2': 'f2',
          },
        },
      ],
      [
        V('s', 'v', '0', 5),
        R('r1', 'r5', 'c6', 9100),
        C('c1', 'c6', '0', 100e-9),
        C('c2', 'f2', '0', 1e-6),
        C('c3', 'f1', '0', 2.2e-6),
        R('pu', 'v', 'out', 10e3),
      ],
      0.1,
    );

  it('NE567 pulls its output low only for a tone near 1.1 / (R × C)', () => {
    const match = ne567(1000);
    expect(match.digital.U?.frequency as number).toBeCloseTo(1000, -2);
    expect(match.v.out).toBeLessThan(0.5);
    expect(ne567(1500).v.out).toBeGreaterThan(4.5);
  });

  it('CD4046 VCO runs at a frequency set by R1, C1 and VCO IN', () => {
    const { digital } = run(
      [
        {
          id: 'U',
          definition: cd4046Pll,
          pins: {
            '16': 'v',
            '8': '0',
            '9': 'vin',
            '11': 'r1',
            '6': 'ca',
            '7': 'cb',
            '4': 'vo',
            '5': '0',
            '3': 'vo',
            '14': '0',
          },
        },
      ],
      [
        V('s', 'v', '0', 5),
        V('sv', 'vin', '0', 2.5),
        R('r1', 'r1', '0', 10e3),
        C('c1', 'ca', 'cb', 100e-9),
      ],
      0.05,
    );
    expect(digital.U?.frequency as number).toBeGreaterThan(400);
    expect(digital.U?.frequency as number).toBeLessThan(600);
  });

  it('XR2206 oscillates at about 1 / (R × C)', () => {
    const { digital } = run(
      [
        {
          id: 'U',
          definition: xr2206Generator,
          pins: {
            '4': 'v',
            '12': '0',
            '7': 'r7',
            '5': 'c5',
            '6': 'c6',
            '3': 'mo',
            '2': 'sto',
            '11': 'sync',
            '10': 'bias',
            '13': 'w1',
            '14': 'w2',
          },
        },
      ],
      [
        V('s', 'v', '0', 12),
        R('r7', 'r7', '0', 10e3),
        C('c1', 'c5', 'c6', 100e-9),
        R('r3', 'mo', '0', 25e3),
        R('wa', 'w1', 'w2', 200),
        R('pu', 'v', 'sync', 10e3),
        C('cb', 'bias', '0', 10e-6),
      ],
      0.05,
    );
    expect(digital.U?.frequency as number).toBeCloseTo(1000, -2);
  });
});

describe('supply ratings of the other chips and modules', () => {
  it.each([
    [tda2030Amplifier, 'vpos', 'vneg', 60],
    [lm3914Driver, '3', '2', 40],
    [ne567Decoder, '4', '7', 15],
    [cd4046Pll, '16', '8', 25],
    [xr2206Generator, '4', '12', 40],
    [mt3608Module, 'vinp', 'vinn', 30],
    [lm2596Module, 'inp', 'inn', 50],
  ] as const)(
    '%s is damaged by too high or a reversed supply',
    (definition, supply, ground, high) => {
      expect(supplyFaults(definition, supply, high, ground)).toContainEqual(OVER_VOLTAGE);
      expect(supplyFaults(definition, supply, -5, ground)).toContainEqual(REVERSED);
    },
  );
});
