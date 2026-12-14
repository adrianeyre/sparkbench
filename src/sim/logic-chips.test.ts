import { describe, expect, it } from 'vitest';
import {
  adder74hc283,
  CD4000,
  cd4013,
  cd4017,
  cd4026,
  cd4040,
  cd4060,
  cd4511,
  comparator74hc85,
  counter74hc161,
  decoder74hc138,
  decoder74hc4511,
  HC74,
  latch74hc573,
  LOGIC_CHIP_PINS,
  logicChipComponents,
  mux74hc157,
  transceiver74hc245,
  type ComponentDefinition,
} from '../model';
import { C, R, V } from './testing/elements';
import { partsNetlist } from './testing/parts';
import { OVER_VOLTAGE, REVERSED, supplyFaults } from './testing/supply-faults';
import { TransientSimulation } from './transient';
import { SEGMENTS_WITHOUT_TAILS, SEGMENTS_WITH_TAILS } from './logic-chips';

/**
 * The logic chips of #275, each run as a real Component: pinouts, behaviour,
 * propagation delay class and supply ratings.
 */

const isCmos = (def: ComponentDefinition) => def.id.startsWith('cd4');

/**
 * One chip on a bench supply, with a voltage source on each named input
 * Node (low to start) and a 100 kΩ load on every other Node it uses.
 */
function bench(
  def: ComponentDefinition,
  pins: Readonly<Record<string, string>>,
  inputs: readonly string[],
  vcc = isCmos(def) ? 9 : 5,
  extra: Parameters<typeof partsNetlist>[1] = [],
  unloaded: readonly string[] = [],
) {
  const { vdd, vss } = LOGIC_CHIP_PINS[def.id]!;
  const levels: Record<string, number> = Object.fromEntries(inputs.map((n) => [n, 0]));
  const loads = Object.values(pins)
    .filter((n) => !inputs.includes(n) && !unloaded.includes(n) && n !== 'vcc' && n !== '0')
    .filter((n, i, all) => all.indexOf(n) === i)
    .map((n) => R(`load:${n}`, n, '0', 100e3));
  const sim = new TransientSimulation(
    partsNetlist(
      [{ id: 'U1', definition: def, pins: { ...pins, [vdd]: 'vcc', [vss]: '0' } }],
      [V('Vcc', 'vcc', '0', vcc), ...inputs.map((n) => V(`V:${n}`, n, '0', 0)), ...loads, ...extra],
    ),
    { sampleInterval: 1e-6 },
  );
  let t = 0;
  const api = {
    sim,
    /** Runs on for `dt` seconds. */
    run(dt = 10e-6) {
      t += dt;
      sim.advance(t);
      return api;
    },
    /** Sets inputs high (true) or low, then runs 10 µs. */
    set(values: Readonly<Record<string, boolean>>) {
      for (const [n, high] of Object.entries(values)) levels[n] = high ? vcc : 0;
      sim.schedule(t + 1e-9, {
        type: 'replaceElements',
        elements: Object.entries(values).map(([n]) => V(`V:${n}`, n, '0', levels[n]!)),
      });
      return api.run();
    },
    /** A full pulse on an input: high, then low. */
    pulse(node: string, times = 1) {
      for (let i = 0; i < times; i += 1) api.set({ [node]: true }).set({ [node]: false });
      return api;
    },
    volts: (node: string) => sim.values().nodeVoltages[node] ?? 0,
    high: (node: string) => (sim.values().nodeVoltages[node] ?? 0) > vcc / 2,
    /** The highs among these Nodes, as a string of 0s and 1s. */
    bits: (nodes: readonly string[]) => nodes.map((n) => (api.high(n) ? '1' : '0')).join(''),
  };
  return api.run();
}

const dip = (def: ComponentDefinition) => Object.fromEntries(def.pins.map((p) => [p.id, p.name]));

