import { describe, expect, it } from 'vitest';
import { REPL_GREETING } from './python';
import {
  acs712Module,
  capacitiveSoilSensor,
  hx711Module,
  ina219Module,
  loadCell,
  max30102Module,
  microcontroller,
  PI_BOOT_TIME,
  piBoard,
  picoBoard,
  voltageSensorModule,
  waterFlowSensor,
} from '../model';
import type { DigitalMessage } from './digital';
import { beatDetector } from './force-libraries';
import { hx711Code, pulseShape } from './force-sensors';
import { R, V } from './testing/elements';
import { partsNetlist, type Part } from './testing/parts';
import { OVER_VOLTAGE, REVERSED, supplyFaults } from './testing/supply-faults';
import { Run } from './run';
import { TransientSimulation } from './transient';

/**
 * Force, electrical, water and body sensors (#240, ADR-0093), against their
 * real definitions on real boards.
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

/** The Pi-style board: I2C on GPIO2 (SDA) and GPIO3 (SCL), as its bus is. */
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
    // What the Program printed, not the REPL that starts once it ends (ADR-0083).
    .split(REPL_GREETING)[0]!;
const errors = (messages: readonly DigitalMessage[]) => messages.filter((m) => m.type === 'error');
const lines = (text: string) => text.trim().split(/\r?\n/).filter(Boolean);

function simulate(parts: readonly Part[], extra: Parameters<typeof partsNetlist>[1] = []) {
  return new TransientSimulation(partsNetlist(parts, extra), { sampleInterval: 1e-3 });
}

// ---- HX711 and the load cell ---------------------------------------------------------

const hx711 = (pins: Readonly<Record<string, string>> = {}): Part => ({
  id: 'H',
  definition: hx711Module,
  pins: {
    gnd: '0',
    vcc: '5v',
    dt: 'dt',
    sck: 'sck',
    ep: 'e+',
    em: 'e-',
    am: 'a-',
    ap: 'a+',
    ...pins,
  },
});
const cell = (pins: Readonly<Record<string, string>> = {}, weight = 0): Part => ({
  id: 'L',
  definition: loadCell,
  pins: { ep: 'e+', em: 'e-', am: 'a-', ap: 'a+', ...pins },
  stimuli: { weight },
});

const SCALE_C = `#include <HX711.h>
HX711 scale;
void setup() {
  Serial.begin(9600);
  scale.begin(3, 2);
  scale.set_scale(429.5);
  scale.tare(5);
  Serial.println("ready");
}
void loop() {
  Serial.println(scale.get_units(5), 1);
}
`;

