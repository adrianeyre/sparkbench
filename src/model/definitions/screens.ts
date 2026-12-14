import {
  LED_EMISSION_COEFFICIENT,
  LED_SATURATION_CURRENT,
  LED_SERIES_RESISTANCE,
} from './components';
import type {
  ComponentDefinition,
  DigitalBlockPrimitive,
  Param,
  PinDefinition,
  PrimitiveDefinition,
  Ratings,
} from './types';

/**
 * Screens and displays (#229–#233, #254): character LCDs, small monochrome
 * screens, colour TFTs and e-paper, LED matrix and segment drivers, and
 * addressable RGB LEDs. Each is its supply draw (and any pull-ups or
 * backlight) around a digital block that takes its bus's messages
 * (`src/sim/panels.ts`, ADR-0063, ADR-0082) and sends what it shows as a
 * frame for the scene to draw.
 */

const pin = (
  id: string,
  name: string,
  x: number,
  z = 0,
  nameKey = 'pin.mcu.labelled',
  optional = false,
): PinDefinition => ({ id, name, nameKey, offset: { x, z }, ...(optional && { optional: true }) });

const gnd = (x: number, z = 0, id = 'gnd') => pin(id, 'GND', x, z, 'pin.ground');
const vcc = (x: number, z = 0, id = 'vcc') => pin(id, 'VCC', x, z, 'pin.supply');

/** A module's own supply draw (Ω), which also carries its voltage Faults. */
const draw = (resistance: Param, from = 'vcc', to = 'gnd'): PrimitiveDefinition => ({
  id: 'draw',
  kind: 'resistor',
  terminals: [from, to],
  resistance,
});

/** A module on 3.3–5 V (it has its own regulator): too much or reversed power damages it. */
const FIVE_VOLT_MODULE: Ratings = {
  maxVoltage: 7,
  maxReverseVoltage: 0.5,
  ratedPrimitive: 'draw',
  whenDamaged: 'open',
};
/** A module whose chip runs straight off VCC at 3.3 V (the Nokia 5110's PCD8544). */
const THREE_VOLT_MODULE: Ratings = { ...FIVE_VOLT_MODULE, maxVoltage: 4.5 };

const pullups = (sda: string, scl: string, resistance: number): PrimitiveDefinition[] => [
  { id: 'pullupSda', kind: 'resistor', terminals: ['vcc', sda], resistance },
  { id: 'pullupScl', kind: 'resistor', terminals: ['vcc', scl], resistance },
];

const block = (
  logic: DigitalBlockPrimitive['logic'],
  inputs: readonly string[],
  params: Readonly<Record<string, Param>>,
  outputs: Readonly<Record<string, DigitalBlockPrimitive['outputs'][string]>> = {},
  id = 'controller',
  vccPin = 'vcc',
  gndPin = 'gnd',
): DigitalBlockPrimitive => ({
  id,
  kind: 'digitalBlock',
  logic,
  inputs: Object.fromEntries(inputs.map((i) => [i, { terminal: i }])),
  outputs,
  power: { vcc: vccPin, gnd: gndPin },
  propagationDelay: 1e-6,
  outputResistance: 50,
  params,
});

const names = (key: string) => ({
  nameKey: `component.${key}.name`,
  descriptionKey: `component.${key}.description`,
});

/** Panel colour Settings and the `colour` param each picks (`PANEL_COLOURS` in the sim). */
export const OLED_COLOURS = ['white', 'blue', 'yellowBlue'] as const;
const oledColour = { lookup: 'colour', table: { white: 0, blue: 1, yellowBlue: 2 } };
export const LCD_COLOURS = ['blue', 'green'] as const;
const lcdColour = { lookup: 'colour', table: { blue: 0, green: 1 } };

// ---------------------------------------------------------------------------
// Character LCDs (#229)
// ---------------------------------------------------------------------------

