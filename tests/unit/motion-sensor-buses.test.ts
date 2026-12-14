import { describe, expect, it } from 'vitest';
import {
  adxl345Module,
  compassModule,
  microcontroller,
  mpu6050Module,
  vl53l0xModule,
} from '../../src/model';
import type { Component } from '../../src/model/circuit';
import { busDiagnoses } from '../../src/learning/diagnostics/bus-diagnose';
import { R } from '../../src/sim/testing/elements';
import { partsNetlist, type Part } from '../../src/sim/testing/parts';
import { TransientSimulation, type Sample } from '../../src/sim/transient';

/**
 * Wiring mistakes on the motion sensors' I2C bus (#239, ADR-0063): each
 * loses the message, and a Diagnosis says why.
 */

const nano = (program: string, pins: Readonly<Record<string, string>>): Part => ({
  id: 'mcu',
  definition: microcontroller,
  pins: { GND: '0', GND2: '0', '5V': '5v', '3V3': '3v3', ...pins },
  program,
});

/** jrowberg's MPU6050 at 0x68: prints the raw Y acceleration. */
const MOTION = `#include <Wire.h>
#include "I2Cdev.h"
#include "MPU6050.h"
MPU6050 mpu;
void setup() {
  Serial.begin(9600);
  Wire.begin();
  mpu.initialize();
}
void loop() {
  int16_t ax, ay, az, gx, gy, gz;
  mpu.getMotion6(&ax, &ay, &az, &gx, &gy, &gz);
  Serial.println(ay);
  delay(100);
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
  sim.advance(0.4);
  const text = sim
    .takeMessages()
    .messages.map((m) => (m.type === 'serial' ? m.text : ''))
    .join('');
  const sample = { digital: sim.digitalState() } as unknown as Sample;
  return { last: text.trim().split('\r\n').at(-1), found: diagnoseParts(parts, sample) };
}

const imu = (pins: Readonly<Record<string, string>>, id = 'U1'): Part => ({
  id,
  definition: mpu6050Module,
  pins: { vcc: '5v', gnd: '0', scl: 'scl', sda: 'sda', ...pins },
  stimuli: { roll: 30 },
});

describe('motion sensor wiring Diagnoses (#239)', () => {
  it('works when wired right, with no Diagnosis', () => {
    const { last, found } = runAndDiagnose([nano(MOTION, { A4: 'sda', A5: 'scl' }), imu({})]);
    // Rolled 30°: half of 1 g on Y, 8192 counts at ±2 g.
    expect(Number(last)).toBeCloseTo(8192, -1);
    expect(found).toEqual([]);
  });

  it('AD0 high: wrong address, and the Diagnosis names the 0x69 it found', () => {
    const { last, found } = runAndDiagnose([
      nano(MOTION, { A4: 'sda', A5: 'scl' }),
      imu({ ad0: '5v' }),
    ]);
    expect(last).toBe('0');
    const wrong = found.find((d) => d.rule === 'i2cWrongAddress');
    expect(wrong?.data).toEqual({ address: '0x68', found: '0x69' });
  });

  it('SDA and SCL swapped', () => {
    const { found } = runAndDiagnose([nano(MOTION, { A4: 'scl', A5: 'sda' }), imu({})]);
    expect(found.map((d) => d.rule)).toContain('i2cSwapped');
  });

  it('no common ground', () => {
    const { last, found } = runAndDiagnose(
      [nano(MOTION, { A4: 'sda', A5: 'scl' }), imu({ gnd: 'g2' })],
      [R('float', 'g2', '0', 1e9)],
    );
    expect(last).toBe('0');
    const d = found.find((x) => x.rule === 'i2cNoCommonGround');
    expect(d?.components).toEqual(['U1', 'mcu']);
  });

  it('missing pull-ups: the module unpowered leaves SDA and SCL low', () => {
    const { found } = runAndDiagnose(
      [nano(MOTION, { A4: 'sda', A5: 'scl' }), imu({ vcc: 'nc' })],
      [R('nc-load', 'nc', '0', 1e6)],
    );
    expect(found.map((d) => d.rule)).toContain('i2cNoPullups');
  });

  it('two MPU6050s with AD0 both low: duplicate address', () => {
    const parts = [nano(MOTION, { A4: 'sda', A5: 'scl' }), imu({}, 'U1'), imu({}, 'U2')];
    const { found } = runAndDiagnose(parts);
    expect(found.find((d) => d.rule === 'i2cDuplicateAddress')?.components).toEqual(['U1', 'U2']);
  });

  it('the ADXL345, compass and VL53L0X are I2C devices to the Diagnoses too', () => {
    const parts: Part[] = [
      nano(MOTION, { A4: 'sda', A5: 'scl' }),
      {
        id: 'A1',
        definition: adxl345Module,
        pins: { vcc: '5v', gnd: '0', scl: 'sda', sda: 'scl' },
      },
      {
        id: 'C1',
        definition: compassModule,
        pins: { vcc: '5v', gnd: 'g3', scl: 'scl', sda: 'sda' },
      },
      {
        id: 'T1',
        definition: vl53l0xModule,
        pins: { vin: '5v', gnd: 'g4', scl: 'sda', sda: 'scl' },
      },
    ];
    const found = diagnoseParts(parts, null);
    const swapped = found.filter((d) => d.rule === 'i2cSwapped').flatMap((d) => d.components);
    expect(swapped).toEqual(expect.arrayContaining(['A1', 'T1']));
    expect(found.find((d) => d.rule === 'i2cNoCommonGround')?.components).toContain('C1');
  });
});
