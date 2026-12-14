import { box, feature, headerBoxes, p } from './board-features';
import { defineBoard, type BoardSpec, type HeaderRow } from './board-builder';
import { ATMEGA328P_IO, ATMEGA328P_PROFILE, DEFAULT_PROGRAM } from './microcontroller';
import type { BoardFeature, BoardIoPin, BoardProfile, ComponentDefinition } from './types';

/**
 * The board family (ADR-0065, #167–#169): generic look-alikes with the real
 * pinout, chip part number and Logic voltage, and no logos or trademarked
 * names. Each is built by `defineBoard` from its profile and header rows, so
 * the solver, interpreter, datasheet and comparison all read the same facts.
 *
 * Positions are in pitches (2.54 mm) from the first Pin: x along the board,
 * z across it (negative is away from the viewer). Board features (#180) are
 * boxes in millimetres in the same frame.
 *
 * - The Uno- and Mega-style boards sit on the Bench with header sockets (#166).
 * - The ESP32 DevKit-, NodeMCU-, Pico- and Blue Pill-style boards straddle
 *   the breadboard, as the Nano-style board does.
 */

/** Height of the female header sockets on a board that sits on the Bench (mm). */
const SOCKET = 8.5;
/** Header pins on a breadboard board: flat pads on top. */
const PADS = 0.2;

/** A Blink for a board whose on-board LED is lit by LOW. */
const blinkProgram = (): string => DEFAULT_PROGRAM;

/** micropython_ir's NEC modules (#234), on every board that takes Python. */
export const IR_PYTHON_MODULES = ['ir_rx.nec', 'ir_rx.print_error', 'ir_tx.nec'] as const;

/**
 * The MicroPython modules every MicroPython board offers (ADR-0061, #226): a
 * display or sensor module added once here reaches the Pico-, Pico W-, ESP32-
 * and ESP32-S3-style boards alike.
 */
export const MICROPYTHON_MODULES = [
  'machine',
  'time',
  'math',
  'micropython',
  'dht',
  'ssd1306',
  'neopixel',
  'veml6070',
  // The light and colour sensor drivers (#237).
  'bh1750',
  'tcs34725',
  'apds9960',
  'apds9960.const',
  // The weather and air sensor drivers (#238).
  'bmp280',
  'bme280',
  'sht31',
  'ahtx0',
  'sgp30',
  // #282 light, motion and distance sensor drivers.
  'tsl2561',
  'veml7700',
  'as7341',
  'mpu9250',
  'bno055',
  'paj7620',
  'tfluna',
  'ina226',
  ...IR_PYTHON_MODULES,
  // The input parts' drivers (#242): RotaryIRQ by its RP2, ESP32 and generic names.
  'rotary_irq_rp2',
  'rotary_irq_esp',
  'rotary_irq',
  'mpr121',
  // The force and motor drivers (#240, #243).
  'hx711',
  'ina219',
  'max30102',
  'pca9685',
  'servo',
  // The 74HC595 bit-bang driver (#245).
  'sr_74hc595_bitbang',
  // The I/O expander, ADC and DAC drivers (#245).
  'pcf8574',
  'mcp23017',
  'ads1x15',
  'mcp4725',
  // The motion and position sensor drivers (#239).
  'mpu6050',
  'adxl345',
  'qmc5883l',
  'vl53l0x',
  // The temperature drivers (#238).
  'onewire',
  'ds18x20',
  'max6675',
  // #281 body, temperature and air sensors
  'mlx90614',
  'amg88xx',
  'max31865',
  'pms5003',
  'mhz19',
  'scd4x',
  'adafruit_drv2605',
  // The screen drivers (ADR-0084).
  'framebuf',
  'sh1106',
  'pcd8544',
  'st7735',
  'ili9341',
  'epaper',
  'max7219',
  'tm1637',
  'ht16k33_seg',
  'lcd_api',
  'i2c_lcd',
  'gpio_lcd',
  'xpt2046',
  // The SD card driver and the filesystem it mounts (#248).
  'sdcard',
  'os',
  'uos',
  // The time, location and ID drivers (#241).
  // #284 displays and meters
  'st7789',
  'gc9a01',
  'st7920',
  'micropython_dotstar',
  // #277 data converters: the MCP3008 driver.
  'mcp3008',
  // #285 wireless modules: RadioHead ASK and micropython-lib's LoRa driver
  'rh_ask',
  'lora',
  'ds1307',
  'ds3231',
  'micropyGPS',
  'mfrc522',
  // The radio and sound modules' drivers (#245, #247).
  'nrf24l01',
  'dfplayermini',
  'sdcard',
  'os',
  'uos',
  // #287 audio modules: the VS1053 driver (machine.I2S is in `machine`).
  'vs1053_syn',
  // #283 the fingerprint reader and the OV7670 camera (machine.I2S is in `machine`).
  'adafruit_fingerprint',
  'ov7670',
  // #286 CAN, Modbus, Ethernet, NFC, RFID and FM radio; `urequests` reaches the
  // pretend network over a W5500's cable as well as over Wi-Fi.
  'mcp2515',
  'umodbus.serial',
  'wiznet5k',
  'pn532',
  'rdm6300',
  'TEA5767',
  'urequests',
  'requests',
] as const;
/**
 * And on the boards with Wi-Fi: `network` and `urequests` (also as
 * `requests`) reach the pretend network (ADR-0064).
 */
export const MICROPYTHON_WIFI_MODULES = [
  ...MICROPYTHON_MODULES,
  'network',
  // #286: `urequests` and `requests` are in MICROPYTHON_MODULES now.
] as const;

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
// Uno-style board (ATmega328P), on the Bench
// ---------------------------------------------------------------------------

/**
 * Near edge (z = 0): the power header (NC IOREF RESET 3V3 5V GND GND VIN) then
 * A0–A5. Far edge (z = −19): SCL SDA AREF GND D13–D8, a gap, then D7–D0.
 */
const UNO_POWER_ROW: HeaderRow = {
  z: 0,
  x: 1,
  pins: ['IOREF', 'RESET', '3V3', '5V', 'GND', 'GND_2', 'VIN'],
};
const UNO_ANALOG_ROW: HeaderRow = { z: 0, x: 9, pins: ['A0', 'A1', 'A2', 'A3', 'A4', 'A5'] };
const UNO_TOP_LEFT: HeaderRow = {
  z: -19,
  x: -4,
  pins: ['SCL', 'SDA', 'AREF', 'GND_3', 'D13', 'D12', 'D11', 'D10', 'D9', 'D8'],
};
const UNO_TOP_RIGHT: HeaderRow = {
  z: -19,
  x: 7,
  pins: ['D7', 'D6', 'D5', 'D4', 'D3', 'D2', 'D1', 'D0'],
};

/** Board features the Uno- and Mega-style boards share, at the USB end (x < 0). */
function bigBoardFeatures(
  chip: BoardFeature,
  extraHeaders: readonly BoardFeature[],
): BoardFeature[] {
  return [
    chip,
    feature('usbSerial', 'usbSerial', box(p(-5), p(-13), 5, 5, 1), {
      params: { part: 'ATmega16U2' },
      leads: { count: 32, polarised: true },
    }),
    feature('regulator', 'regulator', box(p(-8), p(-6.5), 6.5, 7, 1.8), {
      params: { part: 'NCP1117' },
      leads: { count: 4, polarised: true },
    }),
    feature('crystal', 'crystal', box(p(-1.5), p(-9.5), 11, 4.6, 3.5), {
      params: { frequency: '16' },
      leads: { count: 2, polarised: false },
    }),
    feature('reset', 'button', box(p(-9), p(-17), 6, 6, 3.5), {
      leads: { count: 4, polarised: false },
    }),
    feature('usb', 'usb', box(-25.5, p(-13.5), 16, 12, 11), {
      key: 'usbB',
      leads: { count: 6, polarised: true },
    }),
    feature('dcJack', 'dcJack', box(-25, p(-3), 14, 9, 11), {
      leads: { count: 3, polarised: true },
    }),
    feature('ledBuiltin', 'led', box(p(1.5), p(-15), 1.6, 0.8, 0.6), {
      leads: { count: 2, polarised: true },
    }),
    feature('ledPower', 'led', box(p(10.5), p(-15), 1.6, 0.8, 0.6), {
      leads: { count: 2, polarised: true },
    }),
    ...extraHeaders,
  ];
}

