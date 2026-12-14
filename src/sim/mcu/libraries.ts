import { COMMS_CLASSES, COMMS_HEADERS } from './comms-classes';
import { LIGHT_SENSOR_CLASSES, LIGHT_SENSOR_HEADERS } from './light-sensor-classes';
import {
  ENVIRONMENT_SENSOR_CLASSES,
  ENVIRONMENT_SENSOR_HEADERS,
} from './environment-sensor-classes';
// #284 displays and meters
import { displayMeterClasses, displayMeterHeaders } from './display-meter-classes';
import { USB_HID_CLASSES, USB_HID_HEADERS } from './usb-hid-classes';
import { DATA_CONVERTER_CLASSES, DATA_CONVERTER_HEADERS } from './data-converter-classes';
// #285 wireless modules: RH_ASK and LoRa
import { WIRELESS_CLASSES, WIRELESS_HEADERS } from './wireless-classes';
import { SHIELD_CLASSES, SHIELD_HEADERS } from './shield-classes';
// #282 light, motion and distance sensors.
import { PRECISION_SENSOR_CLASSES, PRECISION_SENSOR_HEADERS } from './precision-sensor-classes';
// #287 audio modules
import { AUDIO_MODULE_CLASSES, AUDIO_MODULE_HEADERS } from './audio-module-classes';
// #281 body, temperature and air sensors
import { BODY_AIR_SENSOR_CLASSES, BODY_AIR_SENSOR_HEADERS } from './body-air-sensor-classes';
// #283 liquid, weather, sound and other sensors
import { MORE_SENSOR_CLASSES, MORE_SENSOR_HEADERS } from './more-sensor-classes';
// #286 RS-485, CAN, Ethernet, NFC, RFID and FM radio
import { WIRED_COMMS_CLASSES, WIRED_COMMS_HEADERS } from './wired-comms-classes';
import { EXPANDER_CLASSES, EXPANDER_HEADERS } from './expander-classes';
import { SD_CARD_CLASSES, SD_CARD_HEADERS } from './sd-card-classes';
import { MOTION_SENSOR_CLASSES, MOTION_SENSOR_HEADERS } from './motion-classes';
import {
  CLOCK_GPS_RFID_CLASSES,
  CLOCK_GPS_RFID_HEADERS,
  CLOCK_GPS_RFID_TYPES,
  CLOCK_GPS_RFID_VALUE_CLASSES,
} from './clock-gps-rfid-classes';
import {
  TEMPERATURE_ARRAY_TYPES,
  TEMPERATURE_CLASSES,
  TEMPERATURE_HEADERS,
} from './temperature-classes';
import type { Num, Scalar, ValueType } from './types';

/**
 * The Built-in libraries a Program can `#include` (ADR-0062): which headers
 * exist, the classes, objects and constants they provide, and each method's
 * signature. The libraries themselves are written in the board's host
 * (TypeScript), not in C; a call reaches the host as `Class.method` with its
 * object's number. Users cannot add their own libraries or write their own
 * classes.
 */

/**
 * An argument's type: a value converted to that type, as for a user function,
 * or `object`: a library object passed by name or address (`&Wire`), which
 * reaches the host as the object's number, or `array`: a variable's array
 * passed by reference (`SPI.transfer(buffer, 4)`, `rowPins`,
 * `makeKeymap(keys)`), which the host can read and write (#221, #242).
 */
export type ArgType =
  | Scalar
  | 'object'
  | 'array'
  // #286: a `void f()` the library calls back (ModbusMaster's `preTransmission(fn)`), as its index.
  | 'handler';

export interface MethodSignature {
  readonly args: readonly ArgType[];
  /** Arguments that must be given (default: all of them). */
  readonly min?: number;
  readonly returns: ValueType;
  /**
   * C out-parameters after `args` (`getRawData(&r, &g, &b, &c)`): each must be
   * `&` and a variable, which gets the value the host leaves for it, as this
   * type converted to the variable's.
   */
  readonly out?: readonly Scalar[];
  /**
   * #282: the out-parameters are C++ references that come FIRST, before
   * `args`, and are plain variables without `&` (TFLI2C's
   * `getData(tfDist, tfAddr)`).
   */
  readonly reference?: boolean;
  /**
   * #281: the out-parameters are C++ references (`scd4x.readMeasurement(co2,
   * temperature, humidity)`), named without `&`, and the call keeps its own
   * result (an error code) for the Program to use.
   */
  readonly byReference?: boolean;
  /**
   * #286: where the out-parameters sit among the call's arguments, when not
   * after them all: `CAN0.readMsgBuf(&id, &len, buf)` has them first (0),
   * `nfc.readPassiveTargetID(type, uid, &uidLength)` third (2).
   */
  readonly outAt?: number;
  /**
   * The method gives a library object of this class (`SD.open` gives a
   * `File`, #248): it can only start one (`File f = SD.open(…);`) or be
   * assigned to one (`f = SD.open(…);`), which reaches the host as one more
   * argument after the others, the object's number.
   */
  readonly gives?: string;
}

export interface LibraryClass {
  /** The header that provides the class, without `.h`. */
  readonly header: string;
  /**
   * Each method's signature, or several for a method with overloads (picked
   * by the number of arguments, first match wins).
   */
  readonly methods: Readonly<Record<string, MethodSignature | readonly MethodSignature[]>>;
  /**
   * Constructor arguments (`DHT dht(2, DHT22);`), or several overloads picked
   * by the number of arguments; a class without one takes none.
   */
  readonly ctor?: MethodSignature | readonly MethodSignature[];
  /** Has `print` and `println`, which write text to the object (`display.print("Hi")`). */
  readonly prints?: boolean;
  /**
   * An object of the class reads as true or false (`if (file)`, #248): the
   * host gives it as `Class.bool`.
   */
  readonly truthy?: boolean;
  /**
   * Fields read through the host, by dotted path (`decodedIRData.command`,
   * #234): `IrReceiver.decodedIRData.command` reaches the host as
   * `IRrecv.decodedIRData.command`. Read-only.
   */
  readonly properties?: Readonly<Record<string, ValueType>>;
  /**
   * Array fields read (and, if `writable`, written) through the host by
   * index (#241): `mfrc522.uid.uidByte[i]` reaches it as
   * `MFRC522.uid.uidByte[]`, `key.keyByte[i] = v` as `MIFARE_Key.keyByte[]=`.
   */
  readonly indexed?: Readonly<
    Record<string, { readonly type: Scalar; readonly writable?: boolean }>
  >;
}

export interface LibraryHeader {
  /**
   * Objects the header declares (`Wire`, `WiFi`): name → class. Each is a
   * library object like one the Program declares.
   */
  readonly objects?: Readonly<Record<string, string>>;
  /** Constants it defines (`DHT22`, `SSD1306_WHITE`). */
  readonly constants?: Readonly<Record<string, { readonly value: number; readonly type: Num }>>;
  /** Headers this one includes, as the real one does (`HTTPClient.h` needs `WiFi.h`'s classes). */
  readonly includes?: readonly string[];
  /** Only on boards that list it (the Wi-Fi headers, ADR-0064); otherwise on every board. */
  readonly boardOnly?: boolean;
  /** A `boardOnly` header for a chip's own hardware (TinyWireM on the ATtiny85's USI, #269). */
  readonly chipOnly?: boolean;
  /**
   * Functions it provides outside any class (`fill_solid`, `SPISettings(…)`,
   * `CRGB(…)`, `checkForBeat` in `heartRate.h`): each reaches the host as
   * `<header>.<name>` with no object (#221, #240).
   */
  readonly functions?: Readonly<Record<string, MethodSignature | readonly MethodSignature[]>>;
}

