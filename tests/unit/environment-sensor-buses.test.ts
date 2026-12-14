import { describe, expect, it } from 'vitest';
import { aht20, bme280, bmp280, microcontroller, sgp30, sht31 } from '../../src/model';
import type { Component } from '../../src/model/circuit';
import { busDiagnoses } from '../../src/learning/diagnostics/bus-diagnose';
import { R } from '../../src/sim/testing/elements';
import { partsNetlist, type Part } from '../../src/sim/testing/parts';
import { TransientSimulation, type Sample } from '../../src/sim/transient';

/**
 * Wiring mistakes on the weather and air sensors' buses (#238, ADR-0063):
 * each loses the reading, and a Diagnosis says why.
 */

const nano = (program: string, pins: Readonly<Record<string, string>>): Part => ({
  id: 'mcu',
  definition: microcontroller,
  pins: { GND: '0', GND2: '0', '5V': '5v', '3V3': '3v3', ...pins },
  program,
});

const BARO = `#include <Wire.h>
#include <Adafruit_BMP280.h>
Adafruit_BMP280 bmp;
void setup() {
  Serial.begin(9600);
  Serial.println(bmp.begin(0x76));
}
void loop() {}
`;

const SPI_BME = `#include <SPI.h>
#include <Adafruit_BME280.h>
Adafruit_BME280 bme(10);
void setup() {
  Serial.begin(9600);
  Serial.println(bme.begin());
}
void loop() {}
`;

function diagnoseParts(parts: readonly Part[], sample: Sample | null) {
  const known = parts.map((p) => ({
    component: { id: p.id, definitionId: p.definition.id, settings: {} } as unknown as Component,
    definition: p.definition,
  }));
  const netOf = (componentId: string, pinId: string) => {
    const part = parts.find((p) => p.id === componentId)!;
    return part.pins[pinId] ?? `${componentId}:${pinId}`;
  };
  return busDiagnoses(known, netOf, sample);
}

function runAndDiagnose(parts: readonly Part[], extra: Parameters<typeof partsNetlist>[1] = []) {
  const sim = new TransientSimulation(partsNetlist(parts, extra), { sampleInterval: 1e-3 });
  sim.advance(0.4);
  const text = sim
    .takeMessages()
    .messages.map((m) => (m.type === 'serial' ? m.text : ''))
    .join('');
  const sample = { digital: sim.digitalState() } as unknown as Sample;
  return { text: text.trim(), found: diagnoseParts(parts, sample) };
}

const baro = (pins: Readonly<Record<string, string>> = {}, id = 'B1'): Part => ({
  id,
  definition: bmp280,
  pins: { vcc: '3v3', gnd: '0', scl: 'scl', sda: 'sda', ...pins },
  stimuli: { pressure: 1000 },
});

describe('weather sensor I2C wiring Diagnoses (#238)', () => {
  it('works when wired right, with no Diagnosis', () => {
    const { text, found } = runAndDiagnose([nano(BARO, { A4: 'sda', A5: 'scl' }), baro()]);
    expect(text).toBe('1');
    expect(found).toEqual([]);
  });

  it('SDO high: wrong address, and the Diagnosis names the 0x77 it found', () => {
    const { text, found } = runAndDiagnose([
      nano(BARO, { A4: 'sda', A5: 'scl' }),
      baro({ sdo: '3v3' }),
    ]);
    expect(text).toBe('0');
    const wrong = found.find((d) => d.rule === 'i2cWrongAddress');
    expect(wrong?.data).toEqual({ address: '0x76', found: '0x77' });
  });

  it('SDA and SCL swapped', () => {
    const { text, found } = runAndDiagnose([nano(BARO, { A4: 'scl', A5: 'sda' }), baro()]);
    expect(text).toBe('0');
    expect(found.map((d) => d.rule)).toContain('i2cSwapped');
  });

  it('no common ground', () => {
    const { text, found } = runAndDiagnose(
      [nano(BARO, { A4: 'sda', A5: 'scl' }), baro({ gnd: 'g2' })],
      [R('float', 'g2', '0', 1e9)],
    );
    expect(text).toBe('0');
    expect(found.find((x) => x.rule === 'i2cNoCommonGround')?.components).toEqual(['B1', 'mcu']);
  });

  it('missing pull-ups: the module unpowered leaves SDA and SCL low', () => {
    const { found } = runAndDiagnose(
      [nano(BARO, { A4: 'sda', A5: 'scl' }), baro({ vcc: 'nc' })],
      [R('nc-load', 'nc', '0', 1e6)],
    );
    expect(found.map((d) => d.rule)).toContain('i2cNoPullups');
  });

  it('two barometers at one address: duplicate', () => {
    const { found } = runAndDiagnose([
      nano(BARO, { A4: 'sda', A5: 'scl' }),
      baro({}, 'B1'),
      baro({}, 'B2'),
    ]);
    expect(found.find((d) => d.rule === 'i2cDuplicateAddress')?.components).toEqual(['B1', 'B2']);
  });

  it('the SHT31, AHT20 and SGP30 are I2C devices to the Diagnoses too', () => {
    const parts: Part[] = [
      nano(BARO, { A4: 'sda', A5: 'scl' }),
      { id: 'S1', definition: sht31, pins: { vin: '5v', gnd: '0', scl: 'sda', sda: 'scl' } },
      { id: 'A1', definition: aht20, pins: { vin: '5v', gnd: 'g3', scl: 'scl', sda: 'sda' } },
      { id: 'G1', definition: sgp30, pins: { vin: '5v', gnd: '0', scl: 'sda', sda: 'scl' } },
    ];
    const found = diagnoseParts(parts, null);
    const swapped = found.filter((d) => d.rule === 'i2cSwapped').flatMap((d) => d.components);
    expect(swapped).toEqual(expect.arrayContaining(['S1', 'G1']));
    expect(found.find((d) => d.rule === 'i2cNoCommonGround')?.components).toContain('A1');
  });
});

describe('BME280 SPI wiring Diagnoses (#238)', () => {
  const spiBme = (pins: Readonly<Record<string, string>>): Part => ({
    id: 'E1',
    definition: bme280,
    pins: { vcc: '3v3', gnd: '0', scl: 'sck', sda: 'mosi', sdo: 'miso', csb: 'cs', ...pins },
    stimuli: { humidity: 50 },
  });
  const board = nano(SPI_BME, { D13: 'sck', D11: 'mosi', D12: 'miso', D10: 'cs' });

  it('works when wired right, with no Diagnosis', () => {
    const { text, found } = runAndDiagnose([board, spiBme({})]);
    expect(text).toBe('1');
    expect(found).toEqual([]);
  });

  it('SDI and SDO swapped: begin() fails, and a Diagnosis says so', () => {
    const { text, found } = runAndDiagnose([board, spiBme({ sda: 'miso', sdo: 'mosi' })]);
    expect(text).toBe('0');
    expect(found.some((d) => d.rule.startsWith('spi'))).toBe(true);
  });

  it('CSB not wired: the chip stays on I2C, begin() fails, and a Diagnosis says so', () => {
    const { text, found } = runAndDiagnose([board, spiBme({ csb: 'nc' })]);
    expect(text).toBe('0');
    expect(found.some((d) => d.rule.startsWith('spi'))).toBe(true);
  });
});