describe('logic chip pinouts match the datasheets (#275)', () => {
  it.each([
    [
      cd4017,
      { 3: 'Q0', 14: 'CLK', 13: 'CLK INH', 15: 'RST', 12: 'CO', 11: 'Q9', 8: 'VSS', 16: 'VDD' },
    ],
    [cd4060, { 9: 'φO', 10: 'φŌ', 11: 'φI', 12: 'MR', 7: 'Q4', 3: 'Q14', 8: 'VSS', 16: 'VDD' }],
    [cd4040, { 9: 'Q1', 10: 'CLK', 11: 'RST', 1: 'Q12', 15: 'Q11', 8: 'VSS', 16: 'VDD' }],
    [cd4013, { 1: 'Q1', 3: 'CLK1', 4: 'RST1', 5: 'D1', 6: 'SET1', 7: 'VSS', 13: 'Q2', 14: 'VDD' }],
    [cd4026, { 1: 'CLK', 3: 'DEI', 5: 'CO', 10: 'a', 14: 'UNGATED c', 15: 'RST', 8: 'VSS' }],
    [cd4511, { 7: 'A', 1: 'B', 2: 'C', 6: 'D', 3: 'LT̄', 4: 'BĪ', 5: 'LE', 13: 'a', 14: 'g' }],
    [decoder74hc4511, { 7: 'A', 6: 'D', 13: 'a', 15: 'f', 8: 'GND', 16: 'VCC' }],
    [decoder74hc138, { 1: 'A0', 4: 'Ē1', 6: 'E3', 7: 'Ȳ7', 15: 'Ȳ0', 8: 'GND', 16: 'VCC' }],
    [counter74hc161, { 1: 'MR̄', 2: 'CP', 3: 'D0', 9: 'PĒ', 10: 'CET', 14: 'Q0', 15: 'TC' }],
    [mux74hc157, { 1: 'S', 2: '1I0', 3: '1I1', 4: '1Y', 15: 'Ē', 12: '4Y' }],
    [
      transceiver74hc245,
      { 1: 'DIR', 2: 'A0', 9: 'A7', 10: 'GND', 11: 'B7', 18: 'B0', 19: 'OĒ', 20: 'VCC' },
    ],
    [latch74hc573, { 1: 'OĒ', 2: 'D0', 11: 'LE', 12: 'Q7', 19: 'Q0', 20: 'VCC' }],
    [adder74hc283, { 5: 'A0', 6: 'B0', 4: 'S0', 7: 'CIN', 9: 'COUT', 10: 'S3', 12: 'A3' }],
    [comparator74hc85, { 1: 'B3', 3: 'IA=B', 5: 'QA>B', 6: 'QA=B', 7: 'QA<B', 10: 'A0', 15: 'A3' }],
  ] as const)('[unit] %#: Pins match the datasheet', (def, expected) => {
    const pins = dip(def);
    for (const [n, name] of Object.entries(expected)) expect(pins[n], `Pin ${n}`).toBe(name);
  });

  it('[unit] DIP-14, DIP-16 and DIP-20 packages, with every Pin in its two rows', () => {
    for (const def of logicChipComponents) {
      const n = def.pins.length;
      expect([14, 16, 20]).toContain(n);
      expect(def.geometry.params?.pins).toBe(n);
      expect(def.pins.filter((p) => p.offset.z === 0)).toHaveLength(n / 2);
    }
    expect(transceiver74hc245.pins).toHaveLength(20);
    expect(latch74hc573.pins).toHaveLength(20);
  });
});

