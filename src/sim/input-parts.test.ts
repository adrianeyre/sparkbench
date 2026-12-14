import { describe, expect, it } from 'vitest';
import {
  adKeypad,
  joystickModule,
  keypad1x4,
  keypad3x4,
  keypad4x4,
  microcontroller,
  navSwitch,
  PI_BOOT_TIME,
  picoBoard,
  piBoard,
  rotaryEncoder,
  touchKeypad,
  validateComponentDefinition,
  type StimulusValue,
} from '../model';
import type { DigitalMessage } from './digital';
import { Run } from './run';
import { V } from './testing/elements';
import { partsNetlist, type Part } from './testing/parts';
import { TransientSimulation } from './transient';

/**
 * Input parts (#242, ADR-0094): keypads are switch matrices a Program scans
 * (ghosting included), the encoder's contacts step through each click, the
 * joystick and AD keypad give voltages, and the MPR121-style board answers
 * on I2C with an IRQ. Their Built-in libraries mirror the real ones.
 */

const serialText = (messages: readonly DigitalMessage[]) =>
  messages.map((m) => (m.type === 'serial' ? m.text : '')).join('');

const nano = (program: string, pins: Readonly<Record<string, string>> = {}): Part => ({
  id: 'mcu',
  definition: microcontroller,
  pins: { GND: '0', GND2: '0', '5V': '5v', ...pins },
  program,
});

const PICO_GROUNDS = Object.fromEntries(
  ['GND', 'GND_2', 'GND_3', 'GND_4', 'GND_5', 'GND_6', 'GND_7', 'GND_8'].map((g) => [g, '0']),
);
const pico = (program: string, pins: Readonly<Record<string, string>> = {}): Part => ({
  id: 'pico',
  definition: picoBoard,
  pins: { ...PICO_GROUNDS, '3V3': '3v3', ...pins },
  program,
  programLanguage: 'python',
});

/** A Run of these parts; `press` changes a Stimulus at a time. */
function run(parts: readonly Part[]) {
  const sim = new TransientSimulation(partsNetlist(parts), { sampleInterval: 1e-3 });
  let printed = '';
  const out = () => {
    const taken = sim.takeMessages().messages;
    const errors = taken.filter((m) => m.type === 'error');
    if (errors.length > 0) throw new Error(JSON.stringify(errors));
    printed += serialText(taken);
    return printed;
  };
  return {
    sim,
    at(time: number) {
      sim.advance(time);
      return out();
    },
    set(component: string, stimulus: string, value: StimulusValue) {
      sim.apply({ type: 'stimulus', component, stimulus, value });
    },
  };
}

describe('input part definitions (#242)', () => {
  it.each([
    keypad4x4,
    keypad3x4,
    keypad1x4,
    rotaryEncoder,
    joystickModule,
    navSwitch,
    touchKeypad,
    adKeypad,
  ])('$id is valid', (def) => {
    expect(validateComponentDefinition(def)).toEqual([]);
  });

  it('the keypads have their real Pin order and one Stimulus a key', () => {
    expect(keypad4x4.pins.map((p) => p.name)).toEqual([
      'R1',
      'R2',
      'R3',
      'R4',
      'C1',
      'C2',
      'C3',
      'C4',
    ]);
    expect(keypad3x4.pins.map((p) => p.name)).toEqual(['R1', 'R2', 'R3', 'R4', 'C1', 'C2', 'C3']);
    expect(keypad1x4.pins.map((p) => p.name)).toEqual(['COM', 'K1', 'K2', 'K3', 'K4']);
    expect(Object.keys(keypad4x4.stimuli ?? {})).toHaveLength(16);
    expect(Object.keys(keypad3x4.stimuli ?? {})).toContain('keyHash');
  });
});

/** Scans a 4×4 keypad by hand (rows read with pull-ups, one column LOW at a time). */
const SCANNER = `byte rows[4] = {2, 3, 4, 5};
byte cols[4] = {6, 7, 8, 9};
char keys[4][4] = {
  {'1', '2', '3', 'A'},
  {'4', '5', '6', 'B'},
  {'7', '8', '9', 'C'},
  {'*', '0', '#', 'D'}
};
void setup() {
  Serial.begin(9600);
  for (int r = 0; r < 4; r++) pinMode(rows[r], INPUT_PULLUP);
}
void loop() {
  for (int c = 0; c < 4; c++) {
    pinMode(cols[c], OUTPUT);
    digitalWrite(cols[c], LOW);
    for (int r = 0; r < 4; r++)
      if (digitalRead(rows[r]) == LOW) Serial.print(keys[r][c]);
    pinMode(cols[c], INPUT);
  }
  Serial.println();
  delay(20);
}
`;