describe('HX711 and load cell (#240)', () => {
  it('codes the differential input against AVDD: ±0.5 AVDD / gain is full scale', () => {
    expect(hx711Code((0.25 * 4.9) / 128, 4.9, 128)).toBe(2 ** 22);
    expect(hx711Code(1, 4.9, 128)).toBe(2 ** 23 - 1);
    expect(hx711Code(-1, 4.9, 128)).toBe(-(2 ** 23));
    expect(hx711Code(0.001, 2, 128)).toBe(0);
  });

  it('tares, then reads 500 g as 500 g; each average of 5 takes half a second', () => {
    const sim = simulate([uno(SCALE_C, { D3: 'dt', D2: 'sck' }), hx711(), cell({}, 250)]);
    sim.advance(1.5);
    sim.apply({ type: 'stimulus', component: 'L', stimulus: 'weight', value: 750 });
    sim.advance(3.1);
    const out = lines(serial(sim.takeMessages().messages));
    expect(out[0]).toBe('ready');
    const values = out.slice(1).map(Number);
    // Settling (0.4 s) and the tare (0.5 s): the first readings come at about 1.4 s.
    expect(Math.abs(values[0]!)).toBeLessThan(0.5);
    expect(values.length).toBeGreaterThanOrEqual(4);
    expect(values.length).toBeLessThanOrEqual(6);
    expect(Math.abs(values.at(-1)! - 500)).toBeLessThan(2);
  });

  it('a load cell wired E+ to A+ reads nonsense: full scale', () => {
    const program = `#include <HX711.h>
HX711 scale;
void setup() { Serial.begin(9600); scale.begin(3, 2); Serial.println(scale.read()); }
void loop() {}
`;
    const sim = simulate([
      uno(program, { D3: 'dt', D2: 'sck' }),
      hx711(),
      cell({ ep: 'a+', ap: 'e+' }, 1000),
    ]);
    sim.advance(0.6);
    expect(Math.abs(Number(lines(serial(sim.takeMessages().messages))[0]))).toBeGreaterThan(
      2 ** 22,
    );
  });

  it('DT and SCK swapped: reads 0 and reports why', () => {
    const sim = simulate([uno(SCALE_C, { D3: 'sck', D2: 'dt' }), hx711(), cell({}, 500)]);
    sim.advance(0.3);
    expect(sim.digitalState()?.M).toMatchObject({ hx711Problem: 2, hx711Dt: 3, hx711Sck: 2 });
    // The tare and each reading give up after a conversion's time.
    sim.advance(1.2);
    expect(lines(serial(sim.takeMessages().messages)).slice(1).map(Number)[0]).toBe(0);
  });

  it('gain 32 reads channel B', () => {
    const program = `#include <HX711.h>
HX711 scale;
void setup() { Serial.begin(9600); scale.begin(3, 2, 32); scale.read(); Serial.println(scale.read()); }
void loop() {}
`;
    const sim = simulate(
      [uno(program, { D3: 'dt', D2: 'sck' }), hx711({ bp: 'b+', bm: 'e-' })],
      [V('vb', 'b+', 'e-', 0.01)],
    );
    sim.advance(0.8);
    const code = Number(lines(serial(sim.takeMessages().messages))[0]);
    // 10 mV at gain 32 against about 4.9 V: 0.01 / (0.5 × 4.9 / 32) × 2²³.
    expect(code / ((0.01 / ((0.5 * 4.9) / 32)) * 2 ** 23)).toBeCloseTo(1, 1);
  });

  it('9 V on VCC damages the module (a Fault)', () => {
    const run = new Run(partsNetlist([hx711({ vcc: '9v' })], [V('bat', '9v', '0', 9)]), {
      sampleInterval: 1e-3,
    });
    run.advance(0.01);
    expect(run.faults.some((f) => f.kind === 'overVoltage' && f.components.includes('H'))).toBe(
      true,
    );
  });

  it('in Python: HX711(clock, data) tares and reads in grams', () => {
    const program = `from machine import Pin
from hx711 import HX711
import time

hx = HX711(Pin(2), Pin(3))
hx.set_scale(429.5)
hx.tare(5)
hx.set_time_constant(0.99)
print("ready")
while True:
    print(round(hx.get_units()))
`;
    const sim = simulate([pico(program, { GP3: 'dt', GP2: 'sck' }), hx711(), cell({}, 200)]);
    sim.advance(1.2);
    sim.apply({ type: 'stimulus', component: 'L', stimulus: 'weight', value: 700 });
    sim.advance(1.8);
    const { messages } = sim.takeMessages();
    expect(errors(messages)).toEqual([]);
    const out = lines(serial(messages));
    expect(out[0]).toBe('ready');
    expect(Number(out.at(-1))).toBeCloseTo(500, -1);
  });

  it('in Python: with no HX711 there, OSError', () => {
    const program = `from machine import Pin
from hx711 import HX711
try:
    hx = HX711(Pin(2), Pin(3))
except OSError as e:
    print("no sensor")
`;
    const sim = simulate([pico(program)]);
    sim.advance(0.3);
    expect(serial(sim.takeMessages().messages).trim()).toBe('no sensor');
  });
});

// ---- INA219 ------------------------------------------------------------------------

const INA_C = `#include <Wire.h>
#include <Adafruit_INA219.h>
Adafruit_INA219 ina219;
void setup() {
  Serial.begin(9600);
  if (!ina219.begin()) { Serial.println("no INA219"); while (1) { delay(10); } }
  Serial.println(ina219.getBusVoltage_V(), 2);
  Serial.println(ina219.getCurrent_mA(), 1);
  Serial.println(ina219.getShuntVoltage_mV(), 2);
  Serial.println(ina219.getPower_mW(), 0);
}
void loop() {}
`;