describe('logic chip delay class and supply range (#275)', () => {
  it('[unit] CD4000 chips are slow and 74HC chips fast', () => {
    for (const def of logicChipComponents)
      for (const p of def.electrical) {
        if (p.kind !== 'digitalBlock' || p.id.startsWith('oscillator')) continue;
        if (isCmos(def)) expect(p.propagationDelay, def.id).toBeGreaterThanOrEqual(100e-9);
        else expect(p.propagationDelay, def.id).toBeLessThanOrEqual(60e-9);
      }
  });

  it('[unit] the 74HC138 answers in nanoseconds, the CD4511 in about half a microsecond', () => {
    const fast = bench(decoder74hc138, { '1': 'a0', '6': 'e3', '15': 'y0', '14': 'y1' }, [
      'a0',
      'e3',
    ]);
    fast.set({ e3: true });
    const before = fast.sim.digitalEvents.length;
    fast.set({ a0: true });
    const change = (events: typeof fast.sim.digitalEvents, from: number) =>
      events.slice(from).filter((e) => e.signal.startsWith('out:'));
    const input = fast.sim.digitalEvents.slice(before).find((e) => e.signal === 'in:a0')!;
    const output = change(fast.sim.digitalEvents, before)[0]!;
    expect(output.time - input.time).toBeCloseTo(13e-9, 9);

    const slow = bench(cd4511, { '7': 'a', '3': 'lt', '4': 'bi', '12': 'b' }, ['a', 'lt', 'bi']);
    slow.set({ lt: true, bi: true });
    const from = slow.sim.digitalEvents.length;
    slow.set({ a: true });
    const inA = slow.sim.digitalEvents.slice(from).find((e) => e.signal === 'in:d0')!;
    const out = change(slow.sim.digitalEvents, from)[0]!;
    expect(out.time - inA.time).toBeCloseTo(500e-9, 9);
  });

  it.each(logicChipComponents.map((d) => [d.id, d] as const))(
    '[unit] %s: works on its supply, warns above it, is damaged well above it or reversed',
    (_, def) => {
      const { vdd, vss } = LOGIC_CHIP_PINS[def.id]!;
      const family = isCmos(def) ? CD4000 : HC74;
      const working = isCmos(def) ? 9 : 5;
      expect(supplyFaults(def, vdd, working, vss)).toEqual([]);
      expect(supplyFaults(def, vdd, family.max + 0.5, vss).map((f) => f.severity)).toEqual([
        'warning',
      ]);
      expect(supplyFaults(def, vdd, family.max * 1.3, vss)).toContainEqual(OVER_VOLTAGE);
      expect(supplyFaults(def, vdd, -working, vss)).toContainEqual(REVERSED);
    },
  );

  it('[unit] a CD4000 chip stays off below 3 V; a 74HC chip works at 2.5 V', () => {
    const cmos = bench(cd4017, { '3': 'q0' }, [], 2.5);
    expect(cmos.volts('q0')).toBeLessThan(0.1);
    const hc = bench(decoder74hc138, { '15': 'y0' }, [], 2.5);
    expect(hc.volts('y0')).toBeGreaterThan(2.3);
  });
});

describe('CD4017 decade counter (#275)', () => {
  const Q = ['3', '2', '4', '7', '10', '1', '5', '6', '9', '11'];
  const pins = {
    '14': 'clk',
    '13': 'inh',
    '15': 'rst',
    '12': 'co',
    ...Object.fromEntries(Q.map((p, i) => [p, `q${i}`])),
  };
  const qs = Q.map((_, i) => `q${i}`);

  it('[unit] moves one output on at each rising clock edge, and Carry Out falls at 5', () => {
    const chip = bench(cd4017, pins, ['clk', 'inh', 'rst']);
    expect(chip.bits(qs)).toBe('1000000000');
    expect(chip.high('co')).toBe(true);
    chip.set({ clk: true });
    expect(chip.bits(qs)).toBe('0100000000');
    chip.set({ clk: false });
    expect(chip.bits(qs)).toBe('0100000000');
    chip.pulse('clk', 4);
    expect(chip.bits(qs)).toBe('0000010000');
    expect(chip.high('co')).toBe(false);
    chip.pulse('clk', 5);
    expect(chip.bits(qs)).toBe('1000000000');
    expect(chip.high('co')).toBe(true);
  });

  it('[unit] Clock Inhibit stops it and Reset returns it to Q0', () => {
    const chip = bench(cd4017, pins, ['clk', 'inh', 'rst']);
    chip.pulse('clk', 3);
    chip.set({ inh: true }).pulse('clk', 2);
    expect(chip.bits(qs)).toBe('0001000000');
    chip.set({ inh: false, rst: true });
    expect(chip.bits(qs)).toBe('1000000000');
    chip.pulse('clk');
    expect(chip.bits(qs)).toBe('1000000000');
  });
});

