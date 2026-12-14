import {
  LED_EMISSION_COEFFICIENT,
  LED_MAX_CURRENT,
  LED_SATURATION_CURRENT,
  LED_SERIES_RESISTANCE,
  LED_TEST_CURRENT,
} from './components';
import type { Common } from './displays';
import { LCD_COLOURS } from './screens';
import type {
  ComponentDefinition,
  DigitalBlockPrimitive,
  LightDefinition,
  Param,
  PinDefinition,
  PrimitiveDefinition,
  RatedChannel,
  Ratings,
} from './types';

/**
 * Displays and meters (#284): the bare 4-digit 7-segment display (common
 * cathode and common anode) and the 16-segment display, each segment its own
 * LED, so multiplexing lights them by persistence of vision; the IN-14-style
 * nixie tube and the high-voltage supply module it needs; a single-digit VFD
 * tube; the ST7789 and round GC9A01 colour TFTs and the ST7920 128×64 graphic
 * LCD on SPI; an APA102 LED strip on its clock and data lines; moving-coil
 * panel voltmeter and ammeter; and a digital panel voltmeter/ammeter.
 */

const pin = (
  id: string,
  name: string,
  x: number,
  z = 0,
  nameKey = 'pin.mcu.labelled',
  optional = false,
): PinDefinition => ({ id, name, nameKey, offset: { x, z }, ...(optional && { optional: true }) });

const names = (key: string) => ({
  nameKey: `component.${key}.name`,
  descriptionKey: `component.${key}.description`,
});

/** A digital block that is always "powered" (its logic reads voltages itself). */
const ALWAYS_ON = { powerOn: -1e9, powerOff: -2e9 } as const;

/** One LED segment between a segment Pin and a common Pin. */
function segmentLed(id: string, segmentPin: string, commonPin: string, common: Common) {
  return {
    id,
    kind: 'diode' as const,
    terminals:
      common === 'cathode'
        ? ([segmentPin, commonPin] as const)
        : ([commonPin, segmentPin] as const),
    saturationCurrent: LED_SATURATION_CURRENT.red,
    emissionCoefficient: LED_EMISSION_COEFFICIENT,
    seriesResistance: LED_SERIES_RESISTANCE,
  };
}

/** Segment current (A) at full brightness: the eye averages a multiplexed one's pulses. */
const SEGMENT_FULL = 0.01;

// ---------------------------------------------------------------------------
// Bare 4-digit 7-segment display (common cathode, common anode)
// ---------------------------------------------------------------------------

export const FOUR_DIGIT_SEGMENTS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'dp'] as const;
const SEGMENT_KEYS: Readonly<Record<string, string>> = {
  a: 'pin.segmentA',
  b: 'pin.segmentB',
  c: 'pin.segmentC',
  d: 'pin.segmentD',
  e: 'pin.segmentE',
  f: 'pin.segmentF',
  g: 'pin.segmentG',
  dp: 'pin.segmentDp',
};

/**
 * The common 0.56" 4-digit, 12-pin layout (two rows of six, 0.6" apart):
 * pins 1–6 along the near row are e d dp c g D4, pins 7–12 along the far row
 * (right to left) b D3 D2 f a D1. Each digit's segments share its D Pin; the
 * same segment of every digit shares a segment Pin, so a Program lights one
 * digit at a time (multiplexing) and the eye blends them.
 */
const FOUR_DIGIT_PINS: readonly PinDefinition[] = [
  pin('e', 'e', 0, 0, 'pin.segmentE'),
  pin('d', 'd', 1, 0, 'pin.segmentD'),
  pin('dp', 'DP', 2, 0, 'pin.segmentDp'),
  pin('c', 'c', 3, 0, 'pin.segmentC'),
  pin('g', 'g', 4, 0, 'pin.segmentG'),
  pin('d4', 'D4', 5, 0, 'pin.common'),
  pin('b', 'b', 5, -6, 'pin.segmentB'),
  pin('d3', 'D3', 4, -6, 'pin.common'),
  pin('d2', 'D2', 3, -6, 'pin.common'),
  pin('f', 'f', 2, -6, 'pin.segmentF'),
  pin('a', 'a', 1, -6, 'pin.segmentA'),
  pin('d1', 'D1', 0, -6, 'pin.common'),
];

