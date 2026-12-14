import { describe, expect, it } from 'vitest';
import { REPL_GREETING } from './python';
import {
  esp32Board,
  nodemcuBoard,
  unoBoard,
  type ComponentDefinition,
  megaBoard,
  microcontroller,
  picoBoard,
  PI_BOOT_TIME,
  piBoard,
  type VoltageSourceElement,
  type Waveform,
} from '../model';
import type { DigitalMessage } from './digital';
import { R } from './testing/elements';
import { partsNetlist, type Part } from './testing/parts';
import { TransientSimulation } from './transient';
import { waveformValue } from './waveform';

/**
 * Pin interrupts and timers on real boards (#225, ADR-0087): handlers run at
 * the solver's edges, on the Pins each board allows, in C and in Python.
 */

const serialText = (messages: readonly DigitalMessage[]) =>
  messages
    .map((m) => (m.type === 'serial' ? m.text : ''))
    .join('')
    // What the Program printed, not the REPL that starts once it ends (ADR-0083).
    .split(REPL_GREETING)[0]!;

const lines = (sim: TransientSimulation) =>
  serialText(sim.takeMessages().messages).trim().split(/\r?\n/);

const errors = (sim: TransientSimulation) =>
  sim.takeMessages().messages.filter((m) => m.type === 'error');

/** A square wave between 0 and `high` volts on Node `node`: rising at k/f, falling at (k + ½)/f. */
const square = (node: string, frequency: number, high: number): VoltageSourceElement => {
  const waveform: Waveform = { shape: 'square', frequency, amplitude: high / 2, offset: high / 2 };
  return {
    id: `V_${node}`,
    kind: 'voltageSource',
    nodes: [node, '0'],
    voltage: waveformValue(waveform, 0),
    waveform,
  };
};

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

