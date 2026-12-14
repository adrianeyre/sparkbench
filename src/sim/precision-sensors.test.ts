import { describe, expect, it } from 'vitest';
import { REPL_GREETING } from './python';
import {
  adxl335,
  as7341,
  bno055,
  colourValue,
  guvaS12sd,
  ina226,
  jsnSr04t,
  microcontroller,
  mpu9250,
  paj7620,
  picoBoard,
  speedSensor,
  tfLuna,
  tsl2561,
  veml7700,
  type ComponentDefinition,
  type StimulusValue,
} from '../model';
import type { DigitalMessage } from './digital';
import {
  as7341Count,
  tfLunaFrame,
  tsl2561Counts,
  tsl2561Lux,
  veml7700Correct,
  veml7700Raw,
} from './precision-sensors';
import { R, V } from './testing/elements';
import { partsNetlist, type Part } from './testing/parts';
import { OVER_VOLTAGE, REVERSED, supplyFaults } from './testing/supply-faults';
import { TransientSimulation } from './transient';

/**
 * The #282 light, motion and distance sensors: each against its real
 * Component definition, read by a Program through the Built-in library that
 * mirrors the real one, in C on the Nano-style board and in Python on the
 * Pico-style one.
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

const serial = (messages: readonly DigitalMessage[]) =>
  messages
    .map((m) => (m.type === 'serial' ? m.text : ''))
    .join('')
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
    .split(/\r?\n/)
    .filter((l) => l !== '');
const last = (text: string) => lines(text).at(-1) ?? '';
const after = (sim: TransientSimulation, seconds: number) => sim.advance(sim.time + seconds);
const stimulus = (
  sim: TransientSimulation,
  component: string,
  name: string,
  value: StimulusValue,
) => sim.apply({ type: 'stimulus', component, stimulus: name, value });
const textOf = (sim: TransientSimulation) => serial(sim.takeMessages().messages);

const part = (
  id: string,
  definition: ComponentDefinition,
  pins: Readonly<Record<string, string>>,
  stimuli?: Readonly<Record<string, StimulusValue>>,
): Part => ({ id, definition, pins, ...(stimuli && { stimuli }) });

const I2C = { A4: 'sda', A5: 'scl' };
const PICO_I2C = { GP4: 'sda', GP5: 'scl' };

// ---- Light ------------------------------------------------------------------------------

describe('TSL2561 (#282)', () => {
  it('its counts give the lux back through the datasheet integer method', () => {
    for (const [integ, gain16] of [
      [2, true],
      [0, false],
      [1, false],
    ] as const) {
      const lux = 400;
      const { ch0, ch1 } = tsl2561Counts(lux, integ, gain16);
      expect(tsl2561Lux(ch0, ch1, integ, gain16)).toBeGreaterThan(lux * 0.97);
      expect(tsl2561Lux(ch0, ch1, integ, gain16)).toBeLessThan(lux * 1.03);
    }
    // Bright sun saturates the 13 ms count: the method says so.
    const { ch0, ch1 } = tsl2561Counts(200_000, 0, true);
    expect(tsl2561Lux(ch0, ch1, 0, true)).toBe(65536);
  });

  const C = `#include <Wire.h>
#include <Adafruit_Sensor.h>
#include <Adafruit_TSL2561_U.h>
Adafruit_TSL2561_Unified tsl = Adafruit_TSL2561_Unified(TSL2561_ADDR_FLOAT, 12345);
void setup() {
  Serial.begin(9600);
  if (!tsl.begin()) { Serial.println("none"); while (1); }
  tsl.enableAutoRange(true);
  tsl.setIntegrationTime(TSL2561_INTEGRATIONTIME_101MS);
}
void loop() {
  sensors_event_t event;
  tsl.getEvent(&event);
  Serial.println(round(event.light));
  delay(50);
}
`;

  it('Adafruit_TSL2561_Unified reads the light Stimulus in lux at 0x39 (ADDR open)', () => {
    const { sim, text } = run(
      [
        nano(C, I2C),
        part('L', tsl2561, { vcc: '3v3', gnd: '0', scl: 'scl', sda: 'sda' }, { light: 500 }),
      ],
      0.6,
    );
    expect(Number(last(text))).toBeGreaterThan(480);
    expect(Number(last(text))).toBeLessThan(520);
    stimulus(sim, 'L', 'light', 20);
    after(sim, 0.6);
    const dim = Number(last(textOf(sim)));
    expect(dim).toBeGreaterThan(18);
    expect(dim).toBeLessThan(22);
  });

  it('ADDR to GND moves it to 0x29: the program finds nothing at 0x39', () => {
    const { text } = run(
      [
        nano(C, I2C),
        part('L', tsl2561, { vcc: '3v3', gnd: '0', scl: 'scl', sda: 'sda', addr: '0' }),
      ],
      0.2,
    );
    expect(last(text)).toBe('none');
  });

  it('Python: tsl2561.TSL2561(i2c).read() in lux', () => {
    const PY = `from machine import I2C, Pin
import tsl2561, time
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
sensor = tsl2561.TSL2561(i2c)
sensor.gain(16)
print(round(sensor.read()))
`;
    const { text } = run(
      [
        pico(PY, PICO_I2C),
        part('L', tsl2561, { vcc: '3v3', gnd: '0', scl: 'scl', sda: 'sda' }, { light: 120 }),
      ],
      1,
    );
    expect(Number(last(text))).toBeGreaterThan(115);
    expect(Number(last(text))).toBeLessThan(125);
  });
});

describe('VEML7700 (#282)', () => {
  it('the correction undoes the sensor’s bend', () => {
    expect(veml7700Correct(veml7700Raw(20_000))).toBeCloseTo(20_000, 3);
    expect(veml7700Raw(100)).toBeGreaterThan(98);
  });

  const C = `#include <Adafruit_VEML7700.h>
Adafruit_VEML7700 veml = Adafruit_VEML7700();
void setup() {
  Serial.begin(115200);
  if (!veml.begin()) { Serial.println("none"); while (1); }
}
void loop() {
  Serial.println(round(veml.readLux(VEML_LUX_AUTO)));
}
`;

  it('Adafruit_VEML7700 readLux(VEML_LUX_AUTO) follows the light from a lamp to daylight', () => {
    const { sim, text } = run(
      [
        nano(C, I2C),
        part('L', veml7700, { vin: '5v', gnd: '0', scl: 'scl', sda: 'sda' }, { light: 300 }),
      ],
      2,
    );
    const lux = Number(last(text));
    expect(lux).toBeGreaterThan(290);
    expect(lux).toBeLessThan(310);
    stimulus(sim, 'L', 'light', 30_000);
    after(sim, 2);
    const bright = Number(last(textOf(sim)));
    expect(bright).toBeGreaterThan(28_500);
    expect(bright).toBeLessThan(31_500);
  });

  it('Python: veml7700.VEML7700(address=0x10, i2c=i2c, it=100, gain=1/8).read_lux()', () => {
    const PY = `from machine import I2C, Pin
import veml7700
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
veml = veml7700.VEML7700(address=0x10, i2c=i2c, it=100, gain=1/8)
print(round(veml.read_lux()))
`;
    const { text } = run(
      [
        pico(PY, PICO_I2C),
        part('L', veml7700, { vin: '3v3', gnd: '0', scl: 'scl', sda: 'sda' }, { light: 800 }),
      ],
      1,
    );
    // The MicroPython driver doesn't apply the app note's correction, so
    // 800 lx reads as the uncorrected count: about 756.
    expect(Number(last(text))).toBeGreaterThan(740);
    expect(Number(last(text))).toBeLessThan(775);
  });
});

describe('GUVA-S12SD (#282)', () => {
  it('OUT is about 0.1 V a step of UV index', () => {
    const C = `void setup() { Serial.begin(9600); }
void loop() {
  Serial.println(analogRead(A0) * 5.0 / 1023.0, 2);
  delay(50);
}
`;
    const { sim, text } = run(
      [
        nano(C, { A0: 'uv' }),
        part('U', guvaS12sd, { vcc: '5v', gnd: '0', out: 'uv' }, { uvIndex: 6 }),
      ],
      0.2,
    );
    expect(Number(last(text))).toBeCloseTo(0.6, 1);
    stimulus(sim, 'U', 'uvIndex', 0);
    after(sim, 0.2);
    expect(Number(last(textOf(sim)))).toBeLessThan(0.03);
  });
});

describe('AS7341 (#282)', () => {
  it('red light lights F7 (630 nm) far more than F2 (445 nm)', () => {
    const red = { colour: colourValue(255, 0, 0, 1) };
    expect(as7341Count(red, 'F7', 9, 100, 999)).toBeGreaterThan(
      20 * as7341Count(red, 'F2', 9, 100, 999),
    );
  });

  const C = `#include <Adafruit_AS7341.h>
Adafruit_AS7341 as7341;
void setup() {
  Serial.begin(115200);
  if (!as7341.begin()) { Serial.println("none"); while (1); }
  as7341.setATIME(100);
  as7341.setASTEP(999);
  as7341.setGain(AS7341_GAIN_4X);
}
void loop() {
  if (!as7341.readAllChannels()) { Serial.println("err"); return; }
  Serial.print(as7341.getChannel(AS7341_CHANNEL_445nm_F2));
  Serial.print(" ");
  Serial.println(as7341.getChannel(AS7341_CHANNEL_630nm_F7));
}
`;

  it('Adafruit_AS7341 reads all channels: blue light on F2, red on F7', () => {
    const { sim, text } = run(
      [
        nano(C, I2C),
        part(
          'S',
          as7341,
          { vin: '5v', gnd: '0', scl: 'scl', sda: 'sda' },
          { colour: colourValue(0, 0, 255, 1) },
        ),
      ],
      1.5,
    );
    const [f2, f7] = last(text).split(' ').map(Number);
    expect(f2!).toBeGreaterThan(10 * f7!);
    stimulus(sim, 'S', 'colour', colourValue(255, 0, 0, 1));
    after(sim, 1.5);
    const [r2, r7] = last(textOf(sim)).split(' ').map(Number);
    expect(r7!).toBeGreaterThan(10 * r2!);
  });

  it('Python: as7341.AS7341(i2c) start_measure and get_spectral_data', () => {
    const PY = `from machine import I2C, Pin
import as7341
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
s = as7341.AS7341(i2c)
s.set_measure_mode(as7341.AS7341_MODE_SPM)
s.set_atime(29)
s.set_astep(599)
s.set_again(4)
s.start_measure("F5F8CN")
f5, f6, f7, f8, clear, nir = s.get_spectral_data()
print(f7 > 3 * f5, clear > 0)
`;
    const { text } = run(
      [
        pico(PY, PICO_I2C),
        part(
          'S',
          as7341,
          { vin: '3v3', gnd: '0', scl: 'scl', sda: 'sda' },
          { colour: colourValue(255, 0, 0, 1) },
        ),
      ],
      0.5,
    );
    expect(last(text)).toBe('True True');
  });
});

// ---- Motion -----------------------------------------------------------------------------

describe('MPU9250 (#282)', () => {
  const C = `#include <MPU9250.h>
MPU9250 mpu;
void setup() {
  Serial.begin(115200);
  Wire.begin();
  if (!mpu.setup(0x68)) { Serial.println("none"); while (1); }
}
void loop() {
  if (mpu.update()) {
    Serial.print(round(mpu.getRoll()));
    Serial.print(" ");
    Serial.print(round(mpu.getPitch()));
    Serial.print(" ");
    Serial.print(round(mpu.getYaw()));
    Serial.print(" ");
    Serial.println(round(mpu.getGyroZ()));
  }
  delay(50);
}
`;

  it('hideakitai MPU9250: roll and pitch from the accelerometer, yaw from the AK8963 compass', () => {
    const { sim, text } = run(
      [
        nano(C, I2C),
        part(
          'M',
          mpu9250,
          { vcc: '5v', gnd: '0', scl: 'scl', sda: 'sda' },
          {
            roll: 20,
            pitch: -10,
            heading: 90,
            rateZ: 30,
          },
        ),
      ],
      0.6,
    );
    expect(last(text)).toBe('20 -10 90 30');
    stimulus(sim, 'M', 'heading', 200);
    after(sim, 0.3);
    expect(last(textOf(sim))).toBe('20 -10 -160 30');
  });

  it('Python: mpu9250.MPU9250(i2c) acceleration, gyro and magnetic', () => {
    const PY = `from machine import I2C, Pin
from mpu9250 import MPU9250
import math
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
sensor = MPU9250(i2c)
ax, ay, az = sensor.acceleration
mx, my, mz = sensor.magnetic
print(round(az, 1), round(math.degrees(math.atan2(mx, my))) % 360, round(sensor.temperature))
`;
    const { text } = run(
      [
        pico(PY, PICO_I2C),
        part(
          'M',
          mpu9250,
          { vcc: '3v3', gnd: '0', scl: 'scl', sda: 'sda' },
          { heading: 45, temperature: 30 },
        ),
      ],
      0.3,
    );
    expect(last(text)).toBe('9.8 45 30');
  });
});

describe('BNO055 (#282)', () => {
  const C = `#include <Wire.h>
#include <Adafruit_Sensor.h>
#include <Adafruit_BNO055.h>
Adafruit_BNO055 bno = Adafruit_BNO055(55, 0x28, &Wire);
void setup() {
  Serial.begin(115200);
  if (!bno.begin()) { Serial.println("none"); while (1); }
}
void loop() {
  sensors_event_t event;
  bno.getEvent(&event);
  Serial.print(round(event.orientation.x));
  Serial.print(" ");
  Serial.print(round(event.orientation.y));
  Serial.print(" ");
  Serial.println(round(event.orientation.z));
  delay(100);
}
`;

  it('Adafruit_BNO055 gives heading, roll and pitch once it has booted', () => {
    const { text } = run(
      [
        nano(C, I2C),
        part(
          'B',
          bno055,
          { vin: '5v', gnd: '0', scl: 'scl', sda: 'sda' },
          { heading: 123, roll: 15, pitch: -5 },
        ),
      ],
      1.2,
    );
    expect(last(text)).toBe('123 15 -5');
  });

  it('ADR high moves it to 0x29', () => {
    const { text } = run(
      [nano(C, I2C), part('B', bno055, { vin: '5v', gnd: '0', scl: 'scl', sda: 'sda', adr: '5v' })],
      1.2,
    );
    expect(last(text)).toBe('none');
  });

  it('Python: bno055.BNO055(i2c).euler()', () => {
    const PY = `from machine import I2C, Pin
from bno055 import BNO055
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
imu = BNO055(i2c)
h, r, p = imu.euler()
print(round(h), round(r), round(p), imu.calibrated())
`;
    const { text } = run(
      [
        pico(PY, PICO_I2C),
        part(
          'B',
          bno055,
          { vin: '3v3', gnd: '0', scl: 'scl', sda: 'sda' },
          { heading: 270, roll: -30, pitch: 12 },
        ),
      ],
      1.5,
    );
    expect(last(text)).toBe('270 -30 12 True');
  });
});

describe('ADXL335 (#282)', () => {
  it('each output is 1.65 V at 0 g and 0.33 V more each g', () => {
    const C = `void setup() { Serial.begin(9600); }
void loop() {
  Serial.print(analogRead(A0) * 5.0 / 1023.0, 2);
  Serial.print(" ");
  Serial.print(analogRead(A1) * 5.0 / 1023.0, 2);
  Serial.print(" ");
  Serial.println(analogRead(A2) * 5.0 / 1023.0, 2);
  delay(50);
}
`;
    const { text } = run(
      [
        nano(C, { A0: 'x', A1: 'y', A2: 'z' }),
        part(
          'A',
          adxl335,
          { vcc: '5v', gnd: '0', x: 'x', y: 'y', z: 'z' },
          { accelX: 0, accelY: -1, accelZ: 1 },
        ),
      ],
      0.2,
    );
    const [x, y, z] = last(text).split(' ').map(Number);
    expect(x!).toBeCloseTo(1.65, 1);
    expect(y!).toBeCloseTo(1.32, 1);
    expect(z!).toBeCloseTo(1.98, 1);
  });
});

describe('PAJ7620 (#282)', () => {
  const C = `#include <RevEng_PAJ7620.h>
RevEng_PAJ7620 sensor = RevEng_PAJ7620();
void setup() {
  Serial.begin(115200);
  if (!sensor.begin()) { Serial.println("none"); while (1); }
}
void loop() {
  Gesture gesture = sensor.readGesture();
  if (gesture == GES_UP) Serial.println("up");
  if (gesture == GES_CLOCKWISE) Serial.println("clockwise");
  if (gesture == GES_WAVE) Serial.println("wave");
  delay(20);
}
`;

  it('RevEng_PAJ7620 reports each gesture once', () => {
    const { sim } = run(
      [nano(C, I2C), part('G', paj7620, { vcc: '5v', gnd: '0', scl: 'scl', sda: 'sda' })],
      0.2,
    );
    for (const g of ['swipeUp', 'gestureClockwise', 'gestureWave']) {
      stimulus(sim, 'G', g, true);
      after(sim, 0.1);
      stimulus(sim, 'G', g, false);
      after(sim, 0.1);
    }
    expect(lines(textOf(sim))).toEqual(['up', 'clockwise', 'wave']);
  });

  it('Python: paj7620.PAJ7620(i2c).gesture()', () => {
    const PY = `from machine import I2C, Pin
import paj7620, time
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
g = paj7620.PAJ7620(i2c)
while True:
    n = g.gesture()
    if n != paj7620.GES_NONE:
        print(paj7620.GESTURE_NAMES[n])
    time.sleep(0.02)
`;
    const { sim } = run(
      [pico(PY, PICO_I2C), part('G', paj7620, { vcc: '3v3', gnd: '0', scl: 'scl', sda: 'sda' })],
      0.2,
    );
    stimulus(sim, 'G', 'swipeLeft', true);
    after(sim, 0.1);
    expect(last(textOf(sim))).toBe('left');
  });
});

// ---- Distance, speed and power ------------------------------------------------------------

describe('JSN-SR04T (#282)', () => {
  const C = `void setup() { Serial.begin(9600); pinMode(9, OUTPUT); pinMode(10, INPUT); }
void loop() {
  digitalWrite(9, LOW); delayMicroseconds(5);
  digitalWrite(9, HIGH); delayMicroseconds(10);
  digitalWrite(9, LOW);
  long us = pulseIn(10, HIGH, 70000);
  Serial.println(us == 0 ? -1 : round(us * 0.0343 / 2));
  delay(80);
}
`;
  it('times the echo; past 4.5 m it times out', () => {
    const { sim, text } = run(
      [
        nano(C, { D9: 'trig', D10: 'echo' }),
        part('S', jsnSr04t, { vcc: '5v', gnd: '0', trig: 'trig', echo: 'echo' }, { distance: 150 }),
      ],
      0.4,
    );
    expect(Number(last(text))).toBeCloseTo(150, -1);
    stimulus(sim, 'S', 'distance', 550);
    after(sim, 0.5);
    expect(Number(last(textOf(sim)))).toBeGreaterThan(900);
  });
});

describe('TF-Luna (#282)', () => {
  it('a UART frame: 0x59 0x59, distance, strength, temperature and the checksum', () => {
    const f = tfLunaFrame(123);
    expect(f.slice(0, 4)).toEqual([0x59, 0x59, 123, 0]);
    expect(f[8]).toBe(f.slice(0, 8).reduce((a, b) => a + b, 0) & 0xff);
  });

  const C = `#include <Wire.h>
#include <TFLI2C.h>
TFLI2C tflI2C;
int16_t tfDist;
int16_t tfAddr = TFL_DEF_ADR;
void setup() { Serial.begin(115200); Wire.begin(); }
void loop() {
  if (tflI2C.getData(tfDist, tfAddr)) Serial.println(tfDist);
  else Serial.println("err");
  delay(50);
}
`;

  it('TFLI2C reads the distance in cm with CONFIG grounded (I2C mode)', () => {
    const { sim, text } = run(
      [
        nano(C, I2C),
        part(
          'T',
          tfLuna,
          { vcc: '5v', gnd: '0', rxd: 'sda', txd: 'scl', config: '0' },
          { distance: 250 },
        ),
      ],
      0.3,
      [R('pullSda', 'sda', '3v3', 4700), R('pullScl', 'scl', '3v3', 4700)],
    );
    expect(last(text)).toBe('250');
    stimulus(sim, 'T', 'distance', 40);
    after(sim, 0.2);
    expect(last(textOf(sim))).toBe('40');
  });

  it('with CONFIG open it is not on I2C: the library reads nothing', () => {
    const { text } = run(
      [nano(C, I2C), part('T', tfLuna, { vcc: '5v', gnd: '0', rxd: 'sda', txd: 'scl' })],
      0.3,
      [R('pullSda', 'sda', '3v3', 4700), R('pullScl', 'scl', '3v3', 4700)],
    );
    expect(last(text)).toBe('err');
  });

  it('with CONFIG open it sends frames on TXD at 115200 baud (Python, machine.UART)', () => {
    const PY = `from machine import UART, Pin
import time
uart = UART(0, baudrate=115200, tx=Pin(0), rx=Pin(1))
time.sleep(0.1)
while True:
    if uart.any() >= 9:
        f = uart.read(9)
        if f[0] == 0x59 and f[1] == 0x59:
            print(f[2] + f[3] * 256)
            break
    time.sleep(0.005)
`;
    const { text } = run(
      [
        pico(PY, { GP1: 'tx', GP0: 'rx' }),
        part('T', tfLuna, { vcc: '5v', gnd: '0', rxd: 'rx', txd: 'tx' }, { distance: 321 }),
      ],
      0.4,
      [V('vbus', '5v', '0', 5)],
    );
    expect(last(text)).toBe('321');
  });

  it('Python: tfluna.TFLuna(i2c).distance()', () => {
    const PY = `from machine import I2C, Pin
import tfluna
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
lidar = tfluna.TFLuna(i2c)
print(lidar.distance())
`;
    const { text } = run(
      [
        pico(PY, PICO_I2C),
        part(
          'T',
          tfLuna,
          { vcc: '5v', gnd: '0', rxd: 'sda', txd: 'scl', config: '0' },
          { distance: 77 },
        ),
      ],
      0.2,
      [V('vbus', '5v', '0', 5), R('pullSda', 'sda', '3v3', 4700), R('pullScl', 'scl', '3v3', 4700)],
    );
    expect(last(text)).toBe('77');
  });
});

describe('slotted speed sensor (#282)', () => {
  it('20 pulses a turn: a board counting rising edges works out the rpm', () => {
    const C = `volatile long pulses = 0;
void count() { pulses++; }
void setup() {
  Serial.begin(9600);
  pinMode(2, INPUT);
  attachInterrupt(digitalPinToInterrupt(2), count, RISING);
}
void loop() {
  delay(500);
  noInterrupts();
  long n = pulses;
  pulses = 0;
  interrupts();
  Serial.println(n * 60 * 2 / 20);
}
`;
    const { text } = run(
      [
        nano(C, { D2: 'out' }),
        part('S', speedSensor, { vcc: '5v', gnd: '0', out: 'out' }, { wheelSpeed: 120 }),
      ],
      1.05,
    );
    expect(Number(last(text))).toBeGreaterThanOrEqual(114);
    expect(Number(last(text))).toBeLessThanOrEqual(126);
  });
});

describe('INA226 (#282)', () => {
  const C = `#include <Wire.h>
#include <INA226.h>
INA226 INA(0x40);
void setup() {
  Serial.begin(115200);
  Wire.begin();
  if (!INA.begin()) { Serial.println("none"); while (1); }
  INA.setMaxCurrentShunt(0.8, 0.1);
}
void loop() {
  Serial.print(INA.getBusVoltage(), 2);
  Serial.print(" ");
  Serial.println(INA.getCurrent_mA(), 0);
  delay(50);
}
`;
  it('Rob Tillaart’s INA226 measures a 9 V supply into 100 Ω', () => {
    const { text } = run(
      [
        nano(C, I2C),
        part('P', ina226, {
          vcc: '5v',
          gnd: '0',
          scl: 'scl',
          sda: 'sda',
          inp: 'bat',
          inm: 'load',
          vbus: 'load',
        }),
      ],
      0.2,
      [V('bat', 'bat', '0', 9), R('load', 'load', '0', 100)],
    );
    const [v, ma] = last(text).split(' ').map(Number);
    expect(v!).toBeCloseTo(8.99, 1);
    expect(ma!).toBeGreaterThan(88);
    expect(ma!).toBeLessThan(91);
  });

  it('Python: ina226.INA226(i2c) bus_voltage and current', () => {
    const PY = `from machine import I2C, Pin
import ina226
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
ina = ina226.INA226(i2c, 0x40)
ina.set_calibration()
print(round(ina.bus_voltage, 1), round(ina.current * 1000))
`;
    const { text } = run(
      [
        pico(PY, PICO_I2C),
        part('P', ina226, {
          vcc: '3v3',
          gnd: '0',
          scl: 'scl',
          sda: 'sda',
          inp: 'bat',
          inm: 'load',
          vbus: 'load',
        }),
      ],
      0.2,
      [V('bat', 'bat', '0', 5), R('load', 'load', '0', 50)],
    );
    const [v, ma] = last(text).split(' ').map(Number);
    expect(v!).toBeCloseTo(5, 0);
    expect(ma!).toBeGreaterThan(98);
    expect(ma!).toBeLessThan(101);
  });
});

// ---- Supply ratings -------------------------------------------------------------------------

describe('wrong or reversed supply gives a Fault (#282)', () => {
  it.each([
    [tsl2561, 'vcc', 3.3, 5],
    [veml7700, 'vin', 5, 9],
    [guvaS12sd, 'vcc', 5, 9],
    [as7341, 'vin', 5, 9],
    [mpu9250, 'vcc', 5, 9],
    [bno055, 'vin', 5, 9],
    [adxl335, 'vcc', 5, 9],
    [paj7620, 'vcc', 5, 9],
    [jsnSr04t, 'vcc', 5, 9],
    [tfLuna, 'vcc', 5, 9],
    [speedSensor, 'vcc', 5, 9],
    [ina226, 'vcc', 5, 9],
  ] as const)('%s', (def, supply, fine, high) => {
    expect(supplyFaults(def, supply, fine)).toEqual([]);
    expect(supplyFaults(def, supply, high)).toContainEqual(OVER_VOLTAGE);
    expect(supplyFaults(def, supply, -fine)).toContainEqual(REVERSED);
  });
});