/**
 * Library value types (#221): each is a number to the subset, so `CRGB leds[8]`
 * is an array and `SPISettings(…)` packs its values into one.
 */
export const LIBRARY_TYPES: Readonly<Record<string, Scalar>> = {
  CRGB: 'ulong',
  SPISettings: 'ulong',
  // #282: RevEng_PAJ7620's `Gesture` enum (GES_NONE … GES_WAVE).
  Gesture: 'int',
  // RTClib's DateTime and TimeSpan, MFRC522's status and card types (#241).
  ...CLOCK_GPS_RFID_TYPES,
};

/**
 * Library value types that have methods (#241): `DateTime now = rtc.now();
 * now.hour()` reaches the host as `DateTime.hour` with the value first.
 */
export const LIBRARY_VALUE_CLASSES: Readonly<
  Record<string, Readonly<Record<string, MethodSignature>>>
> = {
  ...CLOCK_GPS_RFID_VALUE_CLASSES,
};

/**
 * Library types that are fixed-size arrays of bytes (#238): `DeviceAddress
 * probe;` declares `uint8_t probe[8]`, and a `DeviceAddress` parameter is an
 * array parameter.
 */
export const LIBRARY_ARRAY_TYPES: Readonly<Record<string, { readonly length: number }>> = {
  ...TEMPERATURE_ARRAY_TYPES,
};

/**
 * Words a library uses as a scope for its constants (`MD_MAX72XX::FC16_HW`),
 * besides its value types (`CRGB::Red`).
 */
export const LIBRARY_SCOPES: ReadonlySet<string> = new Set([
  'MD_MAX72XX',
  'GxEPD2_290_T94',
  'GxEPD2_290',
]);

/**
 * E-paper panel classes, which a `GxEPD2_BW` display is built round
 * (`display(GxEPD2_290_T94(CS, DC, RST, BUSY))`): to the subset their
 * arguments are the display's (#231).
 */
export const LIBRARY_PANELS: ReadonlySet<string> = new Set(['GxEPD2_290_T94', 'GxEPD2_290']);

const sig = (args: readonly ArgType[], returns: ValueType = 'void', min?: number) =>
  min === undefined ? { args, returns } : { args, returns, min };

const int = (value: number) => ({ value, type: 'int' as const });

/** The colours every colour TFT library names (RGB565), with its prefix (`ST77XX_RED`). */
const TFT_CONSTANTS = (prefix: string) => ({
  [`${prefix}_BLACK`]: int(0x0000),
  [`${prefix}_WHITE`]: int(0xffff),
  [`${prefix}_RED`]: int(0xf800),
  [`${prefix}_GREEN`]: int(0x07e0),
  [`${prefix}_BLUE`]: int(0x001f),
  [`${prefix}_CYAN`]: int(0x07ff),
  [`${prefix}_MAGENTA`]: int(0xf81f),
  [`${prefix}_YELLOW`]: int(0xffe0),
  [`${prefix}_ORANGE`]: int(0xfc00),
});

/** FastLED's named colours (`CRGB::Red`), 0xRRGGBB. */
const CRGB_COLOURS: Readonly<Record<string, number>> = {
  Black: 0x000000,
  White: 0xffffff,
  Red: 0xff0000,
  Green: 0x008000,
  Lime: 0x00ff00,
  Blue: 0x0000ff,
  Yellow: 0xffff00,
  Orange: 0xffa500,
  Purple: 0x800080,
  Cyan: 0x00ffff,
  Aqua: 0x00ffff,
  Magenta: 0xff00ff,
  Pink: 0xffc0cb,
  HotPink: 0xff69b4,
  Gold: 0xffd700,
  Indigo: 0x4b0082,
  Violet: 0xee82ee,
  Teal: 0x008080,
  Navy: 0x000080,
  Gray: 0x808080,
  Grey: 0x808080,
  Brown: 0xa52a2a,
  DarkGreen: 0x006400,
  SkyBlue: 0x87ceeb,
};

/** The GFX library's drawing methods, which every screen class has (#230, #231). */
const GFX_METHODS = {
  setCursor: sig(['int', 'int']),
  setTextSize: sig(['int']),
  setTextColor: sig(['int', 'int'], 'void', 1),
  setTextWrap: sig(['bool']),
  setRotation: sig(['int']),
  getRotation: sig([], 'int'),
  cp437: sig(['bool'], 'void', 0),
  drawPixel: sig(['int', 'int', 'int']),
  drawLine: sig(['int', 'int', 'int', 'int', 'int']),
  drawFastHLine: sig(['int', 'int', 'int', 'int']),
  drawFastVLine: sig(['int', 'int', 'int', 'int']),
  drawRect: sig(['int', 'int', 'int', 'int', 'int']),
  fillRect: sig(['int', 'int', 'int', 'int', 'int']),
  drawCircle: sig(['int', 'int', 'int', 'int']),
  fillCircle: sig(['int', 'int', 'int', 'int']),
  drawRoundRect: sig(['int', 'int', 'int', 'int', 'int', 'int']),
  fillRoundRect: sig(['int', 'int', 'int', 'int', 'int', 'int']),
  drawTriangle: sig(['int', 'int', 'int', 'int', 'int', 'int', 'int']),
  fillTriangle: sig(['int', 'int', 'int', 'int', 'int', 'int', 'int']),
  drawBitmap: sig(['int', 'int', 'array', 'int', 'int', 'int', 'int'], 'void', 6),
  fillScreen: sig(['int']),
  width: sig([], 'int'),
  height: sig([], 'int'),
} as const;

/** The HD44780 LCD methods both LCD classes have (#229). */
const LCD_METHODS = {
  begin: sig(['int', 'int'], 'void', 0),
  clear: sig([]),
  home: sig([]),
  setCursor: sig(['int', 'int']),
  write: sig(['byte'], 'int'),
  createChar: sig(['int', 'array']),
  display: sig([]),
  noDisplay: sig([]),
  cursor: sig([]),
  noCursor: sig([]),
  blink: sig([]),
  noBlink: sig([]),
  scrollDisplayLeft: sig([]),
  scrollDisplayRight: sig([]),
  leftToRight: sig([]),
  rightToLeft: sig([]),
  autoscroll: sig([]),
  noAutoscroll: sig([]),
} as const;

const WIFI_CONSTANTS = {
  WL_IDLE_STATUS: int(0),
  WL_NO_SSID_AVAIL: int(1),
  WL_CONNECTED: int(3),
  WL_CONNECT_FAILED: int(4),
  WL_CONNECTION_LOST: int(5),
  WL_DISCONNECTED: int(6),
  WIFI_OFF: int(0),
  WIFI_STA: int(1),
  WIFI_AP: int(2),
};
const HTTP_CONSTANTS = {
  HTTP_CODE_OK: int(200),
  HTTP_CODE_NOT_FOUND: int(404),
  HTTPC_ERROR_CONNECTION_REFUSED: int(-1),
};

