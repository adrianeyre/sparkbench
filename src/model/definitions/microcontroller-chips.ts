import {
  BOARD_DRIVER_RESISTANCE,
  BOARD_PIN_MAX_CURRENT,
  BOARD_PIN_RESISTANCE,
  BOARD_PULLUP_RESISTANCE,
  driverNode,
  pinResistor,
} from './board-builder';
import { dipPins } from './logic-sensors';
import { ATMEGA328P_PROFILE, MCU_PWM_FREQUENCY, MCU_PWM_FREQUENCY_FAST } from './microcontroller';
import type { LibrarySchematic } from './library';
import type {
  BoardIoPin,
  BoardProfile,
  ChipProfile,
  ComponentDefinition,
  DigitalBlockPrimitive,
  PrimitiveDefinition,
  RatedChannel,
} from './types';
import { CHIP_CLOCKS } from './types';

/**
 * Microcontroller chips (#269, ADR-0098): the bare ATmega328P and ATtiny85,
 * bought on their own and built onto a breadboard. Each carries its own
 * Program, edited as a Microcontroller board's is, and runs on the same
 * interpreter through the same `microcontroller` block, with a board profile
 * (ADR-0065) so the C and Python libraries, the datasheet and the Diagnoses
 * read it as they read a board's.
 *
 * Unlike a board it has no regulator, USB or reset circuit:
 *
 * - The block is powered by whatever is wired to VCC and GND. It has no
 *   supply of its own, so with nothing there it never starts.
 * - RESET is pulled up inside by about 40 kΩ. Held LOW the chip stops with
 *   every Pin floating; let go, it starts again from the top.
 * - The clock Setting is `internal` (8 MHz) or `crystal`. With `crystal`,
 *   it runs only with a crystal and its load capacitors (or a resonator, or
 *   an oscillator module) on XTAL1 and XTAL2; the netlist works that out
 *   (`netlist/clocks.ts`) and tells the block (`clockStopped`).
 * - Every I/O Pin is built as a board's is: a 1 Ω driver and a 24 Ω Pin
 *   resistor, the rated channel (40 mA), and an over-voltage rating.
 *
 * Pins are the datasheet's, numbered round the DIP package; a Program uses
 * the Arduino core's numbers (D0–D13 and A0–A5 on the ATmega328P, 0–4 on the
 * ATtiny85 as in the common ATtiny core).
 */

/** The internal pull-up on RESET (Ω): the datasheet's 30–60 kΩ. */
export const CHIP_RESET_PULLUP = 40_000;
/** The oscillator amplifier's bias resistor across XTAL1 and XTAL2 (Ω). */
const CHIP_XTAL_BIAS = 1e6;
/** What the chip draws while running (Ω from VCC to GND): about 5 mA at 5 V. */
const CHIP_CORE_LOAD = 1000;
/** Most voltage on VCC without damage (V): the datasheets' absolute maximum is 6 V. */
export const CHIP_MAX_SUPPLY = 6;

/** The crystals a chip's oscillator runs with (Hz): the full-swing crystal oscillator's range. */
const CRYSTAL_RANGE = { min: 0.4e6, max: 20e6 } as const;

/** MicroPython's core modules, for the chips' Python Programs (ADR-0061). */
export const CHIP_PYTHON_MODULES = ['machine', 'time', 'math', 'micropython'] as const;

interface ChipSpec {
  readonly id: string;
  readonly key: string;
  readonly label: string;
  /** Datasheet labels, Pin 1 first. */
  readonly labels: readonly string[];
  readonly profile: BoardProfile & { readonly bareChip: ChipProfile };
  /** Ground Pins joined inside the chip, besides `bareChip.gnd`. */
  readonly otherGrounds?: readonly string[];
  /** Pins that only take a little current (AREF): loaded lightly so they never float. */
  readonly passive?: readonly string[];
  readonly program: NonNullable<ComponentDefinition['program']>;
}