/** I2C addresses of the PCF8574 (0x27) and PCF8574A (0x3F) backpacks. */
export const LCD_BACKPACK_ADDRESSES = ['0x27', '0x3F'] as const;
/** The backpack's pull-ups on SDA and SCL (Ω). */
export const LCD_BACKPACK_PULLUP = 4700;

/** The HD44780's 16 Pins in their real order: VSS, VDD, V0, RS, RW, E, D0–D7, A, K. */
const LCD_PINS: readonly PinDefinition[] = [
  pin('vss', 'VSS', 0, 0, 'pin.ground'),
  pin('vdd', 'VDD', 1, 0, 'pin.supply'),
  pin('v0', 'V0', 2),
  pin('rs', 'RS', 3),
  pin('rw', 'RW', 4, 0, 'pin.mcu.labelled', true),
  pin('e', 'E', 5),
  ...Array.from({ length: 8 }, (_, i) =>
    pin(`d${i}`, `D${i}`, 6 + i, 0, 'pin.mcu.labelled', i < 4),
  ),
  pin('a', 'A', 14, 0, 'pin.anode', true),
  pin('k', 'K', 15, 0, 'pin.cathode', true),
];

/** An LCD 1602 on its own 16 Pins (HD44780, parallel; 4- or 8-bit). */
export const lcd1602: ComponentDefinition = {
  id: 'lcd-1602',
  ...names('lcd1602'),
  category: 'ic',
  group: 'indicators',
  geometry: { kind: 'characterLcd', params: { columns: 16, rows: 2, backpack: false } },
  pins: LCD_PINS,
  settings: { colour: { type: 'enum', options: LCD_COLOURS, default: 'blue' } },
  electrical: [
    // About 1.5 mA for the logic.
    draw(3300, 'vdd', 'vss'),
    // V0 sits on the contrast pot's wiper; left open it drifts to ground (solid blocks).
    { id: 'v0Leak', kind: 'resistor', terminals: ['v0', 'vss'], resistance: 1e6 },
    // The backlight: a white LED behind the glass, with the module's 100 Ω.
    { id: 'backlightResistor', kind: 'resistor', terminals: ['a', '#bl'], resistance: 100 },
    {
      id: 'backlight',
      kind: 'diode',
      terminals: ['#bl', 'k'],
      saturationCurrent: LED_SATURATION_CURRENT.white,
      emissionCoefficient: LED_EMISSION_COEFFICIENT,
      seriesResistance: LED_SERIES_RESISTANCE,
    },
    block(
      'hd44780',
      ['rs', 'rw', 'e', 'd0', 'd1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'v0', 'a', 'k'],
      { columns: 16, rows: 2, colour: lcdColour },
      {},
      'controller',
      'vdd',
      'vss',
    ),
  ],
  ratings: { ...FIVE_VOLT_MODULE },
  referencePin: 'vss',
};

function lcdI2c(columns: 16 | 20, rows: 2 | 4): ComponentDefinition {
  const key = columns === 16 ? 'lcd1602I2c' : 'lcd2004I2c';
  return {
    id: columns === 16 ? 'lcd-1602-i2c' : 'lcd-2004-i2c',
    ...names(key),
    category: 'ic',
    group: 'indicators',
    geometry: { kind: 'characterLcd', params: { columns, rows, backpack: true } },
    pins: [
      gnd(0),
      vcc(1),
      pin('sda', 'SDA', 2, 0, 'pin.i2c.sda'),
      pin('scl', 'SCL', 3, 0, 'pin.i2c.scl'),
    ],
    settings: {
      address: { type: 'enum', options: LCD_BACKPACK_ADDRESSES, default: '0x27' },
      // The blue trimmer on the backpack: too far either way and nothing shows.
      contrast: { type: 'number', unit: '%', default: 50, min: 0, max: 100 },
      // The backlight jumper: off, the backlight stays dark whatever the Program says.
      backlightJumper: { type: 'boolean', default: true },
      colour: { type: 'enum', options: LCD_COLOURS, default: 'blue' },
    },
    electrical: [
      // The logic and the backlight: about 25 mA.
      draw(200),
      ...pullups('sda', 'scl', LCD_BACKPACK_PULLUP),
      block('i2cDevice', ['sda', 'scl'], {
        address: { lookup: 'address', table: { '0x27': 0x27, '0x3F': 0x3f } },
        // I2C_PANEL_KINDS.lcdBackpack
        device: 8574,
        columns,
        rows,
        contrast: { setting: 'contrast' },
        jumper: { flag: 'backlightJumper' },
        colour: lcdColour,
      }),
    ],
    ratings: { ...FIVE_VOLT_MODULE },
    referencePin: 'gnd',
  };
}

/** An LCD 1602 with a PCF8574 I2C backpack. */
export const lcd1602I2c = lcdI2c(16, 2);
/** An LCD 2004 (20×4) with a PCF8574 I2C backpack. */
export const lcd2004I2c = lcdI2c(20, 4);

// ---------------------------------------------------------------------------
// Monochrome graphic screens (#230)
// ---------------------------------------------------------------------------

/** The I2C OLED modules' on-board pull-ups (Ω). */
const OLED_MODULE_PULLUP = 10_000;

function i2cOled(options: {
  id: string;
  key: string;
  height: 32 | 64;
  device: number;
  size: string;
}): ComponentDefinition {
  return {
    id: options.id,
    ...names(options.key),
    category: 'ic',
    group: 'indicators',
    geometry: {
      kind: 'oledModule',
      params: { height: options.height, size: options.size, bus: 'i2c' },
    },
    pins: [
      gnd(0),
      vcc(1),
      pin('scl', 'SCL', 2, 0, 'pin.i2c.scl'),
      pin('sda', 'SDA', 3, 0, 'pin.i2c.sda'),
    ],
    settings: {
      address: { type: 'enum', options: ['0x3C', '0x3D'], default: '0x3C' },
      colour: { type: 'enum', options: OLED_COLOURS, default: 'white' },
    },
    electrical: [
      draw(options.height === 32 ? 400 : 250),
      ...pullups('sda', 'scl', OLED_MODULE_PULLUP),
      block('i2cDevice', ['sda', 'scl'], {
        address: { lookup: 'address', table: { '0x3C': 0x3c, '0x3D': 0x3d } },
        device: options.device,
        width: 128,
        height: options.height,
        colour: oledColour,
      }),
    ],
    ratings: { ...FIVE_VOLT_MODULE },
    referencePin: 'gnd',
  };
}

/** A 0.91" 128×32 OLED (SSD1306, I2C). */
export const oled128x32 = i2cOled({
  id: 'oled-128x32',
  key: 'oled128x32',
  height: 32,
  // I2C_PANEL_KINDS.ssd1306
  device: 1306,
  size: '0.91',
});
/** A 1.3" 128×64 OLED (SH1106, I2C): 132 columns of RAM, the panel shows 2–129. */
export const oledSh1106 = i2cOled({
  id: 'oled-sh1106',
  key: 'oledSh1106',
  height: 64,
  // I2C_PANEL_KINDS.sh1106
  device: 1106,
  size: '1.3',
});

/** A 0.96" 128×64 OLED over SPI: the 7-pin module with DC and RES. */
export const oledSpi: ComponentDefinition = {
  id: 'oled-spi',
  ...names('oledSpi'),
  category: 'ic',
  group: 'indicators',
  geometry: { kind: 'oledModule', params: { height: 64, size: '0.96', bus: 'spi' } },
  pins: [
    gnd(0),
    vcc(1),
    pin('sck', 'D0', 2),
    pin('mosi', 'D1', 3),
    pin('res', 'RES', 4),
    pin('dc', 'DC', 5),
    pin('cs', 'CS', 6),
  ],
  settings: { colour: { type: 'enum', options: OLED_COLOURS, default: 'white' } },
  electrical: [
    draw(250),
    block('spiDevice', ['sck', 'mosi', 'res', 'dc', 'cs'], {
      // SPI_DEVICE_KINDS.ssd1306
      device: 1,
      width: 128,
      height: 64,
      colour: oledColour,
    }),
  ],
  ratings: { ...FIVE_VOLT_MODULE },
  referencePin: 'gnd',
};

/** The Nokia 5110's backlight colours. */
export const NOKIA_BACKLIGHTS = ['green', 'blue'] as const;

/** A Nokia 5110 screen (PCD8544, 84×48, SPI) on its red board: 3.3 V. */
export const nokia5110: ComponentDefinition = {
  id: 'nokia-5110',
  ...names('nokia5110'),
  category: 'ic',
  group: 'indicators',
  geometry: { kind: 'nokiaLcd' },
  pins: [
    pin('res', 'RST', 0),
    pin('cs', 'CE', 1),
    pin('dc', 'DC', 2),
    pin('mosi', 'DIN', 3),
    pin('sck', 'CLK', 4),
    vcc(5),
    pin('light', 'BL', 6, 0, 'pin.mcu.labelled', true),
    gnd(7),
  ],
  settings: { backlight: { type: 'enum', options: NOKIA_BACKLIGHTS, default: 'green' } },
  electrical: [
    // The PCD8544 itself takes well under 1 mA.
    draw(10_000),
    // Four backlight LEDs and their resistors.
    { id: 'backlightDraw', kind: 'resistor', terminals: ['light', 'gnd'], resistance: 330 },
    block('spiDevice', ['sck', 'mosi', 'res', 'dc', 'cs', 'light'], {
      // SPI_DEVICE_KINDS.pcd8544
      device: 2,
      colour: { lookup: 'backlight', table: { green: 0, blue: 1 } },
    }),
  ],
  ratings: { ...THREE_VOLT_MODULE },
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// Colour TFT screens and e-paper (#231), and touch (#254)
// ---------------------------------------------------------------------------

export const TFT_COLOUR_ORDERS = ['bgr', 'rgb'] as const;

/** A 1.8" 128×160 TFT (ST7735, SPI), the common red board with its 8 Pins. */
export const tftSt7735: ComponentDefinition = {
  id: 'tft-st7735',
  ...names('tftSt7735'),
  category: 'ic',
  group: 'indicators',
  geometry: { kind: 'tftModule', params: { size: '1.8', width: 128, height: 160, touch: false } },
  pins: [
    vcc(0),
    gnd(1),
    pin('cs', 'CS', 2),
    pin('res', 'RESET', 3),
    pin('dc', 'A0', 4),
    pin('mosi', 'SDA', 5),
    pin('sck', 'SCK', 6),
    pin('led', 'LED', 7),
  ],
  settings: {
    // Panels differ: most take BGR, some RGB (red and blue swap if the library guesses wrong).
    colourOrder: { type: 'enum', options: TFT_COLOUR_ORDERS, default: 'bgr' },
  },
  electrical: [
    draw(500),
    { id: 'backlightDraw', kind: 'resistor', terminals: ['led', 'gnd'], resistance: 150 },
    block('spiDevice', ['sck', 'mosi', 'res', 'dc', 'cs', 'led'], {
      // SPI_DEVICE_KINDS.st7735
      device: 3,
      width: 128,
      height: 160,
      bgr: { lookup: 'colourOrder', table: { bgr: 1, rgb: 0 } },
    }),
  ],
  ratings: { ...FIVE_VOLT_MODULE },
  referencePin: 'gnd',
};

/** The XPT2046's touch range in its 12-bit units, across and down the panel. */
export const TOUCH_MAX = 4095;

/**
 * A 2.4" 240×320 TFT (ILI9341, SPI) with an XPT2046 resistive touch panel
 * (#254) on its own SPI Pins: a click on the screen during a Run is a touch.
 */
export const tftIli9341: ComponentDefinition = {
  id: 'tft-ili9341',
  ...names('tftIli9341'),
  category: 'ic',
  group: 'indicators',
  geometry: { kind: 'tftModule', params: { size: '2.4', width: 240, height: 320, touch: true } },
  pins: [
    vcc(0),
    gnd(1),
    pin('cs', 'CS', 2),
    pin('res', 'RESET', 3),
    pin('dc', 'DC', 4),
    pin('mosi', 'SDI', 5),
    pin('sck', 'SCK', 6),
    pin('led', 'LED', 7),
    pin('miso', 'SDO', 8, 0, 'pin.mcu.labelled', true),
    pin('tclk', 'T_CLK', 9, 0, 'pin.mcu.labelled', true),
    pin('tcs', 'T_CS', 10, 0, 'pin.mcu.labelled', true),
    pin('tdin', 'T_DIN', 11, 0, 'pin.mcu.labelled', true),
    pin('tdo', 'T_DO', 12, 0, 'pin.mcu.labelled', true),
    pin('tirq', 'T_IRQ', 13, 0, 'pin.mcu.labelled', true),
  ],
  settings: {},
  stimuli: {
    touched: { type: 'boolean', default: false },
    touchX: { type: 'number', unit: '', default: 2048, min: 0, max: TOUCH_MAX, step: 1 },
    touchY: { type: 'number', unit: '', default: 2048, min: 0, max: TOUCH_MAX, step: 1 },
  },
  electrical: [
    draw(400),
    { id: 'backlightDraw', kind: 'resistor', terminals: ['led', 'gnd'], resistance: 68 },
    block('spiDevice', ['sck', 'mosi', 'miso', 'res', 'dc', 'cs', 'led'], {
      // SPI_DEVICE_KINDS.ili9341
      device: 4,
      width: 240,
      height: 320,
      bgr: 1,
    }),
    {
      id: 'touch',
      kind: 'digitalBlock',
      logic: 'spiDevice',
      inputs: {
        sck: { terminal: 'tclk' },
        mosi: { terminal: 'tdin' },
        miso: { terminal: 'tdo' },
        cs: { terminal: 'tcs' },
      },
      outputs: { irq: { terminal: 'tirq', type: 'openDrain' } },
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      // SPI_DEVICE_KINDS.xpt2046
      params: { device: 7 },
    },
  ],
  ratings: { ...FIVE_VOLT_MODULE },
  referencePin: 'gnd',
};

/** A 2.9" 296×128 black-and-white e-paper module (SSD1680-style, SPI) with BUSY. */
export const epaper29: ComponentDefinition = {
  id: 'epaper-29',
  ...names('epaper29'),
  category: 'ic',
  group: 'indicators',
  geometry: { kind: 'epaperModule' },
  pins: [
    vcc(0),
    gnd(1),
    pin('mosi', 'DIN', 2),
    pin('sck', 'CLK', 3),
    pin('cs', 'CS', 4),
    pin('dc', 'DC', 5),
    pin('res', 'RST', 6),
    pin('busy', 'BUSY', 7),
  ],
  settings: {},
  electrical: [
    // About 8 mA while refreshing; the image needs no power to stay.
    draw(600),
    block(
      'spiDevice',
      ['sck', 'mosi', 'res', 'dc', 'cs'],
      { device: 5 },
      { busy: { terminal: 'busy' } },
    ),
  ],
  ratings: { ...FIVE_VOLT_MODULE },
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// LED matrix and segment drivers (#232)
// ---------------------------------------------------------------------------

/**
 * An 8×8 LED matrix on a MAX7219 module: VCC, GND, DIN, CS and CLK in on
 * one header, and VCC, GND, DOUT, CS and CLK out on the other, so modules
 * chain. Both headers run along the board's near edge so each Pin has its
 * own breadboard column.
 */
export const max7219Matrix: ComponentDefinition = {
  id: 'max7219-matrix',
  ...names('max7219Matrix'),
  category: 'ic',
  group: 'indicators',
  geometry: { kind: 'max7219Module' },
  pins: [
    vcc(0),
    gnd(1),
    pin('mosi', 'DIN', 2),
    pin('cs', 'CS', 3),
    pin('sck', 'CLK', 4),
    vcc(8, 0, 'vccOut'),
    gnd(9, 0, 'gndOut'),
    pin('dout', 'DOUT', 10, 0, 'pin.mcu.labelled', true),
    pin('csOut', 'CS', 11, 0, 'pin.mcu.labelled', true),
    pin('sckOut', 'CLK', 12, 0, 'pin.mcu.labelled', true),
  ],
  internalShorts: [
    ['vcc', 'vccOut'],
    ['gnd', 'gndOut'],
    ['cs', 'csOut'],
    ['sck', 'sckOut'],
  ],
  settings: {},
  electrical: [
    // The LEDs at a middling brightness: about 100 mA.
    draw(50),
    block('spiDevice', ['sck', 'mosi', 'cs', 'dout'], { device: 6 }),
  ],
  ratings: { ...FIVE_VOLT_MODULE },
  referencePin: 'gnd',
};

/** A TM1637 4-digit 7-segment display with a colon, on CLK and DIO. */
export const tm1637Display: ComponentDefinition = {
  id: 'tm1637-display',
  ...names('tm1637Display'),
  category: 'ic',
  group: 'indicators',
  geometry: { kind: 'segmentModule', params: { style: 'tm1637' } },
  pins: [pin('clk', 'CLK', 0, 0, 'pin.clock'), pin('dio', 'DIO', 1, 0, 'pin.data'), vcc(2), gnd(3)],
  settings: {},
  electrical: [
    draw(150),
    // The module's 10 kΩ pull-ups on CLK and DIO.
    { id: 'pullupClk', kind: 'resistor', terminals: ['vcc', 'clk'], resistance: 10_000 },
    { id: 'pullupDio', kind: 'resistor', terminals: ['vcc', 'dio'], resistance: 10_000 },
    block('tm1637', ['clk', 'dio'], {}),
  ],
  ratings: { ...FIVE_VOLT_MODULE },
  referencePin: 'gnd',
};

/** The HT16K33's addresses: 0x70 plus its three address jumpers. */
export const HT16K33_ADDRESSES = [
  '0x70',
  '0x71',
  '0x72',
  '0x73',
  '0x74',
  '0x75',
  '0x76',
  '0x77',
] as const;

/** A four-character 14-segment alphanumeric display on an HT16K33 backpack (I2C). */
export const ht16k33Alphanumeric: ComponentDefinition = {
  id: 'ht16k33-alphanumeric',
  ...names('ht16k33Alphanumeric'),
  category: 'ic',
  group: 'indicators',
  geometry: { kind: 'segmentModule', params: { style: 'alphanumeric' } },
  pins: [
    vcc(0),
    gnd(1),
    pin('sda', 'SDA', 2, 0, 'pin.i2c.sda'),
    pin('scl', 'SCL', 3, 0, 'pin.i2c.scl'),
  ],
  settings: { address: { type: 'enum', options: HT16K33_ADDRESSES, default: '0x70' } },
  electrical: [
    draw(150),
    ...pullups('sda', 'scl', 10_000),
    block('i2cDevice', ['sda', 'scl'], {
      address: {
        lookup: 'address',
        table: Object.fromEntries(HT16K33_ADDRESSES.map((a) => [a, Number.parseInt(a, 16)])),
      },
      // I2C_PANEL_KINDS.ht16k33
      device: 16033,
    }),
  ],
  ratings: { ...FIVE_VOLT_MODULE },
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// Addressable RGB LEDs (#233)
// ---------------------------------------------------------------------------

/** One WS2812B at full white (A), every LED dark (A), and the bits the draw is set in. */
const LED_FULL = 0.06;
const LED_IDLE = 0.001;
const LOAD_BITS = 6;
/** The supply the draw is scaled for (V). */
const LED_SUPPLY = 5;

/**
 * The chain's draw: a little all the time, and binary-weighted current sinks
 * the block switches on as the colours brighten, up to 60 mA an LED.
 */
function ledDraw(count: Param): PrimitiveDefinition[] {
  const out: PrimitiveDefinition[] = [
    draw({ quotient: [LED_SUPPLY, { product: [LED_IDLE, count] }] }),
  ];
  for (let b = 0; b < LOAD_BITS; b++) {
    out.push(
      { id: `loadBias${b}`, kind: 'resistor', terminals: [`#load${b}`, 'gnd'], resistance: 1e6 },
      {
        id: `load${b}`,
        kind: 'currentSource',
        terminals: ['vcc', 'gnd'],
        current: 0,
        control: {
          terminals: [`#load${b}`, 'gnd'],
          gain: { product: [count, (2 ** b * LED_FULL) / (2 ** LOAD_BITS - 1) / LED_SUPPLY] },
        },
      },
    );
  }
  return out;
}

function ledChainPart(options: {
  id: string;
  key: string;
  count: Param;
  geometry: ComponentDefinition['geometry'];
  settings?: ComponentDefinition['settings'];
}): ComponentDefinition {
  return {
    id: options.id,
    ...names(options.key),
    category: 'ic',
    group: 'indicators',
    geometry: options.geometry,
    pins: [
      pin('din', 'DIN', 0, 0, 'pin.data'),
      vcc(1),
      gnd(2),
      pin('dout', 'DOUT', 3, 0, 'pin.mcu.labelled', true),
    ],
    settings: options.settings ?? {},
    electrical: [
      ...ledDraw(options.count),
      block(
        'ledChain',
        ['din', 'dout'],
        { count: options.count },
        Object.fromEntries(
          Array.from({ length: LOAD_BITS }, (_, b) => [`load${b}`, { terminal: `#load${b}` }]),
        ),
      ),
    ],
    ratings: { ...FIVE_VOLT_MODULE },
    referencePin: 'gnd',
  };
}

/** An RGB LED ring of 12 WS2812B LEDs. */
export const ledRing12 = ledChainPart({
  id: 'led-ring-12',
  key: 'ledRing12',
  count: 12,
  geometry: { kind: 'ledRing', params: { count: 12 } },
});
/** An RGB LED ring of 16 WS2812B LEDs. */
export const ledRing16 = ledChainPart({
  id: 'led-ring-16',
  key: 'ledRing16',
  count: 16,
  geometry: { kind: 'ledRing', params: { count: 16 } },
});
/** An RGB LED strip of 8–60 WS2812B LEDs (its length a Setting). */
export const ledStrip = ledChainPart({
  id: 'led-strip',
  key: 'ledStrip',
  count: { setting: 'length' },
  geometry: { kind: 'ledStrip' },
  settings: { length: { type: 'number', unit: '', default: 8, min: 8, max: 60 } },
});
/** The order a matrix's LEDs are chained in. */
export const LED_MATRIX_ORDERS = ['serpentine', 'rowMajor'] as const;
/** An 8×8 RGB LED matrix of 64 WS2812B LEDs. */
export const ledMatrix8x8 = ledChainPart({
  id: 'led-matrix-8x8',
  key: 'ledMatrix8x8',
  count: 64,
  geometry: { kind: 'ledMatrix' },
  settings: { order: { type: 'enum', options: LED_MATRIX_ORDERS, default: 'serpentine' } },
});

export const screenComponents: readonly ComponentDefinition[] = [
  lcd1602,
  lcd1602I2c,
  lcd2004I2c,
  oled128x32,
  oledSh1106,
  oledSpi,
  nokia5110,
  tftSt7735,
  tftIli9341,
  epaper29,
  max7219Matrix,
  tm1637Display,
  ht16k33Alphanumeric,
  ledRing12,
  ledRing16,
  ledStrip,
  ledMatrix8x8,
];
