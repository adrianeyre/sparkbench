import { describe, expect, it } from 'vitest';
import {
  capacitor,
  dfplayerMini,
  hc05,
  microcontroller,
  nrf24l01,
  RADIO_LOSS_CODES,
  resistor,
  type ComponentDefinition,
} from '../../model';
import type { Component } from '../../model/circuit';
import type { Sample } from '../../sim/transient';
import { radioDiagnoses } from './radio-diagnose';

/** Radio and sound-module Diagnoses (#223, #245, #247, ADR-0063). */

interface Part {
  readonly id: string;
  readonly definition: ComponentDefinition;
  readonly pins: Readonly<Record<string, string>>;
  readonly settings?: Component['settings'];
}

function diagnose(parts: readonly Part[], digital?: Record<string, Record<string, unknown>>) {
  const known = parts.map((p) => ({
    component: {
      id: p.id,
      definitionId: p.definition.id,
      settings: p.settings ?? {},
    } as unknown as Component,
    definition: p.definition,
  }));
  const netOf = (componentId: string, pinId: string) =>
    parts.find((p) => p.id === componentId)!.pins[pinId] ?? `${componentId}:${pinId}`;
  const sample = digital ? ({ digital } as unknown as Sample) : null;
  return radioDiagnoses(known, netOf, sample);
}

const nano: Part = {
  id: 'M',
  definition: microcontroller,
  pins: {
    GND: '0',
    '3V3': '3v3',
    D9: 'ce',
    D10: 'csn',
    D11: 'mosi',
    D12: 'miso',
    D13: 'sck',
    D1: 'tx',
    D0: 'rx',
  },
};
const radio: Part = {
  id: 'R',
  definition: nrf24l01,
  pins: { gnd: '0', vcc: '3v3', ce: 'ce', csn: 'csn', mosi: 'mosi', miso: 'miso', sck: 'sck' },
};
const cap = (farads: number): Part => ({
  id: 'C',
  definition: capacitor,
  pins: { positive: '3v3', negative: '0' },
  settings: { capacitance: farads },
});
const rules = (found: { rule: string }[]) => found.map((d) => d.rule);

describe('nRF24L01 Diagnoses', () => {
  it('no capacitor across its supply is found; a 10 µF one fixes it', () => {
    expect(rules(diagnose([nano, radio]))).toEqual(['nrf24NoCapacitor']);
    expect(diagnose([nano, radio, cap(10e-6)])).toEqual([]);
    expect(rules(diagnose([nano, radio, cap(100e-9)]))).toEqual(['nrf24NoCapacitor']);
  });

  it("names the Program's CE pin when it isn't the wired one", () => {
    const found = diagnose([nano, radio, cap(10e-6)], { M: { rf24Ce: 7, rf24Csn: 10 } });
    expect(found).toHaveLength(1);
    expect(found[0]).toMatchObject({
      rule: 'nrf24WrongPin',
      components: ['R', 'M'],
      data: { line: 'CE', program: '7', wired: '9' },
    });
  });

  it('says why the last message was lost', () => {
    const found = diagnose([nano, radio, cap(10e-6)], {
      R: { radioLost: RADIO_LOSS_CODES.channel },
    });
    expect(rules(found)).toEqual(['radioChannel']);
  });
});

describe('HC-05 and DFPlayer Diagnoses', () => {
  const bt = (pins: Record<string, string>, settings = {}): Part => ({
    id: 'H',
    definition: hc05,
    pins: { gnd: '0', vcc: '5v', ...pins },
    settings,
  });

  it("a 5 V board's TX straight into RXD wants a divider", () => {
    expect(rules(diagnose([nano, bt({ rxd: 'tx', txd: 'rx' })]))).toEqual(['hc05RxdVoltage']);
  });

  it('TX to TX is found', () => {
    expect(rules(diagnose([nano, bt({ rxd: 'rx', txd: 'tx' })]))).toContain('moduleTxToTx');
  });

  it('the wrong baud rate is found, AT mode wanting 38400', () => {
    const wired = [nano, bt({ rxd: 'tx', txd: 'rx' })];
    expect(rules(diagnose(wired, { M: { baud0: 115200 } }))).toContain('moduleBaud');
    expect(rules(diagnose(wired, { M: { baud0: 9600 } }))).not.toContain('moduleBaud');
    const at = diagnose(wired, { M: { baud0: 9600 }, H: { atMode: true, radioLost: 11 } });
    expect(rules(at)).toEqual(expect.arrayContaining(['moduleBaud', 'bluetoothAtMode']));
  });

  it('a DFPlayer with no card, and with no resistor in RX', () => {
    const player: Part = {
      id: 'D',
      definition: dfplayerMini,
      pins: { gnd: '0', vcc: '5v', rx: 'tx', tx: 'rx' },
      settings: { card: false },
    };
    expect(rules(diagnose([nano, player]))).toEqual(['dfplayerNoResistor', 'dfplayerNoCard']);
    const through: Part = { ...player, pins: { ...player.pins, rx: 'drx' }, settings: {} };
    const r: Part = { id: 'R1', definition: resistor, pins: { '1': 'tx', '2': 'drx' } };
    expect(diagnose([nano, through, r])).toEqual([]);
  });
});