const UNO_FEATURES: BoardFeature[] = bigBoardFeatures(
  feature('chip', 'chip', box(p(6), p(-5), 35.6, 7.6, 4), {
    params: { part: 'ATmega328P' },
    leads: { count: 28, polarised: true },
  }),
  [
    feature('icsp', 'icsp', box(p(15.5), p(-9.5), 5, 7.6, SOCKET), {
      leads: { count: 6, polarised: true },
    }),
    feature(
      'headerDigital',
      'header',
      headerBoxes(
        [
          [-19, -4, 5],
          [-19, 7, 14],
        ],
        SOCKET,
      ),
      { leads: { count: 18, polarised: false } },
    ),
    feature('headerPower', 'header', headerBoxes([[0, 0, 7]], SOCKET), {
      leads: { count: 8, polarised: false },
    }),
    feature('headerAnalog', 'header', headerBoxes([[0, 9, 14]], SOCKET), {
      leads: { count: 6, polarised: false },
    }),
  ],
);

export const unoBoard: ComponentDefinition = defineBoard({
  id: 'uno-board',
  nameKey: 'component.unoBoard.name',
  descriptionKey: 'component.unoBoard.description',
  geometry: { kind: 'board' },
  profile: ATMEGA328P_PROFILE,
  rows: [UNO_POWER_ROW, UNO_ANALOG_ROW, UNO_TOP_LEFT, UNO_TOP_RIGHT],
  logicRail: '5V',
  rails: [
    { pin: '5V', volts: 5, seriesResistance: 0.05 },
    { pin: '3V3', volts: 3.3, seriesResistance: 0.5 },
    // IOREF tells shields the Logic voltage.
    { pin: 'IOREF', volts: 5, seriesResistance: 1 },
  ],
  grounds: ['GND', 'GND_2', 'GND_3'],
  joined: [
    ['A4', 'SDA'],
    ['A5', 'SCL'],
  ],
  passive: ['VIN', 'RESET', 'AREF'],
  nameKeys: {
    VIN: 'pin.mcu.vin',
    IOREF: 'pin.mcu.labelled',
    SDA: 'pin.mcu.labelled',
    SCL: 'pin.mcu.labelled',
  },
  program: { default: DEFAULT_PROGRAM },
  bench: { headers: 'sockets' },
  body: {
    centre: { x: p(2.5), z: p(-9.5) },
    size: { x: 68.6, z: 53.3 },
    colour: 0x15607e,
    features: UNO_FEATURES,
  },
});

// ---------------------------------------------------------------------------
// Mega-style board (ATmega2560), on the Bench
// ---------------------------------------------------------------------------

/** D0–D53 are 0–53; A0–A15 are 54–69. */
const MEGA_DIGITAL = Array.from({ length: 54 }, (_, i) => `D${i}`);
const MEGA_ANALOG = Array.from({ length: 16 }, (_, i) => `A${i}`);
/** Hardware PWM, as on a Mega: 2–13 and 44–46. */
export const MEGA_PWM_PINS: readonly number[] = [
  2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 44, 45, 46,
];

const MEGA_IO: readonly BoardIoPin[] = [...MEGA_DIGITAL, ...MEGA_ANALOG].map((pin, number) => ({
  pin,
  number,
  ...(number >= 54 && { adc: number - 54 }),
  ...(MEGA_PWM_PINS.includes(number) && { pwm: true }),
}));

export const MEGA_PROFILE: BoardProfile = {
  ...ATMEGA328P_PROFILE,
  chip: 'ATmega2560',
  flashKB: 256,
  ramKB: 8,
  io: MEGA_IO,
  constants: {
    LED_BUILTIN: 13,
    ...Object.fromEntries(MEGA_ANALOG.map((pin, i) => [pin, 54 + i])),
    SDA: 20,
    SCL: 21,
  },
  // Pins 4 and 13 run from timer 0 at about 980 Hz.
  fastPwm: { pins: [4, 13], frequency: 976.56 },
  uarts: [
    { port: 'Serial', tx: 'D1', rx: 'D0' },
    { port: 'Serial1', tx: 'D18', rx: 'D19' },
    { port: 'Serial2', tx: 'D16', rx: 'D17' },
    { port: 'Serial3', tx: 'D14', rx: 'D15' },
  ],
  // INT0–INT5, in the Arduino core's order (#225).
  interruptPins: [2, 3, 21, 20, 19, 18],
  i2c: { sda: 'D20', scl: 'D21' },
  spi: [{ port: 'SPI', sck: 'D52', mosi: 'D51', miso: 'D50', cs: 'D53' }],
  // Its USB socket is `Serial`, as through the real board's USB-to-serial chip (#178, ADR-0071).
  usb: { pin: 'USB', port: 'Serial' },
};

/** The double row of D22–D53 at the far end, across the board, with 5 V at one end and GND at the other. */
const MEGA_END_NEAR: HeaderRow = {
  z: -18,
  x: 27,
  across: true,
  pins: ['5V_2', ...Array.from({ length: 16 }, (_, i) => `D${22 + 2 * i}`), 'GND_4'],
};
const MEGA_END_FAR: HeaderRow = {
  z: -18,
  x: 28,
  across: true,
  pins: ['5V_3', ...Array.from({ length: 16 }, (_, i) => `D${23 + 2 * i}`), 'GND_5'],
};

export const megaBoard: ComponentDefinition = defineBoard({
  id: 'mega-board',
  nameKey: 'component.megaBoard.name',
  descriptionKey: 'component.megaBoard.description',
  geometry: { kind: 'board' },
  profile: MEGA_PROFILE,
  rows: [
    UNO_POWER_ROW,
    { z: 0, x: 9, pins: MEGA_ANALOG.slice(0, 8) },
    { z: 0, x: 18, pins: MEGA_ANALOG.slice(8) },
    UNO_TOP_LEFT,
    UNO_TOP_RIGHT,
    { z: -19, x: 17, pins: ['D14', 'D15', 'D16', 'D17', 'D18', 'D19', 'D20', 'D21'] },
    MEGA_END_NEAR,
    MEGA_END_FAR,
    // The USB-B socket on the short edge: a Wire from here to another board's USB is a USB link.
    { z: -13, x: -10, pins: ['USB'] },
  ],
  logicRail: '5V',
  rails: [
    { pin: '5V', volts: 5, seriesResistance: 0.05 },
    { pin: '3V3', volts: 3.3, seriesResistance: 0.5 },
    { pin: 'IOREF', volts: 5, seriesResistance: 1 },
  ],
  grounds: ['GND', 'GND_2', 'GND_3', 'GND_4', 'GND_5'],
  joined: [
    ['D20', 'SDA'],
    ['D21', 'SCL'],
    ['5V', '5V_2'],
    ['5V', '5V_3'],
  ],
  passive: ['VIN', 'RESET', 'AREF'],
  nameKeys: {
    VIN: 'pin.mcu.vin',
    IOREF: 'pin.mcu.labelled',
    SDA: 'pin.mcu.labelled',
    SCL: 'pin.mcu.labelled',
    '5V_2': 'pin.mcu.fiveVolts',
    '5V_3': 'pin.mcu.fiveVolts',
  },
  program: { default: DEFAULT_PROGRAM },
  bench: { headers: 'sockets' },
  body: {
    centre: { x: p(9.25), z: p(-9.5) },
    size: { x: 102.9, z: 53.3 },
    colour: 0x15607e,
    features: bigBoardFeatures(
      feature('chip', 'chip', box(p(5), p(-9), 14, 14, 1.2, true), {
        params: { part: 'ATmega2560' },
        leads: { count: 100, polarised: true },
      }),
      [
        feature('icsp', 'icsp', box(p(23), p(-9.5), 5, 7.6, SOCKET), {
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
            SOCKET,
          ),
          { leads: { count: 26, polarised: false } },
        ),
        feature('headerPower', 'header', headerBoxes([[0, 0, 7]], SOCKET), {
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
            SOCKET,
          ),
          { leads: { count: 16, polarised: false } },
        ),
        feature('headerDouble', 'header', box(p(27.5), p(-9.5), p(2), p(18), SOCKET), {
          leads: { count: 36, polarised: false },
        }),
      ],
    ),
  },
});

