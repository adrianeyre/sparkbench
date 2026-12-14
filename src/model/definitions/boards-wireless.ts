import { box, feature, headerBoxes, p } from './board-features';
import { BOARD_HEIGHTS } from './board-features';
import { defineBoard, type BoardSpec } from './board-builder';
import {
  BCM2711_PROFILE,
  MICROPYTHON_MODULES,
  MICROPYTHON_WIFI_MODULES,
  NODEMCU_D_PINS,
  PI_EVEN,
  PI_ODD,
  PI_PYTHON_MODULES,
  PICO_PINOUT,
  PICO_PROFILE,
  PICO_ROW_SPACING,
} from './boards';
import {
  LED_EMISSION_COEFFICIENT,
  LED_SATURATION_CURRENT,
  LED_SERIES_RESISTANCE,
} from './components';
import { DEFAULT_PROGRAM } from './microcontroller';
import { pictureIndex } from './stimulus-picture';
import type {
  BoardFeature,
  BoardIoPin,
  BoardProfile,
  ComponentDefinition,
  DigitalBlockPrimitive,
  LightDefinition,
  PrimitiveDefinition,
  StimulusSchema,
} from './types';

/**
 * More Microcontroller boards (#279): the ESP-01-style module and the D1
 * mini-style board (ESP8266), the ESP32-C3-style board (RISC-V), the Pico
 * 2-style board (RP2350), the micro:bit-style board, the ESP32-CAM-style
 * board and the Pi Zero-style Single-board computer. Each is a generic
 * look-alike with the real pinout, chip, Logic voltage and Pin capabilities,
 * built by `defineBoard` like the rest of the board Family (ADR-0065), plus
 * what only it has:
 *
 * - Reset Pins (`resetPins`): an ESP8266's RST, and the ESP-01's CH_PD (EN),
 *   hold the chip in reset while LOW. The ESP-01 has no pull-up on CH_PD, so
 *   it does nothing until CH_PD is wired to 3.3 V.
 * - Deep sleep (`deepSleepWake`): the D1 mini wakes only with D0 wired to RST.
 * - On-board buttons a Program reads, as switches to ground with a pull-up:
 *   the ESP32-C3's BOOT (GPIO 9) and the micro:bit's A (P5) and B (P11).
 * - The micro:bit's 5 × 5 LED matrix, on internal Pins 100–124, and its
 *   accelerometer and compass, read from Stimuli by the `microbit` module.
 * - The ESP32-CAM's camera, which sees a picture Stimulus (ADR-0114), its
 *   flash LED on GPIO 4 and its microSD slot (a Board feature only: the
 *   pretend SD card filesystem is #248).
 *
 * Positions are in pitches (2.54 mm) from the first Pin, as in `boards.ts`;
 * Board features in millimetres.
 */

/** Header pins on a breadboard board: flat pads on top. */
const PADS = 0.2;
/** Male header pins on a board on the Bench. */
const PINS = BOARD_HEIGHTS.pins;

/** A MicroPython Blink on a board's own LED. */
const micropythonBlink = (led: string, note: string): string => `from machine import Pin
import time

# ${note}
led = Pin(${led}, Pin.OUT)

while True:
    led.value(not led.value())
    time.sleep(0.5)
`;

// ---------------------------------------------------------------------------
// Shared: reset Pins, on-board buttons and extra lights
// ---------------------------------------------------------------------------

interface OnBoardButton {
  /** The Stimulus that holds it pressed. */
  readonly stimulus: string;
  /** The Pin it pulls LOW, and the rail its pull-up comes from. */
  readonly pin: string;
  readonly rail: string;
  /** Ground Pin it closes to. */
  readonly gnd: string;
}

interface Extras {
  /** Pins that hold the chip in reset while LOW (also in the profile): block inputs. */
  readonly resetPins?: readonly string[];
  /** Pull-ups to a rail (10 kΩ), e.g. on RST. */
  readonly pullUps?: readonly (readonly [pin: string, rail: string])[];
  readonly buttons?: readonly OnBoardButton[];
  /** Extra Stimuli the board's logic reads (the micro:bit's motion, the camera's picture). */
  readonly stimuli?: Readonly<Record<string, StimulusSchema>>;
  /** Extra primitives and lights (an LED matrix, a flash LED). */
  readonly electrical?: readonly PrimitiveDefinition[];
  readonly lights?: readonly LightDefinition[];
  /** Colour of the power LED, when not green. */
  readonly powerLedColour?: string;
}

/** A board's definition with what `defineBoard` doesn't build: reset Pins, buttons, extra lights. */
function withExtras(def: ComponentDefinition, extras: Extras): ComponentDefinition {
  const resetPins = extras.resetPins ?? [];
  const electrical = def.electrical.map((p) => {
    if (p.kind !== 'digitalBlock' || resetPins.length === 0) return p;
    const block: DigitalBlockPrimitive = {
      ...p,
      inputs: {
        ...p.inputs,
        ...Object.fromEntries(resetPins.map((pin) => [pin, { terminal: pin }])),
      },
    };
    return block;
  });
  for (const [pin, rail] of extras.pullUps ?? [])
    electrical.push({
      id: `pullUp${pin}`,
      kind: 'resistor',
      terminals: [rail, pin],
      resistance: 10_000,
    });
  for (const b of extras.buttons ?? [])
    electrical.push(
      {
        id: `pullUp${b.stimulus}`,
        kind: 'resistor',
        terminals: [b.rail, b.pin],
        resistance: 10_000,
      },
      {
        id: b.stimulus,
        kind: 'switch',
        terminals: [b.pin, b.gnd],
        closed: 0,
        stimulus: b.stimulus,
      },
    );
  electrical.push(...(extras.electrical ?? []));
  const stimuli: Record<string, StimulusSchema> = {
    ...(def.stimuli ?? {}),
    ...Object.fromEntries(
      (extras.buttons ?? []).map((b) => [b.stimulus, { type: 'boolean', default: false } as const]),
    ),
    ...(extras.stimuli ?? {}),
  };
  const lights = [
    ...(def.lights ?? []).map((l) =>
      l.primitive === 'ledPower' && extras.powerLedColour
        ? { ...l, colour: extras.powerLedColour }
        : l,
    ),
    ...(extras.lights ?? []),
  ];
  return {
    ...def,
    electrical,
    lights,
    ...(Object.keys(stimuli).length > 0 && { stimuli }),
  };
}