describe('INA219 (#240)', () => {
  // 9 V through the shunt into 100 Ω: about 89.9 mA, 8.99 V at VIN−.
  const parts = (program: string, settings = {}) => [
    uno(program, { A4: 'sda', A5: 'scl' }),
    {
      id: 'I',
      definition: ina219Module,
      pins: { vcc: '5v', gnd: '0', sda: 'sda', scl: 'scl', vinp: '9v', vinm: 'load' },
      settings,
    } satisfies Part,
  ];

  it('measures the real current through its shunt and the voltage at VIN−', () => {
    const sim = simulate(parts(INA_C), [V('bat', '9v', '0', 9), R('load', 'load', '0', 100)]);
    sim.advance(0.05);
    const [bus, mA, shunt, mW] = lines(serial(sim.takeMessages().messages)).map(Number);
    const current = 9 / 100.1;
    expect(bus).toBeCloseTo(current * 100, 1);
    expect(mA).toBeCloseTo(current * 1000, 0);
    expect(shunt).toBeCloseTo(current * 100, 1);
    expect(Math.abs(mW! - current * current * 100 * 1000)).toBeLessThan(6);
  });

  it('at the wrong address begin() fails and the board reports the missing address', () => {
    const sim = simulate(parts(INA_C, { address: '0x41' }), [
      V('bat', '9v', '0', 9),
      R('load', 'load', '0', 100),
    ]);
    sim.advance(0.05);
    expect(serial(sim.takeMessages().messages).trim()).toBe('no INA219');
    expect(sim.digitalState()?.M).toMatchObject({ i2cMissing: 0x40 });
  });

  it('in Python: INA219(0.1, i2c) gives volts, milliamps and milliwatts', () => {
    const program = `from machine import Pin, I2C
from ina219 import INA219
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
ina = INA219(0.1, i2c)
ina.configure()
print(round(ina.voltage(), 2))
print(round(ina.current()))
print(round(ina.power()))
`;
    const sim = simulate(
      [
        pico(program, { GP4: 'sda', GP5: 'scl' }),
        {
          id: 'I',
          definition: ina219Module,
          pins: { vcc: '3v3', gnd: '0', sda: 'sda', scl: 'scl', vinp: '9v', vinm: 'load' },
        },
      ],
      [V('bat', '9v', '0', 9), R('load', 'load', '0', 100)],
    );
    sim.advance(0.1);
    const { messages } = sim.takeMessages();
    expect(errors(messages)).toEqual([]);
    const [volts, mA, mW] = lines(serial(messages)).map(Number);
    expect(volts).toBeCloseTo(8.99, 1);
    expect(mA).toBeCloseTo(90, -1);
    expect(mW).toBeCloseTo(809, -1);
  });
});

// ---- ACS712, voltage sensor, soil sensor --------------------------------------------

describe('analog sensors (#240)', () => {
  it('ACS712: VCC/2 with no current, +185 mV per amp from the real current', () => {
    const at = (amps: number) => {
      const sim = simulate(
        [
          {
            id: 'A',
            definition: acs712Module,
            pins: { vcc: '5v', gnd: '0', out: 'out', ipp: 'ip+', ipm: 'ip-' },
          },
        ],
        [
          V('sup', '5v', '0', 5),
          V('bat', 'ip+', 'x', 0),
          R('load', 'x', 'ip-', 1),
          V('ret', 'ip-', 'y', 0),
          R('ry', 'y', '0', 1e-3),
        ].map((e) => (e.id === 'bat' ? { ...e, voltage: amps } : e)),
      );
      sim.advance(1e-3);
      return sim.values().nodeVoltages.out ?? NaN;
    };
    expect(at(0)).toBeCloseTo(2.5, 3);
    expect(at(2) - at(0)).toBeCloseTo(0.37, 2);
    expect(at(-1) - at(0)).toBeCloseTo(-0.185, 2);
  });

  it('voltage sensor: 12 V reads as 2.4 V on S', () => {
    const sim = simulate(
      [
        {
          id: 'S',
          definition: voltageSensorModule,
          pins: { vin: '12v', gnd: '0', s: 's', minus: '0' },
        },
      ],
      [V('bat', '12v', '0', 12)],
    );
    sim.advance(1e-3);
    expect(sim.values().nodeVoltages.s).toBeCloseTo(2.4, 3);
  });

  it('capacitive soil sensor: about 3.0 V dry and 1.2 V soaked, falling as it gets wetter', () => {
    const at = (moisture: number) => {
      const sim = simulate(
        [
          {
            id: 'S',
            definition: capacitiveSoilSensor,
            pins: { vcc: '5v', gnd: '0', aout: 'out' },
            stimuli: { moisture },
          },
        ],
        [V('sup', '5v', '0', 5)],
      );
      sim.advance(1e-3);
      return sim.values().nodeVoltages.out ?? NaN;
    };
    expect(at(0)).toBeCloseTo(3.0, 1);
    expect(at(100)).toBeCloseTo(1.2, 1);
    expect(at(30)).toBeLessThan(at(10));
    expect(at(60)).toBeLessThan(at(30));
  });
});

