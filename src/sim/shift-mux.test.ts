import { describe, expect, it } from 'vitest';
import { REPL_GREETING } from './python';
import {
  PI_BOOT_TIME,
  esp32Board,
  levelShifterTxs0108,
  microcontroller,
  mux4051,
  mux4067,
  piBoard,
  picoBoard,
  shiftRegister165,
  shiftRegister595,
} from '../model';
import type { DigitalMessage } from './digital';
import { R, V } from './testing/elements';
import { partsNetlist, type Part } from './testing/parts';
import { OVER_VOLTAGE, REVERSED, supplyFaults } from './testing/supply-faults';
import { TransientSimulation } from './transient';

/**
 * Shift registers, multiplexers and the 8-channel level shifter (#245,
 * ADR-0104), against their real definitions, driven by real boards.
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
  pins: { ...GROUNDS, '3V3': '3v3', ...pins },
  program,
  programLanguage: 'python',
});

const serial = (messages: readonly DigitalMessage[]) =>
  messages
    .flatMap((m) => (m.type === 'serial' && m.component === 'M' ? [m.text] : []))
    .join('')
    .split(REPL_GREETING)[0]!;
const errors = (messages: readonly DigitalMessage[]) => messages.filter((m) => m.type === 'error');
const lines = (text: string) => text.trim().split(/\r?\n/).filter(Boolean);

function simulate(parts: readonly Part[], extra: Parameters<typeof partsNetlist>[1] = []) {
  return new TransientSimulation(partsNetlist(parts, extra), { sampleInterval: 1e-3 });
}

/** QA–QH's Pins on a 74HC595. */
const QS = ['15', '1', '2', '3', '4', '5', '6', '7'];

/** A 74HC595 on 5 V: SER, SRCLK and RCLK on nets `ser`, `clk`, `latch`; OE low, SRCLR high. */
const sr595 = (id = 'S', pins: Readonly<Record<string, string>> = {}): Part => ({
  id,
  definition: shiftRegister595,
  pins: {
    '16': '5v',
    '8': '0',
    '13': '0',
    '10': '5v',
    '14': 'ser',
    '11': 'clk',
    '12': 'latch',
    ...Object.fromEntries(QS.map((p, i) => [p, `${id}q${i}`])),
    ...pins,
  },
});

/** The outputs QA…QH of a 595 as a byte (QA is bit 0), read from their node voltages. */
function outputs(sim: TransientSimulation, id = 'S'): number {
  const v = sim.values().nodeVoltages;
  return QS.reduce((byte, _, i) => byte | ((v[`${id}q${i}`] ?? 0) > 2.5 ? 1 << i : 0), 0);
}

const SHIFT_OUT_C = `const int DATA = 2;
const int CLOCK = 3;
const int LATCH = 4;
byte pattern = 0;
void setup() {
  pinMode(DATA, OUTPUT);
  pinMode(CLOCK, OUTPUT);
  pinMode(LATCH, OUTPUT);
}
void loop() {
  digitalWrite(LATCH, LOW);
  shiftOut(DATA, CLOCK, MSBFIRST, pattern);
  digitalWrite(LATCH, HIGH);
  delay(100);
}
`;