describe('CD4040 and CD4060 ripple counters (#275)', () => {
  it('[unit] the CD4040 counts falling edges in binary on Q1–Q12 and clears on Reset', () => {
    const chip = bench(
      cd4040,
      { '10': 'clk', '11': 'rst', '9': 'q1', '7': 'q2', '6': 'q3', '5': 'q4', '1': 'q12' },
      ['clk', 'rst'],
    );
    chip.set({ clk: true });
    expect(chip.bits(['q4', 'q3', 'q2', 'q1'])).toBe('0000');
    chip.set({ clk: false });
    expect(chip.bits(['q4', 'q3', 'q2', 'q1'])).toBe('0001');
    chip.pulse('clk', 10);
    expect(chip.bits(['q4', 'q3', 'q2', 'q1'])).toBe('1011');
    expect(chip.sim.digitalState()!.U1!.count).toBe(11);
    chip.set({ rst: true });
    expect(chip.bits(['q4', 'q3', 'q2', 'q1'])).toBe('0000');
  });

  it('[unit] the CD4060 oscillates with a resistor and capacitor, near 1 / (2.2 R C)', () => {
    // Rt = 10 kΩ from φO̅, Ct = 10 nF from φO, Rs = 47 kΩ back to φI: about 4.5 kHz.
    const chip = bench(
      cd4060,
      { '9': 'cx', '10': 'rx', '11': 'clk', '12': 'mr', '7': 'q4' },
      ['mr'],
      9,
      [R('Rt', 'rx', 'x', 10e3), C('Ct', 'cx', 'x', 10e-9), R('Rs', 'x', 'clk', 47e3)],
      ['cx', 'rx', 'clk'],
    );
    chip.run(5e-3);
    const count = chip.sim.digitalState()!.U1!.count as number;
    const hz = count / 5e-3;
    expect(hz).toBeGreaterThan(1 / (2.2 * 10e3 * 10e-9) / 2);
    expect(hz).toBeLessThan((1 / (2.2 * 10e3 * 10e-9)) * 2);
    // MR high stops the oscillator and clears the count.
    chip.set({ mr: true }).run(2e-3);
    expect(chip.sim.digitalState()!.U1!.count).toBe(0);
    expect(chip.high('rx')).toBe(false);
  });
});

describe('CD4013 dual D flip-flop (#275)', () => {
  it('[unit] latches D on the rising clock edge; Set and Reset are active high', () => {
    const chip = bench(
      cd4013,
      { '1': 'q', '2': 'qn', '3': 'clk', '4': 'rst', '5': 'd', '6': 'set' },
      ['clk', 'rst', 'd', 'set'],
    );
    expect(chip.high('q')).toBe(false);
    chip.set({ d: true });
    expect(chip.high('q')).toBe(false);
    chip.set({ clk: true });
    expect(chip.high('q')).toBe(true);
    expect(chip.high('qn')).toBe(false);
    chip.set({ rst: true });
    expect(chip.high('q')).toBe(false);
    chip.set({ rst: false, clk: false, d: false }).set({ set: true });
    expect(chip.high('q')).toBe(true);
    chip.set({ rst: true });
    expect(chip.high('q') && chip.high('qn')).toBe(true);
  });

  it('[unit] Q̄ wired to D divides the clock by two', () => {
    const chip = bench(cd4013, { '1': 'q', '2': 'd', '5': 'd', '3': 'clk' }, ['clk']);
    const seen: boolean[] = [];
    for (let i = 0; i < 4; i += 1) {
      chip.pulse('clk');
      seen.push(chip.high('q'));
    }
    expect(seen).toEqual([true, false, true, false]);
  });
});

