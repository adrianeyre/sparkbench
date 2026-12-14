/**
 * Templates for more passives (#274) and the Microcontroller chips (#269):
 * crystals and clocks, surge and inrush protection, resistor networks,
 * trimmer and tuning capacitors, windings and the reed relay, and the
 * ATmega328P and ATtiny85 on a breadboard, with C and Python samples.
 */
import type { PartSpec, TemplateSpec } from '../layout';
import { ceramic, diode, hex, ledWithResistor, part, res } from './parts';

const FIVE_VOLTS = { def: 'battery', settings: { voltage: 5 } } as const;
const NINE_VOLTS = { def: 'battery', settings: { voltage: 9 } } as const;

// ---- Programs ------------------------------------------------------------------

export const CHIP_BLINK_C = `// Blink an LED on D13 (chip Pin 19), as on an Uno.
void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  digitalWrite(13, HIGH);
  delay(250);
  digitalWrite(13, LOW);
  delay(250);
}
`;

export const CHIP_BLINK_PYTHON = `# Blink an LED on D13 (chip Pin 19), as on an Uno.
from machine import Pin
import time

led = Pin(13, Pin.OUT)
while True:
    led.toggle()
    time.sleep(0.25)
`;

/** Two LEDs taking turns: D13 (chip Pin 19) and D12 (chip Pin 18). */
export const CHIP_TURNS_C = `void setup() {
  pinMode(12, OUTPUT);
  pinMode(13, OUTPUT);
}

void loop() {
  digitalWrite(12, HIGH);
  digitalWrite(13, LOW);
  delay(200);
  digitalWrite(12, LOW);
  digitalWrite(13, HIGH);
  delay(200);
}
`;

export const TINY_BLINK_C = `// Blink an LED on Pin 0 (chip Pin 5).
void setup() {
  pinMode(0, OUTPUT);
}

void loop() {
  digitalWrite(0, HIGH);
  delay(250);
  digitalWrite(0, LOW);
  delay(250);
}
`;

export const TINY_BLINK_PYTHON = `# Blink an LED on Pin 0 (chip Pin 5).
from machine import Pin
import time

led = Pin(0, Pin.OUT)
while True:
    led.toggle()
    time.sleep(0.25)
`;

export const TINY_FADE_PYTHON = `# Fade an LED up and down with PWM on Pin 1 (chip Pin 6).
from machine import Pin, PWM
import time

led = PWM(Pin(1))
while True:
    for level in range(0, 65536, 8192):
        led.duty_u16(level)
        time.sleep(0.03)
    for level in range(65535, -1, -8192):
        led.duty_u16(level)
        time.sleep(0.03)
`;

export const TINY_FADE_C = `// Fade an LED up and down with PWM on Pin 1 (chip Pin 6).
void setup() {
  pinMode(1, OUTPUT);
}

void loop() {
  for (int level = 0; level < 256; level += 32) {
    analogWrite(1, level);
    delay(30);
  }
  for (int level = 255; level >= 0; level -= 32) {
    analogWrite(1, level);
    delay(30);
  }
}
`;

/** Clicks the reed relay on Pin 0 (chip Pin 5) on and off. */
export const TINY_RELAY_C = `// Switch the reed relay's coil on Pin 0 (chip Pin 5) on and off.
void setup() {
  pinMode(0, OUTPUT);
}

void loop() {
  digitalWrite(0, HIGH);
  delay(300);
  digitalWrite(0, LOW);
  delay(300);
}
`;

// ---- Building blocks ----------------------------------------------------------

interface ChipOptions {
  readonly clock?: 'internal' | 'crystal';
  readonly program: string;
  readonly programLanguage?: 'c' | 'python';
}