/**
 * Every header a Program may include, by name without `.h`. `Arduino.h` is
 * always included by the Arduino IDE, so including it changes nothing; `SPI.h`
 * and `Adafruit_GFX.h` are included by the screen examples and change nothing
 * either.
 */
export const LIBRARY_HEADER_INFO: Readonly<Record<string, LibraryHeader>> = {
  Arduino: {},
  SPI: {
    objects: { SPI: 'SPIClass' },
    constants: {
      MSBFIRST: int(1),
      LSBFIRST: int(0),
      SPI_MODE0: int(0),
      SPI_MODE1: int(1),
      SPI_MODE2: int(2),
      SPI_MODE3: int(3),
      SPI_CLOCK_DIV2: int(2),
      SPI_CLOCK_DIV4: int(4),
      SPI_CLOCK_DIV8: int(8),
      SPI_CLOCK_DIV16: int(16),
      SPI_CLOCK_DIV32: int(32),
      SPI_CLOCK_DIV64: int(64),
      SPI_CLOCK_DIV128: int(128),
    },
    functions: { SPISettings: sig(['ulong', 'int', 'int'], 'ulong') },
  },
  Servo: {},
  Wire: { objects: { Wire: 'TwoWire' } },
  /** I2C through the ATtiny85's USI (#269), as the TinyWireM library does it. */
  TinyWireM: { objects: { TinyWireM: 'USI_TWI' }, boardOnly: true, chipOnly: true },
  Adafruit_GFX: {},
  Adafruit_SSD1306: {
    includes: ['Wire', 'SPI'],
    constants: {
      SSD1306_SWITCHCAPVCC: int(2),
      SSD1306_EXTERNALVCC: int(1),
      SSD1306_BLACK: int(0),
      SSD1306_WHITE: int(1),
      SSD1306_INVERSE: int(2),
      BLACK: int(0),
      WHITE: int(1),
      INVERSE: int(2),
    },
  },
  DHT: { constants: { DHT11: int(11), DHT21: int(21), DHT22: int(22), AM2302: int(22) } },
  Adafruit_SH110X: {
    includes: ['Wire'],
    constants: { SH110X_BLACK: int(0), SH110X_WHITE: int(1), SH110X_INVERSE: int(2) },
  },
  Adafruit_PCD8544: { includes: ['SPI'], constants: { BLACK: int(1), WHITE: int(0) } },
  Adafruit_ST7735: {
    includes: ['SPI'],
    constants: {
      ...TFT_CONSTANTS('ST77XX'),
      ...TFT_CONSTANTS('ST7735'),
      INITR_GREENTAB: int(0),
      INITR_REDTAB: int(1),
      INITR_BLACKTAB: int(2),
    },
  },
  Adafruit_ILI9341: { includes: ['SPI'], constants: TFT_CONSTANTS('ILI9341') },
  XPT2046_Touchscreen: { includes: ['SPI'] },
  GxEPD2_BW: {
    includes: ['SPI'],
    constants: {
      GxEPD_BLACK: int(0x0000),
      GxEPD_WHITE: int(0xffff),
      'GxEPD2_290_T94::HEIGHT': int(128),
      'GxEPD2_290_T94::WIDTH': int(296),
      'GxEPD2_290::HEIGHT': int(128),
      'GxEPD2_290::WIDTH': int(296),
    },
  },
  LiquidCrystal: {},
  LiquidCrystal_I2C: { includes: ['Wire'] },
  LedControl: {},
  MD_MAX72xx: {
    includes: ['SPI'],
    constants: {
      'MD_MAX72XX::FC16_HW': int(1),
      'MD_MAX72XX::GENERIC_HW': int(2),
      'MD_MAX72XX::PAROLA_HW': int(0),
    },
  },
  MD_Parola: {
    includes: ['MD_MAX72xx'],
    constants: {
      PA_LEFT: int(0),
      PA_CENTER: int(1),
      PA_RIGHT: int(2),
      PA_NO_EFFECT: int(0),
      PA_PRINT: int(1),
      PA_SCROLL_LEFT: int(2),
      PA_SCROLL_RIGHT: int(3),
    },
  },
  TM1637Display: {
    constants: {
      SEG_A: int(0x01),
      SEG_B: int(0x02),
      SEG_C: int(0x04),
      SEG_D: int(0x08),
      SEG_E: int(0x10),
      SEG_F: int(0x20),
      SEG_G: int(0x40),
      SEG_DP: int(0x80),
    },
  },
  Adafruit_LEDBackpack: { includes: ['Wire'] },
  Adafruit_NeoPixel: {
    constants: {
      NEO_GRB: int(0x52),
      NEO_RGB: int(0x06),
      NEO_BRG: int(0x58),
      NEO_GRBW: int(0xd2),
      NEO_KHZ800: int(0x0000),
      NEO_KHZ400: int(0x0100),
    },
  },
  FastLED: {
    objects: { FastLED: 'CFastLED' },
    constants: {
      WS2812B: int(1),
      WS2812: int(1),
      NEOPIXEL: int(1),
      WS2811: int(2),
      SK6812: int(3),
      // #284: the APA102 (DotStar) on a data and a clock Pin, and its colour order.
      APA102: int(102),
      DOTSTAR: int(102),
      SK9822: int(102),
      BGR: int(0x210),
      GRB: int(0x102),
      RGB: int(0x012),
      BRG: int(0x201),
      ...Object.fromEntries(
        Object.entries(CRGB_COLOURS).map(([k, v]) => [
          `CRGB::${k}`,
          { value: v, type: 'ulong' as const },
        ]),
      ),
    },
    functions: {
      CRGB: sig(['int', 'int', 'int'], 'ulong'),
      CHSV: sig(['int', 'int', 'int'], 'ulong'),
      fill_solid: sig(['array', 'int', 'ulong']),
      fill_rainbow: sig(['array', 'int', 'int', 'int'], 'void', 3),
    },
  },
  Adafruit_VEML6070: {
    includes: ['Wire'],
    constants: {
      VEML6070_HALF_T: int(0),
      VEML6070_1_T: int(1),
      VEML6070_2_T: int(2),
      VEML6070_4_T: int(3),
    },
  },
  /**
   * IRremote 4.x (#234): the `IrReceiver` and `IrSender` objects, NEC only.
   * Included as `IRremote.hpp` (or the older `IRremote.h`).
   */
  IRremote: {
    objects: { IrReceiver: 'IRrecv', IrSender: 'IRsend' },
    constants: {
      ENABLE_LED_FEEDBACK: { value: 1, type: 'bool' },
      DISABLE_LED_FEEDBACK: { value: 0, type: 'bool' },
      USE_DEFAULT_FEEDBACK_LED_PIN: int(0),
      // decode_type_t: the protocols IRremote 4.x numbers.
      UNKNOWN: int(0),
      NEC: int(8),
      IRDATA_FLAGS_EMPTY: int(0x00),
      IRDATA_FLAGS_IS_REPEAT: int(0x01),
      IRDATA_FLAGS_IS_AUTO_REPEAT: int(0x02),
      IRDATA_FLAGS_PARITY_FAILED: int(0x04),
      IRDATA_FLAGS_IS_LSB_FIRST: int(0x00),
      IRDATA_FLAGS_EXTRA_INFO: int(0x10),
      IR_RECEIVE_PIN: int(2),
      IR_SEND_PIN: int(3),
    },
  },
  // Motors (#243): the Arduino Stepper library, AccelStepper's core, and the PCA9685 driver.
  Stepper: {},
  AccelStepper: {
    constants: {
      'AccelStepper::FUNCTION': int(0),
      'AccelStepper::DRIVER': int(1),
      'AccelStepper::FULL2WIRE': int(2),
      'AccelStepper::FULL3WIRE': int(3),
      'AccelStepper::FULL4WIRE': int(4),
      'AccelStepper::HALF3WIRE': int(6),
      'AccelStepper::HALF4WIRE': int(8),
    },
  },
  Adafruit_PWMServoDriver: { includes: ['Wire'] },
  // #279: `ESP` (deepSleep, restart) comes with the ESP cores' Wi-Fi headers here.
  WiFi: {
    boardOnly: true,
    objects: { WiFi: 'WiFiClass', ESP: 'EspClass' },
    constants: WIFI_CONSTANTS,
  },
  // The DRV2605 haptic driver (#288), as Adafruit's library names its modes.
  Adafruit_DRV2605: {
    includes: ['Wire'],
    constants: {
      DRV2605_MODE_INTTRIG: int(0x00),
      DRV2605_MODE_EXTTRIGEDGE: int(0x01),
      DRV2605_MODE_EXTTRIGLVL: int(0x02),
      DRV2605_MODE_PWMANALOG: int(0x03),
      DRV2605_MODE_AUDIOVIBE: int(0x04),
      DRV2605_MODE_REALTIME: int(0x05),
      DRV2605_MODE_DIAGNOS: int(0x06),
      DRV2605_MODE_AUTOCAL: int(0x07),
    },
  },
  HTTPClient: { boardOnly: true, includes: ['WiFi'], constants: HTTP_CONSTANTS },
  ESP8266WiFi: {
    boardOnly: true,
    objects: { WiFi: 'WiFiClass', ESP: 'EspClass' },
    constants: WIFI_CONSTANTS,
  },
  ESP8266HTTPClient: { boardOnly: true, includes: ['ESP8266WiFi'], constants: HTTP_CONSTANTS },
  ...LIGHT_SENSOR_HEADERS,
  // #284 displays and meters
  ...displayMeterHeaders(TFT_CONSTANTS),
  // #277 data converters.
  ...DATA_CONVERTER_HEADERS,
  // #280 Shields: the motor shield's AFMotor.
  ...SHIELD_HEADERS,
  // #287 audio modules: ESP_I2S, SD and Adafruit_VS1053.
  ...AUDIO_MODULE_HEADERS,
  ...ENVIRONMENT_SENSOR_HEADERS,
  ...SD_CARD_HEADERS,
  ...CLOCK_GPS_RFID_HEADERS,
  // Radio, serial and MP3 player libraries (#223, #245, #247).
  ...COMMS_HEADERS,
  // #238: 1-Wire temperature probes and the thermocouple amplifier.
  ...TEMPERATURE_HEADERS,
  // The input parts' libraries (#242): a key matrix, a quadrature encoder, a touch controller.
  Keypad: {
    constants: {
      NO_KEY: { value: 0, type: 'char' },
      IDLE: int(0),
      PRESSED: int(1),
      HOLD: int(2),
      RELEASED: int(3),
    },
  },
  Encoder: {},
  Adafruit_MPR121: { includes: ['Wire'], constants: { MPR121_I2CADDR_DEFAULT: int(0x5a) } },
  // #240: load cells, current sensing and a pulse sensor.
  HX711: {},
  Adafruit_INA219: { includes: ['Wire'] },
  MAX30105: {
    includes: ['Wire'],
    constants: {
      I2C_SPEED_STANDARD: { value: 100000, type: 'long' },
      I2C_SPEED_FAST: { value: 400000, type: 'long' },
      MAX30105_ADDRESS: int(0x57),
    },
  },
  heartRate: { functions: { checkForBeat: sig(['long'], 'bool') } },
  // #279: native USB keyboard and mouse.
  ...USB_HID_HEADERS,
  // #285 wireless modules: RH_ASK, LoRa
  ...WIRELESS_HEADERS,
  // #282 light, motion and distance sensors.
  ...PRECISION_SENSOR_HEADERS,
  // #281 body, temperature and air sensors
  ...BODY_AIR_SENSOR_HEADERS,
  // #283: Adafruit_Fingerprint, I2S and Arduino_OV767X.
  ...MORE_SENSOR_HEADERS,
  // #286 RS-485, CAN, Ethernet, NFC, RFID and FM radio
  ...WIRED_COMMS_HEADERS,
  // #245: I/O expanders, an ADC and a DAC.
  ...EXPANDER_HEADERS,
  // #239: motion and position sensors (`motion-classes.ts`).
  ...MOTION_SENSOR_HEADERS,
};