// ---- YF-S201 flow sensor -------------------------------------------------------------

describe('YF-S201 water-flow sensor (#240)', () => {
  const sensor = (flow: number): Part => ({
    id: 'F',
    definition: waterFlowSensor,
    pins: { vcc: '5v', gnd: '0', out: 'pulse' },
    stimuli: { flow },
  });

  it('pulses 7.5 times a second per L/min, counted with attachInterrupt', () => {
    const program = `volatile unsigned long pulses = 0;
void count() { pulses++; }
void setup() {
  Serial.begin(9600);
  attachInterrupt(digitalPinToInterrupt(2), count, FALLING);
}
void loop() {
  delay(1000);
  noInterrupts();
  unsigned long n = pulses;
  pulses = 0;
  interrupts();
  Serial.println(n);
}
`;
    const sim = simulate([uno(program, { D2: 'pulse' }), sensor(10)]);
    sim.advance(2.05);
    const counts = lines(serial(sim.takeMessages().messages)).map(Number);
    expect(counts[1]).toBeGreaterThanOrEqual(74);
    expect(counts[1]).toBeLessThanOrEqual(76);
  });

  it('below 1 L/min the rotor stands still', () => {
    const sim = simulate([uno('void setup() {}\nvoid loop() {}\n'), sensor(0.5)]);
    sim.advance(0.5);
    expect(sim.values().nodeVoltages.pulse).toBeCloseTo(5, 1);
  });

  it('in Python: Pin.irq counts the pulses', () => {
    const program = `from machine import Pin
import time
count = 0
def tick(pin):
    global count
    count += 1
flow = Pin(15, Pin.IN)
flow.irq(trigger=Pin.IRQ_FALLING, handler=tick)
time.sleep(1)
print(count)
`;
    const sim = simulate([
      pico(program, { GP15: 'pulse' }),
      { ...sensor(4), pins: { vcc: '5v', gnd: '0', out: 'pulse' } },
    ]);
    sim.advance(1.1);
    const n = Number(serial(sim.takeMessages().messages).trim());
    expect(n).toBeGreaterThanOrEqual(29);
    expect(n).toBeLessThanOrEqual(31);
  });
});

// ---- MAX30102 ------------------------------------------------------------------------

const HEART_C = `#include <Wire.h>
#include "MAX30105.h"
#include "heartRate.h"
MAX30105 particleSensor;
long lastBeat = 0;
void setup() {
  Serial.begin(115200);
  if (!particleSensor.begin(Wire, I2C_SPEED_FAST)) {
    Serial.println("MAX30102 was not found");
    while (1) { delay(10); }
  }
  particleSensor.setup();
  particleSensor.setPulseAmplitudeRed(0x0A);
  particleSensor.setPulseAmplitudeGreen(0);
}
void loop() {
  long irValue = particleSensor.getIR();
  if (checkForBeat(irValue)) {
    long delta = millis() - lastBeat;
    lastBeat = millis();
    Serial.println(60 / (delta / 1000.0), 0);
  }
}
`;

