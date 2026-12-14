import { describe, expect, it } from 'vitest';
import {
  ads1115Module,
  eeprom24lc256,
  mcp23017,
  mcp4725Module,
  microcontroller,
  pcf8574,
  type ComponentDefinition,
} from '../model';
import type { DigitalMessage } from './digital';
import { R, S, V } from './testing/elements';
import { partsNetlist, type Part } from './testing/parts';
import { OVER_VOLTAGE, REVERSED, supplyFaults } from './testing/supply-faults';
import { TransientSimulation } from './transient';

/**
 * The #245 I2C chips (ADR-0105) on an Uno-style board, through their C
 * libraries (`PCF8574`, `Adafruit_MCP23X17`, `Adafruit_ADS1X15`,
 * `Adafruit_MCP4725`) and plain `Wire` for the 24LC256.
 */

const uno = (program: string, pins: Readonly<Record<string, string>> = {}): Part => ({
  id: 'M',
  definition: microcontroller,
  pins: { GND: '0', GND2: '0', '5V': '5v', A4: 'sda', A5: 'scl', ...pins },
  program,
});

/** The pull-ups a bare chip's bus needs. */
const PULLUPS = [R('pullSda', 'sda', '5v', 4700), R('pullScl', 'scl', '5v', 4700)];

const serial = (messages: readonly DigitalMessage[]) =>
  messages.flatMap((m) => (m.type === 'serial' && m.component === 'M' ? [m.text] : [])).join('');
const errors = (messages: readonly DigitalMessage[]) => messages.filter((m) => m.type === 'error');
const lines = (text: string) => text.trim().split(/\r?\n/).filter(Boolean);

function simulate(parts: readonly Part[], extra: Parameters<typeof partsNetlist>[1] = []) {
  const sim = new TransientSimulation(partsNetlist(parts, extra), { sampleInterval: 1e-3 });
  let text = '';
  return {
    sim,
    run(until: number) {
      sim.advance(until);
      const { messages } = sim.takeMessages();
      expect(errors(messages)).toEqual([]);
      text += serial(messages);
      return lines(text);
    },
    v: (node: string) => sim.values().nodeVoltages[node] ?? 0,
  };
}

// ---- PCF8574 ----------------------------------------------------------------------------

const pcf = (pins: Readonly<Record<string, string>> = {}): Part => ({
  id: 'P',
  definition: pcf8574,
  pins: {
    vcc: '5v',
    gnd: '0',
    sda: 'sda',
    scl: 'scl',
    a0: '0',
    a1: '0',
    a2: '0',
    p0: 'led',
    p7: 'key',
    int: 'int',
    ...pins,
  },
});

describe('PCF8574 (#245)', () => {
  const PROGRAM = `#include <Wire.h>
#include <PCF8574.h>
PCF8574 pcf(0x20);
volatile bool changed = false;
void onChange() { changed = true; }
void setup() {
  Serial.begin(9600);
  pinMode(2, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(2), onChange, FALLING);
  if (!pcf.begin()) { Serial.println("no PCF8574"); return; }
  pcf.write(0, LOW);
  Serial.println(pcf.read(7));
}
void loop() {
  if (changed) {
    changed = false;
    Serial.print("key ");
    Serial.println(pcf.read(7));
  }
}
`;

  it('P0 written LOW sinks an LED from 5 V; P7 reads a key to ground; INT tells the board', () => {
    const x = simulate(
      [uno(PROGRAM, { D2: 'int' }), pcf()],
      [
        ...PULLUPS,
        R('led', '5v', 'led', 1000),
        R('keyUp', 'key', '5v', 1e6),
        S('key', 'key', '0', false),
      ],
    );
    expect(x.run(0.05)).toEqual(['1']);
    // 25 mA-class sink: the LED's resistor sees almost all of 5 V.
    expect(x.v('led')).toBeLessThan(0.3);
    x.sim.apply({ type: 'switch', element: 'key', closed: true });
    expect(x.run(0.1)).toEqual(['1', 'key 0']);
    // Reading the port released INT.
    expect(x.v('int')).toBeGreaterThan(4);
  });

  it('a Pin written HIGH is only a weak pull-up: it lights no LED to ground', () => {
    const program = `#include <PCF8574.h>
PCF8574 pcf(0x20);
void setup() { pcf.begin(); pcf.write8(0xFF); }
void loop() {}
`;
    const x = simulate([uno(program), pcf({ p0: 'p0' })], [...PULLUPS, R('load', 'p0', '0', 1000)]);
    x.run(0.05);
    // About 100 µA into 1 kΩ.
    expect(x.v('p0')).toBeLessThan(0.2);
  });

  it('A0 high moves it to 0x21: begin() at 0x20 fails and the board reports the address', () => {
    const program = `#include <PCF8574.h>
PCF8574 pcf(0x20);
void setup() { Serial.begin(9600); Serial.println(pcf.begin() ? "ok" : "missing"); }
void loop() {}
`;
    const x = simulate([uno(program), pcf({ a0: '5v' })], PULLUPS);
    expect(x.run(0.05)).toEqual(['missing']);
    expect(x.sim.digitalState()?.M).toMatchObject({ i2cMissing: 0x20 });
    expect(x.sim.digitalState()?.P).toMatchObject({ address: 0x21 });
  });

  it('with no pull-ups on SDA and SCL nothing gets through', () => {
    const program = `#include <PCF8574.h>
PCF8574 pcf(0x20);
void setup() { Serial.begin(9600); Serial.println(pcf.begin() ? "ok" : "missing"); }
void loop() {}
`;
    const x = simulate([uno(program), pcf()]);
    expect(x.run(0.05)).toEqual(['missing']);
    expect(x.sim.digitalState()?.M).toMatchObject({ i2cNoPullups: true });
  });
});

