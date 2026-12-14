import { box, feature, headerBoxes, p } from './board-features';
import { defineBoard } from './board-builder';
import { MICROPYTHON_MODULES } from './boards';
import {
  LED_EMISSION_COEFFICIENT,
  LED_SATURATION_CURRENT,
  LED_SERIES_RESISTANCE,
} from './components';
import {
  ATMEGA328P_EXTRA_ANALOG,
  ATMEGA328P_PROFILE,
  DEFAULT_PROGRAM,
  MCU_ANALOG_PINS,
} from './microcontroller';
import { PITCH_MM } from './types';
import type {
  BoardIoPin,
  BoardProfile,
  ComponentDefinition,
  Param,
  PrimitiveDefinition,
  SupplyRating,
} from './types';

/**
 * More Microcontroller boards (#279, ADR-0065): generic look-alikes of the
 * Pro Mini, Pro Micro, Due, XIAO, Black Pill and Digispark, and the
 * USB-serial adapter a board with no USB needs. Each has the real pinout,
 * chip part number, Logic voltage and Pin capabilities, built by
 * `defineBoard` like the rest of the family (`boards.ts`); the Nano-style
 * board is `microcontroller.ts`.
 *
 * - The Pro Mini- and Digispark-style boards sit on the Bench with male
 *   header pins: their inner pads (A4–A7) and the power header across the
 *   Digispark's end can't go in a breadboard's strips without shorting.
 * - The Pro Mini-style board has no USB and no supply of its own: it runs
 *   from its VCC Pin (or RAW, through its regulator), and its `Serial`
 *   reaches the Serial Monitor only through a USB-serial adapter.
 * - The Pro Micro-, Due- and Digispark-style boards have native USB: their
 *   keyboard libraries type into the pretend computer's text box.
 */

/** A small helper for supply ratings on a board's power Pins. */
const supply = (pin: string, reference: string, max: number): SupplyRating => ({
  pin,
  reference,
  max,
  maxReverse: 0.5,
  nameKey: `channel.pin.named:${pin.replace(/_\d+$/, '')}`,
});

/** A definition with extra Settings, primitives and supply ratings added to the built board. */
function withPower(
  def: ComponentDefinition,
  extra: {
    readonly settings?: ComponentDefinition['settings'];
    readonly electrical?: readonly PrimitiveDefinition[];
    readonly supplies: readonly SupplyRating[];
  },
): ComponentDefinition {
  return {
    ...def,
    settings: { ...def.settings, ...extra.settings },
    electrical: [...def.electrical, ...(extra.electrical ?? [])],
    ratings: { ...def.ratings, supplies: extra.supplies },
  };
}

/**
 * A linear regulator from `input` to `output` on the board (a zener
 * reference and an emitter-follower pass transistor, as `regulator()` in
 * `extras.ts`), its output voltage a Param.
 */
function onBoardRegulator(
  id: string,
  input: string,
  output: string,
  gnd: string,
  breakdown: Param,
): PrimitiveDefinition[] {
  return [
    { id: `${id}Bias`, kind: 'resistor', terminals: [input, `#${id}Ref`], resistance: 470 },
    {
      id: `${id}Zener`,
      kind: 'diode',
      terminals: [gnd, `#${id}Ref`],
      saturationCurrent: 1e-14,
      emissionCoefficient: 1,
      seriesResistance: 1,
      breakdownVoltage: breakdown,
      breakdownCurrent: 1e-3,
    },
    {
      id: `${id}Pass`,
      kind: 'bjt',
      terminals: [input, `#${id}Ref`, output],
      polarity: 'npn',
      saturationCurrent: 1e-13,
      forwardBeta: 400,
      reverseBeta: 1,
    },
    // The input loaded lightly, so it never floats with nothing wired to it.
    { id: `${id}Bleed`, kind: 'resistor', terminals: [input, gnd], resistance: 1e6 },
  ];
}

// ---------------------------------------------------------------------------
// Pro Mini-style board (ATmega328P, 5 V 16 MHz or 3.3 V 8 MHz), on the Bench
// ---------------------------------------------------------------------------

/**
 * Its long rows, as on the board (the programming header end first):
 *
 *   near row (z = 0):  TXO RXI RST GND 2 3 4 5 6 7 8 9
 *   far row  (z = −6): RAW GND RST VCC A3 A2 A1 A0 13 12 11 10
 *
 * The six-pin programming header (GRN BLK order: DTR TXO RXI VCC GND GND)
 * runs across the end; A4–A7 are pads inside the far row.
 */