/** Primitive id of digit `n`'s segment `s` (`d2g`). */
export const digitSegment = (n: number, s: string) => `d${n}${s}`;

function fourDigit(common: Common): ComponentDefinition {
  const key = common === 'cathode' ? 'sevenSegment4Cc' : 'sevenSegment4Ca';
  const ids = [1, 2, 3, 4].flatMap((n) => FOUR_DIGIT_SEGMENTS.map((s) => digitSegment(n, s)));
  return {
    id: `seven-segment-4digit-${common === 'cathode' ? 'cc' : 'ca'}`,
    ...names(key),
    category: 'semiconductor',
    group: 'indicators',
    geometry: { kind: 'segmentDisplay4', params: { common } },
    pins: FOUR_DIGIT_PINS,
    settings: {},
    electrical: [1, 2, 3, 4].flatMap((n) =>
      FOUR_DIGIT_SEGMENTS.map((s) => segmentLed(digitSegment(n, s), s, `d${n}`, common)),
    ),
    ratings: {
      maxCurrent: LED_MAX_CURRENT,
      continuousCurrent: LED_TEST_CURRENT,
      // Each segment's LED takes about 5 V backwards before it breaks down.
      maxReverseVoltage: 5,
      ratedChannels: ids.map((id): RatedChannel => ({
        primitive: id,
        nameKey: SEGMENT_KEYS[id.slice(2)]!,
      })),
      whenDamaged: 'open',
    },
    lights: ids.map((id): LightDefinition => ({
      primitive: id,
      colour: 'red',
      fullCurrent: SEGMENT_FULL,
    })),
  };
}

export const sevenSegment4Cc = fourDigit('cathode');
export const sevenSegment4Ca = fourDigit('anode');

// ---------------------------------------------------------------------------
// 16-segment display (common cathode)
// ---------------------------------------------------------------------------

/**
 * The 16 segments and the point: a1 a2 across the top, b c down the right,
 * d2 d1 across the bottom, e f up the left, g1 g2 across the middle, and the
 * six inner strokes h (top left), i (top centre), j (top right), k (bottom
 * left), l (bottom centre) and m (bottom right).
 */
export const SIXTEEN_SEGMENTS = [
  'a1',
  'a2',
  'b',
  'c',
  'd1',
  'd2',
  'e',
  'f',
  'g1',
  'g2',
  'h',
  'i',
  'j',
  'k',
  'l',
  'm',
  'dp',
] as const;

/**
 * An 18-pin 0.8" single-character 16-segment display, common cathode: pins
 * 1–9 along the near row, 10–18 along the far row (right to left), COM last.
 */
const SIXTEEN_ORDER = [
  // near row, pin 1 first
  'e',
  'd1',
  'd2',
  'c',
  'dp',
  'm',
  'l',
  'k',
  'g2',
  // far row, pin 10 first (rightmost)
  'b',
  'a2',
  'a1',
  'f',
  'h',
  'i',
  'j',
  'g1',
] as const;

export const sixteenSegment: ComponentDefinition = {
  id: 'sixteen-segment',
  ...names('sixteenSegment'),
  category: 'semiconductor',
  group: 'indicators',
  geometry: { kind: 'sixteenSegment' },
  pins: [
    ...SIXTEEN_ORDER.map((s, i) =>
      i < 9 ? pin(s, s.toUpperCase(), i, 0) : pin(s, s.toUpperCase(), 17 - i, -6),
    ),
    pin('com', 'COM', 0, -6, 'pin.common'),
  ],
  settings: {},
  electrical: SIXTEEN_SEGMENTS.map((s) => segmentLed(s, s, 'com', 'cathode')),
  ratings: {
    maxCurrent: LED_MAX_CURRENT,
    continuousCurrent: LED_TEST_CURRENT,
    maxReverseVoltage: 5,
    ratedChannels: SIXTEEN_SEGMENTS.map((s): RatedChannel => ({
      primitive: s,
      nameKey: 'channel.segment',
    })),
    whenDamaged: 'open',
  },
  lights: SIXTEEN_SEGMENTS.map((s): LightDefinition => ({
    primitive: s,
    colour: 'red',
    fullCurrent: SEGMENT_FULL,
  })),
};