describe('74HC595 shift register (#245)', () => {
  it('shiftOut(MSBFIRST) puts the byte on QA–QH, bit 0 on QA, once the latch rises', () => {
    const program = SHIFT_OUT_C.replace('byte pattern = 0;', 'byte pattern = 0b10110001;');
    const sim = simulate([uno(program, { D2: 'ser', D3: 'clk', D4: 'latch' }), sr595()]);
    sim.advance(0.05);
    expect(errors(sim.takeMessages().messages)).toEqual([]);
    expect(outputs(sim)).toBe(0b10110001);
  });

  it('LSBFIRST sends the byte the other way round', () => {
    const program = SHIFT_OUT_C.replace('byte pattern = 0;', 'byte pattern = 0b00000011;').replace(
      'MSBFIRST',
      'LSBFIRST',
    );
    const sim = simulate([uno(program, { D2: 'ser', D3: 'clk', D4: 'latch' }), sr595()]);
    sim.advance(0.05);
    expect(outputs(sim)).toBe(0b11000000);
  });

  it('the outputs keep their old byte until the latch rises', () => {
    const program = `void setup() {
  pinMode(2, OUTPUT); pinMode(3, OUTPUT); pinMode(4, OUTPUT);
  shiftOut(2, 3, MSBFIRST, 0xFF);
}
void loop() {}
`;
    const sim = simulate([uno(program, { D2: 'ser', D3: 'clk', D4: 'latch' }), sr595()]);
    sim.advance(0.02);
    expect(outputs(sim)).toBe(0);
    expect(sim.digitalState()?.S).toMatchObject({ register: 0xff, latch: 0 });
  });

  it("chains through QH': two chips take two bytes", () => {
    const program = `void setup() {
  pinMode(2, OUTPUT); pinMode(3, OUTPUT); pinMode(4, OUTPUT);
  digitalWrite(4, LOW);
  shiftOut(2, 3, MSBFIRST, 0x0F);
  shiftOut(2, 3, MSBFIRST, 0x81);
  digitalWrite(4, HIGH);
}
void loop() {}
`;
    const sim = simulate([
      uno(program, { D2: 'ser', D3: 'clk', D4: 'latch' }),
      sr595('S', { '9': 'chain' }),
      sr595('T', { '14': 'chain' }),
    ]);
    sim.advance(0.02);
    // The first byte sent ends up in the far chip.
    expect(outputs(sim, 'S')).toBe(0x81);
    expect(outputs(sim, 'T')).toBe(0x0f);
  });

  it('OE high lets the outputs float; SRCLR low clears the register', () => {
    const program = SHIFT_OUT_C.replace('byte pattern = 0;', 'byte pattern = 0xFF;');
    const floating = simulate(
      [uno(program, { D2: 'ser', D3: 'clk', D4: 'latch' }), sr595('S', { '13': '5v' })],
      QS.map((_, i) => R(`pd${i}`, `Sq${i}`, '0', 10e3)),
    );
    floating.advance(0.05);
    expect(outputs(floating)).toBe(0);
    const cleared = simulate([
      uno(program, { D2: 'ser', D3: 'clk', D4: 'latch' }),
      sr595('S', { '10': '0' }),
    ]);
    cleared.advance(0.05);
    expect(outputs(cleared)).toBe(0);
  });

  it('drives LEDs from three Pins of a Pico in MicroPython with sr_74hc595_bitbang', () => {
    const program = `from machine import Pin
from sr_74hc595_bitbang import SR
import time

sr = SR(Pin(2, Pin.OUT), Pin(3, Pin.OUT), Pin(4, Pin.OUT))
sr.bits(0b01010101, 8)
sr.latch()
time.sleep(0.01)
sr.bit(1, 1)
`;
    const sim = simulate([
      pico(program, { GP2: 'ser', GP3: 'clk', GP4: 'latch' }),
      sr595('S', { '16': '3v3', '10': '3v3' }),
    ]);
    sim.advance(0.005);
    expect(errors(sim.takeMessages().messages)).toEqual([]);
    expect(outputs(sim)).toBe(0b01010101);
    sim.advance(0.03);
    expect(outputs(sim)).toBe(0b10101011);
  });

  it('sr_74hc595_bitbang works the same on an ESP32-style board, with clear() and enable()', () => {
    const program = `from machine import Pin
from sr_74hc595_bitbang import SR
import time

sr = SR(Pin(23, Pin.OUT), Pin(22, Pin.OUT), Pin(21, Pin.OUT), Pin(19, Pin.OUT), Pin(18, Pin.OUT))
sr.enable()
sr.bits(0xC3, 8, latch=True)
time.sleep(0.01)
sr.clear()
time.sleep(0.01)
sr.enable(False)
`;
    const sim = simulate([
      {
        id: 'M',
        definition: esp32Board,
        pins: {
          GND: '0',
          GND_2: '0',
          '3V3': '3v3',
          D23: 'ser',
          D22: 'clk',
          D21: 'latch',
          D19: 'clr',
          D18: 'oe',
        },
        program,
        programLanguage: 'python',
      },
      sr595('S', { '16': '3v3', '10': 'clr', '13': 'oe' }),
    ]);
    sim.advance(0.005);
    expect(errors(sim.takeMessages().messages)).toEqual([]);
    expect(outputs(sim)).toBe(0xc3);
    sim.advance(0.015);
    expect(outputs(sim)).toBe(0);
  });

  it("bit-bangs from a Pi-style computer with gpiozero's DigitalOutputDevice", () => {
    const program = `from gpiozero import DigitalOutputDevice
from time import sleep

data = DigitalOutputDevice(17)
clock = DigitalOutputDevice(27)
latch = DigitalOutputDevice(22)

def show(value):
    for i in range(7, -1, -1):
        data.value = (value >> i) & 1
        clock.on()
        clock.off()
    latch.on()
    latch.off()

show(0b10010110)
print(data.is_active, latch.value)
`;
    const sim = simulate([
      pi(program, { GPIO17: 'ser', GPIO27: 'clk', GPIO22: 'latch' }),
      sr595('S', { '16': '3v3', '10': '3v3' }),
    ]);
    sim.advance(PI_BOOT_TIME + 0.1);
    const messages = sim.takeMessages().messages;
    expect(errors(messages)).toEqual([]);
    expect(lines(serial(messages)).at(-1)).toBe('False 0');
    expect(outputs(sim)).toBe(0b10010110);
  });

  it('a wrong or reversed supply is a Fault', () => {
    expect(supplyFaults(shiftRegister595, '16', 5, '8')).toEqual([]);
    expect(supplyFaults(shiftRegister595, '16', 9, '8')).toContainEqual(OVER_VOLTAGE);
    expect(supplyFaults(shiftRegister595, '16', -5, '8')).toContainEqual(REVERSED);
  });
});

