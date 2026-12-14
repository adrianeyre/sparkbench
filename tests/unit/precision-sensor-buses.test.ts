import { describe, expect, it } from 'vitest';
import { microcontroller } from '../../src/model';
import {
  as7341,
  bno055,
  ina226,
  mpu9250,
  paj7620,
  tfLuna,
  tsl2561,
  veml7700,
} from '../../src/model/definitions/precision-sensors';
import type { Component } from '../../src/model/circuit';
import { busDiagnoses } from '../../src/learning/diagnostics/bus-diagnose';
import { R } from '../../src/sim/testing/elements';
import { partsNetlist, type Part } from '../../src/sim/testing/parts';
import { TransientSimulation, type Sample } from '../../src/sim/transient';

/**
 * Wiring mistakes on the #282 sensors' I2C bus (ADR-0063): each loses the
 * reading, and a Diagnosis says why.
 */

const nano = (program: string, pins: Readonly<Record<string, string>>): Part => ({
  id: 'mcu',
  definition: microcontroller,
  pins: { GND: '0', GND2: '0', '5V': '5v', '3V3': '3v3', ...pins },
  program,
});

const LUX = `#include <Wire.h>
#include <Adafruit_Sensor.h>
#include <Adafruit_TSL2561_U.h>
Adafruit_TSL2561_Unified tsl = Adafruit_TSL2561_Unified(TSL2561_ADDR_FLOAT, 1);
void setup() { Serial.begin(9600); }
void loop() {
  Serial.println(tsl.begin() ? "ok" : "none");
  delay(100);
}
`;

const LIDAR = `#include <Wire.h>
#include <TFLI2C.h>
TFLI2C tflI2C;
int16_t tfDist;
int16_t tfAddr = TFL_DEF_ADR;
void setup() { Serial.begin(9600); Wire.begin(); }
void loop() {
  if (tflI2C.getData(tfDist, tfAddr)) Serial.println("ok");
  else Serial.println("none");
  delay(50);
}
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
  sim.advance(0.3);
  const text = sim
    .takeMessages()
    .messages.map((m) => (m.type === 'serial' ? m.text : ''))
    .join('');
  const sample = { digital: sim.digitalState() } as unknown as Sample;
  return { text, found: diagnoseParts(parts, sample) };
}

const lux = (pins: Readonly<Record<string, string>>): Part => ({
  id: 'U1',
  definition: tsl2561,
  pins: { vcc: '3v3', gnd: '0', scl: 'scl', sda: 'sda', ...pins },
});
const lidar = (pins: Readonly<Record<string, string>>): Part => ({
  id: 'L1',
  definition: tfLuna,
  pins: { vcc: '5v', gnd: '0', rxd: 'sda', txd: 'scl', config: '0', ...pins },
});
const PULLUPS = [R('pullSda', 'sda', '3v3', 4700), R('pullScl', 'scl', '3v3', 4700)];
const last = (text: string) => text.trim().split('\r\n').at(-1);

describe('#282 sensor wiring Diagnoses', () => {
  it('works when wired right, with no Diagnosis', () => {
    const { text, found } = runAndDiagnose([nano(LUX, { A4: 'sda', A5: 'scl' }), lux({})]);
    expect(last(text)).toBe('ok');
    expect(found).toEqual([]);
  });

  it('TSL2561 ADDR on GND: it answers at 0x29, and the Diagnosis says so', () => {
    const { text, found } = runAndDiagnose([
      nano(LUX, { A4: 'sda', A5: 'scl' }),
      lux({ addr: '0' }),
    ]);
    expect(last(text)).toBe('none');
    const wrong = found.find((d) => d.rule === 'i2cWrongAddress');
    expect(wrong?.data).toEqual({ address: '0x39', found: '0x29' });
  });

  it('SDA and SCL swapped', () => {
    const { text, found } = runAndDiagnose([nano(LUX, { A4: 'scl', A5: 'sda' }), lux({})]);
    expect(last(text)).toBe('none');
    expect(found.map((d) => d.rule)).toContain('i2cSwapped');
  });

  it('no common ground', () => {
    const { text, found } = runAndDiagnose(
      [nano(LUX, { A4: 'sda', A5: 'scl' }), lux({ gnd: 'g2' })],
      [R('float', 'g2', '0', 1e9)],
    );
    expect(last(text)).toBe('none');
    expect(found.find((d) => d.rule === 'i2cNoCommonGround')?.components).toEqual(['U1', 'mcu']);
  });

  it('a TF-Luna has no pull-ups of its own: without them it is not heard', () => {
    const { text, found } = runAndDiagnose([nano(LIDAR, { A4: 'sda', A5: 'scl' }), lidar({})]);
    expect(last(text)).toBe('none');
    expect(found.map((d) => d.rule)).toContain('i2cNoPullups');
  });

  it('a TF-Luna with RXD and TXD swapped is an I2C swap', () => {
    const { text, found } = runAndDiagnose(
      [nano(LIDAR, { A4: 'sda', A5: 'scl' }), lidar({ rxd: 'scl', txd: 'sda' })],
      PULLUPS,
    );
    expect(last(text)).toBe('none');
    expect(found.find((d) => d.rule === 'i2cSwapped')?.components).toContain('L1');
  });

  it('a TF-Luna with CONFIG open is not on I2C, so it is no I2C device to the Diagnoses', () => {
    const { text, found } = runAndDiagnose(
      [nano(LIDAR, { A4: 'sda', A5: 'scl' }), lidar({ config: 'open' })],
      [...PULLUPS, R('open', 'open', '0', 1e9)],
    );
    expect(last(text)).toBe('none');
    const wrong = found.find((d) => d.rule === 'i2cWrongAddress');
    expect(wrong?.data).toEqual({ address: '0x10', found: '—' });
  });

  it('BNO055 ADR high: it answers at 0x29', () => {
    // Adafruit_BNO055's begin() waits for the chip to start; a plain probe shows the address.
    const BNO = `#include <Wire.h>
