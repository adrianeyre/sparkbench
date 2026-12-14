import { describe, expect, it } from 'vitest';
import { REPL_GREETING } from './python';
import {
  adxl345Module,
  compassModule,
  gp2y0a21,
  gp2y0a21Voltage,
  microcontroller,
  mpu6050Module,
  PI_BOOT_TIME,
  piBoard,
  picoBoard,
  rcwl0516,
  sw420,
  vl53l0xModule,
} from '../model';
import type { DigitalMessage } from './digital';
import { compassAzimuth, compassBearing } from './motion-libraries';
import { compassField, gravityVector, tiltOf } from './motion-sensors';
import { V } from './testing/elements';
import { partsNetlist, type Part } from './testing/parts';
import { OVER_VOLTAGE, REVERSED, supplyFaults } from './testing/supply-faults';
import { TransientSimulation } from './transient';

/**
 * Motion and position sensors (#239, ADR-0108), against their real
 * definitions on real boards: the chips over I2C (and the ADXL345 on SPI),
 * the analog GP2Y0A21, the RCWL-0516's hold and the SW-420's comparator.
 */

const uno = (program: string, pins: Readonly<Record<string, string>> = {}): Part => ({
  id: 'M',
  definition: microcontroller,
  pins: { GND: '0', GND2: '0', '5V': '5v', ...pins },
  program,
});

const GROUNDS = Object.fromEntries(
  ['GND', 'GND_2', 'GND_3', 'GND_4', 'GND_5', 'GND_6', 'GND_7', 'GND_8'].map((g) => [g, '0']),
);
const pico = (program: string, pins: Readonly<Record<string, string>> = {}): Part => ({
  id: 'M',
  definition: picoBoard,
  pins: { ...GROUNDS, '3V3': '3v3', VBUS: '5v', ...pins },
  program,
  programLanguage: 'python',
});
const pi = (program: string, pins: Readonly<Record<string, string>> = {}): Part => ({
  id: 'M',
  definition: piBoard,
  pins: { ...GROUNDS, '3V3': '3v3', '5V': '5v', ...pins },
  program,
});

const serial = (messages: readonly DigitalMessage[]) =>
  messages
    .flatMap((m) => (m.type === 'serial' && m.component === 'M' ? [m.text] : []))
    .join('')
    .split(REPL_GREETING)[0]!;
const errors = (messages: readonly DigitalMessage[]) => messages.filter((m) => m.type === 'error');
const lines = (text: string) => text.trim().split(/\r?\n/).filter(Boolean);

function run(parts: readonly Part[], seconds: number) {
  const sim = new TransientSimulation(partsNetlist(parts), { sampleInterval: 1e-3 });
  sim.advance(seconds);
  const { messages } = sim.takeMessages();
  return { sim, messages, text: serial(messages), errors: errors(messages) };
}

const imu = (stimuli: Record<string, number> = {}, pins: Record<string, string> = {}): Part => ({
  id: 'S',
  definition: mpu6050Module,
  pins: { vcc: '5v', gnd: '0', scl: 'scl', sda: 'sda', ...pins },
  stimuli,
});

describe('tilt and heading maths', () => {
  it('flat reads 1 g on Z, and the tilt comes back from the vector', () => {
    expect(gravityVector(0, 0)).toEqual([0, 0, 1]);
    const v = gravityVector(20, -35);
    const t = tiltOf(v);
    expect(t.roll).toBeCloseTo(20, 6);
    expect(t.pitch).toBeCloseTo(-35, 6);
  });

  it('a heading gives a field whose atan2 is the heading', () => {
    // Like the library, getAzimuth truncates toward zero, so west of north reads a degree high.
    for (const h of [0, 45, 90, 180, 270, 300]) {
      const [x, y] = compassField(h, 1);
      const azimuth = (compassAzimuth(x, y) + 360) % 360;
      expect(Math.abs(azimuth - h)).toBeLessThanOrEqual(1);
    }
    expect(compassBearing(0)).toBe(0);
    expect(compassBearing(90)).toBe(4);
    expect(compassBearing(-90)).toBe(12);
  });
});

