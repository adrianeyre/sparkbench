import { describe, expect, it } from 'vitest';
import {
  levelShifterTxs0108,
  microcontroller,
  mux4051,
  mux4067,
  shiftRegister165,
  shiftRegister595,
  type ComponentDefinition,
} from '../../model';
import type { Component } from '../../model/circuit';
import type { Sample } from '../../sim/transient';
import { shiftMuxDiagnoses } from './shift-mux-diagnose';

/** Shift register, multiplexer and level shifter wiring Diagnoses (#245, ADR-0063). */

interface Part {
  readonly id: string;
  readonly definition: ComponentDefinition;
  readonly pins: Readonly<Record<string, string>>;
}

function diagnose(parts: readonly Part[], voltages?: Readonly<Record<string, number>>) {
  const known = parts.map((p) => ({
    component: { id: p.id, definitionId: p.definition.id, settings: {} } as unknown as Component,
    definition: p.definition,
  }));
  const netOf = (componentId: string, pinId: string) =>
    parts.find((p) => p.id === componentId)!.pins[pinId] ?? `${componentId}:${pinId}`;
  const sample = voltages ? ({ time: 1, nodeVoltages: voltages } as unknown as Sample) : null;
  return shiftMuxDiagnoses(known, netOf, sample);
}

const rules = (parts: readonly Part[], voltages?: Readonly<Record<string, number>>) =>
  diagnose(parts, voltages).map((d) => d.rule);

const board = (pins: Readonly<Record<string, string>> = {}): Part => ({
  id: 'M',
  definition: microcontroller,
  pins: { GND: '0', '5V': 'v5', D11: 'ser', D12: 'clk', D8: 'latch', ...pins },
});

/** A 74HC595 wired as the Templates wire it. */
const sr595 = (id = 'S', pins: Readonly<Record<string, string>> = {}): Part => ({
  id,
  definition: shiftRegister595,
  pins: {
    '16': 'v5',
    '8': '0',
    '10': 'v5',
    '13': '0',
    '14': 'ser',
    '11': 'clk',
    '12': 'latch',
    ...pins,
  },
});

describe('shift register Diagnoses (#245)', () => {
  it('a 74HC595 wired as in the Templates has none', () => {
    expect(rules([board(), sr595()])).toEqual([]);
  });

  it('OE on VCC switches the outputs off', () => {
    const [d] = diagnose([board(), sr595('S', { '13': 'v5' })]);
    expect(d?.rule).toBe('chipSwitchedOff');
    expect(d?.data).toEqual({ to: 'GND' });
    expect(d?.pins).toEqual([{ type: 'pin', componentId: 'S', pinId: '13' }]);
  });

  it('SRCLR on GND holds the register clear', () => {
    expect(rules([board(), sr595('S', { '10': '0' })])).toEqual(['shiftRegisterHeldClear']);
  });

  it('a chain fed from the last chip’s QH rather than QH′ is flagged; QH′ is fine', () => {
    const first = sr595('S1', { '7': 'q7', '9': 'qh2' });
    expect(rules([board(), first, sr595('S2', { '14': 'qh2' })])).toEqual([]);
    const wrong = diagnose([board(), first, sr595('S2', { '14': 'q7' })]);
    expect(wrong.map((d) => d.rule)).toEqual(['shiftChainWrongPin']);
    expect(wrong[0]?.data).toEqual({ from: 'QH', right: "QH'" });
    expect(wrong[0]?.components).toEqual(['S2', 'S1']);
  });

  it('a 74HC165 chain fed from Q̄H is flagged, and CLK INH on VCC stops it', () => {
    const base = { '16': 'v5', '8': '0', '1': 'latch', '2': 'clk', '15': '0' };
    const first: Part = {
      id: 'R1',
      definition: shiftRegister165,
      pins: { ...base, '9': 'ser', '7': 'qhn' },
    };
    const second: Part = {
      id: 'R2',
      definition: shiftRegister165,
      pins: { ...base, '10': 'qhn', '9': 'x' },
    };
    expect(rules([board(), first, second])).toEqual(['shiftChainWrongPin']);
    const inhibited: Part = { ...first, pins: { ...first.pins, '15': 'v5' } };
    expect(rules([board(), inhibited])).toEqual(['chipSwitchedOff']);
  });

  it('no common ground: the chip’s GND not joined to the board’s', () => {
    expect(rules([board(), sr595('S', { '8': 'g2', '13': 'g2' })])).toEqual(['chipNoCommonGround']);
  });
});

describe('multiplexer Diagnoses (#245)', () => {
  const cd4051 = (pins: Readonly<Record<string, string>> = {}): Part => ({
    id: 'X',
    definition: mux4051,
    pins: {
      '16': 'v5',
      '8': '0',
      '7': '0',
      '6': '0',
      '11': 'ser',
      '10': 'clk',
      '9': 'latch',
      ...pins,
    },
  });

  it('a CD4051 with INH on VSS has none; INH on VDD switches it off', () => {
    expect(rules([board(), cd4051()])).toEqual([]);
    const [d] = diagnose([board(), cd4051({ '6': 'v5' })]);
    expect(d?.rule).toBe('chipSwitchedOff');
    expect(d?.data).toEqual({ to: 'VSS' });
  });

  it('a 74HC4067 with EN on VCC is switched off', () => {
    const m: Part = {
      id: 'X',
      definition: mux4067,
      pins: { vcc: 'v5', gnd: '0', en: 'v5', s0: 'ser', s1: 'clk', s2: 'latch', s3: '0' },
    };
    expect(rules([board(), m])).toEqual(['chipSwitchedOff']);
  });
});

describe('level shifter Diagnoses (#245)', () => {
  const txs = (pins: Readonly<Record<string, string>> = {}): Part => ({
    id: 'T',
    definition: levelShifterTxs0108,
    pins: { va: 'v3', vb: 'v5', oe: 'v3', gnd: '0', a1: 'ser', b1: 'out', ...pins },
  });

  it('wired the right way round it has none', () => {
    expect(rules([board({ '3V3': 'v3' }), txs()], { v3: 3.3, v5: 5, '0': 0 })).toEqual([]);
  });

  it('OE on GND switches it off', () => {
    expect(rules([board({ '3V3': 'v3' }), txs({ oe: '0' })])).toEqual(['chipSwitchedOff']);
  });

  it('VA above VB in the last Run: the sides are swapped', () => {
    const found = diagnose([board({ '3V3': 'v3' }), txs()], { v3: 5, v5: 3.3, '0': 0 });
    expect(found.map((d) => d.rule)).toEqual(['levelShifterSidesSwapped']);
    expect(found[0]?.data).toEqual({ va: '5.0', vb: '3.3' });
  });

  it('without a Run there is nothing to say about the sides', () => {
    expect(rules([board({ '3V3': 'v3' }), txs()])).toEqual([]);
  });
});
