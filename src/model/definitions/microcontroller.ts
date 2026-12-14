import {
  BOARD_DRIVER_RESISTANCE,
  BOARD_PIN_MAX_CURRENT,
  BOARD_PIN_RESISTANCE,
  BOARD_PULLUP_RESISTANCE,
  defineBoard,
} from './board-builder';
import { box, feature, headerBoxes, p } from './board-features';
import type { BoardIoPin, BoardProfile, ComponentDefinition } from './types';

export { pinResistor } from './board-builder';

/**
 * The Nano-style board (ATmega328P), a generic, unbranded Microcontroller
 * board (PRD WB-2, SIM-9, #99, ADR-0039, ADR-0065). Its definition id stays
 * `microcontroller` so every save, share link and Mission still opens (#165).
 * It plugs straight into a breadboard across the centre gap: two rows of 15
 * header Pins, 6 Holes apart.
 *
 *   near row (z = 0):  D13 3V3 AREF A0 A1 A2 A3 A4 A5 A6 A7 5V RST GND VIN
 *   far row  (z = −6): D12 D11 D10  D9 D8 D7 D6 D5 D4 D3 D2 GND RST D0  D1
 *
 * Electrically it is built like every board (see `board-builder.ts`): 5V and
 * 3V3 supplies, a 25 Ω output per I/O Pin (more than 40 mA is an over-current
 * Fault naming the Pin), the on-board LED "L" on D13 and a power LED.
 */

/** Digital Pins D0–D13 and analog Pins A0–A5 (also digital Pins 14–19 in a program). */
export const MCU_DIGITAL_PINS = Array.from({ length: 14 }, (_, i) => `D${i}`);
export const MCU_ANALOG_PINS = Array.from({ length: 6 }, (_, i) => `A${i}`);
/** Every Pin a program can use, by Arduino pin number (0–19). */
export const MCU_IO_PINS: readonly string[] = [...MCU_DIGITAL_PINS, ...MCU_ANALOG_PINS];
/** Pins with hardware PWM for `analogWrite`, as on an Uno. */
export const MCU_PWM_PINS: readonly number[] = [3, 5, 6, 9, 10, 11];
/** PWM frequencies (Hz): pins 5 and 6 run from timer 0 at about 980 Hz, the rest at about 490 Hz. */
export const MCU_PWM_FREQUENCY = 490.2;
export const MCU_PWM_FREQUENCY_FAST = 976.56;
/** Absolute maximum current out of or into one I/O Pin (A). */
export const MCU_PIN_MAX_CURRENT = BOARD_PIN_MAX_CURRENT;
/** Total output resistance of an I/O Pin (Ω): the 1 Ω driver plus the 24 Ω Pin resistor. */
export const MCU_DRIVER_RESISTANCE = BOARD_DRIVER_RESISTANCE;
export const MCU_PIN_RESISTANCE = BOARD_PIN_RESISTANCE;
/** The internal pull-up for INPUT_PULLUP (Ω). */
export const MCU_PULLUP_RESISTANCE = BOARD_PULLUP_RESISTANCE;

/** The program a new Board starts with: blink the on-board LED once a second. */
export const DEFAULT_PROGRAM = `void setup() {
  pinMode(LED_BUILTIN, OUTPUT);
}

void loop() {
  digitalWrite(LED_BUILTIN, HIGH);
  delay(1000);
  digitalWrite(LED_BUILTIN, LOW);
  delay(1000);
}
`;

/** #279: the real Nano's pinout, AREF, A6, A7 and both RST Pins included. */
const NEAR: readonly (string | null)[] = [
  'D13',
  '3V3',
  'AREF',
  'A0',
  'A1',
  'A2',
  'A3',
  'A4',
  'A5',
  'A6',
  'A7',
  '5V',
  'RST',
  'GND',
  'VIN',
];
const FAR: readonly (string | null)[] = [
  'D12',
  'D11',
  'D10',
  'D9',
  'D8',
  'D7',
  'D6',
  'D5',
  'D4',
  'D3',
  'D2',
  'GND2',
  'RST_2',
  'D0',
  'D1',
];
/** Holes between the two header rows. */
export const MCU_ROW_SPACING = 6;
export const MCU_COLUMNS = NEAR.length;

/** The ATmega328P boards' I/O Pins: D0–D13 are 0–13 and A0–A5 are 14–19. */
export const ATMEGA328P_IO: readonly BoardIoPin[] = MCU_IO_PINS.map((pin, number) => ({
  pin,
  number,
  ...(number >= 14 && { adc: number - 14 }),
  ...(MCU_PWM_PINS.includes(number) && { pwm: true }),
}));

/** The ATmega328P boards' profile (Nano- and Uno-style), apart from their layout. */
export const ATMEGA328P_PROFILE: BoardProfile = {
  kind: 'microcontroller',
  chip: 'ATmega328P',
  clockMHz: 16,
  flashKB: 32,
  ramKB: 2,
  logicVoltage: 5,
  // A logic input is HIGH above 60% of the supply and LOW below 40%.
  inputThreshold: { low: 0.4, high: 0.6 },
  adcBits: 10,
  io: ATMEGA328P_IO,
  constants: {
    LED_BUILTIN: 13,
    ...Object.fromEntries(MCU_ANALOG_PINS.map((pin, i) => [pin, 14 + i])),
  },
  ledBuiltin: 13,
  pwmFrequency: MCU_PWM_FREQUENCY,
  fastPwm: { pins: [5, 6], frequency: MCU_PWM_FREQUENCY_FAST },
  uarts: [{ port: 'Serial', tx: 'D1', rx: 'D0' }],
  // INT0 and INT1 (#225).
  interruptPins: [2, 3],
  interruptsByNumber: true,
  i2c: { sda: 'A4', scl: 'A5' },
  spi: [{ port: 'SPI', sck: 'D13', mosi: 'D11', miso: 'D12', cs: 'D10' }],
  languages: ['c'],
  wifi: false,
  bluetooth: false,
};