describe('MPU6050 (#239)', () => {
  const ADAFRUIT = `#include <Adafruit_MPU6050.h>
#include <Adafruit_Sensor.h>
#include <Wire.h>
Adafruit_MPU6050 mpu;
void setup() {
  Serial.begin(115200);
  if (!mpu.begin()) { Serial.println("no"); while (1) delay(10); }
  mpu.setAccelerometerRange(MPU6050_RANGE_8_G);
  mpu.setGyroRange(MPU6050_RANGE_500_DEG);
}
void loop() {
  sensors_event_t a, g, temp;
  mpu.getEvent(&a, &g, &temp);
  Serial.print(a.acceleration.x, 2); Serial.print(" ");
  Serial.print(a.acceleration.y, 2); Serial.print(" ");
  Serial.print(a.acceleration.z, 2); Serial.print(" ");
  Serial.print(g.gyro.z, 3); Serial.print(" ");
  Serial.println(temp.temperature, 1);
  delay(100);
}
`;

  it('Adafruit_MPU6050 reads tilt, rotation and temperature', () => {
    const { text, errors } = run(
      [
        uno(ADAFRUIT, { A4: 'sda', A5: 'scl' }),
        imu({ roll: 0, pitch: 30, rateZ: 90, temperature: 21 }),
      ],
      0.6,
    );
    expect(errors).toEqual([]);
    const last = lines(text).at(-1)!.split(' ').map(Number);
    expect(last[0]).toBeCloseTo(9.81 * 0.5, 1);
    expect(last[1]).toBeCloseTo(0, 1);
    expect(last[2]).toBeCloseTo(9.81 * Math.cos(Math.PI / 6), 1);
    expect(last[3]).toBeCloseTo(Math.PI / 2, 2);
    expect(last[4]).toBeCloseTo(21, 0);
  });

  it("jrowberg's getMotion6 gives raw counts, and AD0 high moves it to 0x69", () => {
    const sketch = (address: string) => `#include "I2Cdev.h"
#include "MPU6050.h"
#include <Wire.h>
MPU6050 accelgyro(${address});
int16_t ax, ay, az, gx, gy, gz;
void setup() {
  Wire.begin();
  Serial.begin(9600);
  accelgyro.initialize();
  Serial.println(accelgyro.testConnection() ? "ok" : "failed");
}
void loop() {
  accelgyro.getMotion6(&ax, &ay, &az, &gx, &gy, &gz);
  Serial.print(ax); Serial.print(" "); Serial.print(az); Serial.print(" "); Serial.println(gx);
  delay(50);
}
`;
    const good = run(
      [
        uno(sketch('0x69'), { A4: 'sda', A5: 'scl' }),
        imu({ roll: 0, pitch: -90, rateX: -100 }, { ad0: '5v' }),
      ],
      0.3,
    );
    expect(lines(good.text)[0]).toBe('ok');
    expect(lines(good.text).at(-1)).toBe(`-16384 0 ${Math.round(-100 * 131)}`);
    const wrong = run([uno(sketch(''), { A4: 'sda', A5: 'scl' }), imu({}, { ad0: '5v' })], 0.3);
    expect(lines(wrong.text)[0]).toBe('failed');
  });

  it('raises INT on motion, latched until INT_STATUS is read', () => {
    const sketch = `#include <Adafruit_MPU6050.h>
Adafruit_MPU6050 mpu;
void setup() {
  Serial.begin(9600);
  mpu.begin();
  mpu.setMotionDetectionThreshold(1);
  mpu.setMotionDetectionDuration(20);
  mpu.setInterruptPinLatch(true);
  mpu.setInterruptPinPolarity(false);
  mpu.setMotionInterrupt(true);
  pinMode(13, OUTPUT);
}
void loop() {
  digitalWrite(13, digitalRead(2));
  delay(5);
}
`;
    const parts = [
      uno(sketch, { A4: 'sda', A5: 'scl', D2: 'int', D13: 'led' }),
      imu({}, { int: 'int' }),
    ];
    const sim = new TransientSimulation(partsNetlist(parts), { sampleInterval: 1e-3 });
    sim.advance(0.5);
    expect(sim.values().nodeVoltages.int ?? NaN).toBeLessThan(0.5);
    sim.apply({ type: 'stimulus', component: 'S', stimulus: 'roll', value: 30 });
    sim.advance(0.55);
    expect(sim.values().nodeVoltages.int ?? NaN).toBeGreaterThan(2.5);
  });
});