// ---------------------------------------------------------------------------
// ESP32 DevKit-style board (ESP32-WROOM, 30-pin), straddling the breadboard
// ---------------------------------------------------------------------------

/** Silkscreen name → GPIO number on the 30-pin DevKit. */
const ESP32_GPIO: Readonly<Record<string, number>> = {
  VP: 36,
  VN: 39,
  D34: 34,
  D35: 35,
  D32: 32,
  D33: 33,
  D25: 25,
  D26: 26,
  D27: 27,
  D14: 14,
  D12: 12,
  D13: 13,
  D23: 23,
  D22: 22,
  TX0: 1,
  RX0: 3,
  D21: 21,
  D19: 19,
  D18: 18,
  D5: 5,
  TX2: 17,
  RX2: 16,
  D4: 4,
  D2: 2,
  D15: 15,
};
/** GPIO with an ADC (ADC1 on 32–39, ADC2 on the rest). */
const ESP32_ADC: readonly number[] = [36, 39, 34, 35, 32, 33, 25, 26, 27, 14, 12, 13, 4, 2, 15];
/** GPIO 34–39 have no output driver. */
export const ESP32_INPUT_ONLY: readonly number[] = [34, 35, 36, 39];
/** GPIO with a capacitive touch sensor (T0–T9; GPIO 0 is the BOOT button, not on a header). */
export const ESP32_TOUCH: readonly number[] = [0, 2, 4, 12, 13, 14, 15, 27, 32, 33];

/** The ESP32-style board's first MicroPython Program: Blink on its blue LED (GPIO 2). */
export const ESP32_DEFAULT_PYTHON = micropythonBlink('2', 'The blue LED on the board is GPIO 2.');

export const ESP32_PROFILE: BoardProfile = {
  kind: 'microcontroller',
  chip: 'ESP32',
  clockMHz: 240,
  flashKB: 4096,
  ramKB: 520,
  logicVoltage: 3.3,
  // VIL is 0.25 × VDD and VIH 0.75 × VDD.
  inputThreshold: { low: 0.25, high: 0.75 },
  adcBits: 12,
  io: Object.entries(ESP32_GPIO).map(([pin, number]) => ({
    pin,
    number,
    // Each ADC Pin's channel is its GPIO number, so `analogRead(34)` reads GPIO 34.
    ...(ESP32_ADC.includes(number) && { adc: number }),
    ...(ESP32_INPUT_ONLY.includes(number) ? { inputOnly: true } : { pwm: true }),
    ...(ESP32_TOUCH.includes(number) && { touch: true }),
  })),
  constants: {
    LED_BUILTIN: 2,
    A0: 36,
    A3: 39,
    A4: 32,
    A5: 33,
    A6: 34,
    A7: 35,
    TX: 1,
    RX: 3,
    SDA: 21,
    SCL: 22,
  },
  ledBuiltin: 2,
  // `analogWrite` uses the LEDC timers at 1 kHz.
  pwmFrequency: 1000,
  uarts: [
    { port: 'Serial', tx: 'TX0', rx: 'RX0' },
    { port: 'Serial2', tx: 'TX2', rx: 'RX2' },
  ],
  i2c: { sda: 'D21', scl: 'D22' },
  // VSPI, the port the Arduino core's `SPI` uses.
  spi: [{ port: 'SPI', sck: 'D18', mosi: 'D23', miso: 'D19', cs: 'D5' }],
  // `WiFi` and `HTTPClient` reach the pretend network (#179, ADR-0064).
  libraries: ['WiFi', 'HTTPClient'],
  // MicroPython's UART(2) is Serial2's Pins; UART(0) is the USB serial (#226).
  portAliases: { UART0: 'Serial', UART2: 'Serial2' },
  // C first, so a Program saved before MicroPython (no language) stays C (#226).
  languages: ['c', 'python'],
  pythonModules: MICROPYTHON_WIFI_MODULES,
  wifi: true,
  bluetooth: true,
};

/** The two rows: EN … VIN near, D23 … 3V3 far, 10 rows apart (the board covers rows a–j less one). */
export const ESP32_ROW_SPACING = 10;

export const esp32Board: ComponentDefinition = defineBoard({
  id: 'esp32-board',
  nameKey: 'component.esp32Board.name',
  descriptionKey: 'component.esp32Board.description',
  geometry: { kind: 'board' },
  profile: ESP32_PROFILE,
  rows: [
    {
      z: 0,
      pins: [
        'EN',
        'VP',
        'VN',
        'D34',
        'D35',
        'D32',
        'D33',
        'D25',
        'D26',
        'D27',
        'D14',
        'D12',
        'GND',
        'D13',
        'VIN',
      ],
    },
    {
      z: -ESP32_ROW_SPACING,
      pins: [
        'D23',
        'D22',
        'TX0',
        'RX0',
        'D21',
        'D19',
        'D18',
        'D5',
        'TX2',
        'RX2',
        'D4',
        'D2',
        'D15',
        'GND_2',
        '3V3',
      ],
    },
  ],
  logicRail: '3V3',
  rails: [
    { pin: '3V3', volts: 3.3, seriesResistance: 0.3 },
    // VIN is the USB 5 V, through a diode.
    { pin: 'VIN', volts: 4.7, seriesResistance: 0.3 },
  ],
  grounds: ['GND', 'GND_2'],
  passive: ['EN'],
  nameKeys: { VIN: 'pin.mcu.vin', EN: 'pin.mcu.labelled' },
  ledColour: 'blue',
  // A blue LED needs about 3 V: a small resistor lets it light from 3.3 V.
  ledResistance: 100,
  program: { default: blinkProgram(), defaults: { python: ESP32_DEFAULT_PYTHON } },
  body: {
    centre: { x: p(5.5), z: p(-5) },
    size: { x: 51, z: 28 },
    colour: 0x1c1c1e,
    features: [
      feature('chip', 'module', box(p(1.5), p(-5), 25.5, 18, 3.2), {
        key: 'module',
        params: { part: 'ESP32-WROOM-32' },
        leads: { count: 38, polarised: true },
      }),
      feature('usbSerial', 'usbSerial', box(p(10.5), p(-7), 5, 5, 1), {
        params: { part: 'CP2102' },
        leads: { count: 28, polarised: true },
      }),
      feature('regulator', 'regulator', box(p(10.5), p(-3), 6.5, 3.5, 1.6), {
        params: { part: 'AMS1117' },
        leads: { count: 4, polarised: true },
      }),
      feature('boot', 'button', box(p(13), p(-8.5), 4, 3, 1.5), {
        leads: { count: 4, polarised: false },
      }),
      feature('en', 'button', box(p(13), p(-1.5), 4, 3, 1.5), {
        leads: { count: 4, polarised: false },
      }),
      feature('usb', 'usb', box(p(15.6), p(-5), 5.6, 7.5, 2.6), {
        key: 'usbMicro',
        leads: { count: 5, polarised: true },
      }),
      feature('ledBuiltin', 'led', box(p(12.5), p(-5), 1.6, 0.8, 0.6), {
        leads: { count: 2, polarised: true },
      }),
      feature('ledPower', 'led', box(p(8.5), p(-5), 1.6, 0.8, 0.6), {
        leads: { count: 2, polarised: true },
      }),
      feature(
        'headers',
        'header',
        headerBoxes(
          [
            [0, 0, 14],
            [-ESP32_ROW_SPACING, 0, 14],
          ],
          PADS,
        ),
        { key: 'headerPins', leads: { count: 30, polarised: false } },
      ),
    ],
  },
});

