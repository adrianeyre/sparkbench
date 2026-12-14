import type { ArgType, LibraryClass, LibraryHeader, MethodSignature } from './libraries';
import type { ValueType } from './types';

/**
 * The #284 screens' libraries in the C subset (ADR-0062): `Adafruit_ST7789`
 * and `Adafruit_GC9A01A` (Adafruit GFX colour TFTs) and U8g2's ST7920
 * 128×64 constructors (`U8g2lib.h`), with the real libraries' class names,
 * constructor arguments and drawing calls. FastLED's APA102 is in
 * `libraries.ts` beside its WS2812B. The board side is
 * `src/sim/display-libraries.ts`. `libraries.ts` passes in GFX's methods
 * and the TFT colour names it defines, so neither file imports the other's values.
 */

type Methods = Readonly<Record<string, MethodSignature | readonly MethodSignature[]>>;
type Constants = Readonly<Record<string, { readonly value: number; readonly type: 'int' }>>;

const sig = (
  args: readonly ArgType[],
  returns: ValueType = 'void',
  min?: number,
): MethodSignature => (min === undefined ? { args, returns } : { args, returns, min });

const int = (value: number) => ({ value, type: 'int' as const });

/**
 * U8g2's fonts the subset knows, each drawn with the GFX 5×7 font at a size:
 * the small ones at 1, the 12–16 px ones at 2, the big digits at 3.
 * The constant's value is that size.
 */
export const U8G2_FONTS: Readonly<Record<string, number>> = {
  u8g2_font_5x7_tr: 1,
  u8g2_font_5x8_tr: 1,
  u8g2_font_6x10_tr: 1,
  u8g2_font_6x10_tf: 1,
  u8g2_font_6x12_tr: 1,
  u8g2_font_ncenB08_tr: 1,
  u8g2_font_helvB08_tr: 1,
  u8g2_font_t0_11_tr: 1,
  u8g2_font_7x13_tr: 2,
  u8g2_font_ncenB10_tr: 2,
  u8g2_font_ncenB12_tr: 2,
  u8g2_font_ncenB14_tr: 2,
  u8g2_font_helvB12_tr: 2,
  u8g2_font_helvB14_tr: 2,
  u8g2_font_logisoso16_tr: 2,
  u8g2_font_logisoso24_tr: 3,
  u8g2_font_logisoso32_tn: 4,
  u8g2_font_inb24_mn: 3,
};

/** U8g2's constructors for the ST7920 128×64: full buffer (`_F_`) or paged (`_1_`), software or hardware SPI. */
export const U8G2_ST7920_CLASSES = [
  'U8G2_ST7920_128X64_F_SW_SPI',
  'U8G2_ST7920_128X64_1_SW_SPI',
  'U8G2_ST7920_128X64_F_HW_SPI',
  'U8G2_ST7920_128X64_1_HW_SPI',
] as const;

export const displayMeterHeaders = (
  tftConstants: (prefix: string) => Constants,
): Readonly<Record<string, LibraryHeader>> => ({
  Adafruit_ST7789: {
    includes: ['SPI'],
    constants: tftConstants('ST77XX'),
  },
  Adafruit_GC9A01A: {
    includes: ['SPI'],
    constants: tftConstants('GC9A01A'),
  },
  U8g2lib: {
    includes: ['SPI'],
    constants: {
      U8G2_R0: int(0),
      U8G2_R1: int(1),
      U8G2_R2: int(2),
      U8G2_R3: int(3),
      U8X8_PIN_NONE: int(255),
      ...Object.fromEntries(Object.entries(U8G2_FONTS).map(([k, v]) => [k, int(v)])),
    },
  },
});

/** U8g2's drawing calls (one colour: `setDrawColor(1)` dark, 0 clear, 2 XOR). */
const U8G2_METHODS = {
  begin: sig([], 'bool'),
  clear: sig([]),
  clearBuffer: sig([]),
  sendBuffer: sig([]),
  clearDisplay: sig([]),
  firstPage: sig([]),
  nextPage: sig([], 'bool'),
  setPowerSave: sig(['bool']),
  setContrast: sig(['int']),
  setFont: sig(['int']),
  setFontPosTop: sig([]),
  setFontPosBaseline: sig([]),
  setDrawColor: sig(['int']),
  setCursor: sig(['int', 'int']),
  drawStr: sig(['int', 'int', 'String'], 'int'),
  drawUTF8: sig(['int', 'int', 'String'], 'int'),
  getStrWidth: sig(['String'], 'int'),
  drawPixel: sig(['int', 'int']),
  drawLine: sig(['int', 'int', 'int', 'int']),
  drawHLine: sig(['int', 'int', 'int']),
  drawVLine: sig(['int', 'int', 'int']),
  drawBox: sig(['int', 'int', 'int', 'int']),
  drawFrame: sig(['int', 'int', 'int', 'int']),
  drawRBox: sig(['int', 'int', 'int', 'int', 'int']),
  drawRFrame: sig(['int', 'int', 'int', 'int', 'int']),
  drawCircle: sig(['int', 'int', 'int']),
  drawDisc: sig(['int', 'int', 'int']),
  drawTriangle: sig(['int', 'int', 'int', 'int', 'int', 'int']),
  getDisplayWidth: sig([], 'int'),
  getDisplayHeight: sig([], 'int'),
} as const;

/** The TFT calls both colour libraries add to GFX's. */
const tftMethods = (gfx: Methods): Methods => ({
  ...gfx,
  invertDisplay: sig(['bool']),
  enableDisplay: sig(['bool']),
  enableSleep: sig(['bool']),
  color565: sig(['int', 'int', 'int'], 'uint'),
  drawRGBBitmap: sig(['int', 'int', 'array', 'int', 'int']),
});

export const displayMeterClasses = (gfx: Methods): Readonly<Record<string, LibraryClass>> => ({
  /**
   * A 240×240 (or 240×320, 135×240) ST7789 IPS TFT: (CS, DC, RST) on hardware
   * SPI, CS −1 for the module with no CS, or (CS, DC, MOSI, SCLK, RST);
   * `init(240, 240)` (with `SPI_MODE3` for a CS-less module) starts it.
   */
  Adafruit_ST7789: {
    header: 'Adafruit_ST7789',
    ctor: [sig(['int', 'int', 'int']), sig(['int', 'int', 'int', 'int', 'int'])],
    prints: true,
    methods: { ...tftMethods(gfx), init: sig(['int', 'int', 'int'], 'void', 2) },
  },
  /** The 1.28" round GC9A01A: (CS, DC[, RST]) or (CS, DC, MOSI, SCLK, RST[, MISO]); `begin()`. */
  Adafruit_GC9A01A: {
    header: 'Adafruit_GC9A01A',
    ctor: [
      sig(['int', 'int', 'int'], 'void', 2),
      sig(['int', 'int', 'int', 'int', 'int', 'int'], 'void', 5),
    ],
    prints: true,
    methods: { ...tftMethods(gfx), begin: sig(['ulong'], 'void', 0) },
  },
  ...Object.fromEntries(
    U8G2_ST7920_CLASSES.map((name): [string, LibraryClass] => [
      name,
      {
        header: 'U8g2lib',
        // (rotation, clock, data, cs[, reset]) in software; (rotation, cs[, reset]) on the SPI port.
        ctor: name.endsWith('SW_SPI')
          ? sig(['int', 'int', 'int', 'int', 'int'], 'void', 4)
          : sig(['int', 'int', 'int'], 'void', 2),
        prints: true,
        methods: U8G2_METHODS,
      },
    ]),
  ),
});
