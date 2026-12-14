import { describe, expect, it } from 'vitest';
import { REPL_GREETING } from './python';
import {
  apds9960,
  bh1750,
  colourValue,
  microcontroller,
  PI_BOOT_TIME,
  piBoard,
  picoBoard,
  tcs3200,
  tcs34725,
  type StimulusValue,
} from '../model';
import type { DigitalMessage } from './digital';
import {
  apdsProximity,
  bh1750Count,
  decodeGesture,
  GESTURE_DIRECTIONS,
  gestureDatasets,
  tcs3200Frequency,
} from './light-sensors';
import { colourTemperature } from './light-sensor-libraries';
import { Run } from './run';
import { R } from './testing/elements';
import { partsNetlist, type Part } from './testing/parts';
import { OVER_VOLTAGE, REVERSED, supplyFaults } from './testing/supply-faults';
import { TransientSimulation } from './transient';

/**
 * The light and colour sensors (#237): each against its real Component
 * definition, read by a Program through the Built-in library that mirrors
 * the real one, in C on the Nano-style board and Python on the Pico-style one.
 */

const nano = (program: string, pins: Readonly<Record<string, string>> = {}): Part => ({
  id: 'mcu',
  definition: microcontroller,
  pins: { GND: '0', GND2: '0', '5V': '5v', '3V3': '3v3', ...pins },
  program,
});

const pico = (program: string, pins: Readonly<Record<string, string>> = {}): Part => ({
  id: 'mcu',
  definition: picoBoard,
  pins: { GND: '0', '3V3': '3v3', ...pins },
  program,
  programLanguage: 'python',
});

/** The Pi-style board, its I2C on GPIO2 (SDA) and GPIO3 (SCL). */
const pi = (program: string): Part => ({
  id: 'mcu',
  definition: piBoard,
  pins: {
    ...Object.fromEntries(piBoard.pins.filter((p) => /^GND/.test(p.id)).map((p) => [p.id, '0'])),
    '3V3': '3v3',
    GPIO2: 'sda',
    GPIO3: 'scl',
  },
  program,
});

const serial = (messages: readonly DigitalMessage[]) =>
  messages
    .map((m) => (m.type === 'serial' ? m.text : ''))
    .join('')
    // What the Program printed, not the REPL that starts once it ends (ADR-0083).
    .split(REPL_GREETING)[0]!;

function run(
  parts: readonly Part[],
  seconds: number,
  extra: Parameters<typeof partsNetlist>[1] = [],
) {
  const sim = new TransientSimulation(partsNetlist(parts, extra), { sampleInterval: 1e-3 });
  sim.advance(seconds);
  expect(sim.result.status).toBe('ok');
  return { sim, text: serial(sim.takeMessages().messages) };
}

const lines = (text: string) =>
  text
    .trim()
    .split('\r\n')
    .filter((l) => l !== '');

// ---- BH1750 ---------------------------------------------------------------------------

const BH1750_C = `#include <Wire.h>
#include <BH1750.h>
BH1750 lightMeter;
void setup() {
  Serial.begin(9600);
  Wire.begin();
  lightMeter.begin();
}
void loop() {
  delay(200);
  float lux = lightMeter.readLightLevel();
  Serial.println(lux);
}
`;

const meter = (
  pins: Readonly<Record<string, string>> = {},
  stimuli?: Readonly<Record<string, StimulusValue>>,
): Part => ({
  id: 'L1',
  definition: bh1750,
  pins: { vcc: '5v', gnd: '0', scl: 'scl', sda: 'sda', ...pins },
  ...(stimuli && { stimuli }),
});