describe('ADXL345 (#239)', () => {
  const accel = (stimuli: Record<string, number | boolean> = {}, pins = {}): Part => ({
    id: 'S',
    definition: adxl345Module,
    pins: { vcc: '5v', gnd: '0', scl: 'scl', sda: 'sda', ...pins },
    stimuli,
  });
  const EVENT = `#include <Wire.h>
#include <Adafruit_Sensor.h>
#include <Adafruit_ADXL345_U.h>
Adafruit_ADXL345_Unified accel = Adafruit_ADXL345_Unified(12345);
void setup() {
  Serial.begin(9600);
  if (!accel.begin()) { Serial.println("none"); while (1); }
  accel.setRange(ADXL345_RANGE_4_G);
}
void loop() {
  sensors_event_t event;
  accel.getEvent(&event);
  Serial.print(event.acceleration.x, 2); Serial.print(" ");
  Serial.print(event.acceleration.y, 2); Serial.print(" ");
  Serial.println(event.acceleration.z, 2);
  delay(100);
}
`;

  it('reads its tilt in m/s² over I2C at 0x53', () => {
    const { text } = run([uno(EVENT, { A4: 'sda', A5: 'scl' }), accel({ roll: 90 })], 0.3);
    const [x, y, z] = lines(text).at(-1)!.split(' ').map(Number);
    // The library's 4 mg a count against the chip's 3.9: a little over 9.81.
    expect(x).toBeCloseTo(0, 1);
    expect(y).toBeCloseTo(10.04, 1);
    expect(z).toBeCloseTo(0, 1);
  });

  it('SDO high moves it to 0x1D, so begin() fails at 0x53', () => {
    const { text } = run([uno(EVENT, { A4: 'sda', A5: 'scl' }), accel({}, { sdo: '5v' })], 0.2);
    expect(lines(text)[0]).toBe('none');
  });

  it('a tap raises INT1 until INT_SOURCE is read', () => {
    const TAP = `#include <Adafruit_ADXL345_U.h>
Adafruit_ADXL345_Unified accel = Adafruit_ADXL345_Unified();
void setup() {
  Serial.begin(9600);
  accel.begin();
  accel.writeRegister(ADXL345_REG_THRESH_TAP, 48);
  accel.writeRegister(ADXL345_REG_DUR, 32);
  accel.writeRegister(ADXL345_REG_TAP_AXES, 0x07);
  accel.writeRegister(ADXL345_REG_INT_ENABLE, 0x40);
}
void loop() {
  if (digitalRead(2) == HIGH) {
    byte source = accel.readRegister(ADXL345_REG_INT_SOURCE);
    if (source & 0x40) Serial.println("tap");
  }
  delay(10);
}
`;
    const parts = [uno(TAP, { A4: 'sda', A5: 'scl', D2: 'int1' }), accel({}, { int1: 'int1' })];
    const sim = new TransientSimulation(partsNetlist(parts), { sampleInterval: 1e-3 });
    sim.advance(0.2);
    sim.apply({ type: 'stimulus', component: 'S', stimulus: 'tap', value: true });
    sim.advance(0.25);
    sim.apply({ type: 'stimulus', component: 'S', stimulus: 'tap', value: false });
    sim.advance(0.4);
    expect(lines(serial(sim.takeMessages().messages))).toEqual(['tap']);
    expect(sim.values().nodeVoltages.int1 ?? NaN).toBeLessThan(0.5);
  });

  it('answers on software SPI (mode 3) with CS low', () => {
    const SPI = `#include <Adafruit_ADXL345_U.h>
Adafruit_ADXL345_Unified accel = Adafruit_ADXL345_Unified(13, 12, 11, 10, 12345);
void setup() {
  Serial.begin(9600);
  Serial.println(accel.begin() ? "found" : "none");
}
void loop() {
  Serial.println(accel.getZ());
  delay(100);
}
`;
    const { text } = run(
      [
        uno(SPI, { D13: 'sck', D12: 'miso', D11: 'mosi', D10: 'cs' }),
        accel({}, { scl: 'sck', sda: 'mosi', sdo: 'miso', cs: 'cs' }),
      ],
      0.3,
    );
    expect(lines(text)[0]).toBe('found');
    expect(Number(lines(text).at(-1))).toBe(256);
  });
});