void setup() { Serial.begin(9600); Wire.begin(); }
void loop() {
  Wire.beginTransmission(0x28);
  Serial.println(Wire.endTransmission() == 0 ? "ok" : "none");
  delay(50);
}
`;
    const { found } = runAndDiagnose([
      nano(BNO, { A4: 'sda', A5: 'scl' }),
      {
        id: 'B1',
        definition: bno055,
        pins: { vin: '5v', gnd: '0', scl: 'scl', sda: 'sda', adr: '3v3' },
      },
    ]);
    const wrong = found.find((d) => d.rule === 'i2cWrongAddress');
    expect(wrong?.data).toEqual({ address: '0x28', found: '0x29' });
  });

  it('the other sensors are I2C devices to the Diagnoses too', () => {
    const parts: Part[] = [
      nano(LUX, { A4: 'sda', A5: 'scl' }),
      { id: 'V1', definition: veml7700, pins: { vin: '5v', gnd: '0', scl: 'sda', sda: 'scl' } },
      { id: 'S1', definition: as7341, pins: { vin: '5v', gnd: 'g3', scl: 'scl', sda: 'sda' } },
      { id: 'M1', definition: mpu9250, pins: { vcc: '5v', gnd: 'g4', scl: 'scl', sda: 'sda' } },
      { id: 'G1', definition: paj7620, pins: { vcc: '5v', gnd: 'g5', scl: 'scl', sda: 'sda' } },
      { id: 'P1', definition: ina226, pins: { vcc: '5v', gnd: 'g6', scl: 'scl', sda: 'sda' } },
    ];
    const found = diagnoseParts(parts, null);
    expect(found.find((d) => d.rule === 'i2cSwapped')?.components).toContain('V1');
    const grounds = found.filter((d) => d.rule === 'i2cNoCommonGround').map((d) => d.components[0]);
    expect(grounds).toEqual(expect.arrayContaining(['S1', 'M1', 'G1', 'P1']));
  });
});