describe('C attachInterrupt on the Nano-style board (#225)', () => {
  it('counts every rising edge of a 1 kHz square wave on pin 2, each at the edge’s time', () => {
    const sim = new TransientSimulation(
      partsNetlist(
        [
          nano(
            `volatile unsigned long count = 0;
volatile unsigned long first = 0;
void onRise() {
  if (count == 0) first = micros();
  count++;
}
void setup() {
  Serial.begin(9600);
  pinMode(2, INPUT);
  attachInterrupt(digitalPinToInterrupt(2), onRise, RISING);
}
void loop() {
  delay(100);
  Serial.println(count);
  Serial.println(first);
}
`,
            { D2: 'sq' },
          ),
        ],
        [square('sq', 1000, 5)],
      ),
      { sampleInterval: 1e-3 },
    );
    sim.advance(0.1005);
    expect(sim.result.status).toBe('ok');
    const [count, first] = lines(sim).map(Number);
    // Rising edges at 1, 2 … 100 ms (the one at 100 ms comes after the print).
    expect(count).toBeGreaterThanOrEqual(99);
    expect(count).toBeLessThanOrEqual(100);
    // The handler's first statement runs within a few µs of the edge at 1 ms.
    expect(first! - 1000).toBeGreaterThanOrEqual(0);
    expect(first! - 1000).toBeLessThanOrEqual(5);
  });

  it('FALLING and CHANGE count the right edges, and detachInterrupt stops them', () => {
    const sim = new TransientSimulation(
      partsNetlist(
        [
          nano(
            `volatile int falls = 0;
volatile int changes = 0;
void onFall() { falls++; }
void onChange() { changes++; }
void setup() {
  Serial.begin(9600);
  attachInterrupt(0, onFall, FALLING);
  attachInterrupt(1, onChange, CHANGE);
  delay(50);
  detachInterrupt(0);
  detachInterrupt(1);
  Serial.println(falls);
  Serial.println(changes);
  delay(50);
  Serial.println(falls);
  Serial.println(changes);
}
void loop() {}
`,
            { D2: 'sq', D3: 'sq' },
          ),
        ],
        [square('sq', 200, 5)],
      ),
      { sampleInterval: 1e-3 },
    );
    sim.advance(0.11);
    // 200 Hz while setup's delay(50) runs (to just after 50 ms): 10 falls (2.5, 7.5 … 47.5 ms)
    // and 20 changes (those and the rises at 5, 10 … 50 ms); none after the detach.
    expect(lines(sim).map(Number)).toEqual([10, 20, 10, 20]);
  });

  it('runs when the program changes the pin itself, and during a function called from loop()', () => {
    const sim = new TransientSimulation(
      partsNetlist([
        nano(`volatile int count = 0;
void onChange() { count++; }
void pulse() {
  digitalWrite(2, HIGH);
  delay(1);
  digitalWrite(2, LOW);
  delay(1);
}
void setup() {
  Serial.begin(9600);
  pinMode(2, OUTPUT);
  attachInterrupt(digitalPinToInterrupt(2), onChange, CHANGE);
  for (int i = 0; i < 5; i++) pulse();
  Serial.println(count);
}
void loop() {}
`),
      ]),
      { sampleInterval: 1e-3 },
    );
    sim.advance(0.02);
    expect(lines(sim)).toEqual(['10']);
  });

  it('pin 4 can’t interrupt on an ATmega328P: digitalPinToInterrupt says so', () => {
    const sim = new TransientSimulation(
      partsNetlist([
        nano(`void f() {}
void setup() { attachInterrupt(digitalPinToInterrupt(4), f, RISING); }
void loop() {}
`),
      ]),
      { sampleInterval: 1e-3 },
    );
    sim.advance(0.01);
    expect(errors(sim)).toMatchObject([
      { type: 'error', code: 'host', line: 2, data: { reason: 'noInterrupt', pin: 4 } },
    ]);
  });

  it('there is no interrupt 2 on an ATmega328P, and the mode must be one of the three', () => {
    const run = (setup: string) => {
      const sim = new TransientSimulation(
        partsNetlist([nano(`void f() {}\nvoid setup() { ${setup} }\nvoid loop() {}\n`)]),
        { sampleInterval: 1e-3 },
      );
      sim.advance(0.01);
      return errors(sim);
    };
    expect(run('attachInterrupt(2, f, RISING);')).toMatchObject([
      { data: { reason: 'interruptNumber', number: 2 } },
    ]);
    expect(run('attachInterrupt(0, f, LOW);')).toMatchObject([
      { data: { reason: 'interruptMode', mode: 0 } },
    ]);
  });

  /** `digitalPinToInterrupt` of each Pin on a board, or `error` where it stops the Program. */
  const interruptNumbers = (
    definition: ComponentDefinition,
    pins: readonly number[],
    port = 'Serial',
  ) =>
    pins.map((pin) => {
      const grounds = Object.fromEntries(
        definition.pins.filter((p) => /^GND/.test(p.id)).map((p) => [p.id, '0']),
      );
      const sim = new TransientSimulation(
        partsNetlist([
          {
            id: 'b',
            definition,
            pins: grounds,
            programLanguage: 'c',
            program: `void setup() {\n  ${port}.begin(9600);\n  ${port}.println(digitalPinToInterrupt(${pin}));\n}\nvoid loop() {}\n`,
          },
        ]),
        { sampleInterval: 1e-3 },
      );
      sim.advance(0.01);
      const messages = sim.takeMessages().messages;
      return messages.some((m) => m.type === 'error') ? 'error' : serialText(messages).trim();
    });

  it('each board allows the Pins its chip does, numbered as its Arduino core numbers them', () => {
    // INT0–INT5 on the Mega's 2, 3, 21, 20, 19, 18; nothing on 4.
    expect(interruptNumbers(megaBoard, [2, 3, 21, 18, 4])).toEqual(['0', '1', '2', '5', 'error']);
    // Any GPIO on an ESP32 (input-only ones too), numbered as itself.
    expect(interruptNumbers(esp32Board, [27, 34, 4])).toEqual(['27', '34', '4']);
    // Every ESP8266 GPIO but 16, and not the ADC.
    expect(interruptNumbers(nodemcuBoard, [5, 16, 17])).toEqual(['5', 'error', 'error']);
    // Any RP2040 GPIO.
    expect(interruptNumbers(picoBoard, [0, 15, 28, 29])).toEqual(['0', '15', '28', 'error']);
    expect(interruptNumbers(unoBoard, [2, 3, 13])).toEqual(['0', '1', 'error']);
  });
});