// ---------------------------------------------------------------------------
// NodeMCU-style board (ESP8266), straddling the breadboard
// ---------------------------------------------------------------------------

/** D0–D8 → GPIO, as printed on the board. */
export const NODEMCU_D_PINS: Readonly<Record<string, number>> = {
  D0: 16,
  D1: 5,
  D2: 4,
  D3: 0,
  D4: 2,
  D5: 14,
  D6: 12,
  D7: 13,
  D8: 15,
};

export const NODEMCU_PROFILE: BoardProfile = {
  kind: 'microcontroller',
  chip: 'ESP8266',
  clockMHz: 80,
  flashKB: 4096,
  ramKB: 80,
  logicVoltage: 3.3,
  inputThreshold: { low: 0.25, high: 0.75 },
  // One 10-bit ADC; the board's divider makes A0 read 0–3.3 V.
  adcBits: 10,
  io: [
    ...Object.entries(NODEMCU_D_PINS).map(([pin, number]) => ({
      pin,
      number,
      // GPIO 16 (D0) has no PWM.
      ...(number !== 16 && { pwm: true }),
    })),
    { pin: 'RX', number: 3, pwm: true },
    { pin: 'TX', number: 1, pwm: true },
    { pin: 'A0', number: 17, adc: 0, inputOnly: true },
  ],
  constants: { ...NODEMCU_D_PINS, A0: 17, LED_BUILTIN: 2, TX: 1, RX: 3, SDA: 4, SCL: 5 },
  // The LED on D4 (GPIO 2) is lit by LOW.
  ledBuiltin: 2,
  ledActiveLow: true,
  pwmFrequency: 1000,
  uarts: [{ port: 'Serial', tx: 'TX', rx: 'RX' }],
  // Every GPIO but 16 (D0) and the ADC (#225).
  interruptPins: [...Object.values(NODEMCU_D_PINS).filter((n) => n !== 16), 1, 3],
  i2c: { sda: 'D2', scl: 'D1' },
  // HSPI on D5–D8.
  spi: [{ port: 'SPI', sck: 'D5', mosi: 'D7', miso: 'D6', cs: 'D8' }],
  // `WiFi` and `HTTPClient` reach the pretend network (#179, ADR-0064).
  libraries: ['ESP8266WiFi', 'ESP8266HTTPClient'],
  languages: ['c'],
  wifi: true,
  bluetooth: false,
};

export const NODEMCU_ROW_SPACING = 9;

export const nodemcuBoard: ComponentDefinition = defineBoard({
  id: 'nodemcu-board',
  nameKey: 'component.nodemcuBoard.name',
  descriptionKey: 'component.nodemcuBoard.description',
  geometry: { kind: 'board' },
  profile: NODEMCU_PROFILE,
  rows: [
    {
      z: 0,
      pins: [
        'A0',
        'RSV',
        'RSV_2',
        'SD3',
        'SD2',
        'SD1',
        'CMD',
        'SD0',
        'CLK',
        'GND',
        '3V3',
        'EN',
        'RST',
        'GND_2',
        'VIN',
      ],
    },
    {
      z: -NODEMCU_ROW_SPACING,
      pins: [
        'D0',
        'D1',
        'D2',
        'D3',
        'D4',
        '3V3_2',
        'GND_3',
        'D5',
        'D6',
        'D7',
        'D8',
        'RX',
        'TX',
        'GND_4',
        '3V3_3',
      ],
    },
  ],
  logicRail: '3V3',
  rails: [
    { pin: '3V3', volts: 3.3, seriesResistance: 0.3 },
    { pin: 'VIN', volts: 4.7, seriesResistance: 0.3 },
  ],
  grounds: ['GND', 'GND_2', 'GND_3', 'GND_4'],
  joined: [
    ['3V3', '3V3_2'],
    ['3V3', '3V3_3'],
  ],
  passive: ['RSV', 'RSV_2', 'SD3', 'SD2', 'SD1', 'CMD', 'SD0', 'CLK', 'EN', 'RST'],
  nameKeys: {
    VIN: 'pin.mcu.vin',
    '3V3_2': 'pin.mcu.threeVolts',
    '3V3_3': 'pin.mcu.threeVolts',
  },
  ledColour: 'blue',
  ledResistance: 100,
  powerLed: false,
  program: { default: blinkProgram() },
  body: {
    centre: { x: p(6.2), z: p(-4.5) },
    size: { x: 49, z: 26 },
    colour: 0x202022,
    features: [
      feature('chip', 'module', box(p(1), p(-4.5), 24, 16, 3), {
        key: 'module',
        params: { part: 'ESP-12E (ESP8266)' },
        leads: { count: 22, polarised: true },
      }),
      feature('usbSerial', 'usbSerial', box(p(10.5), p(-6.5), 10, 4, 1.5), {
        params: { part: 'CH340G' },
        leads: { count: 16, polarised: true },
      }),
      feature('regulator', 'regulator', box(p(10.5), p(-2.5), 6.5, 3.5, 1.6), {
        params: { part: 'AMS1117' },
        leads: { count: 4, polarised: true },
      }),
      feature('flashButton', 'button', box(p(14), p(-7.5), 4, 3, 1.5), {
        leads: { count: 4, polarised: false },
      }),
      feature('reset', 'button', box(p(14), p(-1.5), 4, 3, 1.5), {
        leads: { count: 4, polarised: false },
      }),
      feature('usb', 'usb', box(p(15.9), p(-4.5), 5.6, 7.5, 2.6), {
        key: 'usbMicro',
        leads: { count: 5, polarised: true },
      }),
      feature('ledBuiltin', 'led', box(p(7.6), p(-4.5), 1.6, 0.8, 0.6), {
        leads: { count: 2, polarised: true },
      }),
      feature(
        'headers',
        'header',
        headerBoxes(
          [
            [0, 0, 14],
            [-NODEMCU_ROW_SPACING, 0, 14],
          ],
          PADS,
        ),
        { key: 'headerPins', leads: { count: 30, polarised: false } },
      ),
    ],
  },
});

// ---------------------------------------------------------------------------
// Pico-style board (RP2040), straddling the breadboard
// ---------------------------------------------------------------------------

const PICO_GP = [...Array.from({ length: 23 }, (_, i) => i), 26, 27, 28];

/** The MicroPython modules on the Pico-style board (#177, ADR-0061): those of every MicroPython board. */
export const PICO_PYTHON_MODULES = MICROPYTHON_MODULES;

/** The Pico-style board's first Python Program: Blink on its own LED (GP25). */
export const PICO_DEFAULT_PYTHON = `from machine import Pin
import time

led = Pin(25, Pin.OUT)

while True:
    led.toggle()
    time.sleep(0.5)
`;