/** A board on the Bench with no headers on top: Wires meet its pads (the micro:bit's edge). */
function onBenchPads(def: ComponentDefinition): ComponentDefinition {
  return {
    ...def,
    mount: 'bench',
    terminalHeight: BOARD_HEIGHTS.benchStandoff + BOARD_HEIGHTS.pcb,
  };
}

/** The ESP8266's GPIO for the C core's `D` names, and its constants. */
const ESP8266_BASE = {
  kind: 'microcontroller',
  chip: 'ESP8266',
  clockMHz: 80,
  logicVoltage: 3.3,
  inputThreshold: { low: 0.25, high: 0.75 },
  adcBits: 10,
  pwmFrequency: 1000,
  libraries: ['ESP8266WiFi', 'ESP8266HTTPClient'],
  wifi: true,
  bluetooth: false,
} as const;

// ---------------------------------------------------------------------------
// ESP-01-style module (ESP8266), on the Bench
// ---------------------------------------------------------------------------

/**
 * The original ESP-01: eight pins in two rows of four, too close together for
 * a breadboard. Its blue LED is on TX (GPIO 1), lit by LOW, and its red power
 * LED on 3.3 V. CH_PD (EN) has no pull-up: it must be wired to 3.3 V.
 *
 *   z = 0:  GND  GPIO2  GPIO0  RXD
 *   z = −1: TXD  CH_PD  RST    VCC
 */
export const ESP01_PROFILE: BoardProfile = {
  ...ESP8266_BASE,
  flashKB: 1024,
  ramKB: 80,
  io: [
    { pin: 'GPIO0', number: 0, pwm: true },
    { pin: 'TXD', number: 1, pwm: true },
    { pin: 'GPIO2', number: 2, pwm: true },
    { pin: 'RXD', number: 3, pwm: true },
  ],
  constants: { LED_BUILTIN: 1, TX: 1, RX: 3, SDA: 0, SCL: 2 },
  ledBuiltin: 1,
  ledActiveLow: true,
  uarts: [{ port: 'Serial', tx: 'TXD', rx: 'RXD' }],
  interruptPins: [0, 1, 2, 3],
  // Two pins: Wire.begin(0, 2) is the usual I2C.
  i2c: { sda: 'GPIO0', scl: 'GPIO2' },
  languages: ['c'],
  resetPins: ['CH_PD', 'RST'],
};

const ESP01_DEFAULT = `// The ESP-01's blue LED is on TX (GPIO 1): LOW lights it.
// CH_PD must be wired to 3.3 V, or the chip stays off.
void setup() {
  pinMode(LED_BUILTIN, OUTPUT);
}

void loop() {
  digitalWrite(LED_BUILTIN, LOW);
  delay(500);
  digitalWrite(LED_BUILTIN, HIGH);
  delay(500);
}
`;

export const esp01Board: ComponentDefinition = withExtras(
  defineBoard({
    id: 'esp01-board',
    nameKey: 'component.esp01Board.name',
    descriptionKey: 'component.esp01Board.description',
    geometry: { kind: 'board' },
    profile: ESP01_PROFILE,
    rows: [
      { z: 0, pins: ['GND', 'GPIO2', 'GPIO0', 'RXD'] },
      { z: -1, pins: ['TXD', 'CH_PD', 'RST', 'VCC'] },
    ],
    logicRail: 'VCC',
    rails: [{ pin: 'VCC', volts: 3.3, seriesResistance: 0.3 }],
    grounds: ['GND'],
    // CH_PD floats LOW with nothing on it: the chip stays in reset.
    passive: ['CH_PD'],
    nameKeys: { CH_PD: 'pin.mcu.labelled', RST: 'pin.mcu.labelled' },
    ledColour: 'blue',
    ledResistance: 100,
    program: { default: ESP01_DEFAULT },
    bench: { headers: 'pins' },
    body: {
      // 14.3 × 24.8 mm, the header at the near end, the antenna at the far end.
      centre: { x: p(1.5), z: -10.5 },
      size: { x: 14.3, z: 24.8 },
      colour: 0x1d4e9e,
      features: [
        feature('chip', 'chip', box(p(1.5), -10, 5, 5, 0.9), {
          key: 'chipBare',
          params: { part: 'ESP8266EX' },
          leads: { count: 33, polarised: true },
        }),
        feature('flash', 'flash', box(p(1.5), -5.4, 5, 4, 1.4), {
          params: { part: '25Q80' },
          leads: { count: 8, polarised: true },
        }),
        feature('crystal', 'crystal', box(9.8, -10, 3.2, 2.5, 0.8), {
          params: { frequency: '26' },
          leads: { count: 4, polarised: false },
        }),
        feature('antenna', 'antenna', box(p(1.5), -19.4, 12.5, 6, 0.05), {
          key: 'pcbAntenna',
        }),
        feature('ledPower', 'led', box(-1.9, -13.5, 1.6, 0.8, 0.6), {
          leads: { count: 2, polarised: true },
        }),
        feature('ledBuiltin', 'led', box(-1.9, -15.5, 1.6, 0.8, 0.6), {
          leads: { count: 2, polarised: true },
        }),
        feature(
          'headers',
          'header',
          headerBoxes(
            [
              [0, 0, 3],
              [-1, 0, 3],
            ],
            PINS,
          ),
          { key: 'headerPins', leads: { count: 8, polarised: false } },
        ),
      ],
    },
  }),
  {
    resetPins: ['CH_PD', 'RST'],
    pullUps: [['RST', 'VCC']],
    powerLedColour: 'red',
  },
);

// ---------------------------------------------------------------------------
// D1 mini-style board (ESP8266), straddling the breadboard
// ---------------------------------------------------------------------------