describe('MAX30102 (#240)', () => {
  const sensor = (finger: boolean, heartRate = 72, pins = {}): Part => ({
    id: 'P',
    definition: max30102Module,
    pins: { vin: '5v', gnd: '0', sda: 'sda', scl: 'scl', ...pins },
    stimuli: { finger, heartRate },
  });

  it('a heartbeat has a quick rise, a slower fall and a dicrotic wave', () => {
    expect(pulseShape(0.17)).toBeCloseTo(1, 2);
    expect(pulseShape(0.05)).toBeLessThan(0.1);
    expect(pulseShape(0.3)).toBeGreaterThan(pulseShape(0.05));
    expect(pulseShape(0.47)).toBeGreaterThan(pulseShape(0.38));
    expect(pulseShape(1.17)).toBeCloseTo(pulseShape(0.17), 6);
  });

  it('checkForBeat finds a 72 bpm pulse sampled at 100 Hz', () => {
    const detect = beatDetector();
    const beats: number[] = [];
    for (let i = 0; i < 1000; i++) {
      const t = i / 100;
      if (detect.check(Math.round(90_000 * (1 - 0.004 * pulseShape((t * 72) / 60))))) beats.push(t);
    }
    const gaps = beats.slice(2).map((t, i) => t - beats[i + 1]!);
    expect(gaps.length).toBeGreaterThan(8);
    for (const g of gaps) expect(g).toBeCloseTo(60 / 72, 1);
  });

  it("SparkFun's heart-rate example reads the finger's heart rate", () => {
    const sim = simulate([uno(HEART_C, { A4: 'sda', A5: 'scl' }), sensor(true, 72)]);
    sim.advance(6);
    // The first beat is timed from the start of the Run, so it is skipped, as on a real board.
    const bpm = lines(serial(sim.takeMessages().messages)).map(Number).slice(1);
    expect(bpm.length).toBeGreaterThanOrEqual(4);
    for (const b of bpm) expect(Math.abs(b - 72)).toBeLessThan(6);
  });

  it('with no finger the IR reading is small; with no sensor begin() fails', () => {
    const program = `#include <Wire.h>
#include "MAX30105.h"
MAX30105 s;
void setup() {
  Serial.begin(9600);
  Serial.println(s.begin(Wire, I2C_SPEED_FAST));
  s.setup();
  Serial.println(s.getIR());
}
void loop() {}
`;
    const off = simulate([uno(program, { A4: 'sda', A5: 'scl' }), sensor(false)]);
    off.advance(0.2);
    const [found, ir] = lines(serial(off.takeMessages().messages)).map(Number);
    expect(found).toBe(1);
    expect(ir).toBeLessThan(5000);
    const missing = simulate([
      uno(program, { A4: 'sda', A5: 'scl' }),
      sensor(true, 72, { sda: 'elsewhere' }),
      ...[],
    ]);
    missing.advance(0.5);
    expect(lines(serial(missing.takeMessages().messages))[0]).toBe('0');
  });

  it('in Python: setup_sensor, check and pop give red and IR samples with a finger on', () => {
    const program = `from machine import Pin, SoftI2C
from max30102 import MAX30102
import time
i2c = SoftI2C(sda=Pin(4), scl=Pin(5), freq=400000)
sensor = MAX30102(i2c=i2c)
print(sensor.i2c_address in i2c.scan())
print(sensor.check_part_id())
sensor.setup_sensor()
n = 0
ir_sum = 0
while n < 20:
    sensor.check()
    if sensor.available():
        red = sensor.pop_red_from_storage()
        ir = sensor.pop_ir_from_storage()
        ir_sum += ir
        n += 1
    time.sleep_ms(5)
print(ir_sum // n > 50000)
`;
    const sim = simulate([
      pico(program, { GP4: 'sda', GP5: 'scl' }),
      sensor(true, 72, { vin: '3v3' }),
    ]);
    sim.advance(1);
    const { messages } = sim.takeMessages();
    expect(errors(messages)).toEqual([]);
    expect(lines(serial(messages))).toEqual(['True', 'True', 'True']);
  });
});

// ---- On the Pi-style board ------------------------------------------------------------