export const PICO_PROFILE: BoardProfile = {
  kind: 'microcontroller',
  chip: 'RP2040',
  clockMHz: 133,
  flashKB: 2048,
  ramKB: 264,
  logicVoltage: 3.3,
  // VIL 0.8 V and VIH 2.0 V at 3.3 V.
  inputThreshold: { low: 0.25, high: 0.6 },
  // C reads the 12-bit ADC as 0–4095.
  adcBits: 12,
  io: [
    ...PICO_GP.map((n) => ({
      pin: `GP${n}`,
      number: n,
      pwm: true,
      ...(n >= 26 && { adc: n - 26 }),
    })),
    // The on-board LED's GPIO 25 isn't on a header.
    { pin: '#GP25', number: 25, pwm: true },
  ],
  constants: { LED_BUILTIN: 25, A0: 26, A1: 27, A2: 28 },
  ledBuiltin: 25,
  pwmFrequency: 1000,
  uarts: [
    { port: 'Serial1', tx: 'GP0', rx: 'GP1' },
    { port: 'Serial2', tx: 'GP4', rx: 'GP5' },
  ],
  i2c: { sda: 'GP4', scl: 'GP5' },
  // SPI0 and SPI1 on their default Pins (MicroPython's `SPI(0)` and `SPI(1)`).
  spi: [
    { port: 'SPI', sck: 'GP18', mosi: 'GP19', miso: 'GP16', cs: 'GP17' },
    { port: 'SPI1', sck: 'GP10', mosi: 'GP11', miso: 'GP12', cs: 'GP13' },
  ],
  // MicroPython names its UARTs by number (#177): UART(0) is Serial1's Pins.
  portAliases: { UART0: 'Serial1', UART1: 'Serial2' },
  // C first, so a Program saved before Python (no language) stays C; Python is the other (#177).
  languages: ['c', 'python'],
  pythonModules: PICO_PYTHON_MODULES,
  wifi: false,
  bluetooth: false,
};

export const PICO_ROW_SPACING = 7;

/** The Pico's header Pins, rails and grounds, which the Pico W-style board shares (#228). */
export const PICO_PINOUT = {
  rows: [
    {
      z: 0,
      pins: [
        'GP0',
        'GP1',
        'GND',
        'GP2',
        'GP3',
        'GP4',
        'GP5',
        'GND_2',
        'GP6',
        'GP7',
        'GP8',
        'GP9',
        'GND_3',
        'GP10',
        'GP11',
        'GP12',
        'GP13',
        'GND_4',
        'GP14',
        'GP15',
      ],
    },
    {
      z: -PICO_ROW_SPACING,
      pins: [
        'VBUS',
        'VSYS',
        'GND_5',
        '3V3_EN',
        '3V3',
        'ADC_VREF',
        'GP28',
        'AGND',
        'GP27',
        'GP26',
        'RUN',
        'GP22',
        'GND_6',
        'GP21',
        'GP20',
        'GP19',
        'GP18',
        'GND_7',
        'GP17',
        'GP16',
      ],
    },
  ],
  logicRail: '3V3',
  rails: [
    { pin: '3V3', volts: 3.3, seriesResistance: 0.3 },
    { pin: 'VBUS', volts: 5, seriesResistance: 0.1 },
    // VSYS is VBUS through a Schottky diode.
    { pin: 'VSYS', volts: 4.7, seriesResistance: 0.2 },
  ],
  grounds: ['GND', 'GND_2', 'GND_3', 'GND_4', 'GND_5', 'GND_6', 'GND_7', 'AGND'],
  passive: ['3V3_EN', 'ADC_VREF', 'RUN'],
  names: { AGND: 'AGND' },
  nameKeys: {
    VBUS: 'pin.mcu.labelled',
    VSYS: 'pin.mcu.labelled',
    AGND: 'pin.ground',
  },
} satisfies Partial<BoardSpec>;