/** ESP8266 deep sleep wakes by pulsing GPIO 16 (D0) LOW. */
export const ESP8266_WAKE_GPIO = 16;

export const D1_MINI_PROFILE: BoardProfile = {
  ...ESP8266_BASE,
  flashKB: 4096,
  ramKB: 80,
  io: [
    ...Object.entries(NODEMCU_D_PINS).map(([pin, number]) => ({
      pin,
      number,
      ...(number !== 16 && { pwm: true }),
    })),
    { pin: 'RX', number: 3, pwm: true },
    { pin: 'TX', number: 1, pwm: true },
    { pin: 'A0', number: 17, adc: 0, inputOnly: true },
  ],
  constants: { ...NODEMCU_D_PINS, A0: 17, LED_BUILTIN: 2, TX: 1, RX: 3, SDA: 4, SCL: 5 },
  ledBuiltin: 2,
  ledActiveLow: true,
  uarts: [{ port: 'Serial', tx: 'TX', rx: 'RX' }],
  interruptPins: [...Object.values(NODEMCU_D_PINS).filter((n) => n !== 16), 1, 3],
  i2c: { sda: 'D2', scl: 'D1' },
  spi: [{ port: 'SPI', sck: 'D5', mosi: 'D7', miso: 'D6', cs: 'D8' }],
  // MicroPython's esp8266 port too: C first, as on the ESP32-style board.
  languages: ['c', 'python'],
  pythonModules: MICROPYTHON_WIFI_MODULES,
  portAliases: { UART0: 'Serial' },
  resetPins: ['RST'],
  deepSleepWake: ESP8266_WAKE_GPIO,
};

/** The D1 mini-style board's first MicroPython Program: Blink on its LED (GPIO 2, lit by LOW). */
export const D1_MINI_DEFAULT_PYTHON = micropythonBlink(
  '2',
  'The blue LED is on GPIO 2 (D4): LOW lights it.',
);

/** The two rows, 9 apart: RST … 3V3 near, TX … 5V far. */
export const D1_MINI_ROW_SPACING = 9;

export const d1MiniBoard: ComponentDefinition = withExtras(
  defineBoard({
    id: 'd1-mini-board',
    nameKey: 'component.d1MiniBoard.name',
    descriptionKey: 'component.d1MiniBoard.description',
    geometry: { kind: 'board' },
    profile: D1_MINI_PROFILE,
    rows: [
      { z: 0, pins: ['RST', 'A0', 'D0', 'D5', 'D6', 'D7', 'D8', '3V3'] },
      { z: -D1_MINI_ROW_SPACING, pins: ['TX', 'RX', 'D1', 'D2', 'D3', 'D4', 'GND', '5V'] },
    ],
    logicRail: '3V3',
    rails: [
      { pin: '3V3', volts: 3.3, seriesResistance: 0.3 },
      { pin: '5V', volts: 5, seriesResistance: 0.1 },
    ],
    grounds: ['GND'],
    nameKeys: { RST: 'pin.mcu.labelled' },
    ledColour: 'blue',
    ledResistance: 100,
    powerLed: false,
    program: { default: DEFAULT_PROGRAM, defaults: { python: D1_MINI_DEFAULT_PYTHON } },
    body: {
      // 34.2 × 25.6 mm: the antenna end at −x, the USB socket at +x.
      centre: { x: 3.9, z: p(-4.5) },
      size: { x: 34.2, z: 25.6 },
      colour: 0x1a3d7c,
      features: [
        feature('chip', 'module', box(-0.5, p(-4.5), 12, 15, 2.2), {
          key: 'wifiCan',
          params: { part: 'ESP8266EX' },
          leads: { count: 4, polarised: false },
        }),
        feature('antenna', 'antenna', box(-10.4, p(-4.5), 5, 20, 0.05), { key: 'pcbAntenna' }),
        feature('usbSerial', 'usbSerial', box(11.5, -16, 10, 4, 1.5), {
          params: { part: 'CH340C' },
          leads: { count: 16, polarised: true },
        }),
        feature('regulator', 'regulator', box(11.5, -6.5, 3, 3, 1.1), {
          params: { part: 'ME6211' },
          leads: { count: 5, polarised: true },
        }),
        feature('reset', 'button', box(15.2, -11.4, 3, 4, 1.5), {
          leads: { count: 4, polarised: false },
        }),
        feature('usb', 'usb', box(19.3, p(-4.5), 5.6, 7.5, 2.6), {
          key: 'usbMicro',
          leads: { count: 5, polarised: true },
        }),
        feature('ledBuiltin', 'led', box(7, -3.5, 1.6, 0.8, 0.6), {
          leads: { count: 2, polarised: true },
        }),
        feature(
          'headers',
          'header',
          headerBoxes(
            [
              [0, 0, 7],
              [-D1_MINI_ROW_SPACING, 0, 7],
            ],
            PADS,
          ),
          { key: 'headerPins', leads: { count: 16, polarised: false } },
        ),
      ],
    },
  }),
  { resetPins: ['RST'], pullUps: [['RST', '3V3']] },
);

// ---------------------------------------------------------------------------
// ESP32-C3-style board (RISC-V, SuperMini), straddling the breadboard
// ---------------------------------------------------------------------------

/** The near row from the USB-C end, then the far row. */
const ESP32C3_NEAR = ['5V', 'GND', '3V3', 'GPIO4', 'GPIO3', 'GPIO2', 'GPIO1', 'GPIO0'];
const ESP32C3_FAR = ['GPIO5', 'GPIO6', 'GPIO7', 'GPIO8', 'GPIO9', 'GPIO10', 'GPIO20', 'GPIO21'];
/** The on-board blue LED (lit by LOW) and the BOOT button. */
export const ESP32C3_LED = 8;
export const ESP32C3_BOOT = 9;