/** Builds a Microcontroller chip's definition. */
function defineChip(spec: ChipSpec): ComponentDefinition {
  const { profile } = spec;
  const chip = profile.bareChip;
  const io = profile.io.map((p) => p.pin);
  const labelOf = (pin: string) => spec.labels[Number(pin) - 1] ?? pin;
  // Unused I/O Pins, the crystal's Pins and AREF may be left unconnected; the supplies and RESET may not.
  const required = new Set([chip.vcc, chip.gnd, chip.reset, ...(chip.avcc ? [chip.avcc] : [])]);
  const optional = new Set(
    spec.labels.map((_, i) => i + 1).filter((n) => !required.has(String(n))),
  );
  const block: DigitalBlockPrimitive = {
    id: 'mcu',
    kind: 'digitalBlock',
    logic: 'microcontroller',
    inputs: {
      ...Object.fromEntries(io.map((pin) => [pin, { terminal: pin }])),
      RESET: { terminal: chip.reset },
    },
    outputs: Object.fromEntries(io.map((pin) => [pin, { terminal: driverNode(pin) }])),
    power: { vcc: chip.vcc, gnd: chip.gnd },
    propagationDelay: 125e-9,
    outputResistance: BOARD_DRIVER_RESISTANCE,
    params: {
      pullupResistance: BOARD_PULLUP_RESISTANCE,
      pwmFrequency: profile.pwmFrequency,
      ...(profile.fastPwm && { pwmFrequencyFast: profile.fastPwm.frequency }),
      inputThreshold: (profile.inputThreshold.low + profile.inputThreshold.high) / 2,
      inputHysteresis: (profile.inputThreshold.high - profile.inputThreshold.low) / 2,
    },
  };
  const electrical: PrimitiveDefinition[] = [
    block,
    ...io.map((pin): PrimitiveDefinition => ({
      id: pinResistor(pin),
      kind: 'resistor',
      terminals: [driverNode(pin), pin],
      resistance: BOARD_PIN_RESISTANCE,
    })),
    {
      id: 'resetPullup',
      kind: 'resistor',
      terminals: [chip.reset, chip.vcc],
      resistance: CHIP_RESET_PULLUP,
    },
    { id: 'core', kind: 'resistor', terminals: [chip.vcc, chip.gnd], resistance: CHIP_CORE_LOAD },
    // Crystal Pins that are only crystal Pins (the ATmega328P's): the oscillator's bias
    // resistor across them, and a leak so they never float. The ATtiny85's are I/O Pins too.
    ...(io.includes(chip.xtal1)
      ? []
      : [
          {
            id: 'xtalBias',
            kind: 'resistor',
            terminals: [chip.xtal1, chip.xtal2],
            resistance: CHIP_XTAL_BIAS,
          } satisfies PrimitiveDefinition,
        ]),
    ...[chip.xtal1, chip.xtal2]
      .filter((pin) => !io.includes(pin))
      .map((pin, i): PrimitiveDefinition => ({
        id: `xtalLeak${i + 1}`,
        kind: 'resistor',
        terminals: [pin, chip.gnd],
        resistance: 100e6,
      })),
    ...(chip.avcc
      ? [
          {
            id: 'adcSupply',
            kind: 'resistor',
            terminals: [chip.avcc, chip.gnd],
            resistance: 100e3,
          } satisfies PrimitiveDefinition,
        ]
      : []),
    ...(spec.passive ?? []).map((pin): PrimitiveDefinition => ({
      id: `load${pin}`,
      kind: 'resistor',
      terminals: [pin, chip.gnd],
      resistance: 1e6,
    })),
  ];
  const ratedChannels: RatedChannel[] = io.map((pin) => ({
    primitive: pinResistor(pin),
    nameKey: `channel.pin.named:${labelOf(pin)}`,
  }));
  const grounds = [chip.gnd, ...(spec.otherGrounds ?? [])];
  return {
    id: spec.id,
    nameKey: `component.${spec.key}.name`,
    descriptionKey: `component.${spec.key}.description`,
    category: 'microcontroller',
    group: 'microcontrollers',
    geometry: { kind: 'dip', params: { pins: spec.labels.length, label: spec.label } },
    pins: dipPins(spec.labels, optional),
    settings: { clock: { type: 'enum', options: CHIP_CLOCKS, default: 'internal' } },
    electrical,
    ratings: {
      maxCurrent: BOARD_PIN_MAX_CURRENT,
      ratedChannels,
      whenDamaged: 'open',
      supplies: [
        {
          pin: chip.vcc,
          reference: chip.gnd,
          max: CHIP_MAX_SUPPLY,
          maxReverse: 0.5,
          nameKey: 'channel.supply',
        },
      ],
    },
    ...(grounds.length > 1 && { internalShorts: [grounds] }),
    referencePin: chip.gnd,
    program: spec.program,
    board: profile,
  };
}