export const LIBRARY_HEADERS: readonly string[] = Object.keys(LIBRARY_HEADER_INFO);

export const LIBRARY_CLASSES: Readonly<Record<string, LibraryClass>> = {
  /**
   * A hobby servo on any Pin: `attach(pin)` starts 50 Hz pulses, 1000 µs for
   * 0° to 2000 µs for 180° unless `attach(pin, min, max)` gives other widths.
   */
  Servo: {
    header: 'Servo',
    methods: {
      attach: sig(['int', 'int', 'int'], 'byte', 1),
      write: sig(['int']),
      writeMicroseconds: sig(['int']),
      read: sig([], 'int'),
      readMicroseconds: sig([], 'int'),
      attached: sig([], 'bool'),
      detach: sig([]),
    },
  },
  /**
   * The Arduino Stepper library (#243): `Stepper(steps, p1, p2)` or
   * `(steps, p1, p2, p3, p4)`; `step(n)` waits while it takes n steps at the
   * speed `setSpeed(rpm)` sets.
   */
  Stepper: {
    header: 'Stepper',
    ctor: sig(['int', 'int', 'int', 'int', 'int'], 'void', 3),
    methods: {
      setSpeed: sig(['long']),
      step: sig(['int']),
      version: sig([], 'int'),
    },
  },
  /**
   * AccelStepper's core (#243): `AccelStepper(interface, pin1, pin2, pin3,
   * pin4)` for a STEP/DIR driver (`AccelStepper::DRIVER`) or four coil Pins;
   * `run()` takes at most one step each call, speeding up and slowing down.
   */
  AccelStepper: {
    header: 'AccelStepper',
    ctor: sig(['int', 'int', 'int', 'int', 'int', 'bool'], 'void', 0),
    methods: {
      moveTo: sig(['long']),
      move: sig(['long']),
      run: sig([], 'bool'),
      runSpeed: sig([], 'bool'),
      runToPosition: sig([]),
      runToNewPosition: sig(['long']),
      setMaxSpeed: sig(['float']),
      maxSpeed: sig([], 'float'),
      setAcceleration: sig(['float']),
      setSpeed: sig(['float']),
      speed: sig([], 'float'),
      distanceToGo: sig([], 'long'),
      targetPosition: sig([], 'long'),
      currentPosition: sig([], 'long'),
      setCurrentPosition: sig(['long']),
      stop: sig([]),
      isRunning: sig([], 'bool'),
      disableOutputs: sig([]),
      enableOutputs: sig([]),
      setEnablePin: sig(['int']),
      setMinPulseWidth: sig(['int']),
    },
  },
  /**
   * A PCA9685 16-channel PWM driver on I2C (#243), as Adafruit's library
   * drives it: `begin()`, `setPWMFreq(hz)`, `setPWM(n, on, off)`,
   * `writeMicroseconds(n, us)` and `setPin(n, value)`.
   */
  Adafruit_PWMServoDriver: {
    header: 'Adafruit_PWMServoDriver',
    ctor: sig(['int', 'object'], 'void', 0),
    methods: {
      begin: sig(['int'], 'bool', 0),
      reset: sig([]),
      sleep: sig([]),
      wakeup: sig([]),
      setPWMFreq: sig(['float']),
      setPWM: sig(['int', 'int', 'int'], 'byte'),
      getPWM: sig(['int', 'bool'], 'int', 1),
      setPin: sig(['int', 'int', 'bool'], 'void', 2),
      writeMicroseconds: sig(['int', 'int']),
      setOscillatorFrequency: sig(['ulong']),
      getOscillatorFrequency: sig([], 'ulong'),
      setOutputMode: sig(['bool']),
      readPrescale: sig([], 'byte'),
    },
  },
  /**
   * A DRV2605 haptic driver on I2C (#288), as Adafruit's library drives it:
   * `begin()`, `selectLibrary(n)`, `setMode(mode)`, `setWaveform(slot, effect)`,
   * `go()`, `stop()`, `setRealtimeValue(v)`, `useERM()` and `useLRA()`.
   */
  Adafruit_DRV2605: {
    header: 'Adafruit_DRV2605',
    ctor: sig([], 'void', 0),
    methods: {
      begin: sig(['object'], 'bool', 0),
      selectLibrary: sig(['byte']),
      setMode: sig(['byte']),
      setWaveform: sig(['byte', 'byte']),
      go: sig([]),
      stop: sig([]),
      setRealtimeValue: sig(['byte']),
      readRegister8: sig(['byte'], 'byte'),
      writeRegister8: sig(['byte', 'byte']),
      useERM: sig([]),
      useLRA: sig([]),
    },
  },
  /** The I2C bus (`Wire`, #172): a controller sending to and reading from 7-bit addresses. */
  TwoWire: {
    header: 'Wire',
    methods: {
      begin: sig(['int', 'int'], 'void', 0),
      // #239: the Pico core's way to move the bus to other Pins, before begin().
      setSDA: sig(['int'], 'bool'),
      setSCL: sig(['int'], 'bool'),
      setClock: sig(['ulong']),
      beginTransmission: sig(['int']),
      write: sig(['byte'], 'byte'),
      endTransmission: sig(['bool'], 'byte', 0),
      requestFrom: sig(['int', 'int', 'bool'], 'byte', 2),
      available: sig([], 'int'),
      read: sig([], 'int'),
    },
  },
  /**
   * TinyWireM (#269): an I2C controller on the ATtiny85's USI, with the real
   * library's calls. `send` and `receive` are its old names for `write` and
   * `read`; `endTransmission` and `requestFrom` return 0 when all went well.
   */
  USI_TWI: {
    header: 'TinyWireM',
    methods: {
      begin: sig([]),
      beginTransmission: sig(['int']),
      send: sig(['byte'], 'byte'),
      write: sig(['byte'], 'byte'),
      endTransmission: sig(['bool'], 'byte', 0),
      requestFrom: sig(['int', 'int'], 'byte'),
      available: sig([], 'int'),
      receive: sig([], 'int'),
      read: sig([], 'int'),
    },
  },
  /**
   * A 128×64 SSD1306 OLED screen on I2C (#173), with the drawing methods of
   * the common GFX library. Drawing changes a buffer on the board; `display()`
   * sends it to the screen.
   */
  Adafruit_SSD1306: {
    header: 'Adafruit_SSD1306',
    // (w, h[, &Wire, rst]) on I2C; (w, h, &SPI, dc, rst, cs) or (w, h, mosi, sclk, dc, rst, cs) on SPI (#230).
    ctor: [
      sig(['int', 'int', 'object', 'int'], 'void', 2),
      sig(['int', 'int', 'object', 'int', 'int', 'int']),
      sig(['int', 'int', 'int', 'int', 'int', 'int', 'int']),
    ],
    prints: true,
    methods: {
      ...GFX_METHODS,
      begin: sig(['int', 'int'], 'bool', 0),
      setContrast: sig(['int']),
      display: sig([]),
      clearDisplay: sig([]),
      invertDisplay: sig(['bool']),
      setCursor: sig(['int', 'int']),
      setTextSize: sig(['int']),
      setTextColor: sig(['int', 'int'], 'void', 1),
      setTextWrap: sig(['bool']),
      cp437: sig(['bool'], 'void', 0),
      drawPixel: sig(['int', 'int', 'int']),
      drawLine: sig(['int', 'int', 'int', 'int', 'int']),
      drawFastHLine: sig(['int', 'int', 'int', 'int']),
      drawFastVLine: sig(['int', 'int', 'int', 'int']),
      drawRect: sig(['int', 'int', 'int', 'int', 'int']),
      fillRect: sig(['int', 'int', 'int', 'int', 'int']),
      drawCircle: sig(['int', 'int', 'int', 'int']),
      fillCircle: sig(['int', 'int', 'int', 'int']),
      fillScreen: sig(['int']),
      width: sig([], 'int'),
      height: sig([], 'int'),
    },
  },
  /**
   * The SPI bus (`SPI`, #221): `begin()`, transactions with their settings,
   * and `transfer` of a byte, a 16-bit word or an array in place. Chip select
   * is the Program's own Pin.
   */
  SPIClass: {
    header: 'SPI',
    methods: {
      begin: sig(['int', 'int', 'int', 'int'], 'void', 0),
      end: sig([]),
      beginTransaction: sig(['ulong']),
      endTransaction: sig([]),
      setBitOrder: sig(['int']),
      setDataMode: sig(['int']),
      setClockDivider: sig(['int']),
      transfer: [sig(['byte'], 'byte'), sig(['array', 'int'])],
      transfer16: sig(['uint'], 'uint'),
    },
  },
  /** A 1.3" SH1106 OLED on I2C (#230), with the GFX drawing methods. */
  Adafruit_SH1106G: {
    header: 'Adafruit_SH110X',
    ctor: sig(['int', 'int', 'object', 'int'], 'void', 2),
    prints: true,
    methods: {
      ...GFX_METHODS,
      begin: sig(['int', 'bool'], 'bool', 0),
      display: sig([]),
      clearDisplay: sig([]),
      invertDisplay: sig(['bool']),
      setContrast: sig(['int']),
    },
  },
  /** The Nokia 5110's PCD8544 (#230): (DC, CS, RST) on hardware SPI or (SCLK, DIN, DC, CS, RST). */
  Adafruit_PCD8544: {
    header: 'Adafruit_PCD8544',
    ctor: [sig(['int', 'int', 'int']), sig(['int', 'int', 'int', 'int', 'int'])],
    prints: true,
    methods: {
      ...GFX_METHODS,
      begin: sig(['int', 'int'], 'bool', 0),
      display: sig([]),
      clearDisplay: sig([]),
      invertDisplay: sig(['bool']),
      setContrast: sig(['int']),
      setBias: sig(['int']),
    },
  },
  /** A 1.8" ST7735 colour screen (#231): (CS, DC, RST) or (CS, DC, MOSI, SCLK, RST). */
  Adafruit_ST7735: {
    header: 'Adafruit_ST7735',
    ctor: [sig(['int', 'int', 'int']), sig(['int', 'int', 'int', 'int', 'int'])],
    prints: true,
    methods: {
      ...GFX_METHODS,
      initR: sig(['int'], 'void', 0),
      invertDisplay: sig(['bool']),
      enableDisplay: sig(['bool']),
      enableSleep: sig(['bool']),
      color565: sig(['int', 'int', 'int'], 'uint'),
      drawRGBBitmap: sig(['int', 'int', 'array', 'int', 'int']),
    },
  },
  /** A 2.4" ILI9341 colour screen (#231): (CS, DC[, RST]) or (CS, DC, MOSI, SCLK, RST[, MISO]). */
  Adafruit_ILI9341: {
    header: 'Adafruit_ILI9341',
    ctor: [
      sig(['int', 'int', 'int'], 'void', 2),
      sig(['int', 'int', 'int', 'int', 'int', 'int'], 'void', 5),
    ],
    prints: true,
    methods: {
      ...GFX_METHODS,
      begin: sig(['ulong'], 'void', 0),
      invertDisplay: sig(['bool']),
      color565: sig(['int', 'int', 'int'], 'uint'),
      drawRGBBitmap: sig(['int', 'int', 'array', 'int', 'int']),
    },
  },
  /** The ILI9341 screen's XPT2046 resistive touch (#254), on SPI with its own CS and IRQ. */
  XPT2046_Touchscreen: {
    header: 'XPT2046_Touchscreen',
    ctor: sig(['int', 'int'], 'void', 1),
    methods: {
      begin: sig([], 'bool'),
      touched: sig([], 'bool'),
      tirqTouched: sig([], 'bool'),
      setRotation: sig(['int']),
      getX: sig([], 'int'),
      getY: sig([], 'int'),
      getZ: sig([], 'int'),
    },
  },
  /** A 2.9" black-and-white e-paper (#231), GxEPD2-style: paged drawing, then a slow refresh. */
  GxEPD2_BW: {
    header: 'GxEPD2_BW',
    ctor: sig(['int', 'int', 'int', 'int']),
    prints: true,
    methods: {
      ...GFX_METHODS,
      init: sig(['ulong', 'bool', 'int', 'bool'], 'void', 0),
      setFullWindow: sig([]),
      setPartialWindow: sig(['int', 'int', 'int', 'int']),
      firstPage: sig([]),
      nextPage: sig([], 'bool'),
      display: sig(['bool'], 'void', 0),
      hibernate: sig([]),
      powerOff: sig([]),
    },
  },
  /** A parallel HD44780 character LCD (#229): (RS, E, D4–D7) and the other wirings. */
  LiquidCrystal: {
    header: 'LiquidCrystal',
    ctor: [
      sig(['int', 'int', 'int', 'int', 'int', 'int']),
      sig(['int', 'int', 'int', 'int', 'int', 'int', 'int']),
      sig(['int', 'int', 'int', 'int', 'int', 'int', 'int', 'int', 'int', 'int']),
      sig(['int', 'int', 'int', 'int', 'int', 'int', 'int', 'int', 'int', 'int', 'int']),
    ],
    prints: true,
    methods: LCD_METHODS,
  },
  /** An HD44780 LCD with a PCF8574 I2C backpack (#229): (address, columns, rows). */
  LiquidCrystal_I2C: {
    header: 'LiquidCrystal_I2C',
    ctor: sig(['int', 'int', 'int']),
    prints: true,
    methods: {
      ...LCD_METHODS,
      init: sig([]),
      backlight: sig([]),
      noBacklight: sig([]),
    },
  },
  /** MAX7219 LED matrices or digits on three Pins (#232): (DIN, CLK, CS, modules). */
  LedControl: {
    header: 'LedControl',
    ctor: sig(['int', 'int', 'int', 'int'], 'void', 3),
    methods: {
      getDeviceCount: sig([], 'int'),
      shutdown: sig(['int', 'bool']),
      setScanLimit: sig(['int', 'int']),
      setIntensity: sig(['int', 'int']),
      clearDisplay: sig(['int']),
      setLed: sig(['int', 'int', 'int', 'bool']),
      setRow: sig(['int', 'int', 'byte']),
      setColumn: sig(['int', 'int', 'byte']),
      setDigit: sig(['int', 'int', 'byte', 'bool']),
      setChar: sig(['int', 'int', 'char', 'bool']),
    },
  },
  /** Scrolling text across chained MAX7219 matrices (#232), a few of MD_Parola's effects. */
  MD_Parola: {
    header: 'MD_Parola',
    ctor: [sig(['int', 'int', 'int']), sig(['int', 'int', 'int', 'int', 'int'])],
    prints: true,
    methods: {
      begin: sig([], 'bool'),
      setIntensity: sig(['int']),
      displayClear: sig([]),
      setSpeed: sig(['int']),
      setPause: sig(['int']),
      setTextAlignment: sig(['int']),
      displayText: sig(['String', 'int', 'int', 'int', 'int', 'int'], 'void', 5),
      displayAnimate: sig([], 'bool'),
      displayReset: sig([]),
    },
  },
  /** A TM1637 4-digit display on CLK and DIO (#232). */
  TM1637Display: {
    header: 'TM1637Display',
    ctor: sig(['int', 'int']),
    methods: {
      setBrightness: sig(['int', 'bool'], 'void', 1),
      setSegments: sig(['array', 'int', 'int'], 'void', 1),
      clear: sig([]),
      showNumberDec: sig(['long', 'bool', 'int', 'int'], 'void', 1),
      showNumberDecEx: sig(['long', 'int', 'bool', 'int', 'int'], 'void', 2),
      encodeDigit: sig(['int'], 'byte'),
    },
  },
  /** An HT16K33 four-character 14-segment display on I2C (#232). */
  Adafruit_AlphaNum4: {
    header: 'Adafruit_LEDBackpack',
    ctor: sig([], 'void', 0),
    methods: {
      begin: sig(['int'], 'bool', 0),
      setBrightness: sig(['int']),
      blinkRate: sig(['int']),
      writeDigitRaw: sig(['int', 'uint']),
      writeDigitAscii: sig(['int', 'char', 'bool'], 'void', 2),
      clear: sig([]),
      writeDisplay: sig([]),
    },
  },
  /** Addressable (WS2812B) LEDs on one data Pin (#233): (count, pin, type). */
  Adafruit_NeoPixel: {
    header: 'Adafruit_NeoPixel',
    ctor: sig(['int', 'int', 'int'], 'void', 2),
    methods: {
      begin: sig([]),
      show: sig([]),
      setPixelColor: [sig(['int', 'ulong']), sig(['int', 'int', 'int', 'int'])],
      getPixelColor: sig(['int'], 'ulong'),
      fill: sig(['ulong', 'int', 'int'], 'void', 0),
      clear: sig([]),
      setBrightness: sig(['int']),
      getBrightness: sig([], 'byte'),
      numPixels: sig([], 'int'),
      setPin: sig(['int']),
      updateLength: sig(['int']),
      Color: sig(['int', 'int', 'int'], 'ulong'),
      ColorHSV: sig(['uint', 'int', 'int'], 'ulong', 1),
      gamma32: sig(['ulong'], 'ulong'),
    },
  },
  /** FastLED's controller (`FastLED`, #233): `addLeds<WS2812B, PIN, GRB>(leds, count)` and `show()`. */
  CFastLED: {
    header: 'FastLED',
    methods: {
      addLeds: [
        sig(['int', 'int', 'int', 'array', 'int']),
        // #284: `addLeds<APA102, DATA, CLOCK, BGR>(leds, count)`.
        sig(['int', 'int', 'int', 'int', 'array', 'int']),
      ],
      show: sig([]),
      clear: sig(['bool'], 'void', 0),
      setBrightness: sig(['int']),
      getBrightness: sig([], 'byte'),
    },
  },
  /** A DHT11 or DHT22 temperature and humidity sensor on one data Pin (#174). */
  DHT: {
    header: 'DHT',
    ctor: sig(['int', 'int']),
    methods: {
      begin: sig([]),
      readTemperature: sig(['bool'], 'float', 0),
      readHumidity: sig([], 'float'),
    },
  },
  /**
   * The VEML6070 UV sensor on I2C (#235): `begin(VEML6070_1_T)` sets the
   * integration time, `readUV()` waits for one and returns the count.
   */
  Adafruit_VEML6070: {
    header: 'Adafruit_VEML6070',
    methods: {
      begin: sig(['int', 'object'], 'void', 1),
      readUV: sig([], 'uint'),
      waitForNext: sig([]),
      sleep: sig(['bool']),
      setInterrupt: sig(['bool', 'bool'], 'void', 1),
      clearAck: sig([], 'bool'),
    },
  },
  /**
   * IRremote's receiver (#234): `begin(pin)` decodes NEC from the Pin's edges;
   * `decode()` is true once a message (or repeat code) is in `decodedIRData`,
   * until `resume()` lets it receive the next.
   */
  IRrecv: {
    header: 'IRremote',
    methods: {
      begin: sig(['int', 'bool', 'int'], 'void', 1),
      start: sig([]),
      stop: sig([]),
      end: sig([]),
      decode: sig([], 'bool'),
      resume: sig([]),
      isIdle: sig([], 'bool'),
      available: sig([], 'bool'),
      printIRResultShort: sig(['object']),
      printIRSendUsage: sig(['object']),
    },
    properties: {
      'decodedIRData.command': 'uint',
      'decodedIRData.address': 'uint',
      'decodedIRData.protocol': 'int',
      'decodedIRData.flags': 'byte',
      'decodedIRData.numberOfBits': 'uint',
      'decodedIRData.decodedRawData': 'ulong',
    },
  },
  /** IRremote's sender (#234): NEC on an infrared LED's Pin. `sendNEC` waits until it's sent. */
  IRsend: {
    header: 'IRremote',
    methods: {
      begin: sig(['int', 'bool', 'int'], 'void', 0),
      sendNEC: sig(['uint', 'byte', 'int'], 'void', 2),
    },
  },
  /** Joining the pretend Wi-Fi network (`WiFi`, #179, ADR-0064). */
  WiFiClass: {
    header: 'WiFi',
    methods: {
      begin: sig(['String', 'String'], 'int', 1),
      status: sig([], 'int'),
      localIP: sig([], 'String'),
      SSID: sig([], 'String'),
      RSSI: sig([], 'long'),
      mode: sig(['int'], 'bool'),
      disconnect: sig([], 'bool'),
    },
  },
  /**
   * The ESP cores' `ESP` object (#279): `ESP.deepSleep(µs)` stops the Program
   * and floats the Pins (an ESP8266 wakes only with D0 wired to RST),
   * `ESP.restart()` starts it again, `ESP.getFreeHeap()` and `ESP.getChipId()`.
   */
  EspClass: {
    header: 'WiFi',
    methods: {
      deepSleep: sig(['ulong', 'int'], 'void', 1),
      restart: sig([]),
      getFreeHeap: sig([], 'ulong'),
      getChipId: sig([], 'ulong'),
    },
  },
  /**
   * A key matrix (#242), as the Keypad library: `Keypad(makeKeymap(keys),
   * rowPins, colPins, ROWS, COLS)`. Scans at most every 10 ms (`setDebounceTime`).
   */
  Keypad: {
    header: 'Keypad',
    ctor: sig(['array', 'array', 'array', 'byte', 'byte']),
    methods: {
      getKey: sig([], 'char'),
      waitForKey: sig([], 'char'),
      getKeys: sig([], 'bool'),
      getState: sig([], 'int'),
      keyStateChanged: sig([], 'bool'),
      isPressed: sig(['char'], 'bool'),
      numKeys: sig([], 'byte'),
      setDebounceTime: sig(['uint']),
      setHoldTime: sig(['uint']),
    },
  },
  /** A quadrature rotary encoder on two Pins (#242): four counts a click. */
  Encoder: {
    header: 'Encoder',
    ctor: sig(['int', 'int']),
    methods: {
      read: sig([], 'long'),
      write: sig(['long']),
      readAndReset: sig([], 'long'),
    },
  },
  /** An MPR121-style 12-pad capacitive touch controller on I2C (#242). */
  Adafruit_MPR121: {
    header: 'Adafruit_MPR121',
    methods: {
      begin: sig(['int', 'object', 'int', 'int', 'bool'], 'bool', 0),
      touched: sig([], 'uint'),
      filteredData: sig(['byte'], 'uint'),
      baselineData: sig(['byte'], 'uint'),
      setThresholds: sig(['byte', 'byte']),
      readRegister8: sig(['byte'], 'byte'),
      readRegister16: sig(['byte'], 'uint'),
      writeRegister: sig(['byte', 'byte']),
    },
  },
  /** A network connection, which the ESP8266's `HTTPClient.begin(client, url)` takes. */
  WiFiClient: { header: 'WiFi', methods: {} },
  /** HTTP requests to the pretend server (#179, ADR-0064). */
  HTTPClient: {
    header: 'HTTPClient',
    methods: {
      begin: [sig(['String'], 'bool'), sig(['object', 'String'], 'bool')],
      addHeader: sig(['String', 'String']),
      GET: sig([], 'int'),
      POST: sig(['String'], 'int'),
      getString: sig([], 'String'),
      end: sig([]),
    },
  },
  ...LIGHT_SENSOR_CLASSES,
  // #284 displays and meters
  ...displayMeterClasses(GFX_METHODS),
  // #279: native USB keyboard and mouse.
  ...USB_HID_CLASSES,
  // #277 data converters.
  ...DATA_CONVERTER_CLASSES,
  // #285 wireless modules.
  ...WIRELESS_CLASSES,
  // #280 Shields
  ...SHIELD_CLASSES,
  // #282 light, motion and distance sensors.
  ...PRECISION_SENSOR_CLASSES,
  // #287 audio modules
  ...AUDIO_MODULE_CLASSES,
  // #281 body, temperature and air sensors
  ...BODY_AIR_SENSOR_CLASSES,
  // #283: Adafruit_Fingerprint, I2S and Arduino_OV767X.
  ...MORE_SENSOR_CLASSES,
  // #286 RS-485, CAN, Ethernet, NFC, RFID and FM radio
  ...WIRED_COMMS_CLASSES,
  ...ENVIRONMENT_SENSOR_CLASSES,
  ...EXPANDER_CLASSES,
  ...SD_CARD_CLASSES,
  ...MOTION_SENSOR_CLASSES,
  ...CLOCK_GPS_RFID_CLASSES,
  ...COMMS_CLASSES,
  ...TEMPERATURE_CLASSES,
  /** An HX711 load-cell amplifier on two Pins (#240), as the widely used HX711 library has it. */
  HX711: {
    header: 'HX711',
    methods: {
      begin: sig(['int', 'int', 'int'], 'void', 2),
      is_ready: sig([], 'bool'),
      wait_ready: sig(['ulong'], 'void', 0),
      wait_ready_retry: sig(['int', 'ulong'], 'bool', 0),
      wait_ready_timeout: sig(['ulong', 'ulong'], 'bool', 0),
      set_gain: sig(['int'], 'void', 0),
      read: sig([], 'long'),
      read_average: sig(['int'], 'long', 0),
      get_value: sig(['int'], 'float', 0),
      get_units: sig(['int'], 'float', 0),
      tare: sig(['int'], 'void', 0),
      set_scale: sig(['float'], 'void', 0),
      get_scale: sig([], 'float'),
      set_offset: sig(['long']),
      get_offset: sig([], 'long'),
      power_down: sig([]),
      power_up: sig([]),
    },
  },
  /** An INA219 current and voltage sensor on I2C (#240), as Adafruit's library has it. */
  Adafruit_INA219: {
    header: 'Adafruit_INA219',
    ctor: sig(['int'], 'void', 0),
    methods: {
      begin: sig(['object'], 'bool', 0),
      setCalibration_32V_2A: sig([]),
      setCalibration_32V_1A: sig([]),
      setCalibration_16V_400mA: sig([]),
      getBusVoltage_V: sig([], 'float'),
      getShuntVoltage_mV: sig([], 'float'),
      getCurrent_mA: sig([], 'float'),
      getPower_mW: sig([], 'float'),
      powerSave: sig(['bool']),
      success: sig([], 'bool'),
    },
  },
  /** A MAX30102 (or MAX30105) pulse sensor on I2C (#240), as SparkFun's library has it. */
  MAX30105: {
    header: 'MAX30105',
    methods: {
      begin: sig(['object', 'ulong', 'int'], 'bool', 0),
      setup: sig(['int', 'int', 'int', 'int', 'int', 'int'], 'void', 0),
      getIR: sig([], 'ulong'),
      getRed: sig([], 'ulong'),
      getGreen: sig([], 'ulong'),
      check: sig([], 'int'),
      safeCheck: sig(['int'], 'bool'),
      available: sig([], 'int'),
      nextSample: sig([]),
      getFIFOIR: sig([], 'ulong'),
      getFIFORed: sig([], 'ulong'),
      getFIFOGreen: sig([], 'ulong'),
      setPulseAmplitudeRed: sig(['byte']),
      setPulseAmplitudeIR: sig(['byte']),
      setPulseAmplitudeGreen: sig(['byte']),
      setPulseAmplitudeProximity: sig(['byte']),
      setLEDMode: sig(['byte']),
      setADCRange: sig(['int']),
      setSampleRate: sig(['int']),
      setPulseWidth: sig(['int']),
      setFIFOAverage: sig(['byte']),
      enableFIFORollover: sig([]),
      disableFIFORollover: sig([]),
      clearFIFO: sig([]),
      getWritePointer: sig([], 'byte'),
      getReadPointer: sig([], 'byte'),
      readTemperature: sig([], 'float'),
      readTemperatureF: sig([], 'float'),
      readPartID: sig([], 'byte'),
      readRevisionID: sig([], 'byte'),
      shutDown: sig([]),
      wakeUp: sig([]),
      softReset: sig([]),
    },
  },
};