export const ESP32C3_PROFILE: BoardProfile = {
  kind: 'microcontroller',
  chip: 'ESP32-C3',
  clockMHz: 160,
  flashKB: 4096,
  ramKB: 400,
  logicVoltage: 3.3,
  inputThreshold: { low: 0.25, high: 0.75 },
  adcBits: 12,
  io: [...ESP32C3_NEAR, ...ESP32C3_FAR]
    .filter((pin) => pin.startsWith('GPIO'))
    .map((pin) => {
      const number = Number(pin.slice(4));
      // ADC1 on GPIO 0–4 (ADC2's GPIO 5 doesn't work with Wi-Fi on).
      return { pin, number, pwm: true, ...(number <= 4 && { adc: number }) };
    }),
  constants: {
    LED_BUILTIN: ESP32C3_LED,
    BOOT_PIN: ESP32C3_BOOT,
    A0: 0,
    A1: 1,
    A2: 2,
    A3: 3,
    A4: 4,
    TX: 21,
    RX: 20,
    SDA: 8,
    SCL: 9,
    SCK: 4,
    MISO: 5,
    MOSI: 6,
    SS: 7,
  },
  ledBuiltin: ESP32C3_LED,
  ledActiveLow: true,
  pwmFrequency: 1000,
  uarts: [{ port: 'Serial', tx: 'GPIO21', rx: 'GPIO20' }],
  i2c: { sda: 'GPIO8', scl: 'GPIO9' },
  spi: [{ port: 'SPI', sck: 'GPIO4', mosi: 'GPIO6', miso: 'GPIO5', cs: 'GPIO7' }],
  libraries: ['WiFi', 'HTTPClient'],
  portAliases: { UART0: 'Serial' },
  languages: ['c', 'python'],
  pythonModules: MICROPYTHON_WIFI_MODULES,
  wifi: true,
  bluetooth: true,
};

export const ESP32C3_DEFAULT_PYTHON = micropythonBlink(
  '8',
  'The blue LED is on GPIO 8: LOW lights it.',
);

export const ESP32C3_ROW_SPACING = 6;

export const esp32c3Board: ComponentDefinition = withExtras(
  defineBoard({
    id: 'esp32-c3-board',
    nameKey: 'component.esp32c3Board.name',
    descriptionKey: 'component.esp32c3Board.description',
    geometry: { kind: 'board' },
    profile: ESP32C3_PROFILE,
    rows: [
      { z: 0, pins: ESP32C3_NEAR },
      { z: -ESP32C3_ROW_SPACING, pins: ESP32C3_FAR },
    ],
    logicRail: '3V3',
    rails: [
      { pin: '3V3', volts: 3.3, seriesResistance: 0.3 },
      // 5V is the USB 5 V.
      { pin: '5V', volts: 5, seriesResistance: 0.1 },
    ],
    grounds: ['GND'],
    ledColour: 'blue',
    ledResistance: 100,
    program: { default: DEFAULT_PROGRAM, defaults: { python: ESP32C3_DEFAULT_PYTHON } },
    body: {
      // 22.5 × 18 mm, the USB-C socket at −x.
      centre: { x: 8.3, z: p(-3) },
      size: { x: 22.5, z: 18 },
      colour: 0x18181a,
      features: [
        feature('chip', 'chip', box(9.2, p(-3), 5, 5, 0.9), {
          key: 'chipRiscv',
          params: { part: 'ESP32-C3' },
          leads: { count: 33, polarised: true },
        }),
        feature('crystal', 'crystal', box(13.2, -10.6, 3.2, 2.5, 0.8), {
          params: { frequency: '40' },
          leads: { count: 4, polarised: false },
        }),
        feature('antenna', 'antenna', box(17.2, p(-3), 1.6, 5, 1.1), { key: 'chipAntenna' }),
        feature('regulator', 'regulator', box(13.2, -4.6, 3, 3, 1.1), {
          params: { part: 'ME6211' },
          leads: { count: 5, polarised: true },
        }),
        feature('boot', 'button', box(4, -4, 3, 2.6, 1.3), {
          leads: { count: 4, polarised: false },
        }),
        feature('reset', 'button', box(4, -11.2, 3, 2.6, 1.3), {
          leads: { count: 4, polarised: false },
        }),
        feature('usb', 'usb', box(-0.4, p(-3), 7.3, 9, 3.2), {
          key: 'usbC',
          leads: { count: 16, polarised: true },
        }),
        feature('ledBuiltin', 'led', box(6.6, -9.6, 1.6, 0.8, 0.6), {
          leads: { count: 2, polarised: true },
        }),
        feature('ledPower', 'led', box(6.6, -5.6, 1.6, 0.8, 0.6), {
          leads: { count: 2, polarised: true },
        }),
        feature(
          'headers',
          'header',
          headerBoxes(
            [
              [0, 0, 7],
              [-ESP32C3_ROW_SPACING, 0, 7],
            ],
            PADS,
          ),
          { key: 'headerPins', leads: { count: 16, polarised: false } },
        ),
      ],
    },
  }),
  {
    buttons: [{ stimulus: 'boot', pin: 'GPIO9', rail: '3V3', gnd: 'GND' }],
    powerLedColour: 'red',
  },
);

// ---------------------------------------------------------------------------
// Pico 2-style board (RP2350), straddling the breadboard
// ---------------------------------------------------------------------------

/** RP2350 GPIO are 5 V tolerant, but not the ADC Pins (GP26–GP28). */
export const PICO2_PROFILE: BoardProfile = {
  ...PICO_PROFILE,
  chip: 'RP2350',
  clockMHz: 150,
  flashKB: 4096,
  ramKB: 520,
  io: PICO_PROFILE.io.map((io): BoardIoPin =>
    io.adc === undefined ? { ...io, fiveVoltTolerant: true } : io,
  ),
  pythonModules: MICROPYTHON_MODULES,
};

export const PICO2_DEFAULT_PYTHON = `from machine import Pin
import time

# The RP2350's GPIO take 5 V, but GP26-GP28 (the ADC pins) don't.
led = Pin(25, Pin.OUT)

while True:
    led.toggle()
    time.sleep(0.5)
`;