// ---------------------------------------------------------------------------
// Nixie tube (IN-14 style) and its high-voltage supply
// ---------------------------------------------------------------------------

/** The neon's burning voltage (V): a cathode glows once the anode is this far above it. */
export const NIXIE_BURNING_VOLTAGE = 140;
/** The cathode current for a full, even glow (A) and the most it takes (A). */
export const NIXIE_FULL_CURRENT = 0.0025;
export const NIXIE_MAX_CURRENT = 0.006;
/** The glow's slope resistance (Ω): the voltage rises a little with the current. */
const NIXIE_SLOPE = 1500;

/** The cathodes in the tube's stack, by Pin id: the ten digits, then the two decimal points. */
export const NIXIE_CATHODES = [
  'k0',
  'k1',
  'k2',
  'k3',
  'k4',
  'k5',
  'k6',
  'k7',
  'k8',
  'k9',
  'kl',
  'kr',
] as const;

/**
 * An IN-14-style side-view nixie tube on a small socket board with a 13-pin
 * header: the anode, the ten digit cathodes and the left and right points.
 * Each cathode is the neon's burning voltage and a diode (it only glows the
 * right way round) in series with its slope resistance, so with ~170 V on the
 * anode through a 10–15 kΩ resistor, the cathode pulled low glows at about
 * 2.5 mA. Running it without the anode resistor burns a cathode out.
 */
export const nixieIn14: ComponentDefinition = {
  id: 'nixie-in14',
  ...names('nixieIn14'),
  category: 'semiconductor',
  group: 'indicators',
  geometry: { kind: 'nixieTube' },
  pins: [
    pin('a', 'A', 0),
    ...NIXIE_CATHODES.map((k, i) =>
      pin(
        k,
        k === 'kl' ? 'LDP' : k === 'kr' ? 'RDP' : k.slice(1),
        i + 1,
        0,
        'pin.mcu.labelled',
        true,
      ),
    ),
  ],
  settings: {},
  electrical: NIXIE_CATHODES.flatMap((k): PrimitiveDefinition[] => [
    {
      id: `burn${k.slice(1)}`,
      kind: 'voltageSource',
      terminals: ['a', `#${k}`],
      voltage: NIXIE_BURNING_VOLTAGE,
    },
    {
      id: `glow${k.slice(1)}`,
      kind: 'diode',
      terminals: [`#${k}`, k],
      saturationCurrent: 1e-12,
      emissionCoefficient: 2,
      seriesResistance: NIXIE_SLOPE,
    },
  ]),
  ratings: {
    maxCurrent: NIXIE_MAX_CURRENT,
    continuousCurrent: NIXIE_FULL_CURRENT,
    ratedChannels: NIXIE_CATHODES.map((k): RatedChannel => ({
      primitive: `glow${k.slice(1)}`,
      nameKey: 'channel.nixieCathode',
    })),
    whenDamaged: 'open',
  },
  lights: NIXIE_CATHODES.map((k): LightDefinition => ({
    primitive: `glow${k.slice(1)}`,
    colour: 'orange',
    fullCurrent: NIXIE_FULL_CURRENT,
  })),
};

/** Definition ids whose datasheet and Missions carry the high-voltage safety note. */
export const HIGH_VOLTAGE_PARTS: ReadonlySet<string> = new Set(['nixie-in14', 'nixie-hv-supply']);

/**
 * A nixie high-voltage supply module (an NCH6100HV-style boost converter): 9–16 V
 * in on VIN and GND, 170 V (its trimmer, 140–200 V) out on HV. Its input
 * draws the output's power over its efficiency, and it starts once VIN has
 * held 7 V for a moment.
 */