describe('QMC5883L compass (#239)', () => {
  const COMPASS = `#include <QMC5883LCompass.h>
QMC5883LCompass compass;
void setup() {
  Serial.begin(9600);
  compass.init();
}
void loop() {
  compass.read();
  int a = compass.getAzimuth();
  if (a < 0) a += 360;
  char d[3];
  compass.getDirection(d, a);
  Serial.print(a); Serial.print(" "); Serial.print(compass.getBearing(a)); Serial.print(" ");
  Serial.print(d[0]); Serial.print(d[1]); Serial.println(d[2]);
  delay(100);
}
`;
  it('getAzimuth follows the heading, and getDirection names it', () => {
    const { text } = run(
      [
        uno(COMPASS, { A4: 'sda', A5: 'scl' }),
        {
          id: 'S',
          definition: compassModule,
          pins: { vcc: '5v', gnd: '0', scl: 'scl', sda: 'sda' },
          stimuli: { heading: 135 },
        },
      ],
      0.3,
    );
    expect(lines(text).at(-1)).toBe('135 6  SE');
  });
});

describe('VL53L0X (#239)', () => {
  const tof = (id: string, distance: number, pins: Record<string, string> = {}): Part => ({
    id,
    definition: vl53l0xModule,
    pins: { vin: '5v', gnd: '0', scl: 'scl', sda: 'sda', ...pins },
    stimuli: { distance },
  });
  const RANGE = `#include <Adafruit_VL53L0X.h>
Adafruit_VL53L0X lox = Adafruit_VL53L0X();
void setup() {
  Serial.begin(115200);
  if (!lox.begin()) { Serial.println("Failed to boot VL53L0X"); while (1); }
}
void loop() {
  VL53L0X_RangingMeasurementData_t measure;
  lox.rangingTest(&measure, false);
  if (measure.RangeStatus != 4) Serial.println(measure.RangeMilliMeter);
  else Serial.println("out of range");
  delay(50);
}
`;
  it('rangingTest measures the distance, and past 2 m says out of range', () => {
    const near = run([uno(RANGE, { A4: 'sda', A5: 'scl' }), tof('S', 342)], 0.4);
    expect(lines(near.text).at(-1)).toBe('342');
    const far = run([uno(RANGE, { A4: 'sda', A5: 'scl' }), tof('S', 2400)], 0.4);
    expect(lines(far.text).at(-1)).toBe('out of range');
  });

  it('a measurement takes the timing budget', () => {
    const { text } = run([uno(RANGE, { A4: 'sda', A5: 'scl' }), tof('S', 500)], 0.85);
    // 33 ms a measurement and 50 ms between: ten in 0.85 s.
    expect(lines(text).length).toBeGreaterThanOrEqual(9);
    expect(lines(text).length).toBeLessThanOrEqual(11);
  });

  it('two sensors: XSHUT holds one off while the other moves to a new address', () => {
    const TWO = `#include <Adafruit_VL53L0X.h>
Adafruit_VL53L0X a = Adafruit_VL53L0X();
Adafruit_VL53L0X b = Adafruit_VL53L0X();
void setup() {
  Serial.begin(9600);
  pinMode(7, OUTPUT);
  digitalWrite(7, LOW);
  delay(10);
  if (!a.begin(0x30)) Serial.println("a failed");
  digitalWrite(7, HIGH);
  delay(10);
  if (!b.begin()) Serial.println("b failed");
}
void loop() {
  Serial.print(a.readRange()); Serial.print(" "); Serial.println(b.readRange());
  delay(20);
}
`;
    const { text } = run(
      [uno(TWO, { A4: 'sda', A5: 'scl', D7: 'xs' }), tof('A', 120), tof('B', 880, { xshut: 'xs' })],
      0.6,
    );
    expect(lines(text).at(-1)).toBe('120 880');
  });
});