// ---- MCP23017 ---------------------------------------------------------------------------

const mcp = (pins: Readonly<Record<string, string>> = {}): Part => ({
  id: 'X',
  definition: mcp23017,
  pins: {
    vcc: '5v',
    gnd: '0',
    sda: 'sda',
    scl: 'scl',
    a0: '0',
    a1: '0',
    a2: '0',
    reset: '5v',
    gpa0: 'led',
    gpb0: 'key',
    intb: 'intb',
    ...pins,
  },
});

describe('MCP23017 (#245)', () => {
  const PROGRAM = `#include <Adafruit_MCP23X17.h>
Adafruit_MCP23X17 mcp;
void setup() {
  Serial.begin(9600);
  if (!mcp.begin_I2C()) { Serial.println("no MCP23017"); return; }
  mcp.pinMode(0, OUTPUT);
  mcp.pinMode(8, INPUT_PULLUP);
  mcp.setupInterrupts(false, false, LOW);
  mcp.setupInterruptPin(8, CHANGE);
  mcp.digitalWrite(0, HIGH);
  Serial.println(mcp.digitalRead(8));
}
void loop() {
  if (digitalRead(3) == LOW) {
    Serial.print("pin ");
    Serial.println(mcp.getLastInterruptPin());
    Serial.println(mcp.digitalRead(8));
    mcp.clearInterrupts();
    delay(20);
  }
}
`;

  it('drives GPA0, reads GPB0 through its own pull-up and raises INTB on a change', () => {
    const x = simulate(
      [uno(PROGRAM, { D3: 'intb' }), mcp()],
      [...PULLUPS, R('led', 'led', '0', 1000), S('key', 'key', '0', false)],
    );
    expect(x.run(0.05)).toEqual(['1']);
    expect(x.v('led')).toBeGreaterThan(4.5);
    expect(x.v('intb')).toBeGreaterThan(4.5);
    x.sim.apply({ type: 'switch', element: 'key', closed: true });
    expect(x.run(0.15)).toEqual(['1', 'pin 8', '0']);
    expect(x.v('intb')).toBeGreaterThan(4.5);
  });

  it('held in reset (RESET to ground) it answers nothing', () => {
    const x = simulate([uno(PROGRAM, { D3: 'intb' }), mcp({ reset: '0' })], PULLUPS);
    expect(x.run(0.05)).toEqual(['no MCP23017']);
    expect(x.sim.digitalState()?.X).toMatchObject({ inReset: true });
  });

  it('A0–A2 set its address: 0x27 with all three high', () => {
    const program = `#include <Adafruit_MCP23X17.h>
Adafruit_MCP23X17 mcp;
void setup() { Serial.begin(9600); Serial.println(mcp.begin_I2C(0x27)); }
void loop() {}
`;
    const x = simulate([uno(program), mcp({ a0: '5v', a1: '5v', a2: '5v' })], PULLUPS);
    expect(x.run(0.05)).toEqual(['1']);
  });
});

// ---- ADS1115 ----------------------------------------------------------------------------

const ads = (pins: Readonly<Record<string, string>> = {}): Part => ({
  id: 'A',
  definition: ads1115Module,
  pins: { vcc: '5v', gnd: '0', sda: 'sda', scl: 'scl', a0: 'in0', a1: 'in1', ...pins },
});