export const picoBoard: ComponentDefinition = defineBoard({
  id: 'pico-board',
  nameKey: 'component.picoBoard.name',
  descriptionKey: 'component.picoBoard.description',
  geometry: { kind: 'board' },
  profile: PICO_PROFILE,
  ...PICO_PINOUT,
  ledColour: 'green',
  powerLed: false,
  program: { default: blinkProgram(), defaults: { python: PICO_DEFAULT_PYTHON } },
  body: {
    centre: { x: p(9.5), z: p(-3.5) },
    size: { x: 51, z: 21 },
    colour: 0x1d6b3a,
    features: [
      feature('chip', 'chip', box(p(9.5), p(-3.5), 7, 7, 0.9, true), {
        params: { part: 'RP2040' },
        leads: { count: 56, polarised: true },
      }),
      feature('flash', 'flash', box(p(5.5), p(-3.5), 5, 6, 1.4), {
        params: { part: 'W25Q16' },
        leads: { count: 8, polarised: true },
      }),
      feature('regulator', 'regulator', box(p(15), p(-2), 3, 3, 1), {
        params: { part: 'RT6150' },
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
// Pico W-style board (RP2040 + CYW43439 Wi-Fi), straddling the breadboard
// ---------------------------------------------------------------------------

/**
 * The Pico W's LED hangs off its Wi-Fi chip (the chip's WL_GPIO0), not the
 * RP2040 (#228): MicroPython reaches it as `Pin("LED")`, and C as 64, the
 * number the Pico W core gives `LED_BUILTIN`. GPIO 25 is the Wi-Fi chip's
 * select line, so `Pin(25)` lights nothing.
 */
export const PICO_W_LED = 64;

/** The Pico W-style board's first MicroPython Program: Blink on its own LED. */
export const PICO_W_DEFAULT_PYTHON = micropythonBlink(
  '"LED"',
  'The LED is on the Wi-Fi chip: use "LED", not 25.',
);

export const PICO_W_PROFILE: BoardProfile = {
  ...PICO_PROFILE,
  // The Pico's Pins (GP25 drives no LED here), and the Wi-Fi chip's LED.
  io: [...PICO_PROFILE.io, { pin: '#LED', number: PICO_W_LED }],
  constants: { ...PICO_PROFILE.constants, LED_BUILTIN: PICO_W_LED },
  ledBuiltin: PICO_W_LED,
  // `WiFi` and `HTTPClient` reach the pretend network (ADR-0064), as the Pico W core has them.
  libraries: ['WiFi', 'HTTPClient'],
  pythonModules: MICROPYTHON_WIFI_MODULES,
  wifi: true,
  bluetooth: true,
};

export const picoWBoard: ComponentDefinition = defineBoard({
  id: 'pico-w-board',
  nameKey: 'component.picoWBoard.name',
  descriptionKey: 'component.picoWBoard.description',
  geometry: { kind: 'board' },
  profile: PICO_W_PROFILE,
  ...PICO_PINOUT,
  ledColour: 'green',
  powerLed: false,
  program: { default: blinkProgram(), defaults: { python: PICO_W_DEFAULT_PYTHON } },
  body: {
    centre: { x: p(9.5), z: p(-3.5) },
    size: { x: 51, z: 21 },
    colour: 0x1d6b3a,
    features: [
      feature('chip', 'chip', box(p(8), p(-3.5), 7, 7, 0.9, true), {
        params: { part: 'RP2040' },
        leads: { count: 56, polarised: true },
      }),
      feature('flash', 'flash', box(p(4.5), p(-3.5), 5, 6, 1.4), {
        params: { part: 'W25Q16' },
        leads: { count: 8, polarised: true },
      }),
      // The Wi-Fi chip under its shield can, the antenna printed at the board's end.
      feature('radio', 'module', box(42.2, p(-3.5), 14.5, 12, 1.6), {
        params: { part: 'CYW43439' },
        leads: { count: 63, polarised: true },
      }),
      feature('regulator', 'regulator', box(p(12.5), p(-1.5), 3, 3, 1), {
        params: { part: 'RT6154' },
        leads: { count: 10, polarised: true },
      }),
      feature('crystal', 'crystal', box(p(12.5), p(-5.5), 3.2, 2.5, 0.8), {
        params: { frequency: '12' },
        leads: { count: 4, polarised: false },
      }),
      feature('bootsel', 'button', box(p(2.5), p(-5.5), 4, 3, 1.5), {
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
// ESP32-S3 DevKitC-style board (ESP32-S3-WROOM-1, 44-pin), straddling the breadboard
// ---------------------------------------------------------------------------

/** The near header (J1), from the module's end, as on the DevKitC-1; GPIO named `IOn`. */
const ESP32S3_J1: readonly string[] = [
  '3V3',
  '3V3_2',
  'RST',
  'IO4',
  'IO5',
  'IO6',
  'IO7',
  'IO15',
  'IO16',
  'IO17',
  'IO18',
  'IO8',
  'IO3',
  'IO46',
  'IO9',
  'IO10',
  'IO11',
  'IO12',
  'IO13',
  'IO14',
  '5V',
  'GND',
];
/** The far header (J3). TX and RX are GPIO 43 and 44 (UART0); IO19 and IO20 are the native USB. */
const ESP32S3_J3: readonly string[] = [
  'GND_2',
  'TX',
  'RX',
  'IO1',
  'IO2',
  'IO42',
  'IO41',
  'IO40',
  'IO39',
  'IO38',
  'IO37',
  'IO36',
  'IO35',
  'IO0',
  'IO45',
  'IO48',
  'IO47',
  'IO21',
  'IO20',
  'IO19',
  'GND_3',
  'GND_4',
];
const esp32s3Gpio = (pin: string): number =>
  pin === 'TX' ? 43 : pin === 'RX' ? 44 : Number(pin.slice(2));

/** The DevKitC-1 v1.0's addressable RGB LED is on GPIO 48 (v1.1 moved it to GPIO 38). */
export const ESP32S3_RGB_LED = 48;

/**
 * The ESP32-S3-style board's first MicroPython Program: its RGB LED is an
 * addressable LED, set with `neopixel`.
 */
export const ESP32S3_DEFAULT_PYTHON = `from machine import Pin
import neopixel
import time

# The RGB LED on the board is an addressable LED on GPIO 48.
np = neopixel.NeoPixel(Pin(48), 1)

while True:
    np[0] = (0, 0, 64)
    np.write()
    time.sleep(0.5)
    np[0] = (0, 0, 0)
    np.write()
    time.sleep(0.5)
`;

export const ESP32S3_PROFILE: BoardProfile = {
  kind: 'microcontroller',
  chip: 'ESP32-S3',
  clockMHz: 240,
  flashKB: 8192,
  ramKB: 512,
  logicVoltage: 3.3,
  inputThreshold: { low: 0.25, high: 0.75 },
  adcBits: 12,
  // Every GPIO can be an output with PWM; ADC1 is on GPIO 1–10, ADC2 on 11–20, touch on 1–14.
  io: [...ESP32S3_J1, ...ESP32S3_J3]
    .filter((pin) => /^IO\d+$/.test(pin) || pin === 'TX' || pin === 'RX')
    .map((pin) => {
      const number = esp32s3Gpio(pin);
      return {
        pin,
        number,
        pwm: true,
        ...(number >= 1 && number <= 20 && { adc: number }),
        ...(number >= 1 && number <= 14 && { touch: true }),
      };
    }),
  constants: {
    LED_BUILTIN: ESP32S3_RGB_LED,
    RGB_BUILTIN: ESP32S3_RGB_LED,
    ...Object.fromEntries(Array.from({ length: 20 }, (_, i) => [`A${i}`, i + 1])),
    TX: 43,
    RX: 44,
    SDA: 8,
    SCL: 9,
    SS: 10,
    MOSI: 11,
    SCK: 12,
    MISO: 13,
  },
  ledBuiltin: ESP32S3_RGB_LED,
  ledAddressable: true,
  pwmFrequency: 1000,
  uarts: [
    { port: 'Serial', tx: 'TX', rx: 'RX' },
    { port: 'Serial1', tx: 'IO16', rx: 'IO15' },
  ],
  i2c: { sda: 'IO8', scl: 'IO9' },
  // `WiFi` and `HTTPClient` reach the pretend network (ADR-0064).
  libraries: ['WiFi', 'HTTPClient'],
  portAliases: { UART0: 'Serial', UART1: 'Serial1' },
  // C first, as on the ESP32-style board (#226).
  languages: ['c', 'python'],
  pythonModules: MICROPYTHON_WIFI_MODULES,
  wifi: true,
  bluetooth: true,
};

/** The two 22-pin headers, 9 rows apart (the board is 25.4 mm wide). */
export const ESP32S3_ROW_SPACING = 9;

export const esp32s3Board: ComponentDefinition = defineBoard({
  id: 'esp32-s3-board',
  nameKey: 'component.esp32s3Board.name',
  descriptionKey: 'component.esp32s3Board.description',
  geometry: { kind: 'board' },
  profile: ESP32S3_PROFILE,
  rows: [
    { z: 0, pins: ESP32S3_J1 },
    { z: -ESP32S3_ROW_SPACING, pins: ESP32S3_J3 },
  ],
  logicRail: '3V3',
  rails: [
    { pin: '3V3', volts: 3.3, seriesResistance: 0.3 },
    // 5V is the USB 5 V, through a diode.
    { pin: '5V', volts: 4.7, seriesResistance: 0.3 },
  ],
  grounds: ['GND', 'GND_2', 'GND_3', 'GND_4'],
  joined: [['3V3', '3V3_2']],
  passive: ['RST'],
  nameKeys: { '3V3_2': 'pin.mcu.threeVolts', RST: 'pin.mcu.labelled' },
  // Lit white while its first LED has any colour: the board's RGB LED is shown in one colour.
  ledColour: 'white',
  ledResistance: 100,
  program: { default: blinkProgram(), defaults: { python: ESP32S3_DEFAULT_PYTHON } },
  body: {
    centre: { x: 26.85, z: p(-4.5) },
    size: { x: 62.7, z: 25.4 },
    colour: 0x18181a,
    features: [
      feature('chip', 'module', box(8.25, p(-4.5), 25.5, 18, 3.1), {
        key: 'module',
        params: { part: 'ESP32-S3-WROOM-1' },
        leads: { count: 41, polarised: true },
      }),
      feature('regulator', 'regulator', box(29, -6.5, 6.5, 7, 1.8), {
        params: { part: 'SGM2212' },
        leads: { count: 4, polarised: true },
      }),
      feature('usbSerial', 'usbSerial', box(36, p(-4.5), 4, 4, 0.9), {
        params: { part: 'CP2102N' },
        leads: { count: 24, polarised: true },
      }),
      feature('ledRgb', 'led', box(43, p(-4.5), 3.5, 3.5, 0.9), {
        leads: { count: 4, polarised: true },
      }),
      feature('ledPower', 'led', box(40, -4, 1.6, 0.8, 0.6), {
        leads: { count: 2, polarised: true },
      }),
      feature('boot', 'button', box(47, p(-1.5), 4, 3, 1.5), {
        leads: { count: 4, polarised: false },
      }),
      feature('reset', 'button', box(47, p(-7.5), 4, 3, 1.5), {
        leads: { count: 4, polarised: false },
      }),
      feature('usb', 'usb', box(55.4, -16.4, 7.3, 9, 3.2), {
        key: 'usbC',
        leads: { count: 16, polarised: true },
      }),
      feature('usbNative', 'usb', box(55.4, -6.46, 7.3, 9, 3.2), {
        key: 'usbNative',
        leads: { count: 16, polarised: true },
      }),
      feature(
        'headers',
        'header',
        headerBoxes(
          [
            [0, 0, 21],
            [-ESP32S3_ROW_SPACING, 0, 21],
          ],
          PADS,
        ),
        { key: 'headerPins', leads: { count: 44, polarised: false } },
      ),
    ],
  },
});

// ---------------------------------------------------------------------------
// Blue Pill-style board (STM32F103), straddling the breadboard
// ---------------------------------------------------------------------------

/** Program numbers: PA0–PA15 are 0–15, PB0–PB15 16–31, PC13–PC15 45–47. */
const stmNumber = (pin: string): number =>
  ({ A: 0, B: 16, C: 32 })[pin[1] as 'A' | 'B' | 'C'] + Number(pin.slice(2));

const BLUE_PILL_IO_PINS: readonly string[] = [
  ...Array.from({ length: 13 }, (_, i) => `PA${i}`),
  'PA15',
  'PB0',
  'PB1',
  ...Array.from({ length: 13 }, (_, i) => `PB${i + 3}`),
  'PC13',
  'PC14',
  'PC15',
];
/** 5 V-tolerant (FT) Pins. */
export const BLUE_PILL_FIVE_VOLT_TOLERANT: readonly string[] = [
  'PA8',
  'PA9',
  'PA10',
  'PA11',
  'PA12',
  'PA15',
  'PB3',
  'PB4',
  ...Array.from({ length: 10 }, (_, i) => `PB${i + 6}`),
];
const BLUE_PILL_ADC: readonly string[] = [
  ...Array.from({ length: 8 }, (_, i) => `PA${i}`),
  'PB0',
  'PB1',
];
const BLUE_PILL_PWM: readonly string[] = [
  'PA0',
  'PA1',
  'PA2',
  'PA3',
  'PA6',
  'PA7',
  'PA8',
  'PA9',
  'PA10',
  'PB0',
  'PB1',
  'PB6',
  'PB7',
  'PB8',
  'PB9',
];

export const BLUE_PILL_PROFILE: BoardProfile = {
  kind: 'microcontroller',
  chip: 'STM32F103C8',
  clockMHz: 72,
  flashKB: 64,
  ramKB: 20,
  logicVoltage: 3.3,
  inputThreshold: { low: 0.35, high: 0.65 },
  adcBits: 12,
  io: BLUE_PILL_IO_PINS.map((pin) => ({
    pin,
    number: stmNumber(pin),
    ...(BLUE_PILL_ADC.includes(pin) && { adc: BLUE_PILL_ADC.indexOf(pin) }),
    ...(BLUE_PILL_PWM.includes(pin) && { pwm: true }),
    ...(BLUE_PILL_FIVE_VOLT_TOLERANT.includes(pin) && { fiveVoltTolerant: true }),
  })),
  constants: {
    ...Object.fromEntries(BLUE_PILL_IO_PINS.map((pin) => [pin, stmNumber(pin)])),
    ...Object.fromEntries(BLUE_PILL_ADC.map((pin, i) => [`A${i}`, stmNumber(pin)])),
    LED_BUILTIN: stmNumber('PC13'),
  },
  // The LED on PC13 is lit by LOW.
  ledBuiltin: stmNumber('PC13'),
  ledActiveLow: true,
  pwmFrequency: 1000,
  uarts: [
    { port: 'Serial1', tx: 'PA9', rx: 'PA10' },
    { port: 'Serial2', tx: 'PA2', rx: 'PA3' },
    { port: 'Serial3', tx: 'PB10', rx: 'PB11' },
  ],
  i2c: { sda: 'PB7', scl: 'PB6' },
  spi: [{ port: 'SPI', sck: 'PA5', mosi: 'PA7', miso: 'PA6', cs: 'PA4' }],
  languages: ['c'],
  wifi: false,
  bluetooth: false,
};

export const BLUE_PILL_ROW_SPACING = 6;

export const bluePillBoard: ComponentDefinition = defineBoard({
  id: 'blue-pill-board',
  nameKey: 'component.bluePillBoard.name',
  descriptionKey: 'component.bluePillBoard.description',
  geometry: { kind: 'board' },
  profile: BLUE_PILL_PROFILE,
  rows: [
    {
      z: 0,
      pins: [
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
      ],
    },
    {
      z: -BLUE_PILL_ROW_SPACING,
      pins: [
        'VB',
        'PC13',
        'PC14',
        'PC15',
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
        'PB10',
        'PB11',
        'R',
        '3V3_2',
        'GND_2',
        'GND_3',
      ],
    },
  ],
  logicRail: '3V3',
  rails: [
    { pin: '3V3', volts: 3.3, seriesResistance: 0.3 },
    { pin: '5V', volts: 5, seriesResistance: 0.1 },
  ],
  grounds: ['GND', 'GND_2', 'GND_3'],
  joined: [['3V3', '3V3_2']],
  passive: ['VB', 'R'],
  nameKeys: { '3V3_2': 'pin.mcu.threeVolts', VB: 'pin.mcu.labelled', R: 'pin.mcu.labelled' },
  ledColour: 'green',
  program: { default: blinkProgram() },
  body: {
    centre: { x: p(9.5), z: p(-3) },
    size: { x: 53, z: 22.8 },
    colour: 0x1f4fa8,
    features: [
      feature('chip', 'chip', box(p(9.5), p(-3), 7, 7, 1.4, true), {
        params: { part: 'STM32F103C8' },
        leads: { count: 48, polarised: true },
      }),
      feature('regulator', 'regulator', box(p(15.5), p(-1.6), 3, 3, 1.2), {
        params: { part: 'RT9193' },
        leads: { count: 5, polarised: true },
      }),
      feature('crystal', 'crystal', box(p(5.5), p(-3), 5, 3.2, 1.2), {
        params: { frequency: '8' },
        leads: { count: 2, polarised: false },
      }),
      feature('reset', 'button', box(p(13.5), p(-4.5), 4, 3, 1.5), {
        leads: { count: 4, polarised: false },
      }),
      feature('bootJumpers', 'jumper', box(p(2), p(-3), 5, 7.6, 8), {
        leads: { count: 6, polarised: false },
      }),
      feature('usb', 'usb', box(p(20), p(-3), 5.6, 7.5, 2.6), {
        key: 'usbMicro',
        leads: { count: 5, polarised: true },
      }),
      feature('ledBuiltin', 'led', box(p(17.3), p(-4.3), 1.6, 0.8, 0.6), {
        leads: { count: 2, polarised: true },
      }),
      feature('ledPower', 'led', box(p(17.3), p(-1.7), 1.6, 0.8, 0.6), {
        leads: { count: 2, polarised: true },
      }),
      feature(
        'headers',
        'header',
        headerBoxes(
          [
            [0, 0, 19],
            [-BLUE_PILL_ROW_SPACING, 0, 19],
          ],
          PADS,
        ),
        { key: 'headerPins', leads: { count: 40, polarised: false } },
      ),
    ],
  },
});

// ---------------------------------------------------------------------------
// Pi-style single-board computer (BCM2711), on the Bench (#178)
// ---------------------------------------------------------------------------

/**
 * Pi-style single-board computer (BCM2711, #166 minimum, #178): a Single-board
 * computer with the real 40-Pin header in BCM numbering (GPIO 17 is `LED(17)`),
 * 3.3 V logic, and a USB socket. HDMI, the other USB ports, Wi-Fi and Bluetooth
 * are shown only. It runs one Python Program from power-up after a short
 * pretend boot, with its ACT light (GPIO 42, inside the board) flashing until
 * the Program starts. It sits on the Bench with male header pins.
 *
 *   odd row  (z = 0):  1 3V3 · 3 GPIO2 · 5 GPIO3 · 7 GPIO4 · 9 GND … 39 GND
 *   even row (z = −1): 2 5V · 4 5V · 6 GND · 8 GPIO14 · 10 GPIO15 … 40 GPIO21
 */
export const PI_PYTHON_MODULES = [
  'gpiozero',
  'serial',
  'time',
  // The I2C and SPI buses and screens (#227).
  'smbus2',
  'smbus',
  'spidev',
  'luma.core.interface.serial',
  'luma.core.render',
  'luma.oled.device',
  'luma.lcd.device',
  'RPLCD.i2c',
  'veml6070',
  ...IR_PYTHON_MODULES,
  // The #237, #240, #242 and #243 drivers, each I2C one on the board's own bus
  // (GPIO2/GPIO3). gpiozero's RotaryEncoder stands in for rotary_irq here.
  'bh1750',
  'tcs34725',
  'apds9960',
  'apds9960.const',
  'bmp280',
  'bme280',
  'sht31',
  'ahtx0',
  'sgp30',
  // #282 light, motion and distance sensor drivers, on the board's own bus.
  'tsl2561',
  'veml7700',
  'as7341',
  'mpu9250',
  'bno055',
  'paj7620',
  'tfluna',
  'ina226',
  'mpr121',
  'hx711',
  'ina219',
  'max30102',
  'pca9685',
  'servo',
  'pcf8574',
  'mcp23017',
  'ads1x15',
  'mcp4725',
  // The motion and position sensor drivers (#239).
  'mpu6050',
  'adxl345',
  'qmc5883l',
  'vl53l0x',
  // #241: the clocks on the board's own bus, micropyGPS, and pimylifeup's mfrc522.
  'ds1307',
  'ds3231',
  'micropyGPS',
  'mfrc522',
  // #238 and #245: the kernel's 1-Wire probes on GPIO4, and pyrf24 on SPI0.
  'w1thermsensor',
  'w1thermsensor.errors',
  'pyrf24',
  // #281 body, temperature and air sensors
  'mlx90614',
  'amg88xx',
  'max31865',
  'pms5003',
  'mhz19',
  'scd4x',
  // #285 wireless modules
  'rh_ask',
  'lora',
  'adafruit_drv2605',
] as const;

export const PI_DEFAULT_PYTHON = `from gpiozero import LED
from time import sleep

led = LED(17)

while True:
    led.on()
    sleep(1)
    led.off()
    sleep(1)
`;

/** The Pi-style board's header, pin 1 first: odd pins along one row, even pins along the other. */
export const PI_ODD: readonly string[] = [
  '3V3',
  'GPIO2',
  'GPIO3',
  'GPIO4',
  'GND',
  'GPIO17',
  'GPIO27',
  'GPIO22',
  '3V3_2',
  'GPIO10',
  'GPIO9',
  'GPIO11',
  'GND_2',
  'GPIO0',
  'GPIO5',
  'GPIO6',
  'GPIO13',
  'GPIO19',
  'GPIO26',
  'GND_3',
];
export const PI_EVEN: readonly string[] = [
  '5V',
  '5V_2',
  'GND_4',
  'GPIO14',
  'GPIO15',
  'GPIO18',
  'GND_5',
  'GPIO23',
  'GPIO24',
  'GND_6',
  'GPIO25',
  'GPIO8',
  'GPIO7',
  'GPIO1',
  'GND_7',
  'GPIO12',
  'GND_8',
  'GPIO16',
  'GPIO20',
  'GPIO21',
];

/** The ACT light's GPIO (inside the board, as on a Pi 4). */
export const PI_ACT_GPIO = 42;
/** The pretend boot before the Program starts (s). */
export const PI_BOOT_TIME = 1.5;

export const PI_IO: readonly BoardIoPin[] = [
  ...Array.from({ length: 28 }, (_, n): BoardIoPin => ({ pin: `GPIO${n}`, number: n, pwm: true })),
  { pin: '#ACT', number: PI_ACT_GPIO },
];

export const BCM2711_PROFILE: BoardProfile = {
  kind: 'computer',
  chip: 'BCM2711',
  clockMHz: 1500,
  // The Program lives on the SD card; 4 GB of RAM.
  flashKB: 0,
  ramKB: 4 * 1024 * 1024,
  logicVoltage: 3.3,
  inputThreshold: { low: 0.25, high: 0.6 },
  // No ADC on the header: read analog sensors through an ADC chip such as the MCP3008 (#227).
  adcBits: 0,
  io: PI_IO,
  constants: {},
  ledBuiltin: PI_ACT_GPIO,
  // gpiozero's PWMOutputDevice default.
  pwmFrequency: 100,
  uarts: [{ port: '/dev/serial0', tx: 'GPIO14', rx: 'GPIO15' }],
  i2c: { sda: 'GPIO2', scl: 'GPIO3' },
  spi: [{ port: 'SPI', sck: 'GPIO11', mosi: 'GPIO10', miso: 'GPIO9', cs: 'GPIO8' }],
  languages: ['python'],
  pythonModules: PI_PYTHON_MODULES,
  wifi: true,
  bluetooth: true,
  bootTime: PI_BOOT_TIME,
  usb: { pin: 'USB', port: '/dev/ttyACM0' },
  portAliases: {
    '/dev/ttyUSB0': '/dev/ttyACM0',
    '/dev/ttyS0': '/dev/serial0',
    '/dev/ttyAMA0': '/dev/serial0',
  },
};

/** Male header pins on a board that sits on the Bench (mm above its top). */
const PINS = 6;

export const piBoard: ComponentDefinition = defineBoard({
  id: 'pi-board',
  nameKey: 'component.pi-board.name',
  descriptionKey: 'component.pi-board.description',
  geometry: { kind: 'board' },
  profile: BCM2711_PROFILE,
  rows: [
    { z: 0, pins: PI_ODD },
    { z: -1, pins: PI_EVEN },
    // A USB-A socket on the short edge: a Wire from here to another board's USB is a USB link.
    { z: 8, x: 24, pins: ['USB'] },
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
  program: { default: PI_DEFAULT_PYTHON },
  bench: { headers: 'pins' },
  body: {
    // 85 × 56 mm, the 40-Pin header along its far edge.
    centre: { x: p(13.7), z: p(9.5) },
    size: { x: 85, z: 56 },
    colour: 0x1f7a3a,
    features: [
      feature('chip', 'module', box(p(12), p(12), 15, 15, 1.2), {
        key: 'module',
        params: { part: 'BCM2711' },
        leads: { count: 300, polarised: true },
      }),
      // The power-management chip that makes the 3.3 V and core supplies from 5 V.
      feature('regulator', 'regulator', box(p(3), p(14), 5, 5, 1), {
        params: { part: 'MxL7704' },
        leads: { count: 32, polarised: true },
      }),
      feature('ledBuiltin', 'led', box(p(-2), p(3), 1.6, 0.8, 0.6), {
        leads: { count: 2, polarised: true },
      }),
      feature('ledPower', 'led', box(p(-2), p(4), 1.6, 0.8, 0.6), {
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

/** The boards added with the board family, after the Nano-style board in the drawer. */
export const boardFamily: readonly ComponentDefinition[] = [
  unoBoard,
  megaBoard,
  esp32Board,
  esp32s3Board,
  nodemcuBoard,
  picoBoard,
  picoWBoard,
  bluePillBoard,
];

export { ATMEGA328P_IO };