const KEYPAD_PINS = {
  r1: 'd2',
  r2: 'd3',
  r3: 'd4',
  r4: 'd5',
  c1: 'd6',
  c2: 'd7',
  c3: 'd8',
  c4: 'd9',
};
const NANO_KEYPAD = {
  D2: 'd2',
  D3: 'd3',
  D4: 'd4',
  D5: 'd5',
  D6: 'd6',
  D7: 'd7',
  D8: 'd8',
  D9: 'd9',
};

describe('a membrane keypad is a switch matrix (#242)', () => {
  it('a scan finds the pressed key, and three keys in an L show a ghost fourth', () => {
    const r = run([
      nano(SCANNER, NANO_KEYPAD),
      { id: 'kp', definition: keypad4x4, pins: KEYPAD_PINS },
    ]);
    r.set('kp', 'key5', true);
    const one = r.at(0.05).trim().split(/\r?\n/).at(-1);
    expect(one).toBe('5');
    r.set('kp', 'key5', false);
    // 1, 2 and 4 pressed: the scan of C2 also finds row 2 through 1 and 4, so 5 shows too.
    r.set('kp', 'key1', true);
    r.set('kp', 'key2', true);
    r.set('kp', 'key4', true);
    const last = r.at(0.12).trim().split(/\r?\n/).at(-1)!;
    expect([...last].sort().join('')).toBe('1245');
  });
});