describe('BH1750 light meter (#237)', () => {
  it('counts 1.2 per lux in high resolution, half-lux steps in mode 2, 4 lx steps in low', () => {
    expect(bh1750Count(100, 0x10)).toBe(120);
    expect(bh1750Count(100, 0x11)).toBe(240);
    expect(bh1750Count(100, 0x13) % 4.8).toBeLessThan(1);
    expect(bh1750Count(1e6, 0x10)).toBe(0xffff);
  });

  it('readLightLevel gives the light Stimulus in lux', () => {
    const { text } = run(
      [nano(BH1750_C, { A4: 'sda', A5: 'scl' }), meter({}, { light: 250 })],
      0.5,
    );
    const readings = lines(text).map(Number);
    expect(readings.length).toBeGreaterThanOrEqual(2);
    expect(readings.at(-1)).toBeCloseTo(250, 0);
  });

  it('ADDR high moves it to 0x5C: the default address loses the message', () => {
    const { text } = run(
      [nano(BH1750_C, { A4: 'sda', A5: 'scl' }), meter({ addr: '5v' }, { light: 250 })],
      0.5,
    );
    // Not configured: the library gives -2.
    expect(lines(text).map(Number).at(-1)).toBe(-2);
    const at5c = BH1750_C.replace(
      'lightMeter.begin();',
      'lightMeter.begin(BH1750::CONTINUOUS_HIGH_RES_MODE, 0x5C);',
    );
    const ok = run(
      [nano(at5c, { A4: 'sda', A5: 'scl' }), meter({ addr: '5v' }, { light: 250 })],
      0.5,
    );
    expect(lines(ok.text).map(Number).at(-1)).toBeCloseTo(250, 0);
  });

  it('SDA and SCL swapped lose the message', () => {
    const { text } = run(
      [nano(BH1750_C, { A4: 'scl', A5: 'sda' }), meter({}, { light: 250 })],
      0.5,
    );
    expect(lines(text).map(Number).at(-1)).toBe(-2);
  });

  it('a Python Program reads it with the bh1750 module', () => {
    const program = `from machine import I2C, Pin
from bh1750 import BH1750
import time
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
sensor = BH1750(i2c)
while True:
    print(round(sensor.luminance(BH1750.CONT_HIRES_1)))
    time.sleep(0.1)
`;
    const { text } = run(
      [pico(program, { GP4: 'sda', GP5: 'scl' }), meter({ vcc: '3v3' }, { light: 640 })],
      0.6,
    );
    expect(text.trim().split(/\r?\n/).at(-1)).toBe('640');
  });
});

// ---- TCS34725 ----------------------------------------------------------------------------

const TCS_C = `#include <Wire.h>
#include "Adafruit_TCS34725.h"
Adafruit_TCS34725 tcs = Adafruit_TCS34725(TCS34725_INTEGRATIONTIME_50MS, TCS34725_GAIN_4X);
void setup() {
  Serial.begin(9600);
  Wire.begin();
  if (!tcs.begin()) Serial.println("none");
}
void loop() {
  uint16_t r, g, b, c;
  tcs.getRawData(&r, &g, &b, &c);
  Serial.print(r); Serial.print(" "); Serial.print(g); Serial.print(" ");
  Serial.print(b); Serial.print(" "); Serial.println(c);
}
`;

const colourSensor = (
  colour: StimulusValue,
  pins: Readonly<Record<string, string>> = {},
): Part => ({
  id: 'C1',
  definition: tcs34725,
  pins: { vin: '5v', gnd: '0', scl: 'scl', sda: 'sda', ...pins },
  stimuli: { colour },
});

describe('TCS34725 colour sensor (#237)', () => {
  it('getRawData gives red highest for a red sweet', () => {
    const { text } = run(
      [nano(TCS_C, { A4: 'sda', A5: 'scl' }), colourSensor(colourValue(0xd3, 0x2f, 0x2f, 0.5))],
      0.4,
    );
    const [r, g, b, c] = lines(text).at(-1)!.split(' ').map(Number) as [
      number,
      number,
      number,
      number,
    ];
    expect(r).toBeGreaterThan(3 * g);
    expect(r).toBeGreaterThan(3 * b);
    expect(c).toBeGreaterThan(0);
  });

  it('holding LED low turns the white LED off, so a dark colour reads lower', () => {
    const dim = colourValue(0x1e, 0x5b, 0xd6, 0.2);
    const lit = run([nano(TCS_C, { A4: 'sda', A5: 'scl' }), colourSensor(dim)], 0.4);
    const dark = run([nano(TCS_C, { A4: 'sda', A5: 'scl' }), colourSensor(dim, { led: '0' })], 0.4);
    const blue = (t: string) => Number(lines(t).at(-1)!.split(' ')[2]);
    expect(blue(dark.text)).toBeLessThan(blue(lit.text) / 2);
  });

  it('a higher gain gives higher counts', () => {
    const at16 = TCS_C.replace('TCS34725_GAIN_4X', 'TCS34725_GAIN_16X');
    const colour = colourValue(0x80, 0x80, 0x80, 0.1);
    const clear = (t: string) => Number(lines(t).at(-1)!.split(' ')[3]);
    const four = run([nano(TCS_C, { A4: 'sda', A5: 'scl' }), colourSensor(colour)], 0.4);
    const sixteen = run([nano(at16, { A4: 'sda', A5: 'scl' }), colourSensor(colour)], 0.4);
    expect(clear(sixteen.text) / clear(four.text)).toBeCloseTo(4, 1);
  });

  it('no common ground: begin fails', () => {
    const parts = [
      nano(TCS_C, { A4: 'sda', A5: 'scl' }),
      {
        ...colourSensor(colourValue(255, 0, 0)),
        pins: { vin: '5v', gnd: 'g2', scl: 'scl', sda: 'sda' },
      },
    ];
    const { text } = run(parts, 0.2, [R('float', 'g2', '0', 1e9)]);
    expect(text).toContain('none');
  });

  it('a Python Program reads it with the tcs34725 module', () => {
    const program = `from machine import I2C, Pin
import tcs34725
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
sensor = tcs34725.TCS34725(i2c)
sensor.gain(4)
sensor.integration_time(50)
r, g, b, c = sensor.read(True)
print(r > g and r > b)
print(tcs34725.html_hex((r, g, b, c)))
`;
    const { text } = run(
      [
        pico(program, { GP4: 'sda', GP5: 'scl' }),
        {
          ...colourSensor(colourValue(0xd3, 0x2f, 0x2f, 0.6)),
          pins: { vin: '3v3', gnd: '0', scl: 'scl', sda: 'sda' },
        },
      ],
      0.5,
    );
    expect(text).toContain('True');
  });

  it('colour temperature of equal channels is about 6500 K', () => {
    expect(colourTemperature(1000, 1000, 1000)).toBeGreaterThan(5000);
    expect(colourTemperature(1000, 1000, 1000)).toBeLessThan(10000);
  });
});