/**
 * A6 and A7 (#279): on the Nano- and Pro Mini-style boards' surface-mount
 * ATmega328P, two more ADC inputs that are only analog inputs.
 */
export const ATMEGA328P_EXTRA_ANALOG: readonly BoardIoPin[] = [
  { pin: 'A6', number: 20, adc: 6, inputOnly: true },
  { pin: 'A7', number: 21, adc: 7, inputOnly: true },
];

/** The Nano-style board's profile: the Uno's, with A6 and A7 (#279). */
export const NANO_PROFILE: BoardProfile = {
  ...ATMEGA328P_PROFILE,
  io: [...ATMEGA328P_IO, ...ATMEGA328P_EXTRA_ANALOG],
  constants: { ...ATMEGA328P_PROFILE.constants, A6: 20, A7: 21 },
};

const nano: ComponentDefinition = defineBoard({
  id: 'microcontroller',
  nameKey: 'component.microcontroller.name',
  descriptionKey: 'component.microcontroller.description',
  geometry: { kind: 'microcontroller' },
  profile: NANO_PROFILE,
  rows: [
    { z: 0, pins: NEAR },
    { z: -MCU_ROW_SPACING, pins: FAR },
  ],
  logicRail: '5V',
  rails: [
    { pin: '5V', volts: 5, seriesResistance: 0.05 },
    { pin: '3V3', volts: 3.3, seriesResistance: 0.5 },
  ],
  grounds: ['GND', 'GND2'],
  joined: [['RST', 'RST_2']],
  // VIN feeds the regulator; with USB power it is only a light load.
  passive: ['VIN', 'AREF', 'RST'],
  names: { GND2: 'GND' },
  nameKeys: { VIN: 'pin.mcu.vin', RST: 'pin.mcu.reset', RST_2: 'pin.mcu.reset' },
  channelKey: (pin, name) =>
    pin === 'A6' || pin === 'A7' ? `channel.pin.named:${name}` : `channel.pin.${pin.toLowerCase()}`,
  program: { default: DEFAULT_PROGRAM },
  body: {
    centre: { x: p(7) - 0.6, z: p(-3) },
    size: { x: MCU_COLUMNS * 2.54 + 1.2, z: (MCU_ROW_SPACING + 1.2) * 2.54 },
    colour: 0x0f5c5c,
    features: [
      feature('chip', 'chip', box(p(9), p(-3), 7, 7, 1, true), {
        params: { part: 'ATmega328P' },
        leads: { count: 32, polarised: true },
      }),
      feature('usbSerial', 'usbSerial', box(p(12), p(-4.3), 6, 4, 1), {
        params: { part: 'CH340' },
        leads: { count: 16, polarised: true },
      }),
      feature('regulator', 'regulator', box(p(4.8), p(-1.7), 6.5, 3.5, 1.6), {
        params: { part: 'AMS1117' },
        leads: { count: 4, polarised: true },
      }),
      feature('crystal', 'crystal', box(p(13.2), p(-1.8), 4.5, 2, 1.1), {
        params: { frequency: '16' },
        leads: { count: 2, polarised: false },
      }),
      feature('reset', 'button', box(p(9), p(-5.2), 3.4, 3.4, 1.7), {
        leads: { count: 4, polarised: false },
      }),
      feature('usb', 'usb', box(-2.2, p(-3), 9, 7.6, 3.9), {
        key: 'usbMini',
        leads: { count: 5, polarised: true },
      }),
      feature('ledBuiltin', 'led', box(p(2.6), p(-4.2), 1.6, 0.9, 0.7), {
        leads: { count: 2, polarised: true },
      }),
      feature('ledPower', 'led', box(p(2.6), p(-1.8), 1.6, 0.9, 0.7), {
        leads: { count: 2, polarised: true },
      }),
      feature(
        'headers',
        'header',
        headerBoxes(
          [
            [0, 0, 14],
            [-MCU_ROW_SPACING, 0, 14],
          ],
          0.2,
        ),
        { key: 'headerPins', leads: { count: 30, polarised: false } },
      ),
    ],
  },
});

/** VIN feeds the board's regulator: 7–12 V; too much, or backwards, damages it (#279). */
export const microcontroller: ComponentDefinition = {
  ...nano,
  ratings: {
    ...nano.ratings,
    supplies: [
      { pin: 'VIN', reference: 'GND', max: 12, maxReverse: 0.5, nameKey: 'channel.pin.named:VIN' },
    ],
  },
};

/** Arduino pin number (0–19) → Pin id, or undefined. */
export function mcuPinId(pin: number): string | undefined {
  return Number.isInteger(pin) ? MCU_IO_PINS[pin] : undefined;
}
