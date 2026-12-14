import { describe, expect, it } from 'vitest';
import { builtInDefinitions } from '../../model/definitions';
import { netCircuit, type NetPart } from '../../model/testing/net-circuit';
import { diagnose } from './diagnose';

/** Microcontroller chip and Pierce oscillator Diagnoses (#269, #274). */

const battery: NetPart = {
  id: 'bat',
  def: 'battery',
  pins: { positive: 'vcc', negative: 'gnd' },
  settings: { voltage: 5 },
};
const pullUp: NetPart = {
  id: 'rr',
  def: 'resistor',
  pins: { '1': 'reset', '2': 'vcc' },
  settings: { resistance: 10e3 },
};
const crystal: NetPart = { id: 'x', def: 'quartz-crystal', pins: { '1': 'x1', '2': 'x2' } };
const cap = (id: string, net: string): NetPart => ({
  id,
  def: 'ceramic-capacitor',
  pins: { '1': net, '2': 'gnd' },
  settings: { capacitance: 22e-12 },
});

function atmega(pins: Record<string, string>, clock: 'internal' | 'crystal' = 'internal'): NetPart {
  return {
    id: 'chip',
    def: 'atmega328p-chip',
    pins: { '7': 'vcc', '8': 'gnd', '22': 'gnd', '20': 'vcc', '1': 'reset', ...pins },
    settings: { clock },
  };
}

const rules = (parts: readonly NetPart[]) =>
  diagnose(netCircuit(parts), builtInDefinitions)
    .map((d) => d.rule)
    .filter((r) => r.startsWith('chip') || r.startsWith('pierce'));

describe('chip Diagnoses', () => {
  it('a wired-up chip on its internal clock has none', () => {
    expect(rules([battery, atmega({}), pullUp])).toEqual([]);
  });

  it('an unpowered chip', () => {
    const { '7': _vcc, ...pins } = atmega({}).pins;
    expect(rules([battery, { ...atmega({}), pins }, pullUp])).toEqual(['chipUnpowered']);
  });

  it('AVCC not joined to VCC', () => {
    expect(rules([battery, atmega({ '20': 'avcc' }), pullUp])).toEqual(['chipNoAvcc']);
  });

  it('a floating RESET', () => {
    expect(rules([battery, atmega({})])).toEqual(['chipResetFloating']);
  });

  it('an external clock without a crystal, without load capacitors, or with a watch crystal', () => {
    const xtal = { '9': 'x1', '10': 'x2' };
    expect(rules([battery, atmega(xtal, 'crystal'), pullUp])).toEqual(['chipNoCrystal']);
    expect(rules([battery, atmega(xtal, 'crystal'), pullUp, crystal])).toEqual(['chipNoLoadCaps']);
    expect(
      rules([battery, atmega(xtal, 'crystal'), pullUp, crystal, cap('c1', 'x1'), cap('c2', 'x2')]),
    ).toEqual([]);
    expect(
      rules([
        battery,
        atmega(xtal, 'crystal'),
        pullUp,
        { id: 'x', def: 'watch-crystal', pins: { '1': 'x1', '2': 'x2' } },
        cap('c1', 'x1'),
        cap('c2', 'x2'),
      ]),
    ).toEqual(['chipCrystalOutOfRange']);
  });

  it('a Pierce oscillator missing its feedback resistor or its load capacitors', () => {
    const inverter: NetPart = {
      id: 'inv',
      def: 'not-gate',
      pins: { '14': 'vcc', '7': 'gnd', '1': 'x1', '2': 'x2' },
    };
    const feedback: NetPart = {
      id: 'rf',
      def: 'resistor',
      pins: { '1': 'x1', '2': 'x2' },
      settings: { resistance: 10e6 },
    };
    expect(rules([battery, inverter, crystal, cap('c1', 'x1'), cap('c2', 'x2')])).toEqual([
      'pierceNoFeedback',
    ]);
    expect(rules([battery, inverter, crystal, feedback])).toEqual(['pierceNoLoadCaps']);
    expect(rules([battery, inverter, crystal, feedback, cap('c1', 'x1'), cap('c2', 'x2')])).toEqual(
      [],
    );
  });
});