// ---- TCS3200 -------------------------------------------------------------------------------

describe('TCS3200 colour sensor (#237)', () => {
  it('S0 and S1 scale the frequency: off, 2%, 20%, 100%', () => {
    const stimuli = { colour: colourValue(255, 255, 255, 0.5) };
    const at = (s0: boolean, s1: boolean) =>
      tcs3200Frequency(stimuli, { s0, s1, s2: true, s3: false });
    expect(at(false, false)).toBe(0);
    expect(at(true, true) / at(false, true)).toBeCloseTo(50, 5);
    expect(at(true, true) / at(true, false)).toBeCloseTo(5, 5);
  });

  it('S2 and S3 pick the filter: a red card is fastest through red', () => {
    const stimuli = { colour: colourValue(0xd3, 0x2f, 0x2f, 0.5) };
    const f = (s2: boolean, s3: boolean) =>
      tcs3200Frequency(stimuli, { s0: true, s1: false, s2, s3 });
    expect(f(false, false)).toBeGreaterThan(3 * f(true, true));
    expect(f(false, false)).toBeGreaterThan(3 * f(false, true));
  });

  it('pulseIn measures its half period', () => {
    const program = `void setup() {
  Serial.begin(9600);
  pinMode(4, OUTPUT); pinMode(5, OUTPUT); pinMode(6, OUTPUT); pinMode(7, OUTPUT);
  pinMode(8, INPUT);
  digitalWrite(4, HIGH); digitalWrite(5, LOW);
  digitalWrite(6, LOW); digitalWrite(7, LOW);
}
void loop() {
  Serial.println(pulseIn(8, LOW));
  delay(20);
}
`;
    const colour = colourValue(0xd3, 0x2f, 0x2f, 0.5);
    const { sim, text } = run(
      [
        nano(program, { D4: 's0', D5: 's1', D6: 's2', D7: 's3', D8: 'out' }),
        {
          id: 'T1',
          definition: tcs3200,
          pins: { s0: 's0', s1: 's1', s2: 's2', s3: 's3', out: 'out', vcc: '5v', gnd: '0' },
          stimuli: { colour },
        },
      ],
      0.15,
    );
    const f = tcs3200Frequency({ colour }, { s0: true, s1: false, s2: false, s3: false });
    const width = Number(lines(text).at(-1));
    expect(width).toBeGreaterThan(0);
    expect(width).toBeCloseTo(1e6 / (2 * f), -1);
    expect(Number(sim.digitalState()!['T1']!.frequency)).toBeCloseTo(f, 3);
  });
});

// ---- APDS-9960 ------------------------------------------------------------------------------

const APDS_C = `#include "Adafruit_APDS9960.h"
Adafruit_APDS9960 apds;
void setup() {
  Serial.begin(115200);
  Wire.begin();
  if (!apds.begin()) Serial.println("none");
  apds.enableProximity(true);
  apds.enableGesture(true);
}
void loop() {
  uint8_t gesture = apds.readGesture();
  if (gesture == APDS9960_UP) Serial.println("up");
  if (gesture == APDS9960_DOWN) Serial.println("down");
  if (gesture == APDS9960_LEFT) Serial.println("left");
  if (gesture == APDS9960_RIGHT) Serial.println("right");
  delay(10);
}
`;

const gestureSensor = (pins: Readonly<Record<string, string>> = {}): Part => ({
  id: 'G1',
  definition: apds9960,
  pins: { vcc: '3v3', gnd: '0', scl: 'scl', sda: 'sda', int: 'int', ...pins },
});