describe('ADS1115 (#245)', () => {
  const PROGRAM = `#include <Adafruit_ADS1X15.h>
Adafruit_ADS1115 ads;
void setup() {
  Serial.begin(9600);
  if (!ads.begin()) { Serial.println("no ADS1115"); return; }
  int16_t a0 = ads.readADC_SingleEnded(0);
  Serial.println(a0);
  Serial.println(ads.computeVolts(a0), 3);
  ads.setGain(GAIN_FOUR);
  Serial.println(ads.computeVolts(ads.readADC_Differential_0_1()), 4);
  Serial.println(ads.readADC_SingleEnded(0));
}
void loop() {}
`;

  it('reads A0 single-ended at ±6.144 V and A0−A1 at ±1.024 V, from the solved Circuit', () => {
    const x = simulate(
      [uno(PROGRAM), ads()],
      [V('in0', 'in0', '0', 2.5), V('in1', 'in1', '0', 2.2)],
    );
    const [raw, volts, diff, clipped] = x.run(0.1);
    expect(Number(raw)).toBe(Math.round((2.5 / 6.144) * 32768));
    expect(Number(volts)).toBeCloseTo(2.5, 2);
    expect(Number(diff)).toBeCloseTo(0.3, 3);
    // 2.5 V is past ±1.024 V: the reading stops at full scale.
    expect(Number(clipped)).toBe(32767);
  });

  it('each conversion takes its time: 128 a second is about 8 ms', () => {
    const program = `#include <Adafruit_ADS1X15.h>
Adafruit_ADS1115 ads;
void setup() {
  Serial.begin(9600);
  ads.begin();
  unsigned long t = micros();
  ads.readADC_SingleEnded(0);
  Serial.println((micros() - t) / 1000);
}
void loop() {}
`;
    const x = simulate([uno(program), ads()], [V('in0', 'in0', '0', 1)]);
    expect(Number(x.run(0.1)[0])).toBe(8);
  });

  it('ADDR joined to VDD answers at 0x49, to SDA at 0x4A', () => {
    const program = `#include <Adafruit_ADS1X15.h>
Adafruit_ADS1115 ads;
void setup() { Serial.begin(9600); Serial.println(ads.begin(0x48)); Serial.println(ads.begin(0x49)); Serial.println(ads.begin(0x4A)); }
void loop() {}
`;
    expect(simulate([uno(program), ads({ addr: '5v' })]).run(0.05)).toEqual(['0', '1', '0']);
    // The module's 10 kΩ pull-down on ADDR loads SDA: it needs firmer pull-ups.
    expect(simulate([uno(program), ads({ addr: 'sda' })], PULLUPS).run(0.05)).toEqual([
      '0',
      '0',
      '1',
    ]);
  });

  it('as a comparator ALRT goes low past the threshold and stays (latched)', () => {
    const program = `#include <Adafruit_ADS1X15.h>
Adafruit_ADS1115 ads;
void setup() { ads.begin(); ads.startComparator_SingleEnded(0, 16000); }
void loop() {}
`;
    const x = simulate(
      [uno(program), ads({ alrt: 'alrt' })],
      [V('in0', 'in0', '0', 1), V('in1', 'in1', '0', 0)],
    );
    x.run(0.05);
    expect(x.v('alrt')).toBeGreaterThan(4.5);
    const high = simulate(
      [uno(program), ads({ alrt: 'alrt' })],
      [V('in0', 'in0', '0', 4), V('in1', 'in1', '0', 0)],
    );
    high.run(0.05);
    expect(high.v('alrt')).toBeLessThan(0.5);
  });
});

// ---- MCP4725 ----------------------------------------------------------------------------

const dac = (pins: Readonly<Record<string, string>> = {}): Part => ({
  id: 'D',
  definition: mcp4725Module,
  pins: { vcc: 'dacv', gnd: '0', sda: 'sda', scl: 'scl', out: 'out', ...pins },
});

describe('MCP4725 (#245)', () => {
  it('OUT is VCC × code ÷ 4096 and drives a 1 kΩ load', () => {
    const program = `#include <Adafruit_MCP4725.h>
Adafruit_MCP4725 dac;
void setup() { Serial.begin(9600); Serial.println(dac.begin(0x62)); dac.setVoltage(1024, false); }
void loop() {}
`;
    const x = simulate([uno(program), dac({ vcc: '5v' })], [R('load', 'out', '0', 1000)]);
    expect(x.run(0.05)).toEqual(['1']);
    expect(x.v('out')).toBeCloseTo((x.v('5v') * 1024) / 4096, 2);
  });

  it('begin() at the default 0x62 fails when A0 is high (0x63)', () => {
    const program = `#include <Adafruit_MCP4725.h>
Adafruit_MCP4725 dac;
void setup() { Serial.begin(9600); Serial.println(dac.begin()); Serial.println(dac.begin(0x63)); }
void loop() {}
`;
    expect(simulate([uno(program), dac({ vcc: '5v', a0: '5v' })]).run(0.05)).toEqual(['0', '1']);
  });

  it('what is written to its EEPROM comes back after a power cycle; the DAC alone does not', () => {
    const program = `#include <Adafruit_MCP4725.h>
Adafruit_MCP4725 dac;
void setup() { dac.begin(); dac.setVoltage(2048, true); delay(50); dac.setVoltage(4095, false); }
void loop() {}
`;
    const x = simulate([uno(program), dac()], [S('power', '5v', 'dacv', true)]);
    x.run(0.1);
    expect(x.v('out')).toBeCloseTo(x.v('5v') * (4095 / 4096), 2);
    x.sim.apply({ type: 'switch', element: 'power', closed: false });
    x.run(0.15);
    x.sim.apply({ type: 'switch', element: 'power', closed: true });
    x.run(0.2);
    expect(x.v('out')).toBeCloseTo(x.v('5v') / 2, 2);
  });
});