// ---- 74HC165 --------------------------------------------------------------------------

const sr165 = (id: string, inputs: number, pins: Readonly<Record<string, string>> = {}): Part => ({
  id,
  definition: shiftRegister165,
  pins: {
    '16': '5v',
    '8': '0',
    '1': 'load',
    '2': 'clk',
    '15': 'inh',
    '10': '0',
    '9': 'qh',
    ...Object.fromEntries(
      ['11', '12', '13', '14', '3', '4', '5', '6'].map((p, i) => [
        p,
        (inputs >> i) & 1 ? '5v' : '0',
      ]),
    ),
    ...pins,
  },
});

describe('74HC165 shift register (#245)', () => {
  const READ_C = `const int LOAD = 2;
const int CLOCK = 3;
const int DATA = 4;
const int INH = 5;
void setup() {
  Serial.begin(9600);
  pinMode(LOAD, OUTPUT);
  pinMode(CLOCK, OUTPUT);
  pinMode(INH, OUTPUT);
  pinMode(DATA, INPUT);
  digitalWrite(INH, HIGH);
  digitalWrite(LOAD, LOW);
  delayMicroseconds(5);
  digitalWrite(LOAD, HIGH);
  digitalWrite(CLOCK, HIGH);
  digitalWrite(INH, LOW);
  byte first = shiftIn(DATA, CLOCK, MSBFIRST);
  byte second = shiftIn(DATA, CLOCK, MSBFIRST);
  digitalWrite(INH, HIGH);
  Serial.println(first, BIN);
  Serial.println(second, BIN);
}
void loop() {}
`;
  const PINS = { D2: 'load', D3: 'clk', D4: 'qh', D5: 'inh' };

  it('loads A–H and shiftIn(MSBFIRST) reads H first', () => {
    const sim = simulate([uno(READ_C, PINS), sr165('R', 0b10010110)]);
    sim.advance(0.05);
    expect(lines(serial(sim.takeMessages().messages))[0]).toBe('10010110');
  });

  it('chains: the far chip comes in through SER', () => {
    const sim = simulate([
      uno(READ_C, PINS),
      sr165('R', 0b11110000, { '10': 'chain' }),
      sr165('T', 0b00000101, { '9': 'chain' }),
    ]);
    sim.advance(0.05);
    expect(lines(serial(sim.takeMessages().messages))).toEqual(['11110000', '101']);
  });

  it('with the clock low before shiftIn, the first rising edge loses bit H', () => {
    const program = READ_C.replace(
      '  digitalWrite(CLOCK, HIGH);\n',
      '  digitalWrite(CLOCK, LOW);\n',
    );
    const sim = simulate([uno(program, PINS), sr165('R', 0b10000001)]);
    sim.advance(0.05);
    expect(lines(serial(sim.takeMessages().messages))[0]).toBe('10');
  });

  it("reads a 74HC165 from a Pi-style computer with gpiozero's DigitalInputDevice", () => {
    const program = `from gpiozero import DigitalInputDevice, DigitalOutputDevice

load = DigitalOutputDevice(17, initial_value=True)
clock = DigitalOutputDevice(27)
qh = DigitalInputDevice(22)

load.off()
load.on()
value = 0
for i in range(8):
    value = (value << 1) | qh.value
    clock.on()
    clock.off()
print(bin(value), qh.is_active)
`;
    const sim = simulate([
      pi(program, { GPIO17: 'load', GPIO27: 'clk', GPIO22: 'qh' }),
      sr165('R', 0, {
        '16': '3v3',
        '15': '0',
        // A, E, F and H high: H comes out first, so 0b10110001.
        ...Object.fromEntries(['11', '3', '4', '6'].map((p) => [p, '3v3'])),
      }),
    ]);
    sim.advance(PI_BOOT_TIME + 0.1);
    const messages = sim.takeMessages().messages;
    expect(errors(messages)).toEqual([]);
    expect(lines(serial(messages)).at(-1)).toBe('0b10110001 False');
  });

  it('a wrong or reversed supply is a Fault', () => {
    expect(supplyFaults(shiftRegister165, '16', 5, '8')).toEqual([]);
    expect(supplyFaults(shiftRegister165, '16', 9, '8')).toContainEqual(OVER_VOLTAGE);
    expect(supplyFaults(shiftRegister165, '16', -5, '8')).toContainEqual(REVERSED);
  });
});