describe('APDS-9960 gesture sensor (#237)', () => {
  it('decodes each swipe it produces', () => {
    for (const d of GESTURE_DIRECTIONS) expect(decodeGesture(gestureDatasets(d))).toBe(d);
  });

  it('proximity rises as something comes closer', () => {
    expect(apdsProximity(20)).toBe(0);
    expect(apdsProximity(5)).toBeLessThan(apdsProximity(2));
    expect(apdsProximity(0)).toBe(255);
  });

  it('pressing a gesture Stimulus gives readGesture its direction, and INT goes low', () => {
    const sim = new TransientSimulation(
      partsNetlist([nano(APDS_C, { A4: 'sda', A5: 'scl' }), gestureSensor()]),
      { sampleInterval: 1e-3 },
    );
    sim.advance(0.1);
    sim.apply({ type: 'stimulus', component: 'G1', stimulus: 'swipeLeft', value: true });
    sim.advance(0.2);
    sim.apply({ type: 'stimulus', component: 'G1', stimulus: 'swipeLeft', value: false });
    sim.apply({ type: 'stimulus', component: 'G1', stimulus: 'swipeUp', value: true });
    sim.advance(0.3);
    expect(serial(sim.takeMessages().messages)).toBe('left\r\nup\r\n');
  });

  it('5 V on VCC damages it', () => {
    const r = new Run(
      partsNetlist([nano(APDS_C, { A4: 'sda', A5: 'scl' }), gestureSensor({ vcc: '5v' })]),
      { sampleInterval: 1e-3 },
    );
    const { faults } = r.advance(0.05);
    expect(faults?.find((f) => f.kind === 'overVoltage')?.components).toContain('G1');
  });
});

// ---- On the Pi-style board ------------------------------------------------------------------

describe('the light sensor modules on the Pi-style board (#237)', () => {
  it('BH1750() with no bus reads the light on the board’s own I2C bus', () => {
    const program = `from bh1750 import BH1750
sensor = BH1750()
print(round(sensor.luminance(BH1750.ONCE_HIRES_1)))
`;
    const { text } = run([pi(program), meter({ vcc: '3v3' }, { light: 640 })], PI_BOOT_TIME + 0.5);
    expect(text.trim()).toBe('640');
  });

  it('TCS34725() with no bus reads a red sweet as red', () => {
    const program = `import tcs34725
sensor = tcs34725.TCS34725()
sensor.integration_time(50)
r, g, b, c = sensor.read(True)
print(r > g and r > b)
`;
    const { text } = run(
      [
        pi(program),
        {
          ...colourSensor(colourValue(0xd3, 0x2f, 0x2f, 0.6)),
          pins: { vin: '3v3', gnd: '0', scl: 'scl', sda: 'sda' },
        },
      ],
      PI_BOOT_TIME + 0.5,
    );
    expect(text.trim()).toBe('True');
  });

  it('uAPDS9960() with no bus reads proximity, and apds9960.const has the directions', () => {
    const program = `from apds9960 import uAPDS9960
from apds9960.const import APDS9960_DIR_LEFT
import time
apds = uAPDS9960()
apds.enableProximitySensor()
time.sleep(0.1)
print(apds.readProximity() > 0, APDS9960_DIR_LEFT)
`;
    const { text } = run(
      [pi(program), { ...gestureSensor(), stimuli: { distance: 2 } }],
      PI_BOOT_TIME + 0.5,
    );
    expect(text.trim()).toBe('True 1');
  });
});

// ---- Supply ratings -------------------------------------------------------------------------

describe('a wrong or reversed supply is a Fault (#237)', () => {
  // Name, definition, supply Pin, a working supply, too high a supply.
  const modules = [
    ['BH1750 module', bh1750, 'vcc', 5, 9],
    ['TCS34725 breakout', tcs34725, 'vin', 5, 9],
    ['TCS3200 module', tcs3200, 'vcc', 5, 9],
    ['APDS-9960 module', apds9960, 'vcc', 3.3, 5],
  ] as const;

  it.each(modules)('%s: no Fault on a working supply', (_, definition, pin, working) => {
    expect(supplyFaults(definition, pin, working)).toEqual([]);
  });

  it.each(modules)('%s: too high a supply damages it', (_, definition, pin, __, high) => {
    expect(supplyFaults(definition, pin, high)).toContainEqual(OVER_VOLTAGE);
  });

  it.each(modules)('%s: a reversed supply damages it', (_, definition, pin, working) => {
    expect(supplyFaults(definition, pin, -working)).toContainEqual(REVERSED);
  });
});