describe('MicroPython interrupts and timers on the Pico-style board (#225)', () => {
  it('Pin.irq counts the rising edges, and the handler sees the edge’s time', () => {
    const program = `from machine import Pin
import time

count = 0
first = 0

def on_rise(pin):
    global count, first
    if count == 0:
        first = time.ticks_us()
    count += 1

p = Pin(15, Pin.IN)
p.irq(handler=on_rise, trigger=Pin.IRQ_RISING)
time.sleep(0.1)
print(count)
print(first)
`;
    const sim = new TransientSimulation(
      partsNetlist([pico(program, { GP15: 'sq' })], [square('sq', 1000, 3.3)]),
      { sampleInterval: 1e-3 },
    );
    sim.advance(0.11);
    const [count, first] = lines(sim).map(Number);
    expect(count).toBeGreaterThanOrEqual(99);
    expect(count).toBeLessThanOrEqual(100);
    expect(first! - 1000).toBeGreaterThanOrEqual(0);
    expect(first! - 1000).toBeLessThanOrEqual(5);
  });

  it('IRQ_RISING | IRQ_FALLING sees both edges; irq(None) stops it', () => {
    const program = `from machine import Pin
import time

edges = 0
def on_edge(pin):
    global edges
    edges += 1

p = Pin(15, Pin.IN)
p.irq(on_edge, Pin.IRQ_RISING | Pin.IRQ_FALLING)
time.sleep(0.05)
p.irq(None)
print(edges)
time.sleep(0.05)
print(edges)
`;
    const sim = new TransientSimulation(
      partsNetlist([pico(program, { GP15: 'sq' })], [square('sq', 200, 3.3)]),
      { sampleInterval: 1e-3 },
    );
    sim.advance(0.11);
    // 200 Hz: an edge every 2.5 ms, at 2.5 … 50 ms before the sleep ends just after 50 ms.
    expect(lines(sim).map(Number)).toEqual([20, 20]);
  });

  it('a periodic Timer blinks the LED by itself, even after the Program’s last line', () => {
    const program = `from machine import Pin, Timer

led = Pin(25, Pin.OUT)

def blink(timer):
    led.toggle()

t = Timer()
t.init(mode=Timer.PERIODIC, freq=10, callback=blink)
`;
    const sim = new TransientSimulation(partsNetlist([pico(program)]), { sampleInterval: 0.005 });
    const samples = sim.advance(1.02);
    const lit = samples.map((s) => Math.abs(s.elements['pico/ledL']?.current ?? 0) > 1e-3);
    const rises: number[] = [];
    for (let i = 1; i < lit.length; i++) if (lit[i] && !lit[i - 1]) rises.push(samples[i]!.time);
    // Toggled at 0.1, 0.2 … : lit from 0.1, 0.3, 0.5, 0.7, 0.9.
    expect(rises).toHaveLength(5);
    expect(rises[0]).toBeCloseTo(0.1, 2);
    for (let i = 1; i < rises.length; i++) expect(rises[i]! - rises[i - 1]!).toBeCloseTo(0.2, 2);
  });

  it('a ONE_SHOT timer fires once at its period (ms); deinit stops a periodic one', () => {
    const program = `from machine import Timer
import time

ticks = []
def once(t):
    ticks.append(time.ticks_ms())

shots = 0
def every(t):
    global shots
    shots += 1

Timer(mode=Timer.ONE_SHOT, period=30, callback=once)
p = Timer()
p.init(period=10, callback=every)
time.sleep(0.055)
p.deinit()
time.sleep(0.05)
print(ticks)
print(shots)
`;
    const sim = new TransientSimulation(partsNetlist([pico(program)]), { sampleInterval: 1e-3 });
    sim.advance(0.12);
    expect(lines(sim)).toEqual(['[30]', '5']);
  });

  it('micropython.schedule runs its function soon, between statements', () => {
    const program = `import micropython
import time

log = []
def later(x):
    log.append(x)

micropython.schedule(later, 7)
log.append(1)
time.sleep(0.01)
print(log)
`;
    const sim = new TransientSimulation(partsNetlist([pico(program)]), { sampleInterval: 1e-3 });
    sim.advance(0.02);
    expect(lines(sim)).toEqual(['[1, 7]']);
  });

  it('an exception a handler doesn’t catch stops the Program, and the main code’s try can’t catch it', () => {
    const program = `from machine import Pin
import time

def bad(pin):
    raise ValueError('oops')

Pin(15, Pin.IN).irq(bad, Pin.IRQ_RISING)
try:
    time.sleep(0.1)
except ValueError:
    print('caught')
`;
    const sim = new TransientSimulation(
      partsNetlist([pico(program, { GP15: 'sq' })], [square('sq', 100, 3.3)]),
      { sampleInterval: 1e-3 },
    );
    sim.advance(0.05);
    const messages = sim.takeMessages().messages;
    expect(serialText(messages)).toBe('');
    expect(messages.filter((m) => m.type === 'error')).toMatchObject([
      { code: 'pyRaise', line: 5, data: { type: 'ValueError' } },
    ]);
  });
});