const PRO_MINI_NEAR = ['TXO', 'RXI', 'RST', 'GND', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9'];
const PRO_MINI_FAR = [
  'RAW',
  'GND_2',
  'RST_2',
  'VCC',
  'A3',
  'A2',
  'A1',
  'A0',
  'D13',
  'D12',
  'D11',
  'D10',
];
const PRO_MINI_FTDI = ['DTR', 'TXO_2', 'RXI_2', 'VCC_2', 'GND_3', 'GND_4'];

/** The ATmega328P's Pins on a board that names D0 and D1 RXI and TXO. */
const PRO_MINI_IO: readonly BoardIoPin[] = [
  ...ATMEGA328P_PROFILE.io.map((io) =>
    io.number === 0 ? { ...io, pin: 'RXI' } : io.number === 1 ? { ...io, pin: 'TXO' } : io,
  ),
  ...ATMEGA328P_EXTRA_ANALOG,
];

export const PRO_MINI_PROFILE: BoardProfile = {
  ...ATMEGA328P_PROFILE,
  io: PRO_MINI_IO,
  constants: { ...ATMEGA328P_PROFILE.constants, A6: 20, A7: 21 },
  uarts: [{ port: 'Serial', tx: 'TXO', rx: 'RXI' }],
  noUsb: true,
};

/** The Pro Mini-style board's regulator output by its voltage Setting (V), plus a Vbe. */
export const PRO_MINI_VOLTAGES: Readonly<Record<string, number>> = { '5': 5, '3.3': 3.3 };

export const proMiniBoard: ComponentDefinition = withPower(
  defineBoard({
    id: 'pro-mini-board',
    nameKey: 'component.proMiniBoard.name',
    descriptionKey: 'component.proMiniBoard.description',
    geometry: { kind: 'board' },
    profile: PRO_MINI_PROFILE,
    rows: [
      { z: 0, pins: PRO_MINI_NEAR },
      { z: -6, pins: PRO_MINI_FAR },
      { z: -1, x: -1, across: true, step: -1, pins: PRO_MINI_FTDI },
      { z: -5, x: 4, pins: ['A4', 'A5', 'A6', 'A7'] },
    ],
    logicRail: 'VCC',
    // No USB and no supply of its own: VCC is powered from outside.
    rails: [],
    grounds: ['GND', 'GND_2', 'GND_3', 'GND_4'],
    joined: [
      ['TXO', 'TXO_2'],
      ['RXI', 'RXI_2'],
      ['VCC', 'VCC_2'],
      ['RST', 'RST_2'],
    ],
    passive: ['RST', 'DTR'],
    names: { DTR: 'GRN' },
    nameKeys: {
      VCC: 'pin.mcu.labelled',
      VCC_2: 'pin.mcu.labelled',
      RAW: 'pin.mcu.vin',
      RST: 'pin.mcu.reset',
      RST_2: 'pin.mcu.reset',
      DTR: 'pin.mcu.labelled',
      TXO_2: 'pin.mcu.labelled',
      RXI_2: 'pin.mcu.labelled',
    },
    ledColour: 'green',
    ledResistance: 330,
    program: { default: DEFAULT_PROGRAM },
    bench: { headers: 'pins' },
    body: {
      centre: { x: p(5), z: p(-3) },
      size: { x: 33, z: 18 },
      colour: 0x17548f,
      features: [
        feature('chip', 'chip', box(p(6), p(-2.9), 7, 7, 1, true), {
          params: { part: 'ATmega328P' },
          leads: { count: 32, polarised: true },
        }),
        feature('crystal', 'crystal', box(p(2.6), p(-1.8), 3.2, 1.3, 0.9), {
          params: { frequency: '16' },
          leads: { count: 3, polarised: false },
        }),
        feature('regulator', 'regulator', box(p(1.6), p(-4.1), 3, 3, 1.1), {
          params: { part: 'MIC5205' },
          leads: { count: 5, polarised: true },
        }),
        feature('reset', 'button', box(p(9.7), p(-3), 3.4, 3.4, 1.6), {
          leads: { count: 4, polarised: false },
        }),
        feature('ledBuiltin', 'led', box(p(10.8), p(-1.6), 1.6, 0.8, 0.6), {
          leads: { count: 2, polarised: true },
        }),
        feature('ledPower', 'led', box(p(10.8), p(-4.4), 1.6, 0.8, 0.6), {
          leads: { count: 2, polarised: true },
        }),
        feature(
          'headers',
          'header',
          headerBoxes(
            [
              [0, 0, 11],
              [-6, 0, 11],
              [-5, 4, 7],
            ],
            6,
          ),
          { key: 'headerPins', leads: { count: 28, polarised: false } },
        ),
        feature('ftdiHeader', 'header', box(p(-1), p(-3.5), PITCH_MM, p(6), 6), {
          leads: { count: 6, polarised: false },
        }),
      ],
    },
  }),
  {
    settings: { voltage: { type: 'enum', options: ['5', '3.3'], default: '5' } },
    // RAW through the regulator to VCC: 5 V or 3.3 V, as the board was bought.
    electrical: onBoardRegulator('reg', 'RAW', 'VCC', 'GND', {
      lookup: 'voltage',
      table: { '5': 5.62, '3.3': 3.92 },
    }),
    supplies: [
      // The ATmega328P works to 5.5 V; RAW feeds a regulator rated to 12 V.
      supply('VCC', 'GND', 5.5),
      supply('RAW', 'GND', 12),
    ],
  },
);

// ---------------------------------------------------------------------------
// Pro Micro-style board (ATmega32U4, native USB), straddling the breadboard
// ---------------------------------------------------------------------------

/**
 *   near row (z = 0):  TXO RXI GND GND 2 3 4 5 6 7 8 9
 *   far row  (z = −6): RAW GND RST VCC A3 A2 A1 A0 15 14 16 10
 *
 * The micro USB socket is at the TXO end. D4, D6, D8, D9 and D10 are also
 * analog inputs (A6–A10); D14–D16 are SPI's MISO, SCK and MOSI.
 */
const PRO_MICRO_NEAR = [
  'TXO',
  'RXI',
  'GND',
  'GND_2',
  'D2',
  'D3',
  'D4',
  'D5',
  'D6',
  'D7',
  'D8',
  'D9',
];
const PRO_MICRO_FAR = [
  'RAW',
  'GND_3',
  'RST',
  'VCC',
  'A3',
  'A2',
  'A1',
  'A0',
  'D15',
  'D14',
  'D16',
  'D10',
];
/** Digital Pin number → ADC channel on the ATmega32U4 (A6–A10 on D4, D6, D8, D9, D10). */
const PRO_MICRO_DIGITAL_ADC: Readonly<Record<number, number>> = { 4: 6, 6: 7, 8: 8, 9: 9, 10: 10 };
/** The RX LED: on Pin 17 (PB0, the SPI SS line), lit by LOW. It isn't on a header. */
export const PRO_MICRO_RX_LED = 17;

export const PRO_MICRO_PROFILE: BoardProfile = {
  kind: 'microcontroller',
  chip: 'ATmega32U4',
  clockMHz: 16,
  flashKB: 32,
  ramKB: 2.5,
  logicVoltage: 5,
  inputThreshold: { low: 0.3, high: 0.6 },
  adcBits: 10,
  io: [
    { pin: 'RXI', number: 0 },
    { pin: 'TXO', number: 1 },
    ...[2, 3, 4, 5, 6, 7, 8, 9, 10, 14, 15, 16].map((n): BoardIoPin => ({
      pin: `D${n}`,
      number: n,
      ...(PRO_MICRO_DIGITAL_ADC[n] !== undefined && { adc: PRO_MICRO_DIGITAL_ADC[n] }),
      ...([3, 5, 6, 9, 10].includes(n) && { pwm: true }),
    })),
    ...MCU_ANALOG_PINS.slice(0, 4).map((pin, i) => ({ pin, number: 18 + i, adc: i })),
    { pin: '#RXLED', number: PRO_MICRO_RX_LED },
  ],
  constants: {
    LED_BUILTIN: PRO_MICRO_RX_LED,
    LED_BUILTIN_RX: PRO_MICRO_RX_LED,
    A0: 18,
    A1: 19,
    A2: 20,
    A3: 21,
    A6: 4,
    A7: 6,
    A8: 8,
    A9: 9,
    A10: 10,
    SDA: 2,
    SCL: 3,
    SS: PRO_MICRO_RX_LED,
    MOSI: 16,
    MISO: 14,
    SCK: 15,
  },
  ledBuiltin: PRO_MICRO_RX_LED,
  ledActiveLow: true,
  pwmFrequency: 490.2,
  // `Serial` is the USB port itself; the TXO and RXI Pins are `Serial1`.
  uarts: [{ port: 'Serial1', tx: 'TXO', rx: 'RXI' }],
  // INT0–INT3 and INT6, in the Arduino core's order.
  interruptPins: [3, 2, 0, 1, 7],
  interruptsByNumber: true,
  i2c: { sda: 'D2', scl: 'D3' },
  spi: [{ port: 'SPI', sck: 'D15', mosi: 'D16', miso: 'D14', cs: 'D10' }],
  libraries: ['Keyboard', 'Mouse'],
  languages: ['c'],
  wifi: false,
  bluetooth: false,
  usbHid: true,
};

/** A Pro Micro Program that types a line into the computer once, from its USB keyboard. */
export const PRO_MICRO_DEFAULT_PROGRAM = DEFAULT_PROGRAM;

export const proMicroBoard: ComponentDefinition = withPower(
  defineBoard({
    id: 'pro-micro-board',
    nameKey: 'component.proMicroBoard.name',
    descriptionKey: 'component.proMicroBoard.description',
    geometry: { kind: 'board' },
    profile: PRO_MICRO_PROFILE,
    rows: [
      { z: 0, pins: PRO_MICRO_NEAR },
      { z: -6, pins: PRO_MICRO_FAR },
    ],
    logicRail: 'VCC',
    rails: [{ pin: 'VCC', volts: 5, seriesResistance: 0.1 }],
    grounds: ['GND', 'GND_2', 'GND_3'],
    // RAW is fed from USB through a diode (below), so a supply on it isn't fought.
    passive: ['RST', 'RAW'],
    nameKeys: { VCC: 'pin.mcu.fiveVolts', RAW: 'pin.mcu.vin', RST: 'pin.mcu.reset' },
    ledColour: 'yellow',
    program: { default: PRO_MICRO_DEFAULT_PROGRAM },
    body: {
      centre: { x: p(5), z: p(-3) },
      size: { x: 33, z: 18 },
      colour: 0x1d1d22,
      features: [
        feature('chip', 'chip', box(p(6.2), p(-3), 10, 10, 1.2), {
          params: { part: 'ATmega32U4' },
          leads: { count: 44, polarised: true },
        }),
        feature('crystal', 'crystal', box(p(2.3), p(-1.4), 3.2, 2.5, 0.8), {
          params: { frequency: '16' },
          leads: { count: 4, polarised: false },
        }),
        feature('regulator', 'regulator', box(p(2.3), p(-4.6), 3, 3, 1.1), {
          params: { part: 'MIC5219' },
          leads: { count: 5, polarised: true },
        }),
        feature('usb', 'usb', box(p(-1.1), p(-3), 5.6, 7.5, 2.6), {
          key: 'usbHid',
          leads: { count: 5, polarised: true },
        }),
        feature('ledBuiltin', 'led', box(p(10.5), p(-1.7), 1.6, 0.8, 0.6), {
          leads: { count: 2, polarised: true },
        }),
        feature('ledPower', 'led', box(p(10.5), p(-4.3), 1.6, 0.8, 0.6), {
          leads: { count: 2, polarised: true },
        }),
        feature(
          'headers',
          'header',
          headerBoxes(
            [
              [0, 0, 11],
              [-6, 0, 11],
            ],
            0.2,
          ),
          { key: 'headerPins', leads: { count: 24, polarised: false } },
        ),
      ],
    },
  }),
  // RAW takes 5–12 V when the board isn't on USB.
  {
    electrical: [
      // The USB 5 V reaches RAW through a Schottky diode: about 4.7 V there.
      {
        id: 'usbRaw',
        kind: 'voltageSource',
        terminals: ['#usbRaw', 'GND'],
        voltage: 5,
        seriesResistance: 0.3,
      },
      {
        id: 'rawDiode',
        kind: 'diode',
        terminals: ['#usbRaw', 'RAW'],
        saturationCurrent: 1e-7,
        emissionCoefficient: 1,
        seriesResistance: 0.2,
      },
    ],
    supplies: [supply('RAW', 'GND', 12)],
  },
);

// ---------------------------------------------------------------------------
// Due-style board (SAM3X8E, 3.3 V, two DACs), on the Bench
// ---------------------------------------------------------------------------

const DUE_DIGITAL = Array.from({ length: 54 }, (_, i) => `D${i}`);
const DUE_ANALOG = Array.from({ length: 12 }, (_, i) => `A${i}`);
/** DAC0 and DAC1 give 1/6 to 5/6 of 3.3 V, as the SAM3X8E's DACs do. */
export const DUE_DAC_RANGE = { min: 1 / 6, max: 5 / 6 } as const;

/** Program numbers beyond the Mega's: DAC0 66, DAC1 67, CANRX 68, CANTX 69, SDA1 70, SCL1 71, SPI 74–76. */
export const DUE_NUMBERS: Readonly<Record<string, number>> = {
  DAC0: 66,
  DAC1: 67,
  CANRX: 68,
  CANTX: 69,
  SDA1: 70,
  SCL1: 71,
  MISO: 74,
  MOSI: 75,
  SCK: 76,
};

export const DUE_PROFILE: BoardProfile = {
  kind: 'microcontroller',
  chip: 'SAM3X8E',
  clockMHz: 84,
  flashKB: 512,
  ramKB: 96,
  logicVoltage: 3.3,
  inputThreshold: { low: 0.3, high: 0.7 },
  adcBits: 12,
  io: [
    ...DUE_DIGITAL.map((pin, number) => ({
      pin,
      number,
      ...(number >= 2 && number <= 13 && { pwm: true }),
    })),
    ...DUE_ANALOG.map((pin, i) => ({ pin, number: 54 + i, adc: i })),
    ...Object.entries(DUE_NUMBERS).map(([pin, number]) => ({
      pin,
      number,
      ...((pin === 'DAC0' || pin === 'DAC1') && { dac: DUE_DAC_RANGE }),
    })),
  ],
  constants: {
    LED_BUILTIN: 13,
    ...Object.fromEntries(DUE_ANALOG.map((pin, i) => [pin, 54 + i])),
    ...DUE_NUMBERS,
    SDA: 20,
    SCL: 21,
    SS: 10,
  },
  ledBuiltin: 13,
  pwmFrequency: 1000,
  uarts: [
    { port: 'Serial', tx: 'D1', rx: 'D0' },
    { port: 'Serial1', tx: 'D18', rx: 'D19' },
    { port: 'Serial2', tx: 'D16', rx: 'D17' },
    { port: 'Serial3', tx: 'D14', rx: 'D15' },
  ],
  i2c: { sda: 'D20', scl: 'D21' },
  // SPI is only on the six-pin SPI header in the middle of the board.
  spi: [{ port: 'SPI', sck: 'SCK', mosi: 'MOSI', miso: 'MISO', cs: 'D10' }],
  // The programming port's USB socket is `Serial`, through the ATmega16U2 (ADR-0071).
  usb: { pin: 'USB', port: 'Serial' },
  // The native USB port is a keyboard and mouse to the computer.
  libraries: ['Keyboard', 'Mouse'],
  languages: ['c'],
  wifi: false,
  bluetooth: false,
  usbHid: true,
};

export const dueBoard: ComponentDefinition = withPower(
  defineBoard({
    id: 'due-board',
    nameKey: 'component.dueBoard.name',
    descriptionKey: 'component.dueBoard.description',
    geometry: { kind: 'board' },
    profile: DUE_PROFILE,
    rows: [
      { z: 0, x: 1, pins: ['IOREF', 'RESET', '3V3', '5V', 'GND', 'GND_2', 'VIN'] },
      { z: 0, x: 9, pins: DUE_ANALOG.slice(0, 8) },
      { z: 0, x: 18, pins: [...DUE_ANALOG.slice(8), 'DAC0', 'DAC1', 'CANRX', 'CANTX'] },
      {
        z: -19,
        x: -4,
        pins: ['SCL1', 'SDA1', 'AREF', 'GND_3', 'D13', 'D12', 'D11', 'D10', 'D9', 'D8'],
      },
      { z: -19, x: 7, pins: ['D7', 'D6', 'D5', 'D4', 'D3', 'D2', 'D1', 'D0'] },
      { z: -19, x: 17, pins: ['D14', 'D15', 'D16', 'D17', 'D18', 'D19', 'D20', 'D21'] },
      {
        z: -18,
        x: 27,
        across: true,
        pins: ['5V_2', ...Array.from({ length: 16 }, (_, i) => `D${22 + 2 * i}`), 'GND_4'],
      },
      {
        z: -18,
        x: 28,
        across: true,
        pins: ['5V_3', ...Array.from({ length: 16 }, (_, i) => `D${23 + 2 * i}`), 'GND_5'],
      },
      // The SPI header (2 × 3): MISO 5V / SCK MOSI / RESET GND.
      { z: -9, x: 22, pins: ['MISO', '5V_4'] },
      { z: -10, x: 22, pins: ['SCK', 'MOSI'] },
      { z: -11, x: 22, pins: ['RESET_2', 'GND_6'] },
      // The programming port: a Wire from here to another board's USB is a USB link.
      { z: -11, x: -10, pins: ['USB'] },
    ],
    logicRail: '3V3',
    rails: [
      { pin: '3V3', volts: 3.3, seriesResistance: 0.3 },
      { pin: '5V', volts: 5, seriesResistance: 0.05 },
      // IOREF tells shields the Logic voltage: 3.3 V here.
      { pin: 'IOREF', volts: 3.3, seriesResistance: 1 },
    ],
    grounds: ['GND', 'GND_2', 'GND_3', 'GND_4', 'GND_5', 'GND_6'],
    joined: [
      ['5V', '5V_2'],
      ['5V', '5V_3'],
      ['5V', '5V_4'],
      ['RESET', 'RESET_2'],
    ],
    passive: ['VIN', 'RESET', 'AREF'],
    nameKeys: {
      VIN: 'pin.mcu.vin',
      IOREF: 'pin.mcu.labelled',
      '5V_2': 'pin.mcu.fiveVolts',
      '5V_3': 'pin.mcu.fiveVolts',
      '5V_4': 'pin.mcu.fiveVolts',
      RESET: 'pin.mcu.reset',
      RESET_2: 'pin.mcu.reset',
    },
    ledColour: 'yellow',
    ledResistance: 330,
    program: { default: DEFAULT_PROGRAM },
    bench: { headers: 'sockets' },
    body: {
      centre: { x: p(9.25), z: p(-9.5) },
      size: { x: 102.9, z: 53.3 },
      colour: 0x14597a,
      features: [
        feature('chip', 'chip', box(p(10), p(-9.5), 20, 20, 1.4), {
          params: { part: 'SAM3X8E' },
          leads: { count: 144, polarised: true },
        }),
        feature('usbSerial', 'usbSerial', box(p(-5), p(-12.5), 5, 5, 1), {
          params: { part: 'ATmega16U2' },
          leads: { count: 32, polarised: true },
        }),
        feature('regulator', 'regulator', box(p(-5.5), p(-5), 6.5, 7, 1.8), {
          params: { part: 'LM1117' },
          leads: { count: 4, polarised: true },
        }),
        feature('crystal', 'crystal', box(p(2), p(-14.5), 11, 4.6, 3.5), {
          params: { frequency: '12' },
          leads: { count: 2, polarised: false },
        }),
        feature('reset', 'button', box(p(-8.5), p(-17.4), 6, 6, 3.5), {
          leads: { count: 4, polarised: false },
        }),
        feature('erase', 'button', box(p(-1.5), p(-17.4), 6, 6, 3.5), {
          leads: { count: 4, polarised: false },
        }),
        feature('usb', 'usb', box(-26, p(-11), 5.6, 7.5, 2.6), {
          key: 'usbMicro',
          leads: { count: 5, polarised: true },
        }),
        feature('usbNative', 'usb', box(-26, p(-16), 5.6, 7.5, 2.6), {
          key: 'usbHid',
          leads: { count: 5, polarised: true },
        }),
        feature('dcJack', 'dcJack', box(-25, p(-3), 14, 9, 11), {
          leads: { count: 3, polarised: true },
        }),
        feature('ledBuiltin', 'led', box(p(1.5), p(-16.2), 1.6, 0.8, 0.6), {
          leads: { count: 2, polarised: true },
        }),
        feature('ledPower', 'led', box(p(12.5), p(-16.2), 1.6, 0.8, 0.6), {
          leads: { count: 2, polarised: true },
        }),
        feature('spiHeader', 'icsp', box(p(22.5), p(-10), 5, 7.6, 8.5), {
          leads: { count: 6, polarised: true },
        }),
        feature(
          'headerDigital',
          'header',
          headerBoxes(
            [
              [-19, -4, 5],
              [-19, 7, 14],
              [-19, 17, 24],
            ],
            8.5,
          ),
          { leads: { count: 26, polarised: false } },
        ),
        feature('headerPower', 'header', headerBoxes([[0, 0, 7]], 8.5), {
          leads: { count: 8, polarised: false },
        }),
        feature(
          'headerAnalog',
          'header',
          headerBoxes(
            [
              [0, 9, 16],
              [0, 18, 25],
            ],
            8.5,
          ),
          { leads: { count: 16, polarised: false } },
        ),
        feature('headerDouble', 'header', box(p(27.5), p(-9.5), p(2), p(18), 8.5), {
          leads: { count: 36, polarised: false },
        }),
      ],
    },
  }),
  // VIN feeds the board's regulators: 7–12 V.
  { supplies: [supply('VIN', 'GND', 12)] },
);

// ---------------------------------------------------------------------------
// XIAO-style board (SAMD21), straddling the breadboard
// ---------------------------------------------------------------------------

/**
 * Seven castellated Pins each side, the USB-C socket at the D0 end:
 *
 *   near row (z = 0):  D0 D1 D2 D3 D4 D5 D6
 *   far row  (z = −6): 5V GND 3V3 D10 D9 D8 D7
 *
 * Every Pin is an analog input (A0–A10); D0 is also the DAC.
 */
export const XIAO_USER_LED = 13;

export const XIAO_PROFILE: BoardProfile = {
  kind: 'microcontroller',
  chip: 'ATSAMD21G18',
  clockMHz: 48,
  flashKB: 256,
  ramKB: 32,
  logicVoltage: 3.3,
  inputThreshold: { low: 0.3, high: 0.6 },
  adcBits: 12,
  io: [
    ...Array.from({ length: 11 }, (_, n): BoardIoPin => ({
      pin: `D${n}`,
      number: n,
      adc: n,
      // D0 is the DAC: `analogWrite(A0, v)` gives a steady voltage there.
      ...(n === 0 ? { dac: { min: 0, max: 1 } } : { pwm: true }),
    })),
    { pin: '#LED', number: XIAO_USER_LED },
  ],
  constants: {
    LED_BUILTIN: XIAO_USER_LED,
    ...Object.fromEntries(Array.from({ length: 11 }, (_, n) => [`A${n}`, n])),
    DAC0: 0,
    SDA: 4,
    SCL: 5,
    SCK: 8,
    MISO: 9,
    MOSI: 10,
  },
  ledBuiltin: XIAO_USER_LED,
  ledActiveLow: true,
  pwmFrequency: 732,
  uarts: [{ port: 'Serial1', tx: 'D6', rx: 'D7' }],
  i2c: { sda: 'D4', scl: 'D5' },
  spi: [{ port: 'SPI', sck: 'D8', mosi: 'D10', miso: 'D9', cs: 'D3' }],
  portAliases: { UART0: 'Serial1' },
  // MicroPython names its Pins `A0_D0`, `D0` or `A0`.
  pythonPins: {
    ...Object.fromEntries(
      Array.from({ length: 11 }, (_, n) => [
        [`D${n}`, n],
        [`A${n}`, n],
        [`A${n}_D${n}`, n],
      ]).flat(),
    ),
    USER_LED: XIAO_USER_LED,
  },
  languages: ['c', 'python'],
  pythonModules: MICROPYTHON_MODULES,
  wifi: false,
  bluetooth: false,
};

export const XIAO_DEFAULT_PYTHON = `from machine import Pin
import time

# The yellow LED on the board is lit by LOW.
led = Pin("USER_LED", Pin.OUT)

while True:
    led.value(not led.value())
    time.sleep(0.5)
`;

export const xiaoBoard: ComponentDefinition = defineBoard({
  id: 'xiao-board',
  nameKey: 'component.xiaoBoard.name',
  descriptionKey: 'component.xiaoBoard.description',
  geometry: { kind: 'board' },
  profile: XIAO_PROFILE,
  rows: [
    { z: 0, pins: ['D0', 'D1', 'D2', 'D3', 'D4', 'D5', 'D6'] },
    { z: -6, pins: ['5V', 'GND', '3V3', 'D10', 'D9', 'D8', 'D7'] },
  ],
  logicRail: '3V3',
  rails: [
    { pin: '3V3', volts: 3.3, seriesResistance: 0.3 },
    // 5V is the USB 5 V, through a diode.
    { pin: '5V', volts: 4.7, seriesResistance: 0.3 },
  ],
  grounds: ['GND'],
  ledColour: 'yellow',
  ledResistance: 330,
  program: { default: DEFAULT_PROGRAM, defaults: { python: XIAO_DEFAULT_PYTHON } },
  body: {
    centre: { x: p(3), z: p(-3) },
    size: { x: 21, z: 17.5 },
    colour: 0x1b1b1f,
    features: [
      feature('chip', 'chip', box(p(3.6), p(-3), 7, 7, 0.9), {
        params: { part: 'ATSAMD21G18' },
        leads: { count: 48, polarised: true },
      }),
      feature('crystal', 'crystal', box(p(5.8), p(-1.6), 2, 1.2, 0.6), {
        params: { frequency: '0.032768' },
        leads: { count: 2, polarised: false },
      }),
      feature('regulator', 'regulator', box(p(5.8), p(-4.4), 3, 3, 1.1), {
        params: { part: 'XC6206' },
        leads: { count: 3, polarised: true },
      }),
      feature('usb', 'usb', box(-2, p(-3), 7.3, 9, 3.2), {
        key: 'usbC',
        leads: { count: 16, polarised: true },
      }),
      feature('ledBuiltin', 'led', box(p(1.2), p(-1.4), 1.2, 0.6, 0.5), {
        leads: { count: 2, polarised: true },
      }),
      feature('ledPower', 'led', box(p(1.2), p(-4.6), 1.2, 0.6, 0.5), {
        leads: { count: 2, polarised: true },
      }),
      feature(
        'headers',
        'header',
        headerBoxes(
          [
            [0, 0, 6],
            [-6, 0, 6],
          ],
          0.2,
        ),
        { key: 'headerPins', leads: { count: 14, polarised: false } },
      ),
    ],
  },
});

// ---------------------------------------------------------------------------
// Black Pill-style board (STM32F411), straddling the breadboard
// ---------------------------------------------------------------------------

/** Program numbers, as for the Blue Pill-style board: PA0–PA15 0–15, PB0–PB15 16–31, PC13–15 45–47. */
const stm = (pin: string): number =>
  ({ A: 0, B: 16, C: 32 })[pin[1] as 'A' | 'B' | 'C'] + Number(pin.slice(2));

const BLACK_PILL_NEAR = [
  'PB12',
  'PB13',
  'PB14',
  'PB15',
  'PA8',
  'PA9',
  'PA10',
  'PA11',
  'PA12',
  'PA15',
  'PB3',
  'PB4',
  'PB5',
  'PB6',
  'PB7',
  'PB8',
  'PB9',
  '5V',
  'GND',
  '3V3',
];
const BLACK_PILL_FAR = [
  'VB',
  'PC13',
  'PC14',
  'PC15',
  'R',
  'PA0',
  'PA1',
  'PA2',
  'PA3',
  'PA4',
  'PA5',
  'PA6',
  'PA7',
  'PB0',
  'PB1',
  'PB2',
  'PB10',
  '3V3_2',
  'GND_2',
  '5V_2',
];
const BLACK_PILL_IO_PINS = [...BLACK_PILL_NEAR, ...BLACK_PILL_FAR].filter((p) =>
  /^P[ABC]\d+$/.test(p),
);
const BLACK_PILL_ADC = [...Array.from({ length: 8 }, (_, i) => `PA${i}`), 'PB0', 'PB1'];
/** Pins that aren't 5 V tolerant: the analog-capable ones and the RTC Pins. */
const BLACK_PILL_NOT_FT = new Set([...BLACK_PILL_ADC, 'PC13', 'PC14', 'PC15']);
const BLACK_PILL_PWM = new Set([
  'PA0',
  'PA1',
  'PA2',
  'PA3',
  'PA5',
  'PA6',
  'PA7',
  'PA8',
  'PA9',
  'PA10',
  'PA15',
  'PB0',
  'PB1',
  'PB3',
  'PB4',
  'PB5',
  'PB6',
  'PB7',
  'PB8',
  'PB9',
  'PB10',
  'PB13',
  'PB14',
  'PB15',
]);

export const BLACK_PILL_PROFILE: BoardProfile = {
  kind: 'microcontroller',
  chip: 'STM32F411CE',
  clockMHz: 100,
  flashKB: 512,
  ramKB: 128,
  logicVoltage: 3.3,
  inputThreshold: { low: 0.35, high: 0.65 },
  adcBits: 12,
  io: BLACK_PILL_IO_PINS.map((pin) => ({
    pin,
    number: stm(pin),
    ...(BLACK_PILL_ADC.includes(pin) && { adc: BLACK_PILL_ADC.indexOf(pin) }),
    ...(BLACK_PILL_PWM.has(pin) && { pwm: true }),
    ...(!BLACK_PILL_NOT_FT.has(pin) && { fiveVoltTolerant: true }),
  })),
  constants: {
    ...Object.fromEntries(BLACK_PILL_IO_PINS.map((pin) => [pin, stm(pin)])),
    ...Object.fromEntries(BLACK_PILL_ADC.map((pin, i) => [`A${i}`, stm(pin)])),
    LED_BUILTIN: stm('PC13'),
    // The KEY button pulls PA0 to ground.
    USER_BTN: stm('PA0'),
  },
  ledBuiltin: stm('PC13'),
  ledActiveLow: true,
  pwmFrequency: 1000,
  uarts: [
    { port: 'Serial1', tx: 'PA9', rx: 'PA10' },
    { port: 'Serial2', tx: 'PA2', rx: 'PA3' },
  ],
  i2c: { sda: 'PB7', scl: 'PB6' },
  spi: [{ port: 'SPI', sck: 'PA5', mosi: 'PA7', miso: 'PA6', cs: 'PA4' }],
  // MicroPython's UART(1) and UART(2).
  portAliases: { UART1: 'Serial1', UART2: 'Serial2' },
  // MicroPython names an STM32's Pins by port: `Pin('C13')`, also `'PC13'`.
  pythonPins: Object.fromEntries(
    BLACK_PILL_IO_PINS.flatMap((pin) => [
      [pin, stm(pin)],
      [pin.slice(1), stm(pin)],
    ]),
  ),
  languages: ['c', 'python'],
  pythonModules: MICROPYTHON_MODULES,
  wifi: false,
  bluetooth: false,
};

export const BLACK_PILL_DEFAULT_PYTHON = `from machine import Pin
import time

# The blue LED on the board is C13, lit by LOW.
led = Pin("C13", Pin.OUT)

while True:
    led.value(not led.value())
    time.sleep(0.5)
`;

export const blackPillBoard: ComponentDefinition = defineBoard({
  id: 'black-pill-board',
  nameKey: 'component.blackPillBoard.name',
  descriptionKey: 'component.blackPillBoard.description',
  geometry: { kind: 'board' },
  profile: BLACK_PILL_PROFILE,
  rows: [
    { z: 0, pins: BLACK_PILL_NEAR },
    { z: -6, pins: BLACK_PILL_FAR },
  ],
  logicRail: '3V3',
  rails: [
    { pin: '3V3', volts: 3.3, seriesResistance: 0.3 },
    { pin: '5V', volts: 5, seriesResistance: 0.1 },
  ],
  grounds: ['GND', 'GND_2'],
  joined: [
    ['3V3', '3V3_2'],
    ['5V', '5V_2'],
  ],
  passive: ['VB', 'R'],
  nameKeys: {
    '3V3_2': 'pin.mcu.threeVolts',
    '5V_2': 'pin.mcu.fiveVolts',
    VB: 'pin.mcu.labelled',
    R: 'pin.mcu.reset',
  },
  ledColour: 'blue',
  ledResistance: 100,
  program: { default: DEFAULT_PROGRAM, defaults: { python: BLACK_PILL_DEFAULT_PYTHON } },
  body: {
    centre: { x: p(9.5), z: p(-3) },
    size: { x: 53.3, z: 20.8 },
    colour: 0x161618,
    features: [
      feature('chip', 'chip', box(p(9.5), p(-3), 7, 7, 0.6), {
        params: { part: 'STM32F411CE' },
        leads: { count: 48, polarised: true },
      }),
      feature('crystal', 'crystal', box(p(5.6), p(-3.6), 3.2, 2.5, 0.8), {
        params: { frequency: '25' },
        leads: { count: 4, polarised: false },
      }),
      feature('crystalRtc', 'crystal', box(p(13.2), p(-1.5), 2, 1.2, 0.6), {
        key: 'crystal',
        params: { frequency: '0.032768' },
        leads: { count: 2, polarised: false },
      }),
      feature('regulator', 'regulator', box(p(16), p(-1.6), 3, 3, 1.1), {
        params: { part: 'ME6211' },
        leads: { count: 5, polarised: true },
      }),
      feature('boot', 'button', box(p(13.4), p(-4.4), 4, 3, 1.5), {
        leads: { count: 4, polarised: false },
      }),
      feature('reset', 'button', box(p(5.6), p(-1.3), 4, 3, 1.5), {
        leads: { count: 4, polarised: false },
      }),
      feature('key', 'button', box(p(5.6), p(-5.2), 4, 3, 1.5), {
        leads: { count: 4, polarised: false },
      }),
      feature('usb', 'usb', box(p(20.1), p(-3), 7.3, 9, 3.2), {
        key: 'usbC',
        leads: { count: 16, polarised: true },
      }),
      feature('ledBuiltin', 'led', box(p(17.2), p(-4.6), 1.6, 0.8, 0.6), {
        leads: { count: 2, polarised: true },
      }),
      feature('ledPower', 'led', box(p(17.2), p(-3), 1.6, 0.8, 0.6), {
        leads: { count: 2, polarised: true },
      }),
      feature('swd', 'header', box(p(1.4), p(-3), PITCH_MM, p(4), 0.2), {
        leads: { count: 4, polarised: true },
      }),
      feature(
        'headers',
        'header',
        headerBoxes(
          [
            [0, 0, 19],
            [-6, 0, 19],
          ],
          0.2,
        ),
        { key: 'headerPins', leads: { count: 40, polarised: false } },
      ),
    ],
  },
});

// ---------------------------------------------------------------------------
// Digispark-style board (ATtiny85, USB keyboard), on the Bench
// ---------------------------------------------------------------------------

/**
 * P5 … P0 along one side (P5 by the USB plug), and the power header across
 * the far end: 5V, GND, VIN. P3 and P4 are also the USB data lines; P3
 * has the USB's 1.5 kΩ pull-up, so it reads HIGH with nothing on it.
 */
export const DIGISPARK_PROFILE: BoardProfile = {
  kind: 'microcontroller',
  chip: 'ATtiny85',
  clockMHz: 16.5,
  flashKB: 8,
  ramKB: 0.5,
  logicVoltage: 5,
  inputThreshold: { low: 0.3, high: 0.6 },
  adcBits: 10,
  io: [
    { pin: 'P0', number: 0, pwm: true },
    { pin: 'P1', number: 1, pwm: true },
    { pin: 'P2', number: 2, adc: 1 },
    { pin: 'P3', number: 3, adc: 3 },
    { pin: 'P4', number: 4, adc: 2, pwm: true },
    { pin: 'P5', number: 5, adc: 0 },
  ],
  constants: { LED_BUILTIN: 1, A0: 5, A1: 2, A2: 4, A3: 3 },
  ledBuiltin: 1,
  pwmFrequency: 504,
  // No UART: the Digispark's USB is a keyboard, not a serial port.
  uarts: [],
  // INT0 on P2; pin-change interrupts on the rest.
  i2c: { sda: 'P0', scl: 'P2' },
  libraries: ['DigiKeyboard'],
  languages: ['c'],
  wifi: false,
  bluetooth: false,
  usbHid: true,
};

/** The Digispark-style board's first Program: a Blink on its LED (P1). */
export const DIGISPARK_DEFAULT_PROGRAM = `void setup() {
  pinMode(1, OUTPUT);
}

void loop() {
  digitalWrite(1, HIGH);
  delay(1000);
  digitalWrite(1, LOW);
  delay(1000);
}
`;

export const digisparkBoard: ComponentDefinition = withPower(
  defineBoard({
    id: 'digispark-board',
    nameKey: 'component.digisparkBoard.name',
    descriptionKey: 'component.digisparkBoard.description',
    geometry: { kind: 'board' },
    profile: DIGISPARK_PROFILE,
    rows: [
      { z: 0, pins: ['P5', 'P4', 'P3', 'P2', 'P1', 'P0'] },
      { z: -2, x: 7, across: true, step: -1, pins: ['5V', 'GND', 'VIN'] },
    ],
    logicRail: '5V',
    rails: [{ pin: '5V', volts: 5, seriesResistance: 0.1 }],
    grounds: ['GND'],
    // VIN feeds the 78M05 only when the board isn't on USB, which it always is here.
    passive: ['VIN'],
    nameKeys: { VIN: 'pin.mcu.vin' },
    ledColour: 'red',
    program: { default: DIGISPARK_DEFAULT_PROGRAM },
    bench: { headers: 'pins' },
    body: {
      centre: { x: p(3.2), z: p(-3) },
      size: { x: 22, z: 18.9 },
      colour: 0x1d4fa3,
      features: [
        feature('chip', 'chip', box(p(3.2), p(-3.4), 5, 6.2, 1.5), {
          params: { part: 'ATtiny85' },
          leads: { count: 8, polarised: true },
        }),
        feature('regulator', 'regulator', box(p(5.6), p(-5.6), 6.5, 6.1, 2.3), {
          params: { part: '78M05' },
          leads: { count: 3, polarised: true },
        }),
        feature('usbPlug', 'usb', box(-9.1, p(-3), 12.1, 12, 0.1), {
          key: 'usbPlug',
          leads: { count: 4, polarised: true },
        }),
        feature('ledBuiltin', 'led', box(p(0.4), p(-1.6), 1.6, 0.8, 0.6), {
          leads: { count: 2, polarised: true },
        }),
        feature('ledPower', 'led', box(p(0.4), p(-5.4), 1.6, 0.8, 0.6), {
          leads: { count: 2, polarised: true },
        }),
        feature('headers', 'header', headerBoxes([[0, 0, 5]], 6), {
          key: 'headerPins',
          leads: { count: 6, polarised: false },
        }),
        feature('headerPower', 'header', box(p(7), p(-3), PITCH_MM, p(3), 6), {
          leads: { count: 3, polarised: false },
        }),
      ],
    },
  }),
  {
    electrical: [
      // The USB D− line's 1.5 kΩ pull-up on P3.
      { id: 'usbPullup', kind: 'resistor', terminals: ['P3', '5V'], resistance: 1500 },
    ],
    // The 78M05 takes up to 35 V; above about 16 V it runs hot.
    supplies: [supply('VIN', 'GND', 16)],
  },
);

// ---------------------------------------------------------------------------
// USB-serial adapter (FTDI-style), in the breadboard
// ---------------------------------------------------------------------------

/**
 * A six-pin USB-to-serial adapter, its header in the order a Pro Mini's
 * programming header takes it: DTR RXD TXD VCC CTS GND. Its USB socket goes
 * to the computer (the Serial Monitor); its jumper picks 5 V or 3.3 V for
 * VCC and the signal levels.
 */
const ADAPTER_PINS: readonly [string, string, string][] = [
  ['dtr', 'DTR', 'pin.mcu.labelled'],
  ['rxd', 'RXD', 'pin.mcu.labelled'],
  ['txd', 'TXD', 'pin.mcu.labelled'],
  ['vcc', 'VCC', 'pin.mcu.labelled'],
  ['cts', 'CTS', 'pin.mcu.labelled'],
  ['gnd', 'GND', 'pin.ground'],
];

export const usbSerialAdapter: ComponentDefinition = {
  id: 'usb-serial-adapter',
  nameKey: 'component.usbSerialAdapter.name',
  descriptionKey: 'component.usbSerialAdapter.description',
  category: 'ic',
  group: 'microcontrollers',
  geometry: { kind: 'usbSerialAdapter' },
  pins: ADAPTER_PINS.map(([id, name, nameKey], i) => ({
    id,
    name,
    nameKey,
    offset: { x: i, z: 0 },
    optional: id !== 'gnd',
  })),
  settings: { voltage: { type: 'enum', options: ['5', '3.3'], default: '5' } },
  electrical: [
    // VCC: the USB 5 V, or the chip's own 3.3 V regulator, by the jumper.
    {
      id: 'supply',
      kind: 'voltageSource',
      terminals: ['vcc', 'gnd'],
      voltage: { lookup: 'voltage', table: { '5': 5, '3.3': 3.3 } },
      seriesResistance: 0.3,
    },
    {
      id: 'bridge',
      kind: 'digitalBlock',
      logic: 'usbSerialAdapter',
      inputs: { RXD: { terminal: 'rxd' }, CTS: { terminal: 'cts' } },
      outputs: { TXD: { terminal: '#txd' }, DTR: { terminal: '#dtr' } },
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 1,
      params: { pullupResistance: 35_000 },
      serial: [{ port: 'Serial', tx: 'txd', rx: 'rxd' }],
    },
    // Each output through a series resistor: the rated channel.
    { id: 'pTxd', kind: 'resistor', terminals: ['#txd', 'txd'], resistance: 270 },
    { id: 'pDtr', kind: 'resistor', terminals: ['#dtr', 'dtr'], resistance: 270 },
    // CTS has a pull-up inside the chip.
    { id: 'ctsPullup', kind: 'resistor', terminals: ['cts', 'vcc'], resistance: 47e3 },
    // The power LED.
    {
      id: 'ledPower',
      kind: 'diode',
      terminals: ['#led', 'gnd'],
      saturationCurrent: LED_SATURATION_CURRENT.red,
      emissionCoefficient: LED_EMISSION_COEFFICIENT,
      seriesResistance: LED_SERIES_RESISTANCE,
    },
    { id: 'ledResistor', kind: 'resistor', terminals: ['vcc', '#led'], resistance: 1000 },
  ],
  ratings: {
    maxCurrent: 0.024,
    ratedChannels: [
      { primitive: 'pTxd', nameKey: 'channel.pin.named:TXD' },
      { primitive: 'pDtr', nameKey: 'channel.pin.named:DTR' },
      // The USB port's 500 mA, through VCC.
      { primitive: 'supply', nameKey: 'channel.pin.named:VCC', maxCurrent: 0.5, surgeTime: 0.05 },
    ],
    whenDamaged: 'open',
  },
  lights: [{ primitive: 'ledPower', colour: 'red', fullCurrent: 0.003 }],
  referencePin: 'gnd',
};

/** The boards added by #279, after the board family in the drawer; the adapter last. */
export const moreBoards: readonly ComponentDefinition[] = [
  proMiniBoard,
  proMicroBoard,
  dueBoard,
  xiaoBoard,
  blackPillBoard,
  digisparkBoard,
  usbSerialAdapter,
];