export const pico2Board: ComponentDefinition = defineBoard({
  id: 'pico2-board',
  nameKey: 'component.pico2Board.name',
  descriptionKey: 'component.pico2Board.description',
  geometry: { kind: 'board' },
  profile: PICO2_PROFILE,
  ...PICO_PINOUT,
  ledColour: 'green',
  powerLed: false,
  program: { default: DEFAULT_PROGRAM, defaults: { python: PICO2_DEFAULT_PYTHON } },
  body: {
    centre: { x: p(9.5), z: p(-3.5) },
    size: { x: 51, z: 21 },
    colour: 0x1d6b3a,
    features: [
      feature('chip', 'chip', box(p(9.5), p(-3.5), 7, 7, 0.9, true), {
        key: 'chipRp2350',
        params: { part: 'RP2350' },
        leads: { count: 60, polarised: true },
      }),
      feature('flash', 'flash', box(p(5.5), p(-3.5), 5, 6, 1.4), {
        params: { part: 'W25Q32' },
        leads: { count: 8, polarised: true },
      }),
      feature('regulator', 'regulator', box(p(15), p(-2), 3, 3, 1), {
        params: { part: 'RT6150B' },
        leads: { count: 10, polarised: true },
      }),
      feature('crystal', 'crystal', box(p(13), p(-5), 3.2, 2.5, 0.8), {
        params: { frequency: '12' },
        leads: { count: 4, polarised: false },
      }),
      feature('bootsel', 'button', box(p(3), p(-5), 4, 3, 1.5), {
        leads: { count: 4, polarised: false },
      }),
      feature('usb', 'usb', box(p(-0.9), p(-3.5), 5.6, 7.5, 2.6), {
        key: 'usbMicro',
        leads: { count: 5, polarised: true },
      }),
      feature('ledBuiltin', 'led', box(p(2), p(-1.5), 1.6, 0.8, 0.6), {
        leads: { count: 2, polarised: true },
      }),
      feature(
        'headers',
        'header',
        headerBoxes(
          [
            [0, 0, 19],
            [-PICO_ROW_SPACING, 0, 19],
          ],
          PADS,
        ),
        { key: 'headerPins', leads: { count: 40, polarised: false } },
      ),
    ],
  },
});

// ---------------------------------------------------------------------------
// micro:bit-style board (nRF52833), on the Bench
// ---------------------------------------------------------------------------

/**
 * The edge connector, left to right on the front, in 1.27 mm steps: small
 * strips one step wide, the five big rings (0, 1, 2, 3V, GND) five.
 */
const MICROBIT_EDGE: readonly (readonly [string, number])[] = [
  ['P3', 1],
  ['P0', 5],
  ['P4', 1],
  ['P5', 1],
  ['P6', 1],
  ['P7', 1],
  ['P1', 5],
  ['P8', 1],
  ['P9', 1],
  ['P10', 1],
  ['P11', 1],
  ['P12', 1],
  ['P2', 5],
  ['P13', 1],
  ['P14', 1],
  ['P15', 1],
  ['P16', 1],
  ['3V', 5],
  ['P19', 1],
  ['P20', 1],
  ['GND', 5],
];

/** Each edge Pin's position along the edge, in pitches (half a pitch a strip). */
export const MICROBIT_EDGE_PINS: readonly {
  readonly id: string;
  readonly x: number;
  readonly ring: boolean;
}[] = (() => {
  let at = 0;
  return MICROBIT_EDGE.map(([id, width]) => {
    const x = (at + (width - 1) / 2) * 0.5;
    at += width;
    return { id, x, ring: width > 1 };
  });
})();

/** The LED matrix's internal Pins: row by row from the top left, numbers 100–124. */
export const MICROBIT_LED_FIRST = 100;
export const MICROBIT_LEDS = 25;
const MICROBIT_ADC = [0, 1, 2, 3, 4, 10];

export const MICROBIT_PROFILE: BoardProfile = {
  kind: 'microcontroller',
  chip: 'nRF52833',
  clockMHz: 64,
  flashKB: 512,
  ramKB: 128,
  logicVoltage: 3.3,
  inputThreshold: { low: 0.3, high: 0.7 },
  adcBits: 10,
  io: [
    ...MICROBIT_EDGE_PINS.filter((e) => /^P\d+$/.test(e.id)).map((e): BoardIoPin => {
      const number = Number(e.id.slice(1));
      return {
        pin: e.id,
        number,
        pwm: true,
        ...(MICROBIT_ADC.includes(number) && { adc: number }),
        // The big rings 0, 1 and 2 sense a finger (`pin0.is_touched()`).
        ...(number <= 2 && { touch: true }),
      };
    }),
    ...Array.from({ length: MICROBIT_LEDS }, (_, i): BoardIoPin => ({
      pin: `#LED${i}`,
      number: MICROBIT_LED_FIRST + i,
      pwm: true,
    })),
  ],
  constants: { SDA: 20, SCL: 19, PIN_BUTTON_A: 5, PIN_BUTTON_B: 11 },
  // No single on-board LED: the 25 LEDs of the matrix.
  ledBuiltin: -1,
  pwmFrequency: 1000,
  uarts: [{ port: 'Serial', tx: 'P8', rx: 'P12' }],
  i2c: { sda: 'P20', scl: 'P19' },
  spi: [{ port: 'SPI', sck: 'P13', mosi: 'P15', miso: 'P14', cs: 'P16' }],
  // MicroPython is the micro:bit's own text language; C (the Arduino core) reaches its pins.
  languages: ['python', 'c'],
  pythonModules: ['microbit', ...MICROPYTHON_MODULES],
  wifi: false,
  bluetooth: true,
};

/** The micro:bit-style board's first Program: a heart that beats, and button A shows a smile. */
export const MICROBIT_DEFAULT_PYTHON = `from microbit import *

# A heart beats on the 5x5 LEDs. Hold button A for a smile.
while True:
    if button_a.is_pressed():
        display.show(Image.HAPPY)
    else:
        display.show(Image.HEART)
        sleep(500)
        display.show(Image.HEART_SMALL)
    sleep(500)
`;