// ---- 24LC256 ----------------------------------------------------------------------------

const eeprom = (pins: Readonly<Record<string, string>> = {}): Part => ({
  id: 'E',
  definition: eeprom24lc256,
  pins: { vcc: 'romv', gnd: '0', sda: 'sda', scl: 'scl', ...pins },
});

/** Writes three bytes at 0x7FFE (across a page end), polls, reads them back. */
const EEPROM_C = `#include <Wire.h>
void setup() {
  Serial.begin(9600);
  Wire.begin();
  Wire.beginTransmission(0x50);
  Wire.write(0x00); Wire.write(0x3E);
  Wire.write(11); Wire.write(22); Wire.write(33);
  Serial.println(Wire.endTransmission());
  // Straight away it is busy writing: it doesn't answer.
  Wire.beginTransmission(0x50);
  Serial.println(Wire.endTransmission());
  delay(5);
  Wire.beginTransmission(0x50);
  Wire.write(0x00); Wire.write(0x3E);
  Serial.println(Wire.endTransmission());
  Wire.requestFrom(0x50, 3);
  while (Wire.available()) Serial.println(Wire.read());
  Wire.beginTransmission(0x50);
  Wire.write(0x00); Wire.write(0x00);
  Wire.endTransmission();
  Wire.requestFrom(0x50, 1);
  Serial.println(Wire.read());
}
void loop() {}
`;

describe('24LC256 (#245)', () => {
  it('writes within a 64-byte page (wrapping at its end), is busy for 5 ms, then reads back', () => {
    const x = simulate([uno(EEPROM_C), eeprom({ vcc: '5v' })], PULLUPS);
    // 33 wrapped to the page's first byte (0x0000), so 0x0040 is still erased.
    expect(x.run(0.05)).toEqual(['0', '2', '0', '11', '22', '255', '33']);
    // Busy is not missing: no wrong-address report.
    expect(x.sim.digitalState()?.M?.i2cMissing).toBeUndefined();
  });

  it('WP high: acknowledged but nothing written', () => {
    const x = simulate([uno(EEPROM_C), eeprom({ vcc: '5v', wp: '5v' })], PULLUPS);
    expect(x.run(0.05)).toEqual(['0', '0', '0', '255', '255', '255', '255']);
  });

  it('keeps what was written through a power cycle within the Run', () => {
    const program = `#include <Wire.h>
void setup() {
  Wire.begin();
  Wire.beginTransmission(0x50);
  Wire.write(0); Wire.write(5); Wire.write(42);
  Wire.endTransmission();
}
void loop() {
  delay(100);
  Wire.beginTransmission(0x50);
  Wire.write(0); Wire.write(5);
  if (Wire.endTransmission() == 0) {
    Wire.requestFrom(0x50, 1);
    Serial.begin(9600);
    Serial.println(Wire.read());
  }
}
`;
    const x = simulate([uno(program), eeprom()], [...PULLUPS, S('power', '5v', 'romv', true)]);
    x.run(0.05);
    x.sim.apply({ type: 'switch', element: 'power', closed: false });
    x.run(0.25);
    x.sim.apply({ type: 'switch', element: 'power', closed: true });
    expect(x.run(0.5).at(-1)).toBe('42');
  });
});

// ---- Supplies ---------------------------------------------------------------------------

describe('a wrong or reversed supply is a Fault (#245)', () => {
  const parts: readonly (readonly [string, ComponentDefinition])[] = [
    ['PCF8574', pcf8574],
    ['MCP23017', mcp23017],
    ['ADS1115', ads1115Module],
    ['MCP4725', mcp4725Module],
    ['24LC256', eeprom24lc256],
  ];
  it.each(parts)('%s works on 3.3 V and 5 V', (_, definition) => {
    expect(supplyFaults(definition, 'vcc', 5)).toEqual([]);
    expect(supplyFaults(definition, 'vcc', 3.3)).toEqual([]);
  });
  it.each(parts)('%s is damaged by 9 V', (_, definition) => {
    expect(supplyFaults(definition, 'vcc', 9)).toContainEqual(OVER_VOLTAGE);
  });
  it.each(parts)('%s is damaged by a reversed supply', (_, definition) => {
    expect(supplyFaults(definition, 'vcc', -5)).toContainEqual(REVERSED);
  });
});