/** A plain function an included header declares (`checkForBeat`), with the header it is in. */
export function libraryFunction(
  headers: Iterable<string>,
  name: string,
  count = 0,
): { readonly header: string; readonly sig: MethodSignature } | undefined {
  for (const header of headers) {
    const fns = LIBRARY_HEADER_INFO[header]?.functions;
    if (!fns || !Object.hasOwn(fns, name)) continue;
    const entry = fns[name]!;
    // Overloads (`DateTime(unixtime)`, `DateTime(y, m, d, …)`, `DateTime(date, time)`) by count.
    const all: readonly MethodSignature[] = 'args' in entry ? [entry] : entry;
    const sig =
      all.find((s) => count >= (s.min ?? s.args.length) && count <= s.args.length) ?? all[0]!;
    return { header, sig };
  }
  return undefined;
}

/** The headers a class can come from: its own, or one that provides the same classes. */
export function headerProvides(header: string, className: string): boolean {
  const cls = LIBRARY_CLASSES[className];
  if (cls === undefined) return false;
  const seen = new Set<string>();
  const visit = (h: string): boolean => {
    if (seen.has(h)) return false;
    seen.add(h);
    // The ESP8266 headers give the same classes as the ESP32 ones.
    const same = h.replace(/^ESP8266/, '');
    if (same === cls.header) return true;
    return (LIBRARY_HEADER_INFO[h]?.includes ?? []).some(visit);
  };
  return visit(header);
}