const MICROBIT_DEFAULT_C = `// Blink an LED on pin 0 (the big ring marked 0).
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

/** Where each matrix LED is (mm), row by row from the top left: 4.5 mm apart. */
export const MICROBIT_LED_PITCH = 4.5;
const MICROBIT_CENTRE = { x: p(10), z: -18 };

export const microbitBoard: ComponentDefinition = onBenchPads(
  withExtras(
    defineBoard({
      id: 'microbit-board',
      nameKey: 'component.microbitBoard.name',
      descriptionKey: 'component.microbitBoard.description',
      geometry: { kind: 'board' },
      profile: MICROBIT_PROFILE,
      rows: MICROBIT_EDGE_PINS.map((e) => ({ z: 0, x: e.x, pins: [e.id] })),
      logicRail: '3V',
      rails: [{ pin: '3V', volts: 3.3, seriesResistance: 0.5 }],
      grounds: ['GND'],
      powerLed: false,
      program: { default: MICROBIT_DEFAULT_PYTHON, defaults: { c: MICROBIT_DEFAULT_C } },
      body: {
        // 51.6 × 42 mm, the edge connector along the near edge.
        centre: MICROBIT_CENTRE,
        size: { x: 51.6, z: 42 },
        colour: 0x141414,
        features: [
          feature('ledMatrix', 'display', box(MICROBIT_CENTRE.x, -20, 21, 21, 0.6), {
            leads: { count: 50, polarised: true },
          }),
          feature('buttonA', 'button', box(5.6, -20, 6, 6, 3), {
            leads: { count: 4, polarised: false },
          }),
          feature('buttonB', 'button', box(45.2, -20, 6, 6, 3), {
            leads: { count: 4, polarised: false },
          }),
          feature('chip', 'chip', box(10.5, -33.5, 7, 7, 0.9), {
            params: { part: 'nRF52833' },
            leads: { count: 73, polarised: true },
          }),
          feature('usbSerial', 'usbSerial', box(39.6, -33.5, 5, 5, 0.9), {
            params: { part: 'nRF52820' },
            leads: { count: 41, polarised: true },
          }),
          feature('motionSensor', 'sensor', box(20, -34, 2, 2, 1), {
            params: { part: 'LSM303AGR' },
            leads: { count: 12, polarised: true },
          }),
          feature('usb', 'usb', box(MICROBIT_CENTRE.x, -38.6, 7.5, 5.6, 2.6), {
            key: 'usbMicro',
            leads: { count: 5, polarised: true },
          }),
          feature('reset', 'button', box(32.5, -37.6, 3.5, 3, 1.5), {
            leads: { count: 4, polarised: false },
          }),
          feature('regulator', 'regulator', box(27.5, -33, 3, 3, 1.1), {
            params: { part: 'AP7361C' },
            leads: { count: 5, polarised: true },
          }),
          feature('battery', 'dcJack', box(45.4, -37, 6, 4.5, 4.5), {
            key: 'batteryJst',
            leads: { count: 2, polarised: true },
          }),
          feature('edgeConnector', 'header', box(MICROBIT_CENTRE.x, 0, 51, 6, 0.05)),
        ],
      },
    }),
    {
      buttons: [
        { stimulus: 'buttonA', pin: 'P5', rail: '3V', gnd: 'GND' },
        { stimulus: 'buttonB', pin: 'P11', rail: '3V', gnd: 'GND' },
      ],
      stimuli: {
        // The accelerometer and compass (LSM303AGR) and the chip's thermometer.
        tiltX: { type: 'number', unit: '°', default: 0, min: -90, max: 90, step: 5 },
        tiltY: { type: 'number', unit: '°', default: 0, min: -90, max: 90, step: 5 },
        shake: { type: 'boolean', default: false },
        compass: { type: 'number', unit: '°', default: 0, min: 0, max: 355, step: 5 },
        temperature: { type: 'number', unit: '°C', default: 21, min: -10, max: 50, step: 1 },
      },
      // Each matrix LED on its internal Pin through 220 Ω, red.
      electrical: Array.from({ length: MICROBIT_LEDS }, (_, i): PrimitiveDefinition[] => [
        { id: `led${i}R`, kind: 'resistor', terminals: [`#LED${i}`, `#led${i}`], resistance: 220 },
        {
          id: `led${i}`,
          kind: 'diode',
          terminals: [`#led${i}`, 'GND'],
          saturationCurrent: LED_SATURATION_CURRENT.red,
          emissionCoefficient: LED_EMISSION_COEFFICIENT,
          seriesResistance: LED_SERIES_RESISTANCE,
        },
      ]).flat(),
      lights: Array.from({ length: MICROBIT_LEDS }, (_, i) => ({
        primitive: `led${i}`,
        colour: 'red',
        fullCurrent: 0.004,
      })),
    },
  ),
);

/** Where a matrix LED sits on the board (mm, board-local). */
export function microbitLedPosition(index: number): { x: number; z: number } {
  const row = Math.floor(index / 5);
  const col = index % 5;
  return {
    x: MICROBIT_CENTRE.x + (col - 2) * MICROBIT_LED_PITCH,
    z: -20 + (row - 2) * MICROBIT_LED_PITCH,
  };
}

// ---------------------------------------------------------------------------
// ESP32-CAM-style board (ESP32 + OV2640), straddling the breadboard
// ---------------------------------------------------------------------------

/** The flash LED is on GPIO 4 (through a transistor); the small red LED on GPIO 33, lit by LOW. */
export const ESP32CAM_FLASH = 4;
export const ESP32CAM_LED = 33;
const ESP32CAM_NEAR = ['5V', 'GND', 'IO12', 'IO13', 'IO15', 'IO14', 'IO2', 'IO4'];
const ESP32CAM_FAR = ['3V3', 'IO16', 'IO0', 'GND_2', 'VCC', 'U0R', 'U0T', 'GND_3'];
const camGpio = (pin: string): number =>
  pin === 'U0R' ? 3 : pin === 'U0T' ? 1 : Number(pin.slice(2));