// ---------------------------------------------------------------------------
// ATmega328P (DIP-28): the Uno's chip
// ---------------------------------------------------------------------------

/** The ATmega328P's Pins 1–28, as its datasheet labels them. */
export const ATMEGA328P_LABELS = [
  'RESET',
  'PD0',
  'PD1',
  'PD2',
  'PD3',
  'PD4',
  'VCC',
  'GND',
  'XTAL1',
  'XTAL2',
  'PD5',
  'PD6',
  'PD7',
  'PB0',
  'PB1',
  'PB2',
  'PB3',
  'PB4',
  'PB5',
  'AVCC',
  'AREF',
  'GND',
  'PC0',
  'PC1',
  'PC2',
  'PC3',
  'PC4',
  'PC5',
] as const;

/** Arduino pin number → DIP Pin: D0–D13 then A0–A5 (14–19). */
export const ATMEGA328P_DIP_PINS: readonly string[] = [
  '2', '3', '4', '5', '6', '11', '12', '13', '14', '15', '16', '17', '18', '19',
  '23', '24', '25', '26', '27', '28',
]; // prettier-ignore

const ATMEGA328P_CHIP_IO: readonly BoardIoPin[] = ATMEGA328P_PROFILE.io.map((io) => ({
  ...io,
  pin: ATMEGA328P_DIP_PINS[io.number]!,
}));

export const ATMEGA328P_CHIP_PROFILE: BoardProfile & { readonly bareChip: ChipProfile } = {
  ...ATMEGA328P_PROFILE,
  io: ATMEGA328P_CHIP_IO,
  pwmFrequency: MCU_PWM_FREQUENCY,
  fastPwm: { pins: [5, 6], frequency: MCU_PWM_FREQUENCY_FAST },
  uarts: [{ port: 'Serial', tx: '3', rx: '2' }],
  i2c: { sda: '27', scl: '28' },
  spi: [{ port: 'SPI', sck: '19', mosi: '17', miso: '18', cs: '16' }],
  languages: ['c', 'python'],
  pythonModules: CHIP_PYTHON_MODULES,
  bareChip: {
    vcc: '7',
    gnd: '8',
    avcc: '20',
    reset: '1',
    xtal1: '9',
    xtal2: '10',
    internalHz: 8e6,
    crystalHz: CRYSTAL_RANGE,
  },
};

/** The ATmega328P's first Program: blink an LED on D13 (Pin 19), as on an Uno. */
export const ATMEGA328P_DEFAULT_PROGRAM = `// An LED on D13 (Pin 19, PB5) through a resistor to GND.
void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  digitalWrite(13, HIGH);
  delay(500);
  digitalWrite(13, LOW);
  delay(500);
}
`;

export const ATMEGA328P_DEFAULT_PYTHON = `from machine import Pin
import time

# An LED on D13 (Pin 19, PB5) through a resistor to GND.
led = Pin(13, Pin.OUT)

while True:
    led.toggle()
    time.sleep(0.5)
`;

export const atmega328pChip: ComponentDefinition = defineChip({
  id: 'atmega328p-chip',
  key: 'atmega328pChip',
  label: 'ATMEGA328P-PU',
  labels: ATMEGA328P_LABELS,
  profile: ATMEGA328P_CHIP_PROFILE,
  otherGrounds: ['22'],
  passive: ['21'],
  program: {
    default: ATMEGA328P_DEFAULT_PROGRAM,
    defaults: { python: ATMEGA328P_DEFAULT_PYTHON },
  },
});