export const nixieHvSupply: ComponentDefinition = {
  id: 'nixie-hv-supply',
  ...names('nixieHvSupply'),
  category: 'source',
  group: 'power',
  geometry: { kind: 'nixieSupply' },
  pins: [
    pin('vin', 'VIN', 0, 0, 'pin.supply'),
    pin('gnd', 'GND', 1, 0, 'pin.ground'),
    pin('hv', 'HV', 3, 0, 'pin.mcu.labelled'),
  ],
  settings: {
    voltage: { type: 'number', unit: 'V', default: 170, min: 140, max: 200 },
  },
  electrical: [
    // The input capacitor, with its ESR so a stiff supply straight across it isn't a loop of sources.
    { id: 'inputCap', kind: 'capacitor', terminals: ['vin', '#c'], capacitance: 100e-6 },
    { id: 'inputEsr', kind: 'resistor', terminals: ['#c', 'gnd'], resistance: 0.1 },
    {
      id: 'input',
      kind: 'currentSource',
      terminals: ['vin', 'gnd'],
      current: 0,
      converter: {
        output: 'output',
        enable: 'enable',
        efficiency: 0.85,
        idlePower: 0.05,
        startVoltage: 7,
        stopVoltage: 6,
        retryAfter: 0.5,
      },
    },
    {
      id: 'output',
      kind: 'voltageSource',
      terminals: ['#o', 'gnd'],
      voltage: { setting: 'voltage' },
      // The boost converter's output sags under load: about 70 mA into a short.
      seriesResistance: 2500,
    },
    { id: 'enable', kind: 'switch', terminals: ['#o', 'hv'], closed: 0 },
    // The bleeder that empties the output capacitor when it stops.
    { id: 'bleeder', kind: 'resistor', terminals: ['hv', 'gnd'], resistance: 1e6 },
  ],
  ratings: {
    supplies: [
      { pin: 'vin', reference: 'gnd', max: 16, maxReverse: 0.5, nameKey: 'channel.supply' },
    ],
  },
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// VFD tube (IV-6 style, one 7-segment digit)
// ---------------------------------------------------------------------------

/** The VFD's anodes (segments), each glowing where the grid lets electrons through. */
export const VFD_ANODES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'dp'] as const;
/** A grid or anode lets the glow through above this many volts over the filament. */
export const VFD_THRESHOLD = 3;
/** The filament's resistance hot (Ω): about 1 V at 45 mA. */
export const VFD_FILAMENT = 22;

/**
 * An IV-6-style single-digit vacuum fluorescent tube: 11 leads in a row,
 * filament F, grid G, anodes a–g and DP, filament F. With the filament warm
 * (about 1 V) a segment glows blue-green when both the grid and its anode
 * are 20–25 V above the filament. Multiplexing several tubes switches their
 * grids in turn; the eye blends them.
 */