describe('GP2Y0A21 analog IR distance (#239)', () => {
  it('follows its curve, with the fold-back below 7 cm', () => {
    expect(gp2y0a21Voltage(10)).toBeCloseTo(2.3, 2);
    expect(gp2y0a21Voltage(80)).toBeCloseTo(0.42, 2);
    expect(gp2y0a21Voltage(3)).toBeLessThan(gp2y0a21Voltage(7));
    const volts = (cm: number) => {
      const sim = new TransientSimulation(
        partsNetlist(
          [
            {
              id: 'S',
              definition: gp2y0a21,
              pins: { vcc: '5v', gnd: '0', vo: 'vo' },
              stimuli: { distance: cm },
            },
          ],
          [V('bat', '5v', '0', 5)],
        ),
        { sampleInterval: 1e-3 },
      );
      sim.advance(0.002);
      return sim.values().nodeVoltages.vo ?? NaN;
    };
    expect(volts(10)).toBeCloseTo(2.3, 1);
    expect(volts(30)).toBeCloseTo(0.92, 1);
    expect(volts(4)).toBeCloseTo(2.1, 1);
  });

  it('a board reads it with analogRead', () => {
    const SKETCH = `void setup() { Serial.begin(9600); }
void loop() {
  float volts = analogRead(A0) * 5.0 / 1023.0;
  Serial.println(volts, 2);
  delay(50);
}
`;
    const { text } = run(
      [
        uno(SKETCH, { A0: 'vo' }),
        {
          id: 'S',
          definition: gp2y0a21,
          pins: { vcc: '5v', gnd: '0', vo: 'vo' },
          stimuli: { distance: 20 },
        },
      ],
      0.2,
    );
    expect(Number(lines(text).at(-1))).toBeCloseTo(1.3, 1);
  });
});

describe('RCWL-0516 radar (#239)', () => {
  const radar = (pins = {}): Part => ({
    id: 'S',
    definition: rcwl0516,
    pins: { vin: '5v', gnd: '0', out: 'out', ...pins },
    stimuli: { motion: false },
  });
  const supply = [V('bat', '5v', '0', 5)];

  it('OUT goes to 3.3 V on motion and stays there 2 s after it stops', () => {
    const sim = new TransientSimulation(partsNetlist([radar()], supply), {
      sampleInterval: 1e-3,
    });
    sim.advance(0.1);
    expect(sim.values().nodeVoltages.out ?? NaN).toBeLessThan(0.3);
    sim.apply({ type: 'stimulus', component: 'S', stimulus: 'motion', value: true });
    sim.advance(0.3);
    expect(sim.values().nodeVoltages.out ?? NaN).toBeCloseTo(3.3, 0);
    sim.apply({ type: 'stimulus', component: 'S', stimulus: 'motion', value: false });
    sim.advance(2.2);
    expect(sim.values().nodeVoltages.out ?? NaN).toBeGreaterThan(2.5);
    sim.advance(2.4);
    expect(sim.values().nodeVoltages.out ?? NaN).toBeLessThan(0.3);
  });

  it('CDS held low stops it', () => {
    const sim = new TransientSimulation(partsNetlist([radar({ cds: '0' })], supply), {
      sampleInterval: 1e-3,
    });
    sim.apply({ type: 'stimulus', component: 'S', stimulus: 'motion', value: true });
    sim.advance(0.3);
    expect(sim.values().nodeVoltages.out ?? NaN).toBeLessThan(0.3);
  });
});