// ---------------------------------------------------------------------------
// ATtiny85 (DIP-8)
// ---------------------------------------------------------------------------

/** The ATtiny85's Pins 1–8, as its datasheet labels them. */
export const ATTINY85_LABELS = ['PB5', 'PB3', 'PB4', 'GND', 'PB0', 'PB1', 'PB2', 'VCC'] as const;

/**
 * Its I/O Pins as the ATtiny core numbers them (PB0–PB4 are 0–4): PWM on 0, 1
 * and 4, the ADC on 2 (ADC1), 3 (ADC3) and 4 (ADC2). PB5 is RESET.
 */
export const ATTINY85_IO: readonly BoardIoPin[] = [
  { pin: '5', number: 0, pwm: true },
  { pin: '6', number: 1, pwm: true },
  { pin: '7', number: 2, adc: 1 },
  { pin: '2', number: 3, adc: 3 },
  { pin: '3', number: 4, adc: 2, pwm: true },
];

/** Timer 0 at 8 MHz ÷ 64 ÷ 256 (Hz). */
const ATTINY85_PWM_FREQUENCY = 488.28;

export const ATTINY85_PROFILE: BoardProfile & { readonly bareChip: ChipProfile } = {
  kind: 'microcontroller',
  chip: 'ATtiny85',
  clockMHz: 8,
  flashKB: 8,
  ramKB: 0.5,
  logicVoltage: 5,
  inputThreshold: { low: 0.4, high: 0.6 },
  adcBits: 10,
  io: ATTINY85_IO,
  // analogRead(A1) reads PB2, A2 PB4 and A3 PB3, as in the ATtiny core.
  constants: { A1: 2, A2: 4, A3: 3 },
  // No LED of its own.
  ledBuiltin: -1,
  pwmFrequency: ATTINY85_PWM_FREQUENCY,
  // No hardware UART: its Serial is software, not simulated.
  uarts: [],
  // INT0 is on PB2.
  interruptPins: [2],
  interruptsByNumber: true,
  // I2C through its USI (SDA on PB0, SCL on PB2), with the TinyWireM library.
  i2c: { sda: '5', scl: '7' },
  spi: [],
  libraries: ['TinyWireM'],
  lacksHeaders: ['Wire', 'SPI'],
  languages: ['c', 'python'],
  pythonModules: CHIP_PYTHON_MODULES,
  wifi: false,
  bluetooth: false,
  bareChip: {
    vcc: '8',
    gnd: '4',
    reset: '1',
    xtal1: '2',
    xtal2: '3',
    internalHz: 8e6,
    crystalHz: CRYSTAL_RANGE,
  },
};

export const ATTINY85_DEFAULT_PROGRAM = `// An LED on pin 0 (Pin 5, PB0) through a resistor to GND.
void setup() {
  pinMode(0, OUTPUT);
}

void loop() {
  digitalWrite(0, HIGH);
  delay(500);
  digitalWrite(0, LOW);
  delay(500);
}
`;

export const ATTINY85_DEFAULT_PYTHON = `from machine import Pin
import time

# An LED on pin 0 (Pin 5, PB0) through a resistor to GND.
led = Pin(0, Pin.OUT)

while True:
    led.toggle()
    time.sleep(0.5)
`;

export const attiny85Chip: ComponentDefinition = defineChip({
  id: 'attiny85-chip',
  key: 'attiny85Chip',
  label: 'ATTINY85-20PU',
  labels: ATTINY85_LABELS,
  profile: ATTINY85_PROFILE,
  program: { default: ATTINY85_DEFAULT_PROGRAM, defaults: { python: ATTINY85_DEFAULT_PYTHON } },
});

export const microcontrollerChipComponents: readonly ComponentDefinition[] = [
  atmega328pChip,
  attiny85Chip,
];

/** How each chip is drawn on the schematic: a DIP block named by its part number. */
export const CHIP_SCHEMATIC: Readonly<Record<string, LibrarySchematic>> = {
  'atmega328p-chip': { block: { name: 'ATmega328P', dip: true }, prefix: 'U' },
  'attiny85-chip': { block: { name: 'ATtiny85', dip: true }, prefix: 'U' },
};