// ---- Multiplexers ---------------------------------------------------------------------

describe('CD4051 and 74HC4067 analog multiplexers (#245)', () => {
  /** Channel n of a mux held at n × 0.5 V by its own source. */
  const levels = (prefix: string, count: number) =>
    Array.from({ length: count }, (_, i) => V(`v${prefix}${i}`, `${prefix}${i}`, '0', 0.5 * i));

  it('a CD4051 passes the addressed channel to COM, both ways, and none while inhibited', () => {
    const channels = ['13', '14', '15', '12', '1', '5', '2', '4'];
    const run = (a: number, inh: number) => {
      const sim = simulate(
        [
          {
            id: 'X',
            definition: mux4051,
            pins: {
              '16': '5v',
              '8': '0',
              '7': '0',
              '3': 'com',
              '11': a & 1 ? '5v' : '0',
              '10': a & 2 ? '5v' : '0',
              '9': a & 4 ? '5v' : '0',
              '6': inh ? '5v' : '0',
              ...Object.fromEntries(channels.map((p, i) => [p, `c${i}`])),
            },
          },
        ],
        [V('supply', '5v', '0', 5), ...levels('c', 8), R('load', 'com', '0', 1e6)],
      );
      sim.advance(1e-4);
      return sim.values().nodeVoltages.com!;
    };
    expect(run(0, 0)).toBeCloseTo(0, 2);
    expect(run(5, 0)).toBeCloseTo(2.5, 2);
    expect(run(7, 0)).toBeCloseTo(3.5, 2);
    expect(run(7, 1)).toBeCloseTo(0, 2);
  });

  it('a CD4051 passes the full 0–5 V range with about 120 Ω on', () => {
    const sim = simulate(
      [
        {
          id: 'X',
          definition: mux4051,
          pins: {
            '16': '5v',
            '8': '0',
            '7': '0',
            '3': 'com',
            '11': '0',
            '10': '0',
            '9': '0',
            '6': '0',
            '13': 'in',
          },
        },
      ],
      [V('supply', '5v', '0', 5), V('vin', 'in', '0', 5), R('load', 'com', '0', 10e3)],
    );
    sim.advance(1e-4);
    const com = sim.values().nodeVoltages.com!;
    expect(com).toBeGreaterThan(4.8);
    const ron = ((5 - com) / com) * 10e3;
    expect(ron).toBeGreaterThan(40);
    expect(ron).toBeLessThan(400);
  });

  it('a Nano reads four knobs through a 74HC4067 on one analog Pin', () => {
    const program = `const int S0 = 2;
const int S1 = 3;
const int S2 = 4;
const int S3 = 5;
void setup() {
  Serial.begin(9600);
  pinMode(S0, OUTPUT); pinMode(S1, OUTPUT); pinMode(S2, OUTPUT); pinMode(S3, OUTPUT);
  for (int ch = 0; ch < 16; ch += 5) {
    digitalWrite(S0, ch & 1);
    digitalWrite(S1, (ch >> 1) & 1);
    digitalWrite(S2, (ch >> 2) & 1);
    digitalWrite(S3, (ch >> 3) & 1);
    delay(1);
    Serial.println(analogRead(A0));
  }
}
void loop() {}
`;
    const sim = simulate(
      [
        uno(program, { D2: 's0', D3: 's1', D4: 's2', D5: 's3', A0: 'sig' }),
        {
          id: 'X',
          definition: mux4067,
          pins: {
            vcc: '5v',
            gnd: '0',
            en: '0',
            sig: 'sig',
            s0: 's0',
            s1: 's1',
            s2: 's2',
            s3: 's3',
            ...Object.fromEntries(Array.from({ length: 16 }, (_, i) => [`c${i}`, `c${i}`])),
          },
        },
      ],
      Array.from({ length: 16 }, (_, i) => V(`vc${i}`, `c${i}`, '0', (5 * i) / 15)),
    );
    sim.advance(0.05);
    const values = lines(serial(sim.takeMessages().messages)).map(Number);
    expect(values).toHaveLength(4);
    [0, 5, 10, 15].forEach((ch, i) =>
      expect(Math.abs(values[i]! - (1023 * ch) / 15)).toBeLessThan(6),
    );
  });

  it('a wrong or reversed supply is a Fault', () => {
    expect(supplyFaults(mux4051, '16', 15, '8')).toEqual([]);
    expect(supplyFaults(mux4051, '16', 24, '8')).toContainEqual(OVER_VOLTAGE);
    expect(supplyFaults(mux4051, '16', -5, '8')).toContainEqual(REVERSED);
    expect(supplyFaults(mux4067, 'vcc', 5)).toEqual([]);
    expect(supplyFaults(mux4067, 'vcc', 9)).toContainEqual(OVER_VOLTAGE);
    expect(supplyFaults(mux4067, 'vcc', -5)).toContainEqual(REVERSED);
  });
});

