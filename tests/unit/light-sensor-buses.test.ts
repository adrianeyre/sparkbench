import { describe, expect, it } from 'vitest';
import { apds9960, bh1750, microcontroller, tcs34725 } from '../../src/model';
import type { Component } from '../../src/model/circuit';
import { busDiagnoses } from '../../src/learning/diagnostics/bus-diagnose';
import { DIAGNOSIS_RULES } from '../../src/learning/diagnostics/diagnose';
import { R } from '../../src/sim/testing/elements';
import { partsNetlist, type Part } from '../../src/sim/testing/parts';
import { TransientSimulation, type Sample } from '../../src/sim/transient';

/**
 * Wiring mistakes on the light and colour sensors' I2C bus (#237, ADR-0063):
 * each loses the message, and a Diagnosis says why.
 */

const nano = (program: string, pins: Readonly<Record<string, string>>): Part => ({
  id: 'mcu',
  definition: microcontroller,
  pins: { GND: '0', GND2: '0', '5V': '5v', '3V3': '3v3', ...pins },
  program,
});

const LUX = `#include <Wire.h>
#include <BH1750.h>
BH1750 meter;
void setup() {
  Serial.begin(9600);
  Wire.begin();
  meter.begin();
}
void loop() {
  Serial.println(meter.readLightLevel());
  delay(150);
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
  return { text, found: diagnoseParts(parts, sample) };
}

const meter = (pins: Readonly<Record<string, string>>): Part => ({
  id: 'L1',
  definition: bh1750,
  pins: { vcc: '5v', gnd: '0', scl: 'scl', sda: 'sda', ...pins },
  stimuli: { light: 500 },
});

describe('light sensor wiring Diagnoses (#237)', () => {
  it('works when wired right, with no Diagnosis', () => {
    const { text, found } = runAndDiagnose([nano(LUX, { A4: 'sda', A5: 'scl' }), meter({})]);
    expect(Number(text.trim().split('\r\n').at(-1))).toBeCloseTo(500, 0);
    expect(found).toEqual([]);
  });

  it('ADDR high: wrong address, and the Diagnosis names the 0x5C it found', () => {
    const { text, found } = runAndDiagnose([
      nano(LUX, { A4: 'sda', A5: 'scl' }),
      meter({ addr: '5v' }),
    ]);
    expect(text.trim().split('\r\n').at(-1)).toBe('-2.00');
    const wrong = found.find((d) => d.rule === 'i2cWrongAddress');
    expect(wrong?.data).toEqual({ address: '0x23', found: '0x5C' });
  });

  it('SDA and SCL swapped', () => {
    const { found } = runAndDiagnose([nano(LUX, { A4: 'scl', A5: 'sda' }), meter({})]);
    expect(found.map((d) => d.rule)).toContain('i2cSwapped');
  });

  it('no common ground', () => {
    const { text, found } = runAndDiagnose(
      [nano(LUX, { A4: 'sda', A5: 'scl' }), meter({ gnd: 'g2' })],
      [R('float', 'g2', '0', 1e9)],
    );
    expect(text.trim().split('\r\n').at(-1)).toBe('-2.00');
    const d = found.find((x) => x.rule === 'i2cNoCommonGround');
    expect(d?.components).toEqual(['L1', 'mcu']);
    expect(DIAGNOSIS_RULES).toContain('i2cNoCommonGround');
  });

  it('missing pull-ups: the module unpowered leaves SDA and SCL low', () => {
    const { found } = runAndDiagnose(
      [nano(LUX, { A4: 'sda', A5: 'scl' }), meter({ vcc: 'nc' })],
      [R('nc-load', 'nc', '0', 1e6)],
    );
    expect(found.map((d) => d.rule)).toContain('i2cNoPullups');
  });

  it('two light sensors at one address: duplicate', () => {
    const parts = [
      nano(LUX, { A4: 'sda', A5: 'scl' }),
      { ...meter({}), id: 'L1' },
      { ...meter({}), id: 'L2' },
    ];
    const { found } = runAndDiagnose(parts);
    expect(found.find((d) => d.rule === 'i2cDuplicateAddress')?.components).toEqual(['L1', 'L2']);
  });

  it('the colour and gesture sensors are I2C devices to the Diagnoses too', () => {
    const parts: Part[] = [
      nano(LUX, { A4: 'sda', A5: 'scl' }),
      { id: 'C1', definition: tcs34725, pins: { vin: '5v', gnd: '0', scl: 'sda', sda: 'scl' } },
      { id: 'G1', definition: apds9960, pins: { vcc: '3v3', gnd: 'g3', scl: 'scl', sda: 'sda' } },
    ];
    const found = diagnoseParts(parts, null);
    expect(found.find((d) => d.rule === 'i2cSwapped')?.components).toContain('C1');
    expect(found.find((d) => d.rule === 'i2cNoCommonGround')?.components).toContain('G1');
  });
});