export const vfdTube: ComponentDefinition = {
  id: 'vfd-tube',
  ...names('vfdTube'),
  category: 'semiconductor',
  group: 'indicators',
  geometry: { kind: 'vfdTube' },
  pins: [
    pin('f1', 'F', 0),
    pin('grid', 'G', 1),
    ...VFD_ANODES.map((s, i) =>
      pin(s, s === 'dp' ? 'DP' : s, i + 2, 0, SEGMENT_KEYS[s]!, s === 'dp'),
    ),
    pin('f2', 'F', 10),
  ],
  settings: {},
  electrical: [
    { id: 'filament', kind: 'resistor', terminals: ['f1', 'f2'], resistance: VFD_FILAMENT },
    // The grid and each anode take a little of the electron stream.
    { id: 'gridLoad', kind: 'resistor', terminals: ['grid', 'f1'], resistance: 20_000 },
    ...VFD_ANODES.map((s): PrimitiveDefinition => ({
      id: `anode${s.toUpperCase()}`,
      kind: 'resistor',
      terminals: [s, 'f1'],
      resistance: 40_000,
    })),
    // The glow threshold above the filament, for the block's comparators.
    { id: 'threshold', kind: 'voltageSource', terminals: ['#ref', 'f1'], voltage: VFD_THRESHOLD },
    {
      id: 'tube',
      kind: 'digitalBlock',
      logic: 'vfdTube',
      inputs: {
        grid: { terminal: 'grid', against: '#ref' },
        heat: { terminal: 'f2', against: 'f1' },
        ...Object.fromEntries(VFD_ANODES.map((s) => [s, { terminal: s, against: '#ref' }])),
      },
      outputs: {},
      power: { vcc: 'grid', gnd: 'f1' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: { ...ALWAYS_ON },
    },
  ],
  ratings: {
    // 5 V across the filament burns it out.
    ratedPrimitive: 'filament',
    maxVoltage: 2,
    maxReverseVoltage: 2,
    whenDamaged: 'open',
  },
  referencePin: 'f1',
};

// ---------------------------------------------------------------------------
// Colour TFTs on SPI: ST7789 (1.3" square) and GC9A01 (1.28" round)
// ---------------------------------------------------------------------------

/** SPI device kinds of the #284 screens (`SPI_DEVICE_KINDS` in `src/sim/panels.ts`). */
export const DISPLAY_SPI_KINDS = {
  st7789: 2841,
  gc9a01: 2842,
  st7920: 2843,
  apa102: 2844,
} as const;

const vcc = (x: number, id = 'vcc') => pin(id, 'VCC', x, 0, 'pin.supply');
const gnd = (x: number, id = 'gnd') => pin(id, 'GND', x, 0, 'pin.ground');

const draw = (resistance: Param, from = 'vcc', to = 'gnd'): PrimitiveDefinition => ({
  id: 'draw',
  kind: 'resistor',
  terminals: [from, to],
  resistance,
});

/** A 3.3–5 V module with its own regulator: too much or reversed power damages it. */
const MODULE: Ratings = {
  maxVoltage: 7,
  maxReverseVoltage: 0.5,
  ratedPrimitive: 'draw',
  whenDamaged: 'open',
};

function spiBlock(
  inputs: Readonly<Record<string, string>>,
  params: Readonly<Record<string, Param>>,
  vccPin = 'vcc',
  gndPin = 'gnd',
): DigitalBlockPrimitive {
  return {
    id: 'controller',
    kind: 'digitalBlock',
    logic: 'spiDevice',
    inputs: Object.fromEntries(Object.entries(inputs).map(([i, t]) => [i, { terminal: t }])),
    outputs: {},
    power: { vcc: vccPin, gnd: gndPin },
    propagationDelay: 1e-6,
    outputResistance: 50,
    params,
  };
}

/**
 * A 1.3" 240×240 IPS colour TFT (ST7789, SPI): the 7-pin module with no chip
 * select, so it is always listening (and takes SPI mode 3 as well as 0). BLK
 * has an on-board pull-up: left open the backlight is on; LOW turns it off.
 */
export const tftSt7789: ComponentDefinition = {
  id: 'tft-st7789',
  ...names('tftSt7789'),
  category: 'ic',
  group: 'indicators',
  geometry: { kind: 'tftSquare', params: { width: 240, height: 240 } },
  pins: [
    gnd(0),
    vcc(1),
    pin('sck', 'SCL', 2),
    pin('mosi', 'SDA', 3),
    pin('res', 'RES', 4),
    pin('dc', 'DC', 5),
    pin('blk', 'BLK', 6, 0, 'pin.mcu.labelled', true),
  ],
  settings: {},
  electrical: [
    draw(400),
    { id: 'blkPullup', kind: 'resistor', terminals: ['vcc', 'blk'], resistance: 10_000 },
    spiBlock(
      { sck: 'sck', mosi: 'mosi', res: 'res', dc: 'dc', led: 'blk' },
      // An IPS panel: RGB colour filter, and it shows true colours only after INVON.
      { device: DISPLAY_SPI_KINDS.st7789, width: 240, height: 240, bgr: 0, ips: 1 },
    ),
  ],
  ratings: { ...MODULE },
  referencePin: 'gnd',
};

/**
 * A 1.28" round 240×240 IPS colour TFT (GC9A01, SPI) on its round board:
 * VCC, GND, SCL, SDA, DC, CS, RST and an optional BL.
 */
export const tftGc9a01: ComponentDefinition = {
  id: 'tft-gc9a01',
  ...names('tftGc9a01'),
  category: 'ic',
  group: 'indicators',
  geometry: { kind: 'tftRound', params: { width: 240, height: 240 } },
  pins: [
    vcc(0),
    gnd(1),
    pin('sck', 'SCL', 2),
    pin('mosi', 'SDA', 3),
    pin('dc', 'DC', 4),
    pin('cs', 'CS', 5),
    pin('res', 'RST', 6),
    pin('bl', 'BL', 7, 0, 'pin.mcu.labelled', true),
  ],
  settings: {},
  electrical: [
    draw(400),
    { id: 'blPullup', kind: 'resistor', terminals: ['vcc', 'bl'], resistance: 10_000 },
    spiBlock(
      { sck: 'sck', mosi: 'mosi', res: 'res', dc: 'dc', cs: 'cs', led: 'bl' },
      { device: DISPLAY_SPI_KINDS.gc9a01, width: 240, height: 240, bgr: 1, ips: 1, round: 1 },
    ),
  ],
  ratings: { ...MODULE },
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// ST7920 128×64 graphic LCD (serial mode)
// ---------------------------------------------------------------------------

/**
 * A 128×64 graphic LCD with an ST7920 controller ("12864"), its 20 Pins in
 * their real order: VSS VDD V0 RS R/W E DB0–DB7 PSB NC RST VOUT BLA BLK. With
 * PSB tied LOW it talks serial: RS is chip select (active HIGH), R/W the
 * data (SID) and E the clock (SCLK). PSB has a pull-up on the board, so left
 * open it stays in parallel mode and ignores the serial line.
 */
export const lcdSt7920: ComponentDefinition = {
  id: 'lcd-st7920',
  ...names('lcdSt7920'),
  category: 'ic',
  group: 'indicators',
  geometry: { kind: 'graphicLcd' },
  pins: [
    pin('vss', 'VSS', 0, 0, 'pin.ground'),
    pin('vdd', 'VDD', 1, 0, 'pin.supply'),
    pin('v0', 'V0', 2, 0, 'pin.mcu.labelled', true),
    pin('rs', 'RS', 3),
    pin('rw', 'R/W', 4),
    pin('e', 'E', 5),
    ...Array.from({ length: 8 }, (_, i) =>
      pin(`db${i}`, `DB${i}`, 6 + i, 0, 'pin.mcu.labelled', true),
    ),
    pin('psb', 'PSB', 14),
    pin('nc', 'NC', 15, 0, 'pin.mcu.labelled', true),
    pin('rst', 'RST', 16, 0, 'pin.mcu.labelled', true),
    pin('vout', 'VOUT', 17, 0, 'pin.mcu.labelled', true),
    pin('bla', 'BLA', 18, 0, 'pin.anode', true),
    pin('blk', 'BLK', 19, 0, 'pin.cathode', true),
  ],
  settings: { colour: { type: 'enum', options: LCD_COLOURS, default: 'blue' } },
  electrical: [
    // The logic and its contrast generator: about 3 mA.
    draw(1600, 'vdd', 'vss'),
    { id: 'psbPullup', kind: 'resistor', terminals: ['vdd', 'psb'], resistance: 10_000 },
    { id: 'rstPullup', kind: 'resistor', terminals: ['vdd', 'rst'], resistance: 10_000 },
    // The backlight: white LEDs behind the glass with the board's resistor.
    { id: 'backlightResistor', kind: 'resistor', terminals: ['bla', '#bl'], resistance: 47 },
    {
      id: 'backlight',
      kind: 'diode',
      terminals: ['#bl', 'blk'],
      saturationCurrent: LED_SATURATION_CURRENT.white,
      emissionCoefficient: LED_EMISSION_COEFFICIENT,
      seriesResistance: LED_SERIES_RESISTANCE,
    },
    spiBlock(
      { sck: 'e', mosi: 'rw', cs: 'rs', res: 'rst', psb: 'psb', bla: 'bla', blk: 'blk' },
      {
        device: DISPLAY_SPI_KINDS.st7920,
        width: 128,
        height: 64,
        colour: { lookup: 'colour', table: { blue: 0, green: 1 } },
      },
      'vdd',
      'vss',
    ),
  ],
  ratings: { ...MODULE },
  referencePin: 'vss',
};

// ---------------------------------------------------------------------------
// APA102 LED strip (SPI)
// ---------------------------------------------------------------------------

/** An APA102's average draw at a middling brightness (A). */
const APA102_DRAW = 0.02;

/**
 * An APA102 ("DotStar") RGB LED strip of 4–60 LEDs, its length a Setting:
 * GND, CI (clock), DI (data) and 5V in. Each LED takes a 32-bit frame
 * (111 + a 5-bit global brightness, then blue, green, red) clocked in on CI,
 * after a start frame of 32 zeros, so it needs no exact timing.
 */
export const apa102Strip: ComponentDefinition = {
  id: 'apa102-strip',
  ...names('apa102Strip'),
  category: 'ic',
  group: 'indicators',
  geometry: { kind: 'apa102Strip' },
  pins: [gnd(0), pin('sck', 'CI', 1, 0, 'pin.clock'), pin('mosi', 'DI', 2, 0, 'pin.data'), vcc(3)],
  settings: { length: { type: 'number', unit: '', default: 8, min: 4, max: 60 } },
  electrical: [
    draw({ quotient: [5, { product: [APA102_DRAW, { setting: 'length' }] }] }),
    spiBlock(
      { sck: 'sck', mosi: 'mosi' },
      { device: DISPLAY_SPI_KINDS.apa102, count: { setting: 'length' } },
    ),
  ],
  ratings: { ...MODULE },
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// Panel meters
// ---------------------------------------------------------------------------

/** A moving-coil meter's full-scale coil current (A): 1 mA. */
export const COIL_FULL_SCALE = 0.001;
/** The ammeter shunt's drop at full scale (V): 75 mV, as panel shunts are rated. */
export const SHUNT_FULL_SCALE = 0.075;
/** The needle's natural frequency (Hz) and damping: it settles in about a second. */
export const NEEDLE_FREQUENCY = 1.2;
export const NEEDLE_DAMPING = 0.75;

export const VOLTMETER_RANGES = ['5 V', '15 V', '30 V'] as const;
export const AMMETER_RANGES = ['100 mA', '1 A', '3 A'] as const;
const VOLTS: Readonly<Record<string, number>> = { '5 V': 5, '15 V': 15, '30 V': 30 };
const AMPS: Readonly<Record<string, number>> = { '100 mA': 0.1, '1 A': 1, '3 A': 3 };

/** A table from the range Setting: each range's value scaled. */
const byRange = (table: Readonly<Record<string, number>>, k: number): Param => ({
  lookup: 'fullScale',
  table: Object.fromEntries(Object.entries(table).map(([r, v]) => [r, v * k])),
});

function needleBlock(fullScaleVolts: Param, unitsPerVolt: Param): DigitalBlockPrimitive {
  return {
    id: 'movement',
    kind: 'digitalBlock',
    logic: 'panelMeter',
    inputs: {},
    outputs: {},
    power: { vcc: 'pos', gnd: 'neg' },
    propagationDelay: 1e-6,
    outputResistance: 50,
    params: { ...ALWAYS_ON, fullScale: fullScaleVolts, unitsPerVolt },
  };
}

const meterPins = [pin('pos', '+', 0, 0, 'pin.positive'), pin('neg', '−', 4, 0, 'pin.negative')];

/**
 * A moving-coil (analogue) panel voltmeter, 85C1-style: a 1 mA movement in
 * series with its multiplier, so it takes 1 mA at full scale (1 kΩ per
 * volt). The needle follows the coil's current with the movement's real
 * inertia and damping, settling in about a second; backwards it rests
 * against its stop.
 */
export const panelVoltmeter: ComponentDefinition = {
  id: 'panel-voltmeter',
  ...names('panelVoltmeter'),
  category: 'passive',
  group: 'indicators',
  geometry: { kind: 'panelMeter', params: { type: 'voltmeter' } },
  pins: meterPins,
  settings: { fullScale: { type: 'enum', options: VOLTMETER_RANGES, default: '15 V' } },
  electrical: [
    {
      id: 'coil',
      kind: 'resistor',
      terminals: ['pos', 'neg'],
      resistance: byRange(VOLTS, 1 / COIL_FULL_SCALE),
    },
    needleBlock(byRange(VOLTS, 1), 1),
  ],
  ratings: {
    ratedPrimitive: 'coil',
    // Twice full scale bends the needle on its stop and cooks the multiplier.
    maxVoltage: byRange(VOLTS, 2),
    maxReverseVoltage: byRange(VOLTS, 1),
    whenDamaged: 'open',
  },
};

/**
 * A moving-coil panel ammeter: the movement across a shunt that drops 75 mV
 * at full scale, so it adds almost nothing to the circuit it measures. Put
 * it in series; across a supply, the shunt takes everything and burns out.
 */
export const panelAmmeter: ComponentDefinition = {
  id: 'panel-ammeter',
  ...names('panelAmmeter'),
  category: 'passive',
  group: 'indicators',
  geometry: { kind: 'panelMeter', params: { type: 'ammeter' } },
  pins: meterPins,
  settings: { fullScale: { type: 'enum', options: AMMETER_RANGES, default: '1 A' } },
  electrical: [
    {
      id: 'shunt',
      kind: 'resistor',
      terminals: ['pos', 'neg'],
      resistance: {
        lookup: 'fullScale',
        table: Object.fromEntries(Object.entries(AMPS).map(([r, a]) => [r, SHUNT_FULL_SCALE / a])),
      },
    },
    needleBlock(SHUNT_FULL_SCALE, {
      lookup: 'fullScale',
      table: Object.fromEntries(Object.entries(AMPS).map(([r, a]) => [r, a / SHUNT_FULL_SCALE])),
    }),
  ],
  ratings: {
    ratedPrimitive: 'shunt',
    maxCurrent: byRange(AMPS, 2),
    maxReverseVoltage: SHUNT_FULL_SCALE,
    whenDamaged: 'open',
  },
};

/** The digital meter's shunt (Ω): 75 mV at 10 A. */
export const DIGITAL_METER_SHUNT = 0.0075;
/** Its voltage input's divider to ground (Ω). */
const DIGITAL_METER_INPUT = 200_000;

/**
 * A digital panel voltmeter/ammeter (DSN-VC288-style, 0–100 V, 0–10 A): two
 * rows of three red and blue digits. It runs from 4.5–30 V on VCC, measures
 * the voltage on V+ (from GND), and the current from LOAD back to GND
 * through its 7.5 mΩ shunt. It updates about three times a second.
 */
export const panelMeterDigital: ComponentDefinition = {
  id: 'panel-meter-digital',
  ...names('panelMeterDigital'),
  category: 'ic',
  group: 'indicators',
  geometry: { kind: 'digitalPanelMeter' },
  pins: [
    pin('vcc', 'VCC', 0, 0, 'pin.supply'),
    pin('vsense', 'V+', 1),
    pin('gnd', 'GND', 3, 0, 'pin.ground'),
    pin('load', 'LOAD', 4),
  ],
  settings: {},
  electrical: [
    // The display and its regulator: about 20 mA.
    draw(600),
    {
      id: 'divider',
      kind: 'resistor',
      terminals: ['vsense', 'gnd'],
      resistance: DIGITAL_METER_INPUT,
    },
    { id: 'shunt', kind: 'resistor', terminals: ['load', 'gnd'], resistance: DIGITAL_METER_SHUNT },
    {
      id: 'meter',
      kind: 'digitalBlock',
      logic: 'panelMeter',
      inputs: { vsense: { terminal: 'vsense' }, load: { terminal: 'load' } },
      outputs: {},
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: { digital: 1, shunt: DIGITAL_METER_SHUNT, powerOn: 4, powerOff: 3.5 },
    },
  ],
  ratings: {
    ratedPrimitive: 'shunt',
    maxCurrent: 12,
    supplies: [
      { pin: 'vcc', reference: 'gnd', max: 30, maxReverse: 0.5, nameKey: 'channel.supply' },
      { pin: 'vsense', reference: 'gnd', max: 110, nameKey: 'channel.input' },
    ],
    whenDamaged: 'open',
  },
  referencePin: 'gnd',
};

export const displayMeterComponents: readonly ComponentDefinition[] = [
  sevenSegment4Cc,
  sevenSegment4Ca,
  sixteenSegment,
  nixieIn14,
  nixieHvSupply,
  vfdTube,
  tftSt7789,
  tftGc9a01,
  lcdSt7920,
  apa102Strip,
  panelVoltmeter,
  panelAmmeter,
  panelMeterDigital,
];