describe('CD4026 counter with 7-segment outputs (#275)', () => {
  const SEG = { a: '10', b: '12', c: '13', d: '9', e: '11', f: '6', g: '7' };
  const pins = {
    '1': 'clk',
    '2': 'inh',
    '3': 'dei',
    '15': 'rst',
    '4': 'deo',
    '5': 'co',
    '14': 'cu',
    ...Object.fromEntries(Object.entries(SEG).map(([s, p]) => [p, s])),
  };
  const lit = (chip: ReturnType<typeof bench>) =>
    Object.keys(SEG)
      .filter((s) => chip.high(s))
      .join('');

  it('[unit] counts rising edges and lights the digit, 6 and 9 with their tails', () => {
    const chip = bench(cd4026, pins, ['clk', 'inh', 'dei', 'rst']);
    chip.set({ dei: true });
    expect(lit(chip)).toBe(SEGMENTS_WITH_TAILS[0]);
    for (let n = 1; n <= 9; n += 1) {
      chip.pulse('clk');
      expect(lit(chip), String(n)).toBe(SEGMENTS_WITH_TAILS[n]);
    }
    expect(lit(chip)).toContain('a');
    expect(chip.high('co')).toBe(false);
    chip.pulse('clk');
    expect(lit(chip)).toBe('abcdef');
    expect(chip.high('co')).toBe(true);
  });

  it('[unit] Display Enable In low blanks all but the ungated c segment', () => {
    const chip = bench(cd4026, pins, ['clk', 'inh', 'dei', 'rst']);
    chip.pulse('clk');
    expect(lit(chip)).toBe('');
    expect(chip.high('cu')).toBe(true);
    expect(chip.high('deo')).toBe(false);
    chip.set({ dei: true });
    expect(lit(chip)).toBe('bc');
    expect(chip.high('deo')).toBe(true);
    chip.set({ rst: true });
    expect(lit(chip)).toBe('abcdef');
  });
});

describe('CD4511 and 74HC4511 BCD to 7-segment decoders (#275)', () => {
  const SEG = { a: '13', b: '12', c: '11', d: '10', e: '9', f: '15', g: '14' };
  const pins = {
    '7': 'd0',
    '1': 'd1',
    '2': 'd2',
    '6': 'd3',
    '3': 'lt',
    '4': 'bi',
    '5': 'le',
    ...Object.fromEntries(Object.entries(SEG).map(([s, p]) => [p, s])),
  };
  const inputs = ['d0', 'd1', 'd2', 'd3', 'lt', 'bi', 'le'];
  const lit = (chip: ReturnType<typeof bench>) =>
    Object.keys(SEG)
      .filter((s) => chip.high(s))
      .join('');
  const show = (chip: ReturnType<typeof bench>, n: number) =>
    chip.set({ d0: (n & 1) > 0, d1: (n & 2) > 0, d2: (n & 4) > 0, d3: (n & 8) > 0 });

  it.each([
    ['CD4511', cd4511, SEGMENTS_WITHOUT_TAILS],
    ['74HC4511', decoder74hc4511, SEGMENTS_WITH_TAILS],
  ] as const)('[unit] the %s decodes 0–9 and blanks 10–15', (_, def, digits) => {
    const chip = bench(def, pins, inputs);
    chip.set({ lt: true, bi: true });
    for (let n = 0; n <= 9; n += 1) expect(lit(show(chip, n)), String(n)).toBe(digits[n]);
    for (let n = 10; n <= 15; n += 1) expect(lit(show(chip, n)), String(n)).toBe('');
  });

  it('[unit] the CD4511 draws 6 and 9 without tails; the 74HC4511 with them', () => {
    const cmos = bench(cd4511, pins, inputs).set({ lt: true, bi: true });
    const hc = bench(decoder74hc4511, pins, inputs).set({ lt: true, bi: true });
    expect(show(cmos, 6).high('a')).toBe(false);
    expect(show(hc, 6).high('a')).toBe(true);
    expect(show(cmos, 9).high('d')).toBe(false);
    expect(show(hc, 9).high('d')).toBe(true);
  });

  it('[unit] Lamp Test lights everything, Blanking turns it off, and LE high holds the number', () => {
    const chip = bench(cd4511, pins, inputs);
    expect(lit(chip)).toBe('abcdefg');
    chip.set({ lt: true });
    expect(lit(chip)).toBe('');
    chip.set({ bi: true });
    expect(lit(show(chip, 3))).toBe('abcdg');
    chip.set({ le: true });
    expect(lit(show(chip, 1))).toBe('abcdg');
    chip.set({ le: false });
    expect(lit(chip)).toBe('bc');
  });
});

