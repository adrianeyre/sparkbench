import { describe, expect, it } from 'vitest';
import {
  microcontroller,
  PI_BOOT_TIME,
  picoBoard,
  piBoard,
  veml6070,
  VEML6070,
} from '../../src/model';
import type { Component } from '../../src/model/circuit';
import { busDiagnoses } from '../../src/learning/diagnostics/bus-diagnose';
import type { DigitalMessage } from '../../src/sim/digital';
import { veml6070Index } from '../../src/sim/python/veml6070';
import { R } from '../../src/sim/testing/elements';
import { partsNetlist, type Part } from '../../src/sim/testing/parts';
import { TransientSimulation, type Sample } from '../../src/sim/transient';
import { veml6070Count } from '../../src/sim/veml6070';
import { veml6070Command } from '../../src/sim/veml6070-library';

/**
 * The VEML6070 UV sensor (#235): its I2C device, the C library
 * `Adafruit_VEML6070`, the Python module `veml6070`, and the wiring mistakes
 * that lose its messages with a Diagnosis saying why (ADR-0063).
 */

const uno = (program: string, pins: Readonly<Record<string, string>> = {}): Part => ({
  id: 'M',
  definition: microcontroller,
  pins: { GND: '0', GND2: '0', '5V': 'vcc', A4: 'sda', A5: 'scl', ...pins },
  program,
});

const sensor = (pins: Readonly<Record<string, string>> = {}, uvIndex = 5): Part => ({
  id: 'UV',
  definition: veml6070,
  pins: { gnd: '0', vin: 'vcc', sda: 'sda', scl: 'scl', ...pins },
  stimuli: { uvIndex },
});

const pullups = [R('psda', 'vcc', 'sda', 4700), R('pscl', 'vcc', 'scl', 4700)];

const serialOf = (messages: readonly DigitalMessage[]) =>
  messages.flatMap((m) => (m.type === 'serial' ? [m.text] : [])).join('');

function run(parts: readonly Part[], seconds: number, extra = pullups) {
  const sim = new TransientSimulation(partsNetlist(parts, extra), { sampleInterval: 1e-3 });
  sim.advance(seconds);
  expect(sim.result.status).toBe('ok');
  return { sim, text: serialOf(sim.takeMessages().messages) };
}

function diagnose(parts: readonly Part[], sample: Sample | null) {
  const known = parts.map((p) => ({
    component: { id: p.id, definitionId: p.definition.id, settings: {} } as unknown as Component,
    definition: p.definition,
  }));
  const netOf = (componentId: string, pinId: string) =>
    parts.find((p) => p.id === componentId)!.pins[pinId] ?? `${componentId}:${pinId}`;
  return busDiagnoses(known, netOf, sample);
}

/** The sample Program in the Template (the Adafruit example, trimmed). */
export const VEML6070_C = `#include <Wire.h>
#include "Adafruit_VEML6070.h"

Adafruit_VEML6070 uv = Adafruit_VEML6070();

void setup() {
  Serial.begin(9600);
  uv.begin(VEML6070_1_T);
}

void loop() {
  Serial.print("UV light level: ");
  Serial.println(uv.readUV());
  delay(1000);
}
`;

describe('VEML6070 device (#235)', () => {
  it('counts 187 per UV index step at 1 T, half at ½ T and four times at 4 T', () => {
    expect(veml6070Count(5, 1)).toBe(5 * VEML6070.countsPerIndex);
    expect(veml6070Count(5, 0)).toBe(Math.round(2.5 * VEML6070.countsPerIndex));
    expect(veml6070Count(5, 3)).toBe(20 * VEML6070.countsPerIndex);
    expect(veml6070Count(1000, 3)).toBe(0xffff);
  });

  it('the command byte is laid out as the datasheet says', () => {
    expect(veml6070Command({ it: 1, shutDown: false, ack: false, ackThreshold: false })).toBe(0x06);
    expect(veml6070Command({ it: 3, shutDown: true, ack: true, ackThreshold: false })).toBe(0x2f);
  });

  it('answers 0x38 and 0x39 (and the alert response address) to an I2C scanner', () => {
    const scanner = `#include <Wire.h>
void setup() {
  Serial.begin(9600);
  Wire.begin();
  for (byte address = 1; address < 127; address++) {
    Wire.beginTransmission(address);
    if (Wire.endTransmission() == 0) Serial.println(address, HEX);
  }
}
void loop() {}
`;
    expect(run([uno(scanner), sensor()], 0.2).text).toBe('C\r\n38\r\n39\r\n');
  });
});