/** ADC2 and touch on the header's GPIO 0, 2, 4 and 12–15. */
const CAM_ADC_TOUCH = [0, 2, 4, 12, 13, 14, 15];

export const ESP32CAM_PROFILE: BoardProfile = {
  kind: 'microcontroller',
  chip: 'ESP32',
  clockMHz: 240,
  flashKB: 4096,
  ramKB: 520,
  logicVoltage: 3.3,
  inputThreshold: { low: 0.25, high: 0.75 },
  adcBits: 12,
  io: [
    ...[...ESP32CAM_NEAR, ...ESP32CAM_FAR]
      .filter((pin) => /^IO\d+$/.test(pin) || pin === 'U0R' || pin === 'U0T')
      .map((pin): BoardIoPin => {
        const number = camGpio(pin);
        return {
          pin,
          number,
          pwm: true,
          ...(CAM_ADC_TOUCH.includes(number) && { adc: number, touch: true }),
        };
      }),
    { pin: '#IO33', number: ESP32CAM_LED, pwm: true },
  ],
  constants: { LED_BUILTIN: ESP32CAM_LED, FLASH_LED: ESP32CAM_FLASH, TX: 1, RX: 3 },
  ledBuiltin: ESP32CAM_LED,
  ledActiveLow: true,
  pwmFrequency: 1000,
  uarts: [{ port: 'Serial', tx: 'U0T', rx: 'U0R' }],
  // Free GPIO for I2C once the microSD card isn't used.
  i2c: { sda: 'IO14', scl: 'IO15' },
  libraries: ['WiFi', 'HTTPClient'],
  portAliases: { UART0: 'Serial' },
  languages: ['python', 'c'],
  pythonModules: [...MICROPYTHON_WIFI_MODULES, 'camera'],
  wifi: true,
  bluetooth: true,
};

/** The ESP32-CAM-style board's first Program: the camera's brightness turns the flash on in the dark. */
export const ESP32CAM_DEFAULT_PYTHON = `from machine import Pin
import camera
import time

# The camera sees the picture chosen during the Run.
camera.init(0, format=camera.GRAYSCALE, framesize=camera.FRAME_96X96)
flash = Pin(4, Pin.OUT)

while True:
    frame = camera.capture()
    level = sum(frame) // len(frame)
    print('Brightness', level)
    # Too dark to see: switch the flash LED on.
    flash.value(level < 40)
    time.sleep(1)
`;

const ESP32CAM_DEFAULT_C = `// The flash LED is on GPIO 4: blink it.
void setup() {
  pinMode(4, OUTPUT);
}

void loop() {
  digitalWrite(4, HIGH);
  delay(200);
  digitalWrite(4, LOW);
  delay(800);
}
`;

export const ESP32CAM_ROW_SPACING = 9;

export const esp32camBoard: ComponentDefinition = withExtras(
  defineBoard({
    id: 'esp32-cam-board',
    nameKey: 'component.esp32camBoard.name',
    descriptionKey: 'component.esp32camBoard.description',
    geometry: { kind: 'board' },
    profile: ESP32CAM_PROFILE,
    rows: [
      { z: 0, pins: ESP32CAM_NEAR },
      { z: -ESP32CAM_ROW_SPACING, pins: ESP32CAM_FAR },
    ],
    logicRail: '3V3',
    rails: [
      { pin: '3V3', volts: 3.3, seriesResistance: 0.3 },
      // 5V feeds the board's regulator; VCC is its 3.3 V back out (the default jumper).
      { pin: '5V', volts: 5, seriesResistance: 0.1 },
      { pin: 'VCC', volts: 3.3, seriesResistance: 0.5 },
    ],
    grounds: ['GND', 'GND_2', 'GND_3'],
    nameKeys: { VCC: 'pin.mcu.labelled', U0R: 'pin.mcu.labelled', U0T: 'pin.mcu.labelled' },
    ledColour: 'red',
    powerLed: false,
    program: { default: ESP32CAM_DEFAULT_PYTHON, defaults: { c: ESP32CAM_DEFAULT_C } },
    body: {
      // 27 × 40.5 mm: the header at −x, the camera and antenna at +x.
      centre: { x: 17.7, z: p(-4.5) },
      size: { x: 40.5, z: 27 },
      colour: 0x151517,
      features: [
        feature('sdCard', 'sdCard', box(7.4, p(-4.5), 12, 14, 1.9), {
          leads: { count: 8, polarised: true },
        }),
        feature('chip', 'module', box(29.2, p(-4.5), 17, 16, 3), {
          key: 'module',
          params: { part: 'ESP32-S' },
          leads: { count: 38, polarised: true },
        }),
        // The camera rests on the module's can, its ribbon in a socket beside it.
        feature('camera', 'camera', box(24.25, p(-4.5), 8.5, 8.5, 7.2), {
          params: { part: 'OV2640' },
          leads: { count: 24, polarised: true },
        }),
        feature('regulator', 'regulator', box(17, -4.5, 6.5, 7, 1.8), {
          params: { part: 'AMS1117' },
          leads: { count: 4, polarised: true },
        }),
        feature('reset', 'button', box(17, -11.4, 4, 3, 1.5), {
          leads: { count: 4, polarised: false },
        }),
        feature('ledFlash', 'led', box(17.2, -17.5, 3.5, 3.5, 1.2), {
          leads: { count: 2, polarised: true },
        }),
        feature('ledBuiltin', 'led', box(14.4, -20.6, 1.6, 0.8, 0.6), {
          leads: { count: 2, polarised: true },
        }),
        feature('antenna', 'antenna', box(36, -1.8, 2.6, 2.6, 1.25), { key: 'antennaSocket' }),
        feature(
          'headers',
          'header',
          headerBoxes(
            [
              [0, 0, 7],
              [-ESP32CAM_ROW_SPACING, 0, 7],
            ],
            PADS,
          ),
          { key: 'headerPins', leads: { count: 16, polarised: false } },
        ),
      ],
    },
  }),
  {
    stimuli: { picture: { type: 'picture', default: pictureIndex('wall') } },
    // The flash LED: GPIO 4 drives a transistor that lights it from 5 V; the Pin
    // sees about 330 Ω, and the LED is as bright as the Pin is high.
    electrical: [
      { id: 'ledFlashR', kind: 'resistor', terminals: ['IO4', '#flash'], resistance: 330 },
      {
        id: 'ledFlash',
        kind: 'diode',
        terminals: ['#flash', 'GND'],
        saturationCurrent: LED_SATURATION_CURRENT.white,
        emissionCoefficient: LED_EMISSION_COEFFICIENT,
        seriesResistance: LED_SERIES_RESISTANCE,
      },
    ],
    lights: [{ primitive: 'ledFlash', colour: 'white', fullCurrent: 0.0002 }],
  },
);