describe('74HC138 3-to-8 decoder (#275)', () => {
  const Y = ['15', '14', '13', '12', '11', '10', '9', '7'];
  const pins = {
    '1': 'a0',
    '2': 'a1',
    '3': 'a2',
    '4': 'e1',
    '5': 'e2',
    '6': 'e3',
    ...Object.fromEntries(Y.map((p, i) => [p, `y${i}`])),
  };
  const ys = Y.map((_, i) => `y${i}`);

  it('[unit] pulls the addressed output low only while enabled', () => {
    const chip = bench(decoder74hc138, pins, ['a0', 'a1', 'a2', 'e1', 'e2', 'e3']);
    expect(chip.bits(ys)).toBe('11111111');
    chip.set({ e3: true });
    expect(chip.bits(ys)).toBe('01111111');
    chip.set({ a0: true, a2: true });
    expect(chip.bits(ys)).toBe('11111011');
    chip.set({ e1: true });
    expect(chip.bits(ys)).toBe('11111111');
  });
});

describe('74HC161 4-bit counter (#275)', () => {
  const pins = {
    '1': 'mr',
    '2': 'clk',
    '3': 'd0',
    '4': 'd1',
    '5': 'd2',
    '6': 'd3',
    '7': 'cep',
    '9': 'pe',
    '10': 'cet',
    '14': 'q0',
    '13': 'q1',
    '12': 'q2',
    '11': 'q3',
    '15': 'tc',
  };
  const q = ['q3', 'q2', 'q1', 'q0'];

  it('[unit] counts, loads, resets and sets TC at 15', () => {
    const chip = bench(
      counter74hc161,
      pins,
      Object.values(pins).filter((n) => !n.startsWith('q') && n !== 'tc'),
    );
    chip.set({ mr: true, pe: true });
    chip.pulse('clk', 3);
    expect(chip.bits(q)).toBe('0000');
    chip.set({ cep: true, cet: true }).pulse('clk', 3);
    expect(chip.bits(q)).toBe('0011');
    chip.set({ d1: true, d2: true, d3: true, pe: false }).pulse('clk');
    expect(chip.bits(q)).toBe('1110');
    chip.set({ pe: true }).pulse('clk');
    expect(chip.bits(q)).toBe('1111');
    expect(chip.high('tc')).toBe(true);
    chip.set({ cet: false });
    expect(chip.high('tc')).toBe(false);
    chip.set({ mr: false });
    expect(chip.bits(q)).toBe('0000');
  });
});

describe('74HC157 quad 2-to-1 multiplexer (#275)', () => {
  it('[unit] Y follows I0 or I1 with S, and is low while Ē is high', () => {
    const chip = bench(mux74hc157, { '1': 's', '15': 'e', '2': 'i0', '3': 'i1', '4': 'y' }, [
      's',
      'e',
      'i0',
      'i1',
    ]);
    chip.set({ i0: true });
    expect(chip.high('y')).toBe(true);
    chip.set({ s: true });
    expect(chip.high('y')).toBe(false);
    chip.set({ i1: true });
    expect(chip.high('y')).toBe(true);
    chip.set({ e: true });
    expect(chip.high('y')).toBe(false);
  });
});

describe('74HC245 octal bus transceiver (#275)', () => {
  it('[unit] drives B from A with DIR high, A from B with DIR low, and floats with OE̅ high', () => {
    const chip = bench(
      transceiver74hc245,
      { '1': 'dir', '19': 'oe', '2': 'a0', '18': 'b0', '3': 'a1', '17': 'b1' },
      ['dir', 'oe'],
      5,
      [
        V('Va0', 'a0x', '0', 5),
        R('Ra0', 'a0x', 'a0', 10e3),
        V('Vb1', 'b1x', '0', 5),
        R('Rb1', 'b1x', 'b1', 10e3),
      ],
    );
    // A to B: B0 copies A0 (high through 10 kΩ); B1 is driven low by A1.
    chip.set({ dir: true });
    expect(chip.volts('b0')).toBeGreaterThan(4.5);
    expect(chip.volts('b1')).toBeLessThan(0.5);
    // B to A: A1 copies B1; A0 is driven low by B0, which is now an input with only its load.
    chip.set({ dir: false });
    expect(chip.volts('a1')).toBeGreaterThan(4.5);
    expect(chip.volts('a0')).toBeLessThan(0.5);
    // OE̅ high: both sides let go, so A0 follows its 10 kΩ pull-up.
    chip.set({ oe: true });
    expect(chip.volts('a0')).toBeGreaterThan(4);
  });
});