describe('Adafruit_VEML6070 in C (#235)', () => {
  it('the sample Program prints the count for the UV index Stimulus', () => {
    const { text } = run([uno(VEML6070_C), sensor({}, 5)], 1.2);
    expect(text).toContain(`UV light level: ${5 * VEML6070.countsPerIndex}\r\n`);
  });

  it('a Stimulus change during a Run shows in the next reading', () => {
    const sim = new TransientSimulation(partsNetlist([uno(VEML6070_C), sensor({}, 2)], pullups), {
      sampleInterval: 1e-3,
    });
    sim.advance(0.5);
    sim.apply({ type: 'stimulus', component: 'UV', stimulus: 'uvIndex', value: 8 });
    sim.advance(1.6);
    const text = serialOf(sim.takeMessages().messages);
    expect(text).toContain(`UV light level: ${2 * VEML6070.countsPerIndex}\r\n`);
    expect(text).toContain(`UV light level: ${8 * VEML6070.countsPerIndex}\r\n`);
  });

  it('the integration time command scales the count: 4 T counts four times as much', () => {
    const { text } = run([uno(VEML6070_C.replace('VEML6070_1_T', 'VEML6070_4_T')), sensor()], 1.5);
    expect(text).toContain(`UV light level: ${4 * 5 * VEML6070.countsPerIndex}\r\n`);
  });

  it('readUV() waits one integration time, as the real library does', () => {
    const timed = `#include "Adafruit_VEML6070.h"
Adafruit_VEML6070 uv = Adafruit_VEML6070();
void setup() {
  Serial.begin(9600);
  uv.begin(VEML6070_2_T);
  unsigned long t = millis();
  uv.readUV();
  Serial.println(millis() - t);
}
void loop() {}
`;
    expect(Number(run([uno(timed), sensor()], 0.6).text.trim())).toBe(250);
  });
});

describe('wiring mistakes lose the message, and a Diagnosis says why (#235, ADR-0063)', () => {
  const sampleOf = (sim: TransientSimulation) =>
    ({ digital: sim.digitalState() }) as unknown as Sample;

  it('no pull-ups: readUV() fails (65535) and the Diagnosis names the missing pull-ups', () => {
    const parts = [uno(VEML6070_C), sensor()];
    const { sim, text } = run(parts, 1.2, []);
    expect(text).toContain('UV light level: 65535\r\n');
    expect(diagnose(parts, sampleOf(sim)).map((d) => d.rule)).toContain('i2cNoPullups');
  });

  it('SDA and SCL swapped: readUV() fails and the Diagnosis says they are swapped', () => {
    const parts = [uno(VEML6070_C), sensor({ sda: 'scl', scl: 'sda' })];
    const { sim, text } = run(parts, 1.2);
    expect(text).toContain('UV light level: 65535\r\n');
    const rules = diagnose(parts, sampleOf(sim)).map((d) => d.rule);
    expect(rules).toContain('i2cSwapped');
    expect(rules).not.toContain('i2cWrongAddress');
  });

  it('no common ground: readUV() fails and the Diagnosis says so', () => {
    const parts = [uno(VEML6070_C), sensor({ gnd: 'g2' })];
    const { sim, text } = run(parts, 1.2, [...pullups, R('float', 'g2', '0', 1e9)]);
    expect(text).toContain('UV light level: 65535\r\n');
    const found = diagnose(parts, sampleOf(sim));
    expect(found.map((d) => d.rule)).toContain('i2cNoCommonGround');
    expect(found.map((d) => d.rule)).not.toContain('i2cWrongAddress');
    expect(found.find((d) => d.rule === 'i2cNoCommonGround')?.components).toEqual(['UV', 'M']);
  });

  it('a wrong address: nothing answers, and the Diagnosis names the address and the right one', () => {
    const wrong = `#include <Wire.h>
void setup() {
  Serial.begin(9600);
  Wire.begin();
  Wire.beginTransmission(0x48);
  Wire.write(0x06);
  Serial.println(Wire.endTransmission());
}
void loop() {}
`;
    const parts = [uno(wrong), sensor()];
    const { sim, text } = run(parts, 0.1);
    expect(text).toBe('2\r\n');
    const found = diagnose(parts, sampleOf(sim)).find((d) => d.rule === 'i2cWrongAddress');
    expect(found?.data).toEqual({ address: '0x48', found: '0x38' });
  });
});