/** An ATmega328P with its Program, its power, AVCC and RESET pull-up, and `pins` added. */
export const atmega = (id: string, pins: Record<string, string>, o: ChipOptions): PartSpec[] => [
  {
    ...part(
      id,
      'atmega328p-chip',
      { '7': '+', '8': '-', '20': '+', '22': '-', '1': `${id}-reset`, ...pins },
      { clock: o.clock ?? 'internal' },
    ),
    program: o.program,
    ...(o.programLanguage && { programLanguage: o.programLanguage }),
  },
  res(`${id}-pull-up`, `${id}-reset`, '+', 10_000),
];

/** An ATtiny85 with its Program, its power and RESET pull-up, and `pins` added. */
export const attiny = (id: string, pins: Record<string, string>, o: ChipOptions): PartSpec[] => [
  {
    ...part(id, 'attiny85-chip', { '8': '+', '4': '-', '1': `${id}-reset`, ...pins }),
    program: o.program,
    ...(o.programLanguage && { programLanguage: o.programLanguage }),
  },
  res(`${id}-pull-up`, `${id}-reset`, '+', 10_000),
];

/** A crystal from `a` to `b` with a 22 pF load capacitor from each to −. */
export const loadedCrystal = (id: string, def: string, a: string, b: string): PartSpec[] => [
  part(id, def, { '1': a, '2': b }),
  ceramic(`${id}-c1`, a, '-', 22e-12),
  ceramic(`${id}-c2`, b, '-', 22e-12),
];

/** An RC oscillator from a 74HC14 Schmitt inverter: `cap`, from its input to −, sets its pitch with `r`. */
export const rcOscillator = (id: string, cap: PartSpec, r: number, out: string): PartSpec[] => [
  hex(id, 'schmitt-inverter', [[`${id}-a`, out]]),
  res(`${id}-r`, out, `${id}-a`, r),
  cap,
];

const topic = 'logic-and-digital';