// ---------------------------------------------------------------------------
// Pi Zero-style Single-board computer (RP3A0), on the Bench
// ---------------------------------------------------------------------------

/** The ACT light (inside the board, as on a Pi Zero 2 W). */
export const PI_ZERO_ACT_GPIO = 29;

export const PI_ZERO_PYTHON_MODULES = [...PI_PYTHON_MODULES, 'requests'] as const;

export const PI_ZERO_PROFILE: BoardProfile = {
  ...BCM2711_PROFILE,
  networkAtBoot: true,
  chip: 'RP3A0',
  clockMHz: 1000,
  ramKB: 512 * 1024,
  io: [
    ...Array.from({ length: 28 }, (_, n): BoardIoPin => ({
      pin: `GPIO${n}`,
      number: n,
      pwm: true,
    })),
    { pin: '#ACT', number: PI_ZERO_ACT_GPIO },
  ],
  ledBuiltin: PI_ZERO_ACT_GPIO,
  pythonModules: PI_ZERO_PYTHON_MODULES,
  // A slower boot than the Pi-style board.
  bootTime: 2,
};

export const PI_ZERO_DEFAULT_PYTHON = `from gpiozero import LED
from time import sleep

# An LED on GPIO 17, through a resistor to GND.
led = LED(17)

while True:
    led.on()
    sleep(1)
    led.off()
    sleep(1)
`;

export const piZeroBoard: ComponentDefinition = defineBoard({
  id: 'pi-zero-board',
  nameKey: 'component.piZeroBoard.name',
  descriptionKey: 'component.piZeroBoard.description',
  geometry: { kind: 'board' },
  profile: PI_ZERO_PROFILE,
  rows: [
    { z: 0, pins: PI_ODD },
    { z: -1, pins: PI_EVEN },
    // The micro-USB OTG socket on the near edge: a USB link to another board.
    { z: 9, x: 13, pins: ['USB'] },
  ],
  logicRail: '3V3',
  rails: [
    { pin: '5V', volts: 5, seriesResistance: 0.05 },
    { pin: '3V3', volts: 3.3, seriesResistance: 0.2 },
  ],
  grounds: ['GND', 'GND_2', 'GND_3', 'GND_4', 'GND_5', 'GND_6', 'GND_7', 'GND_8'],
  joined: [
    ['5V', '5V_2'],
    ['3V3', '3V3_2'],
  ],
  nameKeys: { '5V_2': 'pin.mcu.fiveVolts', '3V3_2': 'pin.mcu.threeVolts' },
  ledColour: 'green',
  powerLed: false,
  program: { default: PI_ZERO_DEFAULT_PYTHON },
  bench: { headers: 'pins' },
  body: {
    // 65 × 30 mm, the 40-Pin header along its far edge, the ports along the near one.
    centre: { x: p(9.5), z: 8.96 },
    size: { x: 65, z: 30 },
    colour: 0x1f7a3a,
    features: [
      feature('chip', 'module', box(20, 11.5, 12, 12, 1.3), {
        key: 'soc',
        params: { part: 'RP3A0' },
        leads: { count: 200, polarised: true },
      }),
      feature('radio', 'module', box(35.5, 11, 9, 8, 1.4), {
        key: 'wifiRadio',
        params: { part: 'CYW43438' },
        leads: { count: 4, polarised: false },
      }),
      feature('antenna', 'antenna', box(46, 9, 6, 7, 0.05), { key: 'pcbAntenna' }),
      feature('regulator', 'regulator', box(8, 12, 5, 5, 1), {
        params: { part: 'MxL7704' },
        leads: { count: 32, polarised: true },
      }),
      feature('sdCard', 'sdCard', box(-2.3, 9.5, 12, 12, 1.4), {
        leads: { count: 8, polarised: true },
      }),
      feature('hdmi', 'usb', box(4.03, 20.9, 11.2, 7.5, 3.3), {
        key: 'miniHdmi',
        leads: { count: 19, polarised: true },
      }),
      feature('usb', 'usb', box(33.03, 21.2, 7.5, 5.6, 2.6), {
        key: 'usbOtg',
        leads: { count: 5, polarised: true },
      }),
      feature('usbPower', 'usb', box(45.63, 21.2, 7.5, 5.6, 2.6), {
        key: 'usbPower',
        leads: { count: 5, polarised: true },
      }),
      feature('cameraConnector', 'camera', box(53.6, 9, 4, 16, 1.2), {
        key: 'cameraConnector',
        leads: { count: 22, polarised: true },
      }),
      feature('ledBuiltin', 'led', box(52, 19, 1.6, 0.8, 0.6), {
        leads: { count: 2, polarised: true },
      }),
      feature(
        'headers',
        'header',
        headerBoxes(
          [
            [0, 0, 19],
            [-1, 0, 19],
          ],
          PINS,
        ),
        { key: 'headerPins', leads: { count: 40, polarised: false } },
      ),
    ],
  },
});

/** The #279 wireless and other boards, after the board Family in the drawer. */
export const wirelessBoards: readonly ComponentDefinition[] = [
  esp01Board,
  d1MiniBoard,
  esp32c3Board,
  pico2Board,
  microbitBoard,
  esp32camBoard,
  piZeroBoard,
];

export type { BoardFeature, BoardSpec };