describe('veml6070 in Python (#235)', () => {
  const GROUNDS = Object.fromEntries(
    ['GND', 'GND_2', 'GND_3', 'GND_4', 'GND_5', 'GND_6', 'GND_7', 'GND_8'].map((g) => [g, '0']),
  );
  /** The sample Program in the Template. */
  const PYTHON = `from machine import Pin, I2C
from veml6070 import VEML6070
import time

i2c = I2C(0, sda=Pin(4), scl=Pin(5))
uv = VEML6070(i2c, "VEML6070_1_T")
while True:
    raw = uv.uv_raw
    print("UV:", raw, uv.get_index(raw))
    time.sleep(1)
`;

  it('on the Pico-style board, the sample Program prints the count and risk level', () => {
    const pico: Part = {
      id: 'P',
      definition: picoBoard,
      pins: { ...GROUNDS, '3V3': 'vcc', GP4: 'sda', GP5: 'scl' },
      program: PYTHON,
      programLanguage: 'python',
    };
    const { text } = run([pico, sensor({}, 7)], 0.5);
    expect(text).toContain(`UV: ${7 * VEML6070.countsPerIndex} HIGH\n`);
  });

  it('with nothing answering, the constructor raises OSError', () => {
    const pico: Part = {
      id: 'P',
      definition: picoBoard,
      pins: { ...GROUNDS, '3V3': 'vcc', GP4: 'sda', GP5: 'scl' },
      program: PYTHON,
      programLanguage: 'python',
    };
    const sim = new TransientSimulation(partsNetlist([pico], pullups), { sampleInterval: 1e-3 });
    sim.advance(0.3);
    const error = sim.takeMessages().messages.find((m) => m.type === 'error');
    expect(error).toMatchObject({ type: 'error', code: 'pyOS', line: 6, data: { errno: 19 } });
  });

  it('on the Pi-style board, VEML6070() uses the board’s own I2C bus', () => {
    const program = `from veml6070 import VEML6070
uv = VEML6070()
uv.integration_time = "VEML6070_HALF_T"
print(uv.uv_raw, uv.integration_time)
`;
    const pi: Part = {
      id: 'P',
      definition: piBoard,
      pins: { ...GROUNDS, '3V3': 'vcc', GPIO2: 'sda', GPIO3: 'scl' },
      program,
    };
    const { text } = run([pi, sensor({}, 4)], PI_BOOT_TIME + 0.5);
    expect(text).toContain(`${Math.round(2 * VEML6070.countsPerIndex)} VEML6070_HALF_T`);
  });

  it('get_index gives the driver’s risk levels, scaled for the integration time', () => {
    expect(veml6070Index(500, 1)).toBe('LOW');
    expect(veml6070Index(1000, 1)).toBe('MODERATE');
    expect(veml6070Index(1300, 1)).toBe('HIGH');
    expect(veml6070Index(2000, 1)).toBe('VERY HIGH');
    expect(veml6070Index(3000, 1)).toBe('EXTREME');
    expect(veml6070Index(3000, 3)).toBe('MODERATE');
  });
});
