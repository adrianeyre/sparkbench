import { describe, expect, it } from 'vitest';
import {
  ds1307,
  ds3231,
  esp32Board,
  gpsNeo6m,
  microcontroller,
  rfidRc522,
  type ComponentDefinition,
} from '../../model';
import type { Component } from '../../model/circuit';
import type { Sample } from '../../sim/transient';
import { busDiagnoses } from './bus-diagnose';
import { clockGpsRfidDiagnoses } from './clock-gps-rfid-diagnose';

/** Wiring Diagnoses for the clocks, the GPS and the RFID reader (#241, ADR-0063, ADR-0109). */

interface Part {
  readonly id: string;
  readonly definition: ComponentDefinition;
  readonly pins: Readonly<Record<string, string>>;
}

function known(parts: readonly Part[]) {
  return {
    known: parts.map((p) => ({
      component: { id: p.id, definitionId: p.definition.id, settings: {} } as unknown as Component,
      definition: p.definition,
    })),
    netOf: (componentId: string, pinId: string) =>
      parts.find((p) => p.id === componentId)!.pins[pinId] ?? `${componentId}:${pinId}`,
  };
}

const sampleOf = (digital: Readonly<Record<string, Readonly<Record<string, unknown>>>>) =>
  ({ digital }) as unknown as Sample;

const diagnose = (parts: readonly Part[], sample: Sample | null = null) => {
  const k = known(parts);
  return clockGpsRfidDiagnoses(k.known, k.netOf, sample);
};

const bus = (parts: readonly Part[], sample: Sample | null = null) => {
  const k = known(parts);
  return busDiagnoses(k.known, k.netOf, sample);
};

const nano = (pins: Readonly<Record<string, string>>): Part => ({
  id: 'M',
  definition: microcontroller,
  pins: { GND: '0', ...pins },
});

const esp32 = (pins: Readonly<Record<string, string>>): Part => ({
  id: 'M',
  definition: esp32Board,
  pins: { GND: '0', GND_2: '0', ...pins },
});

const gps = (pins: Readonly<Record<string, string>>): Part => ({
  id: 'G',
  definition: gpsNeo6m,
  pins: { vcc: '5v', gnd: '0', ...pins },
});

describe('GPS Diagnoses (#241)', () => {
  it("the GPS's TX on the board's RX, grounds joined, has none", () => {
    expect(diagnose([nano({ D0: 'tx', D1: 'rx' }), gps({ tx: 'tx', rx: 'rx' })])).toEqual([]);
  });

  it("the GPS's TX on the board's TX is named, with the port", () => {
    const found = diagnose([nano({ D1: 'tx', D0: 'rx' }), gps({ tx: 'tx', rx: 'rx' })]);
    expect(found.map((d) => d.rule)).toEqual(['gpsTxToTx']);
    expect(found[0]!.data).toEqual({ port: 'Serial' });
    expect(found[0]!.components).toEqual(['G', 'M']);
  });

  it('a GPS with its ground elsewhere is named', () => {
    const found = diagnose([nano({ D0: 'tx' }), gps({ tx: 'tx', gnd: 'other' })]);
    expect(found.map((d) => d.rule)).toEqual(['gpsNoCommonGround']);
  });

  it('a port begun at 115200 for the 9600-baud GPS is named', () => {
    const parts = [esp32({ RX2: 'tx', TX2: 'rx' }), gps({ tx: 'tx', rx: 'rx' })];
    const index = esp32Board.board!.uarts.findIndex((u) => u.rx === 'RX2');
    const port = esp32Board.board!.uarts[index]!.port;
    const found = diagnose(parts, sampleOf({ M: { [`baud${index}`]: 115200 } }));
    expect(found.map((d) => d.rule)).toEqual(['gpsBaudMismatch']);
    expect(found[0]!.data).toEqual({ baud: '115200', gps: '9600', port });
    expect(diagnose(parts, sampleOf({ M: { [`baud${index}`]: 9600 } }))).toEqual([]);
  });
});

describe('RTC Diagnoses (#241)', () => {
  const rtc = (definition: ComponentDefinition, pins: Readonly<Record<string, string>>): Part => ({
    id: 'R',
    definition,
    pins: { vcc: '5v', gnd: '0', ...pins },
  });

  it('a DS1307 the Run found on its coin cell is named', () => {
    const parts = [nano({ A4: 'sda', A5: 'scl' }), rtc(ds1307, { sda: 'sda', scl: 'scl' })];
    expect(diagnose(parts, sampleOf({ R: { battery: false } }))).toEqual([]);
    const found = diagnose(parts, sampleOf({ R: { battery: true } }));
    expect(found.map((d) => d.rule)).toEqual(['rtcOnBattery']);
    expect(found[0]!.pins).toEqual([{ type: 'pin', componentId: 'R', pinId: 'vcc' }]);
  });

  it.each([ds1307, ds3231])('the I2C rules cover the $id', (definition) => {
    const parts = [nano({ A4: 'sda', A5: 'scl' }), rtc(definition, { sda: 'scl', scl: 'sda' })];
    expect(bus(parts).map((d) => d.rule)).toContain('i2cSwapped');
  });
});

describe('RFID reader Diagnoses (#241)', () => {
  const reader = (pins: Readonly<Record<string, string>>): Part => ({
    id: 'F',
    definition: rfidRc522,
    pins: { vcc: '3v3', gnd: '0', sda: 'cs', sck: 'sck', rst: 'rst', ...pins },
  });
  const board = esp32({ D5: 'cs', D18: 'sck', D23: 'mosi', D19: 'miso', D22: 'rst' });

  it('the reader on the SPI Pins has no SPI Diagnoses', () => {
    const found = bus([board, reader({ mosi: 'mosi', miso: 'miso' })]);
    expect(found.filter((d) => d.rule.startsWith('spi'))).toEqual([]);
  });

  it('the SPI rules cover the RC522: MOSI and MISO swapped', () => {
    const found = bus([board, reader({ mosi: 'miso', miso: 'mosi' })]);
    expect(found.map((d) => d.rule)).toContain('spiMosiMisoSwapped');
  });

  it('the SPI rules cover the RC522: no SCK', () => {
    const found = bus([board, reader({ mosi: 'mosi', miso: 'miso', sck: 'nowhere' })]);
    expect(found.map((d) => d.rule)).toContain('spiNoSck');
  });
});