describe('the Keypad library (#242)', () => {
  const program = (body: string) => `#include <Keypad.h>
const byte ROWS = 4;
const byte COLS = 4;
char keys[ROWS][COLS] = {
  {'1', '2', '3', 'A'},
  {'4', '5', '6', 'B'},
  {'7', '8', '9', 'C'},
  {'*', '0', '#', 'D'}
};
byte rowPins[ROWS] = {2, 3, 4, 5};
byte colPins[COLS] = {6, 7, 8, 9};
Keypad keypad = Keypad(makeKeymap(keys), rowPins, colPins, ROWS, COLS);
void setup() {
  Serial.begin(9600);
}
${body}
`;

  it('getKey gives each key once as it goes down; getState follows it to HOLD and back', () => {
    const r = run([
      nano(
        program(`int last = -1;
void loop() {
  char key = keypad.getKey();
  if (key != NO_KEY) Serial.println(key);
  int state = keypad.getState();
  if (state != last) {
    Serial.print("state ");
    Serial.println(state);
    last = state;
  }
}`),
        NANO_KEYPAD,
      ),
      { id: 'kp', definition: keypad4x4, pins: KEYPAD_PINS },
    ]);
    r.at(0.05);
    r.set('kp', 'keyHash', true);
    expect(r.at(0.1)).toContain('#\r\nstate 1');
    // Held past the 500 ms hold time: HOLD (2), then RELEASED (3) and IDLE (0) once let go.
    expect(r.at(0.7)).toContain('state 2');
    r.set('kp', 'keyHash', false);
    const text = r.at(0.8);
    expect(text).toContain('state 3\r\nstate 0');
    expect(text.match(/#/g)).toHaveLength(1);
  });

  it('waitForKey blocks until a key is pressed', () => {
    const r = run([
      nano(
        program(`void loop() {
  Serial.println("waiting");
  char key = keypad.waitForKey();
  Serial.print("got ");
  Serial.println(key);
}`),
        NANO_KEYPAD,
      ),
      { id: 'kp', definition: keypad4x4, pins: KEYPAD_PINS },
    ]);
    expect(r.at(0.2)).toBe('waiting\r\n');
    r.set('kp', 'keyD', true);
    expect(r.at(0.25)).toBe('waiting\r\ngot D\r\nwaiting\r\n');
  });

  it('a 1×4 keypad is one row: its common line', () => {
    const r = run([
      nano(
        `#include <Keypad.h>
char keys[1][4] = {{'1', '2', '3', '4'}};
byte rowPins[1] = {2};
byte colPins[4] = {3, 4, 5, 6};
Keypad pad(makeKeymap(keys), rowPins, colPins, 1, 4);
void setup() { Serial.begin(9600); }
void loop() {
  char key = pad.getKey();
  if (key) Serial.print(key);
}`,
        { D2: 'com', D3: 'k1', D4: 'k2', D5: 'k3', D6: 'k4' },
      ),
      {
        id: 'kp',
        definition: keypad1x4,
        pins: { com: 'com', k1: 'k1', k2: 'k2', k3: 'k3', k4: 'k4' },
      },
    ]);
    r.at(0.03);
    r.set('kp', 'key3', true);
    r.at(0.06);
    r.set('kp', 'key3', false);
    r.at(0.09);
    r.set('kp', 'key1', true);
    expect(r.at(0.12)).toBe('31');
  });
});

describe('the KY-040-style rotary encoder (#242)', () => {
  const ENCODER_PINS = { clk: 'd2', dt: 'd3', sw: 'd4', vcc: '5v', gnd: '0' };

  it('each click is a full quadrature cycle; the Encoder library counts four a click, signed', () => {
    const r = run([
      nano(
        `#include <Encoder.h>
Encoder knob(2, 3);
long shown = 0;
void setup() { Serial.begin(9600); }
void loop() {
  long now = knob.read();
  if (now != shown) {
    shown = now;
    Serial.println(now);
  }
}`,
        { D2: 'd2', D3: 'd3', D4: 'd4' },
      ),
      { id: 'enc', definition: rotaryEncoder, pins: ENCODER_PINS },
    ]);
    r.at(0.01);
    r.set('enc', 'turn', 36);
    const cw = r.at(0.05).trim().split(/\r?\n/);
    expect(cw.at(-1)).toBe('8');
    // Printing at 9600 baud may let a count go by unprinted, but it only ever rises.
    const counts = cw.map(Number);
    expect(counts).toEqual([...counts].sort((a, b) => a - b));
    expect(counts.length).toBeGreaterThanOrEqual(6);
    r.set('enc', 'turn', 18);
    expect(r.at(0.1).trim().split(/\r?\n/).at(-1)).toBe('4');
    expect(r.sim.blockReport('enc/encoder')?.clicks).toBe(1);
  });

  it("gpiozero's RotaryEncoder on the Pi-style computer counts steps both ways", () => {
    const grounds = Object.fromEntries(
      ['GND', 'GND_2', 'GND_3', 'GND_4', 'GND_5', 'GND_6', 'GND_7', 'GND_8'].map((g) => [g, '0']),
    );
    const r = run([
      {
        id: 'pi',
        definition: piBoard,
        pins: { ...grounds, '3V3': 'p3', GPIO17: 'a', GPIO18: 'b' },
        program: `from gpiozero import RotaryEncoder
from time import sleep

# gpiozero counts up when "a" closes first: on this encoder DT leads clockwise.
knob = RotaryEncoder(a=18, b=17)
last = 0
while True:
    if knob.steps != last:
        last = knob.steps
        print(last)
    sleep(0.01)
`,
      },
      { id: 'enc', definition: rotaryEncoder, pins: { clk: 'a', dt: 'b', vcc: 'p3', gnd: '0' } },
    ]);
    r.at(PI_BOOT_TIME + 0.2);
    r.set('enc', 'turn', 54);
    expect(
      r
        .at(PI_BOOT_TIME + 0.4)
        .trim()
        .split(/\r?\n/)
        .at(-1),
    ).toBe('3');
    r.set('enc', 'turn', 18);
    expect(
      r
        .at(PI_BOOT_TIME + 0.6)
        .trim()
        .split(/\r?\n/)
        .at(-1),
    ).toBe('1');
  });

  it('a sample by attachInterrupt on CLK counts clicks, and SW reads LOW while pressed', () => {
    const r = run([
      nano(
        `volatile int count = 0;
void onClk() {
  // CLK rising: DT already HIGH means clockwise.
  if (digitalRead(3) == HIGH) count++;
  else count--;
}
void setup() {
  Serial.begin(9600);
  pinMode(2, INPUT);
  pinMode(3, INPUT);
  pinMode(4, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(2), onClk, RISING);
}
void loop() {
  delay(20);
  Serial.print(count);
  Serial.println(digitalRead(4) == LOW ? " pressed" : " up");
}`,
        { D2: 'd2', D3: 'd3', D4: 'd4' },
      ),
      { id: 'enc', definition: rotaryEncoder, pins: ENCODER_PINS },
    ]);
    r.at(0.01);
    r.set('enc', 'turn', 54);
    expect(r.at(0.05).trim().split(/\r?\n/).at(-1)).toBe('3 up');
    r.set('enc', 'turn', 0);
    r.set('enc', 'pressed', true);
    expect(r.at(0.1).trim().split(/\r?\n/).at(-1)).toBe('0 pressed');
  });

  it('RotaryIRQ on the Pico-style board counts clicks and wraps in its range', () => {
    const r = run([
      pico(
        `from rotary_irq_rp2 import RotaryIRQ
import time

r = RotaryIRQ(pin_num_clk=14, pin_num_dt=15, min_val=0, max_val=4, range_mode=RotaryIRQ.RANGE_WRAP)
last = r.value()
while True:
    v = r.value()
    if v != last:
        last = v
        print(v)
    time.sleep_ms(5)
`,
        { GP14: 'clk', GP15: 'dt' },
      ),
      {
        id: 'enc',
        definition: rotaryEncoder,
        pins: { clk: 'clk', dt: 'dt', vcc: '3v3', gnd: '0' },
      },
    ]);
    r.at(0.02);
    r.set('enc', 'turn', 18 * 6);
    const text = r.at(0.1).trim().split(/\r?\n/);
    expect(text.at(-1)).toBe('1');
    r.set('enc', 'turn', 18 * 4);
    expect(r.at(0.15).trim().split(/\r?\n/).at(-1)).toBe('4');
  });
});

describe('the joystick, the 5-way switch and the AD keypad (#242)', () => {
  it('the joystick reads mid-scale centred and follows the stick; the AD keypad tells its buttons apart', () => {
    const r = run([
      nano(
        `void setup() { Serial.begin(9600); pinMode(2, INPUT_PULLUP); }
void loop() {
  Serial.print(analogRead(A0));
  Serial.print(' ');
  Serial.print(analogRead(A1));
  Serial.print(' ');
  Serial.print(analogRead(A2));
  Serial.print(' ');
  Serial.println(digitalRead(2));
  delay(10);
}`,
        { A0: 'vrx', A1: 'vry', A2: 'ad', D2: 'up' },
      ),
      {
        id: 'joy',
        definition: joystickModule,
        pins: { gnd: '0', vcc: '5v', vrx: 'vrx', vry: 'vry' },
      },
      { id: 'ad', definition: adKeypad, pins: { out: 'ad', vcc: '5v', gnd: '0' } },
      { id: 'nav', definition: navSwitch, pins: { com: '0', up: 'up' } },
    ]);
    const last = () =>
      r
        .at(r.sim.time + 0.03)
        .trim()
        .split(/\r?\n/)
        .at(-1)!
        .split(' ');
    const [x0, y0, ad0, up0] = last().map(Number);
    expect(Math.abs(x0! - 511)).toBeLessThanOrEqual(2);
    expect(Math.abs(y0! - 511)).toBeLessThanOrEqual(2);
    expect(ad0).toBe(1023);
    expect(up0).toBe(1);
    r.set('joy', 'stickX', 100);
    r.set('joy', 'stickY', -50);
    r.set('nav', 'navUp', true);
    const [x1, y1, , up1] = last().map(Number);
    expect(x1).toBeGreaterThan(1015);
    expect(Math.abs(y1! - 256)).toBeLessThanOrEqual(3);
    expect(up1).toBe(0);
    // Each AD button its own reading: about 0, 145, 330, 505 and 740.
    const readings: number[] = [];
    for (const n of [1, 2, 3, 4, 5]) {
      r.set('ad', `button${n}`, true);
      readings.push(Number(last()[2]));
      r.set('ad', `button${n}`, false);
    }
    expect(readings[0]).toBeLessThan(5);
    for (const [i, expected] of [145, 330, 505, 740].entries())
      expect(Math.abs(readings[i + 1]! - expected)).toBeLessThan(12);
    // Two at once: the one nearest the start of the ladder wins.
    r.set('ad', 'button2', true);
    r.set('ad', 'button4', true);
    expect(Math.abs(Number(last()[2]) - 145)).toBeLessThan(12);
  });
});

describe('the MPR121-style touch board (#242)', () => {
  const TOUCH_PINS = { vcc: '3v3', gnd: '0', sda: 'sda', scl: 'scl', irq: 'irq' };
  const C_TOUCH = `#include <Wire.h>
#include <Adafruit_MPR121.h>
Adafruit_MPR121 cap = Adafruit_MPR121();
uint16_t lastTouched = 0;
void setup() {
  Serial.begin(9600);
  if (!cap.begin(0x5A)) {
    Serial.println("MPR121 not found");
    while (1) delay(10);
  }
  Serial.println("MPR121 found");
}
void loop() {
  uint16_t now = cap.touched();
  for (uint8_t i = 0; i < 12; i++) {
    if ((now & (1 << i)) && !(lastTouched & (1 << i))) {
      Serial.print(i);
      Serial.println(" touched");
    }
    if (!(now & (1 << i)) && (lastTouched & (1 << i))) {
      Serial.print(i);
      Serial.println(" released");
    }
  }
  lastTouched = now;
  delay(10);
}`;

  it('Adafruit_MPR121 finds the board and reports each pad touched and released; IRQ falls on a change', () => {
    const r = run([
      { ...nano(C_TOUCH, { A4: 'sda', A5: 'scl', '3V3': '3v3' }) },
      { id: 'touch', definition: touchKeypad, pins: TOUCH_PINS },
    ]);
    expect(r.at(0.05)).toBe('MPR121 found\r\n');
    r.set('touch', 'touch7', true);
    expect(r.at(0.1)).toContain('7 touched');
    r.set('touch', 'touch7', false);
    expect(r.at(0.15)).toContain('7 released');
    expect(r.sim.blockReport('touch/controller')?.running).toBe(true);
  });

  it('at the wrong address begin() fails, as on a real board', () => {
    const r = run([
      nano(C_TOUCH, { A4: 'sda', A5: 'scl', '3V3': '3v3' }),
      { id: 'touch', definition: touchKeypad, pins: TOUCH_PINS, settings: { address: '0x5B' } },
    ]);
    expect(r.at(0.05)).toBe('MPR121 not found\r\n');
  });

  it('runs on 3.3 V without a warning; 5 V or a reversed supply damages it', () => {
    const fault = (vcc: string, gnd: string) => {
      const sim = new Run(
        partsNetlist(
          [{ id: 'touch', definition: touchKeypad, pins: { vcc, gnd, sda: 'sda', scl: 'scl' } }],
          [V('v33', '3v3', '0', 3.3), V('v5', '5v', '0', 5)],
        ),
        { sampleInterval: 1e-3 },
      );
      sim.advance(0.01);
      return sim.faults.find((f) => f.components.includes('touch'));
    };
    expect(fault('3v3', '0')).toBeUndefined();
    expect(fault('5v', '0')).toMatchObject({ kind: 'overVoltage', severity: 'damage' });
    expect(fault('0', '3v3')).toMatchObject({
      kind: 'overVoltage',
      severity: 'damage',
      values: { reverse: true },
    });
  });

  it('the mpr121 Python driver on the Pico-style board reads touched pads', () => {
    const r = run([
      pico(
        `from machine import Pin, I2C
import mpr121
import time

i2c = I2C(0, sda=Pin(4), scl=Pin(5))
mpr = mpr121.MPR121(i2c, 0x5A)
while True:
    print(mpr.touched(), mpr.is_touched(3))
    time.sleep_ms(20)
`,
        { GP4: 'sda', GP5: 'scl' },
      ),
      { id: 'touch', definition: touchKeypad, pins: TOUCH_PINS },
    ]);
    expect(r.at(0.03).trim().split(/\r?\n/).at(-1)).toBe('0 False');
    r.set('touch', 'touch3', true);
    expect(r.at(0.08).trim().split(/\r?\n/).at(-1)).toBe('8 True');
  });

  it('on the Pi-style computer, MPR121() uses the board’s own I2C bus', () => {
    const r = run([
      {
        id: 'pi',
        definition: piBoard,
        pins: { ...PICO_GROUNDS, '3V3': '3v3', GPIO2: 'sda', GPIO3: 'scl' },
        program: `import mpr121
import time

mpr = mpr121.MPR121()
while True:
    print(mpr.touched(), mpr.is_touched(3))
    time.sleep(0.02)
`,
      },
      { id: 'touch', definition: touchKeypad, pins: TOUCH_PINS },
    ]);
    expect(
      r
        .at(PI_BOOT_TIME + 0.03)
        .trim()
        .split(/\r?\n/)
        .at(-1),
    ).toBe('0 False');
    r.set('touch', 'touch3', true);
    expect(
      r
        .at(PI_BOOT_TIME + 0.08)
        .trim()
        .split(/\r?\n/)
        .at(-1),
    ).toBe('8 True');
  });
});