describe('the #240 modules on the Pi-style board', () => {
  it('HX711 takes GPIO numbers, tares and reads the load cell in grams', () => {
    const program = `from hx711 import HX711
hx = HX711(2, 3)
hx.set_scale(429.5)
hx.tare(5)
hx.set_time_constant(0.99)
print("ready")
while True:
    print(round(hx.get_units()))
`;
    const sim = simulate([
      pi(program, { GPIO3: 'dt', GPIO2: 'sck' }),
      hx711({ vcc: '3v3' }),
      cell({}, 200),
    ]);
    sim.advance(PI_BOOT_TIME + 1.2);
    sim.apply({ type: 'stimulus', component: 'L', stimulus: 'weight', value: 700 });
    sim.advance(PI_BOOT_TIME + 1.8);
    const { messages } = sim.takeMessages();
    expect(errors(messages)).toEqual([]);
    const out = lines(serial(messages));
    expect(out[0]).toBe('ready');
    expect(Number(out.at(-1))).toBeCloseTo(500, -1);
  });

  it('INA219(0.1) with no bus measures on the board’s own I2C bus', () => {
    const program = `from ina219 import INA219
ina = INA219(0.1)
ina.configure()
print(round(ina.voltage(), 2))
print(round(ina.current()))
`;
    const sim = simulate(
      [
        pi(program, { GPIO2: 'sda', GPIO3: 'scl' }),
        {
          id: 'I',
          definition: ina219Module,
          pins: { vcc: '3v3', gnd: '0', sda: 'sda', scl: 'scl', vinp: '9v', vinm: 'load' },
        },
      ],
      [V('bat', '9v', '0', 9), R('load', 'load', '0', 100)],
    );
    sim.advance(PI_BOOT_TIME + 0.2);
    const { messages } = sim.takeMessages();
    expect(errors(messages)).toEqual([]);
    const [volts, mA] = lines(serial(messages)).map(Number);
    expect(volts).toBeCloseTo(8.99, 1);
    expect(mA).toBeCloseTo(90, -1);
  });

  it('MAX30102() with no bus gives IR samples with a finger on', () => {
    const program = `from max30102 import MAX30102
import time
sensor = MAX30102()
sensor.setup_sensor()
n = 0
ir_sum = 0
while n < 10:
    sensor.check()
    if sensor.available():
        sensor.pop_red_from_storage()
        ir_sum += sensor.pop_ir_from_storage()
        n += 1
    time.sleep(0.005)
print(ir_sum // n > 50000)
`;
    const sim = simulate([
      pi(program, { GPIO2: 'sda', GPIO3: 'scl' }),
      {
        id: 'P',
        definition: max30102Module,
        pins: { vin: '3v3', gnd: '0', sda: 'sda', scl: 'scl' },
        stimuli: { finger: true, heartRate: 72 },
      },
    ]);
    sim.advance(PI_BOOT_TIME + 0.8);
    const { messages } = sim.takeMessages();
    expect(errors(messages)).toEqual([]);
    expect(lines(serial(messages))).toEqual(['True']);
  });

  it("gpiozero's when_pressed counts the water-flow sensor's pulses", () => {
    const program = `from gpiozero import Button
import time
count = 0
def tick():
    global count
    count += 1
flow = Button(17)
flow.when_pressed = tick
time.sleep(1)
print(count)
`;
    const sim = simulate([
      pi(program, { GPIO17: 'pulse' }),
      {
        id: 'F',
        definition: waterFlowSensor,
        pins: { vcc: '5v', gnd: '0', out: 'pulse' },
        stimuli: { flow: 4 },
      },
    ]);
    sim.advance(PI_BOOT_TIME + 1.1);
    const n = Number(serial(sim.takeMessages().messages).trim());
    expect(n).toBeGreaterThanOrEqual(29);
    expect(n).toBeLessThanOrEqual(31);
  });
});

// ---- Supply ratings ---------------------------------------------------------------------

describe('a wrong or reversed supply is a Fault (#240)', () => {
  // Name, definition, supply Pin, a working supply, too high a supply.
  const modules = [
    ['INA219 module', ina219Module, 'vcc', 5, 9],
    ['ACS712 module', acs712Module, 'vcc', 5, 9],
    ['capacitive soil sensor v1.2', capacitiveSoilSensor, 'vcc', 5, 9],
    ['YF-S201 flow sensor', waterFlowSensor, 'vcc', 12, 30],
    ['MAX30102 module', max30102Module, 'vin', 5, 9],
    ['HX711 module', hx711Module, 'vcc', 5, 9],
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

  it('voltage sensor: its 0–25 V range is fine; 30 V in damages it, either way round', () => {
    expect(supplyFaults(voltageSensorModule, 'vin', 12)).toEqual([]);
    expect(supplyFaults(voltageSensorModule, 'vin', -12)).toEqual([]);
    expect(supplyFaults(voltageSensorModule, 'vin', 25)).not.toContainEqual(OVER_VOLTAGE);
    expect(supplyFaults(voltageSensorModule, 'vin', 30)).toContainEqual(OVER_VOLTAGE);
    expect(supplyFaults(voltageSensorModule, 'vin', -30)).toContainEqual(REVERSED);
  });
});