describe('gpiozero callbacks on the Pi-style board (#225)', () => {
  it('when_pressed and when_released run at each press and release of a Button', () => {
    const program = `from gpiozero import Button
import time

presses = 0
releases = 0
def pressed():
    global presses
    presses += 1

def released(button):
    global releases
    releases += 1

b = Button(2)
b.when_pressed = pressed
b.when_released = released
time.sleep(0.1)
print(presses, releases)
`;
    const grounds = Object.fromEntries(
      ['GND', 'GND_2', 'GND_3', 'GND_4', 'GND_5', 'GND_6', 'GND_7', 'GND_8'].map((g) => [g, '0']),
    );
    // A square wave of period 22 ms through a resistor: low (pressed, pulled up) half the time.
    const sim = new TransientSimulation(
      partsNetlist(
        [{ id: 'pi', definition: piBoard, pins: { ...grounds, GPIO2: 'g2' }, program }],
        [square('sq', 1 / 0.022, 3.3), R('Rs', 'sq', 'g2', 100)],
      ),
      { sampleInterval: 1e-3 },
    );
    sim.advance(PI_BOOT_TIME + 0.11);
    // In the 0.1 s after boot: falls (presses) at 1.507, 1.529, 1.551, 1.573 and 1.595 s,
    // rises (releases) at 1.518, 1.540, 1.562 and 1.584 s.
    const [presses, releases] = lines(sim)[0]!.split(' ').map(Number);
    expect(presses).toBe(5);
    expect(releases).toBe(4);
  });

  it('when_activated and when_deactivated run at each press and release, as when_pressed does', () => {
    const program = `from gpiozero import Button
import time

on = 0
off = 0
def activated():
    global on
    on += 1

def deactivated(button):
    global off
    off += 1

b = Button(2)
b.when_activated = activated
b.when_deactivated = deactivated
time.sleep(0.1)
print(on, off, b.when_pressed == activated, b.when_released == deactivated)
`;
    const grounds = Object.fromEntries(
      ['GND', 'GND_2', 'GND_3', 'GND_4', 'GND_5', 'GND_6', 'GND_7', 'GND_8'].map((g) => [g, '0']),
    );
    // The same square wave as above: low (active, pulled up) half of each 22 ms.
    const sim = new TransientSimulation(
      partsNetlist(
        [{ id: 'pi', definition: piBoard, pins: { ...grounds, GPIO2: 'g2' }, program }],
        [square('sq', 1 / 0.022, 3.3), R('Rs', 'sq', 'g2', 100)],
      ),
      { sampleInterval: 1e-3 },
    );
    sim.advance(PI_BOOT_TIME + 0.11);
    expect(lines(sim)[0]).toBe('5 4 True True');
  });
});