// ---- TXS0108 ---------------------------------------------------------------------------

describe('TXS0108 8-channel level shifter (#245)', () => {
  const txs = (pins: Readonly<Record<string, string>>): Part => ({
    id: 'L',
    definition: levelShifterTxs0108,
    pins: { va: '3v3', vb: '5v', gnd: '0', oe: '3v3', ...pins },
  });
  const supplies = [V('va', '3v3', '0', 3.3), V('vb', '5v', '0', 5)];
  const settle = (parts: Part[], extra: NonNullable<Parameters<typeof partsNetlist>[1]>) => {
    const sim = simulate(parts, [...supplies, ...extra]);
    sim.advance(1e-4);
    return sim.values().nodeVoltages;
  };

  it('a 3.3 V high on A comes out as 5 V on B, a low as a low', () => {
    const high = settle([txs({ a1: 'a', b1: 'b' })], [V('drive', 'a', '0', 3.3, 50)]);
    expect(high.b).toBeGreaterThan(4.9);
    const low = settle([txs({ a1: 'a', b1: 'b' })], [V('drive', 'a', '0', 0, 50)]);
    expect(low.b).toBeLessThan(0.3);
  });

  it('a 5 V high on B comes out as 3.3 V on A, never 5 V, and a low as a low', () => {
    const high = settle([txs({ a1: 'a', b1: 'b' })], [V('drive', 'b', '0', 5, 50)]);
    expect(high.a).toBeGreaterThan(3.2);
    expect(high.a).toBeLessThan(3.4);
    const low = settle([txs({ a1: 'a', b1: 'b' })], [V('drive', 'b', '0', 0, 50)]);
    expect(low.a).toBeLessThan(0.3);
  });

  it('OE low isolates the sides: B no longer follows A', () => {
    const off = settle(
      [txs({ a1: 'a', b1: 'b', oe: '0' })],
      [V('drive', 'a', '0', 0, 50), R('load', 'b', '5v', 100e3)],
    );
    expect(off.b).toBeGreaterThan(4.9);
  });

  it('a wrong or reversed supply on either side is a Fault', () => {
    expect(supplyFaults(levelShifterTxs0108, 'va', 3.3)).toEqual([]);
    expect(supplyFaults(levelShifterTxs0108, 'va', 5)).toContainEqual(OVER_VOLTAGE);
    expect(supplyFaults(levelShifterTxs0108, 'va', -3)).toContainEqual(REVERSED);
    expect(supplyFaults(levelShifterTxs0108, 'vb', 5)).toEqual([]);
    expect(supplyFaults(levelShifterTxs0108, 'vb', 9)).toContainEqual(OVER_VOLTAGE);
    expect(supplyFaults(levelShifterTxs0108, 'vb', -3)).toContainEqual(REVERSED);
  });
});