describe('SW-420 vibration (#239)', () => {
  const level = (shake: number, sensitivity = 50) => {
    const sim = new TransientSimulation(
      partsNetlist(
        [
          {
            id: 'S',
            definition: sw420,
            pins: { vcc: '5v', gnd: '0', do: 'do' },
            stimuli: { shake },
            settings: { sensitivity },
          },
        ],
        [V('bat', '5v', '0', 5)],
      ),
      { sampleInterval: 1e-3 },
    );
    sim.advance(0.01);
    return sim.values().nodeVoltages.do ?? NaN;
  };
  it('DO is low while still and high when shaken past the sensitivity pot', () => {
    expect(level(0)).toBeLessThan(0.5);
    expect(level(30)).toBeLessThan(0.5);
    expect(level(70)).toBeGreaterThan(4);
    // Turned up, a gentler shake trips it.
    expect(level(30, 100)).toBeGreaterThan(4);
  });
});

describe('a wrong or reversed supply is a Fault (#239)', () => {
  // Name, definition, supply Pin, a working supply, too high a supply.
  const modules = [
    ['MPU6050 module', mpu6050Module, 'vcc', 5, 9],
    ['ADXL345 module', adxl345Module, 'vcc', 5, 9],
    ['compass module', compassModule, 'vcc', 5, 9],
    ['VL53L0X module', vl53l0xModule, 'vin', 5, 9],
    ['GP2Y0A21', gp2y0a21, 'vcc', 5, 9],
    ['RCWL-0516', rcwl0516, 'vin', 12, 36],
    ['SW-420', sw420, 'vcc', 5, 9],
  ] as const;

  it.each(modules)('%s: no Fault on a working supply', (_, definition, pin, working) => {
    expect(supplyFaults(definition, pin, working)).toEqual([]);
  });
  it.each(modules)('%s: too high a supply damages it', (_, definition, pin, __, high) => {
    expect(supplyFaults(definition, pin, high)).toContainEqual(OVER_VOLTAGE);
  });
  it.each(modules)('%s: a reversed supply damages it', (_, definition, pin) => {
    expect(supplyFaults(definition, pin, -5)).toContainEqual(REVERSED);
  });
});

