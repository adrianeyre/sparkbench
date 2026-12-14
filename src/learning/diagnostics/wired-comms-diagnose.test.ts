import { describe, expect, it } from 'vitest';
import {
  microcontroller,
  pn532Nfc,
  sim800lGsm,
  w5500Ethernet,
  type ComponentDefinition,
} from '../../model';
import type { Component } from '../../model/circuit';
import type { Sample } from '../../sim/transient';
import { wiredCommsDiagnoses } from './wired-comms-diagnose';

/** The SIM800L's supply, the PN532's interface switches and the W5500's cable (#286). */

interface Part {
  readonly id: string;
  readonly definition: ComponentDefinition;
  readonly pins: Readonly<Record<string, string>>;
  readonly settings?: Readonly<Record<string, string>>;
}

function diagnose(parts: readonly Part[], digital: Record<string, Record<string, unknown>> = {}) {
  const known = parts.map((p) => ({
    component: {
      id: p.id,
      definitionId: p.definition.id,
      settings: p.settings ?? {},
    } as unknown as Component,
    definition: p.definition,
  }));
  const netOf = (componentId: string, pinId: string) => {
    const part = parts.find((p) => p.id === componentId)!;
    return part.pins[pinId] ?? `${componentId}:${pinId}`;
  };
  return wiredCommsDiagnoses(known, netOf, { digital } as unknown as Sample);
}

const nano = (pins: Readonly<Record<string, string>>): Part => ({
  id: 'mcu',
  definition: microcontroller,
  pins: { GND: '0', '5V': '5v', ...pins },
});

describe('wired comms Diagnoses (#286)', () => {
  it('a SIM800L that browned out', () => {
    const gsm = { id: 'gsm', definition: sim800lGsm, pins: { vcc: '3v3', gnd: '0' } };
    expect(diagnose([gsm], { gsm: { simBrownOut: true } }).map((d) => d.rule)).toEqual([
      'simBrownOut',
    ]);
    expect(diagnose([gsm], { gsm: { registered: true } })).toEqual([]);
  });

  it('a PN532 wired for SPI with its switches on I2C', () => {
    const spi = { sck: 'sck', miso: 'miso', mosi: 'mosi', ss: 'cs', vcc: '5v', gnd: '0' };
    const board = nano({ D13: 'sck', D12: 'miso', D11: 'mosi', D10: 'cs' });
    const found = diagnose([board, { id: 'nfc', definition: pn532Nfc, pins: spi }]);
    expect(found.map((d) => d.rule)).toEqual(['pn532InterfaceMismatch']);
    expect(found[0]!.data).toEqual({ wired: 'SPI', chosen: 'I2C' });
    const set = { id: 'nfc', definition: pn532Nfc, pins: spi, settings: { interface: 'SPI' } };
    expect(diagnose([board, set])).toEqual([]);
  });

  it('a PN532 on I2C with its switches on I2C has none', () => {
    const pins = { sda: 'sda', scl: 'scl', vcc: '5v', gnd: '0' };
    expect(
      diagnose([nano({ A4: 'sda', A5: 'scl' }), { id: 'nfc', definition: pn532Nfc, pins }]),
    ).toEqual([]);
  });

  it('a W5500 with its cable unplugged', () => {
    const eth = { id: 'eth', definition: w5500Ethernet, pins: {} };
    expect(diagnose([eth], { eth: { link: false } }).map((d) => d.rule)).toEqual([
      'ethernetNoCable',
    ]);
    expect(diagnose([eth], { eth: { link: true } })).toEqual([]);
  });
});