/** Whether a word names a library class (`Servo`). */
export const isLibraryClass = (name: string): boolean => Object.hasOwn(LIBRARY_CLASSES, name);

/** The overload of a method for this many arguments, or undefined. */
export function methodFor(cls: LibraryClass, method: string, count: number) {
  if (!Object.hasOwn(cls.methods, method)) return undefined;
  const entry = cls.methods[method]!;
  const all: readonly MethodSignature[] = 'args' in entry ? [entry] : entry;
  // Out-parameters count too (#282), so overloads that differ only in them can be told apart.
  // #286: out-parameters count among the arguments (`readPassiveTargetID`'s two overloads).
  const outs = (s: MethodSignature) => s.out?.length ?? 0;
  return (
    all.find(
      (s) => count >= (s.min ?? s.args.length) + outs(s) && count <= s.args.length + outs(s),
    ) ?? all[0]
  );
}

/** The constructor overload for this many arguments, or undefined if the class takes none. */
export function ctorFor(cls: LibraryClass, count: number): MethodSignature | undefined {
  const entry = cls.ctor;
  if (entry === undefined) return undefined;
  const all: readonly MethodSignature[] = 'args' in entry ? [entry] : entry;
  return all.find((s) => count >= (s.min ?? s.args.length) && count <= s.args.length) ?? all[0];
}

const OBJECT_NAMES = Object.values(LIBRARY_HEADER_INFO).flatMap((h) =>
  Object.keys(h.objects ?? {}),
);
const CONSTANT_NAMES = Object.values(LIBRARY_HEADER_INFO).flatMap((h) =>
  Object.keys(h.constants ?? {}),
);
const FUNCTION_NAMES = Object.values(LIBRARY_HEADER_INFO).flatMap((h) =>
  Object.keys(h.functions ?? {}),
);

/** Every library name for the editor's autocomplete. */
export const LIBRARY_NAMES: readonly string[] = [
  ...new Set([
    ...Object.entries(LIBRARY_CLASSES).flatMap(([name, c]) => [
      name,
      ...Object.keys(c.methods).map((m) => `${name}.${m}`),
      ...(c.prints ? [`${name}.print`, `${name}.println`] : []),
    ]),
    ...OBJECT_NAMES,
    ...CONSTANT_NAMES,
    ...FUNCTION_NAMES,
  ]),
];