export const PASSIVES_AND_CHIPS: TemplateSpec[] = [
  {
    id: 'pierce-watch-crystal',
    topic,
    title: 'Pierce crystal oscillator',
    summary:
      'A watch crystal across a 74HC04 inverter, with a feedback resistor and two load capacitors, rings at exactly 32,768 times a second.',
    run: 'Press **Run** and put the **Oscilloscope** on the second inverter’s output: a square wave at 32.768 kHz. Remove the 10 MΩ resistor and it stops: the Diagnosis panel says why.',
    supply: FIVE_VOLTS,
    parts: [
      part('inverter', 'not-gate', {
        '14': '+',
        '7': '-',
        '1': 'x-in',
        '2': 'x-out',
        '3': 'x-out',
        '4': 'clock',
      }),
      res('feedback', 'x-in', 'x-out', 10e6),
      ...loadedCrystal('crystal', 'watch-crystal', 'x-in', 'x-out'),
      ...ledWithResistor('clock-led', 'clock', '-', 'yellow', 1000),
    ],
  },
  {
    id: 'uno-on-a-breadboard',
    topic,
    title: 'An Uno on a breadboard',
    summary:
      'An ATmega328P chip with a 16 MHz crystal, its two capacitors and a RESET pull-up is all the Uno board really is.',
    run: 'Press **Run**: the LED on D13 (chip Pin 19) blinks. Select the chip to read its Program. Remove a 22 pF capacitor and it stops, as a real one would.',
    supply: FIVE_VOLTS,
    parts: [
      ...atmega(
        'chip',
        { '9': 'xtal1', '10': 'xtal2', '19': 'd13' },
        { clock: 'crystal', program: CHIP_BLINK_C },
      ),
      ...loadedCrystal('crystal', 'quartz-crystal', 'xtal1', 'xtal2'),
      ...ledWithResistor('led', 'd13', '-', 'green', 330),
    ],
  },
  {
    id: 'atmega-blink-python',
    topic,
    title: 'ATmega328P blink in Python',
    summary:
      'The ATmega328P on its internal 8 MHz clock needs no crystal. This one blinks an LED from a Python Program.',
    run: 'Press **Run**: the LED blinks. Select the chip to read its Python Program, or switch it to C.',
    supply: FIVE_VOLTS,
    parts: [
      ...atmega('chip', { '19': 'd13' }, { program: CHIP_BLINK_PYTHON, programLanguage: 'python' }),
      ...ledWithResistor('led', 'd13', '-', 'red', 330),
    ],
  },
  {
    id: 'resonator-clocked-chip',
    topic,
    title: 'Clocked by a resonator',
    summary:
      'A 3-pin ceramic resonator clocks an ATmega328P: its capacitors are built in, so its middle Pin just goes to GND.',
    run: 'Press **Run**: the two LEDs take turns. Select the chip and set **Clock** to **Internal 8 MHz**: it runs without the resonator too.',
    supply: FIVE_VOLTS,
    parts: [
      ...atmega(
        'chip',
        { '9': 'xtal1', '10': 'xtal2', '18': 'd12', '19': 'd13' },
        { clock: 'crystal', program: CHIP_TURNS_C },
      ),
      part('resonator', 'ceramic-resonator', { '1': 'xtal1', gnd: '-', '2': 'xtal2' }),
      ...ledWithResistor('led12', 'd12', '-', 'red', 330),
      ...ledWithResistor('led13', 'd13', '-', 'green', 330),
    ],
  },
  {
    id: 'oscillator-can-clock',
    topic,
    title: 'Clocked by an oscillator can',
    summary:
      'A crystal oscillator module gives a ready-made clock: its OUT goes to the ATmega328P’s XTAL1, and nothing else is needed.',
    run: 'Press **Run**: the LED blinks. Put the **Oscilloscope** on the can’s OUT Pin to see its clock.',
    supply: FIVE_VOLTS,
    parts: [
      ...atmega('chip', { '9': 'clock', '19': 'd13' }, { clock: 'crystal', program: CHIP_BLINK_C }),
      part('oscillator', 'crystal-oscillator', { '14': '+', '7': '-', '8': 'clock' }),
      ...ledWithResistor('led', 'd13', '-', 'green', 330),
    ],
  },
  {
    id: 'attiny85-blink',
    topic,
    title: 'ATtiny85 blink',
    summary:
      'The 8-pin ATtiny85 runs a Program on its own: power, a RESET pull-up and an LED are all it needs.',
    run: 'Press **Run**: the LED on Pin 0 (chip Pin 5) blinks. Select the chip to read its Program, in C or Python.',
    supply: FIVE_VOLTS,
    parts: [
      ...attiny('tiny', { '5': 'pb0' }, { program: TINY_BLINK_C }),
      ...ledWithResistor('led', 'pb0', '-', 'red', 330),
    ],
  },
  {
    id: 'attiny85-fade-python',
    topic,
    title: 'ATtiny85 fade in Python',
    summary: 'PWM on the ATtiny85’s Pin 1 fades an LED up and down, from a Python Program.',
    run: 'Press **Run**: the LED on Pin 1 (chip Pin 6) fades up and down. Only Pins 0, 1 and 4 can do PWM.',
    supply: FIVE_VOLTS,
    parts: [
      ...attiny('tiny', { '6': 'pb1' }, { program: TINY_FADE_PYTHON, programLanguage: 'python' }),
      ...ledWithResistor('led', 'pb1', '-', 'blue', 330),
    ],
  },
  {
    id: 'attiny85-reed-relay',
    topic,
    title: 'Chip-driven reed relay',
    summary:
      'An ATtiny85 Pin drives a reed relay’s coil directly; the relay’s contacts switch a separate LED on and off.',
    run: 'Press **Run**: the relay clicks on and off and the LED follows it. The chip’s Pin only powers the coil: the LED’s current goes through the contacts.',
    supply: FIVE_VOLTS,
    parts: [
      ...attiny('tiny', { '5': 'coil' }, { program: TINY_RELAY_C }),
      part('relay', 'reed-relay', { '1': 'coil', '8': '-', '4': '+', '5': 'switched' }),
      ...ledWithResistor('led', 'switched', '-', 'green', 470),
    ],
  },
  {
    id: 'surge-and-inrush',
    topic: 'power-supplies-and-batteries',
    title: 'Surge and inrush protection',
    summary:
      'An inrush thermistor eases a big capacitor’s charging current, while a varistor and a gas discharge tube stand guard across the line.',
    run: 'Press **Run** and select the thermistor: its current starts high and it warms up. Select the varistor and drag **Surge** up: it holds the line near 20 V instead of letting it soar.',
    supply: NINE_VOLTS,
    parts: [
      part('ntc', 'inrush-ntc', { '1': '+', '2': 'line' }),
      part('reservoir', 'capacitor', { positive: 'line', negative: '-' }, { capacitance: 1000e-6 }),
      part('mov', 'varistor', { '1': 'line', '2': '-' }),
      part('gdt', 'gas-discharge-tube', { '1': 'line', '2': '-' }),
      ...ledWithResistor('led', 'line', '-', 'green', 1000),
    ],
  },
  {
    id: 'resistor-network-bar',
    topic: 'resistors',
    title: 'Resistor network for LEDs',
    summary:
      'A DIP resistor network gives four LEDs their own resistors in one chip-sized part: each resistor runs straight across it.',
    run: 'Press **Run**: all four LEDs light. Select the network and change **Resistance**: they all dim or brighten together.',
    supply: FIVE_VOLTS,
    parts: [
      part('network', 'dip-resistor-network', {
        '1': 'l1',
        '2': 'l2',
        '3': 'l3',
        '4': 'l4',
        '5': '+',
        '6': '+',
        '7': '+',
        '8': '+',
        '9': '+',
        '10': '+',
        '11': '+',
        '12': '+',
        '13': '+',
        '14': '+',
        '15': '+',
        '16': '+',
      }),
      part('led1', 'led', { anode: 'l1', cathode: '-' }, { colour: 'red' }),
      part('led2', 'led', { anode: 'l2', cathode: '-' }, { colour: 'yellow' }),
      part('led3', 'led', { anode: 'l3', cathode: '-' }, { colour: 'green' }),
      part('led4', 'led', { anode: 'l4', cathode: '-' }, { colour: 'blue' }),
    ],
  },
  {
    id: 'resistor-array-pull-ups',
    topic: 'resistors',
    title: 'Bussed resistor array',
    summary:
      'A SIP resistor array has one common Pin: on +, its eight resistors feed four LEDs here, with no extra wiring.',
    run: 'Press **Run**: the four LEDs light through the array. Select it and change **Resistance** to see them all change together.',
    supply: FIVE_VOLTS,
    parts: [
      part(
        'array',
        'sip-resistor-array',
        {
          '1': '+',
          '2': 'a',
          '3': 'b',
          '4': 'c',
          '5': 'd',
          '6': '+',
          '7': '+',
          '8': '+',
          '9': '+',
        },
        { resistance: 1000 },
      ),
      part('led-a', 'led', { anode: 'a', cathode: '-' }, { colour: 'red' }),
      part('led-b', 'led', { anode: 'b', cathode: '-' }, { colour: 'yellow' }),
      part('led-c', 'led', { anode: 'c', cathode: '-' }, { colour: 'green' }),
      part('led-d', 'led', { anode: 'd', cathode: '-' }, { colour: 'blue' }),
    ],
  },
  {
    id: 'tuning-capacitor-tone',
    topic: 'sound-and-music',
    title: 'Tune a tone',
    summary:
      'A Schmitt inverter, a resistor and a tuning capacitor make a tone. Turn the capacitor to change the note.',
    run: 'Press **Run** to hear a tone. Select the tuning capacitor and change **Capacitance**. More gives a lower note.',
    supply: FIVE_VOLTS,
    parts: [
      ...rcOscillator(
        'osc',
        {
          ...part('tuner', 'tuning-capacitor', { '1': 'osc-a', '2': '-' }),
          rotations: [0, 90, 180, 270],
        },
        10e6,
        'tone',
      ),
      res('speaker-resistor', 'tone', 'spk', 470),
      part('speaker', 'speaker', { positive: 'spk', negative: '-' }),
    ],
  },
  {
    id: 'trimmer-capacitor-tone',
    topic: 'sound-and-music',
    title: 'Trim a whistle',
    summary:
      'A trimmer capacitor sets a high whistle from a Schmitt inverter oscillator. Real trimmers are set once with a screwdriver.',
    run: 'Press **Run** to hear the whistle. Select the trimmer and change **Capacitance** between 5 pF and 30 pF to trim its pitch.',
    supply: FIVE_VOLTS,
    parts: [
      ...rcOscillator(
        'osc',
        part('trimmer', 'trimmer-capacitor', { '1': 'osc-a', '2': '-' }),
        10e6,
        'tone',
      ),
      res('speaker-resistor', 'tone', 'spk', 470),
      part('speaker', 'speaker', { positive: 'spk', negative: '-' }),
    ],
  },
  {
    id: 'centre-tap-full-wave',
    topic: 'power-supplies-and-batteries',
    title: 'Full-wave from a centre tap',
    summary:
      'A centre-tapped transformer and just two diodes turn both halves of an AC wave the same way round.',
    run: 'Press **Run** and put the **Oscilloscope** across the capacitor: it stays charged, topped up twice every cycle. Take a diode out and it is topped up only once, so the ripple grows.',
    supply: {
      def: 'function-generator',
      settings: { waveform: 'sine', frequency: 50, amplitude: 8.5, offset: 0 },
    },
    parts: [
      part(
        'transformer',
        'centre-tap-transformer',
        { P1: '+', P2: '-', S1: 'half-a', CT: '-', S2: 'half-b' },
        { primaryVoltage: 6, secondaryVoltage: 6 },
      ),
      diode('diode-a', 'half-a', 'dc'),
      diode('diode-b', 'half-b', 'dc'),
      part('smoothing', 'capacitor', { positive: 'dc', negative: '-' }, { capacitance: 470e-6 }),
      ...ledWithResistor('led', 'dc', '-', 'green', 470),
    ],
  },
  {
    id: 'audio-transformer-speaker',
    topic: 'sound-and-music',
    title: 'Matching a speaker',
    summary:
      'An audio transformer turns a high voltage with a small current into the low voltage and big current a speaker needs.',
    run: 'Press **Run** to hear a 440 Hz tone. Select the speaker: its voltage is far lower than the generator’s, but its current is far higher.',
    supply: {
      def: 'function-generator',
      settings: { waveform: 'sine', frequency: 440, amplitude: 5, offset: 0 },
    },
    parts: [
      part('transformer', 'audio-output-transformer', {
        P1: '+',
        CT: 'tap',
        P2: '-',
        S1: 'spk',
        S2: 'spk-return',
      }),
      res('tap-load', 'tap', '-', 100e3),
      part('speaker', 'speaker', { positive: 'spk', negative: 'spk-return' }),
    ],
  },
  {
    id: 'common-mode-choke-lead',
    topic: 'circuit-laws',
    title: 'A choke on a lead',
    summary:
      'A common-mode choke on both wires of a supply lead: the LED’s current goes out on one winding and back on the other, so it passes freely.',
    run: 'Press **Run**: the LED lights as if the choke weren’t there. The current out and the current back make fields that cancel in its ring; only noise on both wires at once would be choked.',
    supply: FIVE_VOLTS,
    parts: [
      part('choke', 'common-mode-choke', { '1': '+', '2': 'out', '4': 'back', '3': '-' }),
      ...ledWithResistor('led', 'out', 'back', 'green', 330),
    ],
  },
];