describe('the MicroPython drivers (#239)', () => {
  const onPico = (program: string, sensor: Part, seconds = 0.5) =>
    run([pico(program, { GP4: 'sda', GP5: 'scl' }), sensor], seconds);
  const at3v3 = (definition: Part['definition'], stimuli: Record<string, number>): Part => ({
    id: 'S',
    definition,
    pins: {
      [definition.pins[0]!.id === 'gnd' ? 'vcc' : definition.pins[0]!.id]: '3v3',
      gnd: '0',
      scl: 'scl',
      sda: 'sda',
    },
    stimuli,
  });

  it("mpu6050: adamjezek98's accel and Tim Hanewich's MPU6050", () => {
    const program = `from machine import Pin, I2C
import mpu6050
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
a = mpu6050.accel(i2c)
v = a.get_values()
print(v['AcX'], v['AcZ'], v['GyZ'], round(v['Tmp']))
m = mpu6050.MPU6050(i2c)
m.wake()
x, y, z = m.read_accel_data()
print(round(x, 2), round(z, 2), m.read_gyro_data()[2])
`;
    const { text, errors } = onPico(
      program,
      at3v3(mpu6050Module, { pitch: 30, rateZ: 131, temperature: 30 }),
    );
    expect(errors).toEqual([]);
    expect(lines(text)).toEqual(['8192 14189 17161 30', '0.5 0.87 131.0']);
  });

  it('adxl345: acceleration and a tap in events', () => {
    const program = `from machine import Pin, I2C
import adxl345, time
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
acc = adxl345.ADXL345(i2c)
x, y, z = acc.acceleration
print(round(z, 1))
acc.enable_tap_detection()
time.sleep(0.2)
print(acc.events['tap'])
`;
    const parts = [
      pico(program, { GP4: 'sda', GP5: 'scl' }),
      { ...at3v3(adxl345Module, {}), pins: { vcc: '3v3', gnd: '0', scl: 'scl', sda: 'sda' } },
    ];
    const sim = new TransientSimulation(partsNetlist(parts), { sampleInterval: 1e-3 });
    sim.advance(0.1);
    sim.apply({ type: 'stimulus', component: 'S', stimulus: 'tap', value: true });
    sim.advance(0.5);
    expect(lines(serial(sim.takeMessages().messages))).toEqual(['10.0', 'True']);
  });

  it("qmc5883l: robert-hh's read_scaled and py_qmc5883l's get_bearing", () => {
    const program = `from machine import Pin, I2C
from qmc5883l import QMC5883L
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
q = QMC5883L(i2c)
x, y, z, t = q.read_scaled()
print(round(x, 2), round(y, 2), round(z, 2), round(t))
print(round(q.get_bearing()))
`;
    const { text, errors } = onPico(program, at3v3(compassModule, { heading: 90 }), 0.5);
    expect(errors).toEqual([]);
    expect(lines(text)).toEqual(['0.0 0.2 -0.44 25', '90']);
  });

  it('vl53l0x: ping, and back-to-back with read', () => {
    const program = `from machine import Pin, I2C
from vl53l0x import VL53L0X
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
tof = VL53L0X(i2c)
print(tof.ping())
tof.start()
print(tof.read())
tof.stop()
`;
    const { text, errors } = onPico(
      program,
      {
        ...at3v3(vl53l0xModule, { distance: 640 }),
        pins: { vin: '3v3', gnd: '0', scl: 'scl', sda: 'sda' },
      },
      0.4,
    );
    expect(errors).toEqual([]);
    expect(lines(text)).toEqual(['640', '640']);
  });

  it('with nothing wired, a driver raises OSError', () => {
    const program = `from machine import Pin, I2C
from vl53l0x import VL53L0X
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
try:
    tof = VL53L0X(i2c)
except OSError as e:
    print('OSError', e.args[0])
`;
    const { text } = run([pico(program)], 0.2);
    // No pull-ups and nothing answering: EIO, as on a real board.
    expect(lines(text)).toEqual(['OSError 5']);
  });

  it("the Pi-style board: mpu6050-raspberrypi's mpu6050(0x68) on its own bus", () => {
    const program = `from mpu6050 import mpu6050
sensor = mpu6050(0x68)
a = sensor.get_accel_data(g=True)
print(round(a['x'], 2), round(a['z'], 2))
`;
    const parts = [
      pi(program, { GPIO2: 'sda', GPIO3: 'scl' }),
      {
        ...at3v3(mpu6050Module, { roll: 0, pitch: -30 }),
        pins: { vcc: '3v3', gnd: '0', scl: 'scl', sda: 'sda' },
      },
    ];
    const { text, errors } = run(parts, PI_BOOT_TIME + 0.5);
    expect(errors).toEqual([]);
    expect(lines(text)).toEqual(['-0.5 0.87']);
  });
});