describe('74HC573 octal latch (#275)', () => {
  it('[unit] follows D while LE is high, holds when it falls, floats with OE̅ high', () => {
    const chip = bench(latch74hc573, { '1': 'oe', '11': 'le', '2': 'd0', '19': 'q0' }, [
      'oe',
      'le',
      'd0',
    ]);
    chip.set({ le: true, d0: true });
    expect(chip.high('q0')).toBe(true);
    chip.set({ le: false }).set({ d0: false });
    expect(chip.high('q0')).toBe(true);
    chip.set({ oe: true });
    expect(chip.volts('q0')).toBeLessThan(0.5);
    chip.set({ oe: false });
    expect(chip.high('q0')).toBe(true);
  });
});

describe('74HC283 4-bit adder (#275)', () => {
  const A = ['5', '3', '14', '12'];
  const B = ['6', '2', '15', '11'];
  const S = ['4', '1', '13', '10'];
  const pins = {
    ...Object.fromEntries(A.map((p, i) => [p, `a${i}`])),
    ...Object.fromEntries(B.map((p, i) => [p, `b${i}`])),
    ...Object.fromEntries(S.map((p, i) => [p, `s${i}`])),
    '7': 'cin',
    '9': 'cout',
  };
  const inputs = [...A.map((_, i) => `a${i}`), ...B.map((_, i) => `b${i}`), 'cin'];
  const sum = (chip: ReturnType<typeof bench>) =>
    [0, 1, 2, 3].reduce((n, i) => n + (chip.high(`s${i}`) ? 1 << i : 0), 0) +
    (chip.high('cout') ? 16 : 0);
  const add = (a: number, b: number, cin: boolean) =>
    Object.fromEntries([
      ...[0, 1, 2, 3].map((i) => [`a${i}`, ((a >> i) & 1) === 1]),
      ...[0, 1, 2, 3].map((i) => [`b${i}`, ((b >> i) & 1) === 1]),
      ['cin', cin],
    ]);

  it.each([
    [2, 3, false],
    [7, 5, false],
    [9, 9, true],
    [15, 15, true],
  ] as const)('[unit] %i + %i (carry in %s)', (a, b, cin) => {
    const chip = bench(adder74hc283, pins, inputs);
    chip.set(add(a, b, cin));
    expect(sum(chip)).toBe(a + b + (cin ? 1 : 0));
  });
});

describe('74HC85 4-bit magnitude comparator (#275)', () => {
  const pins = {
    '10': 'a0',
    '12': 'a1',
    '13': 'a2',
    '15': 'a3',
    '9': 'b0',
    '11': 'b1',
    '14': 'b2',
    '1': 'b3',
    '2': 'ilt',
    '3': 'ieq',
    '4': 'igt',
    '5': 'gt',
    '6': 'eq',
    '7': 'lt',
  };
  const inputs = Object.values(pins).filter((n) => !['gt', 'eq', 'lt'].includes(n));

  it('[unit] says which number is bigger, and uses the cascade inputs when they match', () => {
    const chip = bench(comparator74hc85, pins, inputs);
    chip.set({ ieq: true });
    expect(chip.bits(['gt', 'eq', 'lt'])).toBe('010');
    chip.set({ a2: true });
    expect(chip.bits(['gt', 'eq', 'lt'])).toBe('100');
    chip.set({ b3: true });
    expect(chip.bits(['gt', 'eq', 'lt'])).toBe('001');
    chip.set({ a2: false, b3: false, ieq: false, igt: true });
    expect(chip.bits(['gt', 'eq', 'lt'])).toBe('100');
    chip.set({ igt: false });
    expect(chip.bits(['gt', 'eq', 'lt'])).toBe('101');
  });
});
