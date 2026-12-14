import type { PartSpec, TemplateSpec } from '../layout';
import { part, pot, res } from './parts';

/**
 * Templates for the #284 displays and meters: the bare multiplexed digits,
 * the 16-segment display, the nixie tube on its high-voltage supply, the VFD
 * tube, the ST7789, GC9A01 and ST7920 screens and the APA102 strip (each from
 * C and from MicroPython), and the moving-coil and digital panel meters.
 */

const TOPIC = 'screens-and-displays';

/** An Uno-style board on the battery, its 5 V Pin on `v5`, with these Pins too. */
const uno = (program: string, pins: Readonly<Record<string, string>>): PartSpec => ({
  ...part('board', 'microcontroller', { VIN: '+', GND: '-', '5V': 'v5', ...pins }),
  program,
});

/** A Pico-style board on its own USB running MicroPython: 3.3 V on `v3`, VBUS (5 V) on `v5`. */
const pico = (program: string, pins: Readonly<Record<string, string>>): PartSpec => ({
  ...part('pico', 'pico-board', { GND: '-', '3V3': 'v3', VBUS: 'v5', ...pins }),
  program,
  programLanguage: 'python',
});

const SEGMENTS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'dp'] as const;

/** A bare 4-digit display: segments a–dp on D2–D9 through 680 Ω, digits on A0–A3. */
const fourDigits = (def: string, program: string): PartSpec[] => [
  uno(program, {
    ...Object.fromEntries(SEGMENTS.map((s, i) => [`D${i + 2}`, `p${s}`])),
    A0: 'd1',
    A1: 'd2',
    A2: 'd3',
    A3: 'd4',
  }),
  ...SEGMENTS.map((s) => res(`r${s}`, `p${s}`, s, 680)),
  part('digits', def, {
    ...Object.fromEntries(SEGMENTS.map((s) => [s, s])),
    d1: 'd1',
    d2: 'd2',
    d3: 'd3',
    d4: 'd4',
  }),
];

// ---- C Programs ------------------------------------------------------------------------

const multiplex = (common: 'cathode' | 'anode') => {
  const cathode = common === 'cathode';
  const lit = cathode ? 'HIGH' : 'LOW';
  const [select, idle] = cathode ? ['LOW', 'HIGH'] : ['HIGH', 'LOW'];
  return `// A bare 4-digit display, common ${common}: one digit at a time, fast.
const int segs[8] = {2, 3, 4, 5, 6, 7, 8, 9};   // a, b, c, d, e, f, g, dp
const int digits[4] = {A0, A1, A2, A3};         // digit 1 to digit 4
// The shapes of 0 to 9: bit 0 is segment a.
const byte shapes[10] = {0x3F, 0x06, 0x5B, 0x4F, 0x66, 0x6D, 0x7D, 0x07, 0x7F, 0x6F};
int number = 1234;

void setup() {
  // Every Pin starts as an INPUT: let go, so nothing lights.
}

void loop() {
  int value = number;
  for (int d = 3; d >= 0; d--) {
    byte shape = shapes[value % 10];
    value /= 10;
    // A segment lights when its Pin is ${lit} while its digit's common Pin is ${select}.
    for (int s = 0; s < 8; s++) {
      if ((shape >> s) & 1) {
        pinMode(segs[s], OUTPUT);
        digitalWrite(segs[s], ${lit});
      } else {
        pinMode(segs[s], INPUT);   // a dark segment is let go too
      }
    }
    pinMode(digits[d], OUTPUT);
    digitalWrite(digits[d], ${select});
    delay(3);
    // Letting Pins go (INPUT) rather than driving them ${idle} keeps 5 V from
    // sitting backwards across dark segments: their reverse rating is only 5 V.
    pinMode(digits[d], INPUT);
  }
}
`;
};

const VFD = `// A VFD tube counts 0 to 9. The filament glows from 5 V through a resistor;
// the grid and each anode light when they're well above the filament.
const int anodes[7] = {2, 3, 4, 5, 6, 7, 8};   // a to g
const byte shapes[10] = {0x3F, 0x06, 0x5B, 0x4F, 0x66, 0x6D, 0x7D, 0x07, 0x7F, 0x6F};

void setup() {
  for (int i = 0; i < 7; i++) pinMode(anodes[i], OUTPUT);
  pinMode(9, OUTPUT);
  digitalWrite(9, HIGH);   // the grid
}

void loop() {
  for (int n = 0; n < 10; n++) {
    for (int s = 0; s < 7; s++) digitalWrite(anodes[s], (shapes[n] >> s) & 1);
    delay(500);
  }
}
`;

export const ST7789 = `#include <SPI.h>
#include <Adafruit_GFX.h>
#include <Adafruit_ST7789.h>

// The 240x240 IPS module has no CS Pin: -1, and SPI mode 3.
Adafruit_ST7789 tft(-1, 9, 8);   // CS, DC, RST

void setup() {
  tft.init(240, 240, SPI_MODE3);
  tft.fillScreen(ST77XX_BLACK);
  tft.fillRect(0, 0, 80, 240, ST77XX_RED);
  tft.fillRect(80, 0, 80, 240, ST77XX_GREEN);
  tft.fillRect(160, 0, 80, 240, ST77XX_BLUE);
  tft.setTextSize(3);
  tft.setTextColor(ST77XX_WHITE);
  tft.setCursor(30, 100);
  tft.print("ST7789");
}

void loop() {}
`;

const GC9A01 = `#include <SPI.h>
#include <Adafruit_GFX.h>
#include <Adafruit_GC9A01A.h>

// The round 240x240 TFT: only the circle shows.
Adafruit_GC9A01A tft(10, 9, 8);   // CS, DC, RST

void setup() {
  tft.begin();
  tft.fillScreen(GC9A01A_BLACK);
  tft.drawCircle(120, 120, 110, GC9A01A_WHITE);
}

void loop() {
  // A hand sweeps round like a clock's second hand.
  for (int s = 0; s < 60; s++) {
    float a = s * 6 * PI / 180;
    tft.drawLine(120, 120, 120 + 100 * sin(a), 120 - 100 * cos(a), GC9A01A_YELLOW);
    delay(200);
    tft.drawLine(120, 120, 120 + 100 * sin(a), 120 - 100 * cos(a), GC9A01A_BLACK);
  }
}
`;

const ST7920 = `#include <U8g2lib.h>

// The 128x64 ST7920 LCD in serial mode (PSB tied LOW): E is the clock,
// R/W the data and RS the chip select.
U8G2_ST7920_128X64_F_SW_SPI u8g2(U8G2_R0, 13, 11, 10, 8);   // E, R/W, RS, RST
int seconds = 0;

void setup() {
  u8g2.begin();
}

void loop() {
  u8g2.clearBuffer();
  u8g2.setFont(u8g2_font_ncenB08_tr);
  u8g2.drawStr(0, 12, "ST7920 128x64");
  u8g2.drawFrame(0, 20, 128, 16);
  u8g2.drawBox(2, 22, seconds % 63 * 2, 12);
  u8g2.setCursor(0, 56);
  u8g2.print(seconds);
  u8g2.sendBuffer();
  seconds++;
  delay(1000);
}
`;

const APA102 = `#include <FastLED.h>

// APA102 LEDs take a clock as well as data: any two Pins, no timing worries.
#define NUM_LEDS 8
CRGB leds[NUM_LEDS];

void setup() {
  FastLED.addLeds<APA102, 11, 13, BGR>(leds, NUM_LEDS);   // DATA, CLOCK, colour order
  FastLED.setBrightness(64);
}

void loop() {
  for (int i = 0; i < NUM_LEDS; i++) {
    leds[i] = CHSV(i * 32 + millis() / 20, 255, 255);
  }
  FastLED.show();
  delay(20);
}
`;

// ---- MicroPython Programs -------------------------------------------------------------

const PY_ST7789 = `from machine import Pin, SPI
import st7789

spi = SPI(0, baudrate=20000000, sck=Pin(18), mosi=Pin(19))
tft = st7789.ST7789(spi, 240, 240, reset=Pin(21, Pin.OUT), dc=Pin(20, Pin.OUT))
tft.fill(st7789.BLACK)
tft.fill_rect(0, 0, 240, 80, st7789.RED)
tft.fill_rect(0, 80, 240, 80, st7789.GREEN)
tft.fill_rect(0, 160, 240, 80, st7789.BLUE)
tft.text('Pico', 100, 116, st7789.WHITE)
`;

const PY_GC9A01 = `from machine import Pin, SPI
import gc9a01
import time

spi = SPI(0, baudrate=20000000, sck=Pin(18), mosi=Pin(19))
tft = gc9a01.GC9A01(spi, dc=Pin(20, Pin.OUT), cs=Pin(17, Pin.OUT), reset=Pin(21, Pin.OUT))
colours = [gc9a01.RED, gc9a01.GREEN, gc9a01.BLUE]
n = 0
while True:
    tft.fill(colours[n % 3])
    tft.text('Round', 100, 116, gc9a01.WHITE)
    n += 1
    time.sleep(1)
`;

const PY_ST7920 = `from machine import Pin, SPI
import st7920
import time

spi = SPI(0, baudrate=500000, sck=Pin(18), mosi=Pin(19))
lcd = st7920.ST7920(spi, Pin(17, Pin.OUT))
n = 0
while True:
    lcd.fill(0)
    lcd.text('ST7920', 0, 0, 1)
    lcd.rect(0, 20, 128, 16, 1)
    lcd.fill_rect(2, 22, n % 62 * 2, 12, 1)
    lcd.show()
    n += 1
    time.sleep(0.5)
`;

const PY_APA102 = `from machine import Pin, SPI
from micropython_dotstar import DotStar
import time

spi = SPI(0, baudrate=4000000, sck=Pin(18), mosi=Pin(19))
dots = DotStar(spi, 4, brightness=0.25)
n = 0
while True:
    dots.fill((0, 0, 0))
    dots[n % 4] = (0, 128, 255)
    n += 1
    time.sleep(0.1)
`;

export const DISPLAYS_METERS: readonly TemplateSpec[] = [
  {
    id: 'multiplex-four-digits-cc',
    topic: TOPIC,
    title: 'Four digits, one at a time',
    summary:
      'A bare common-cathode 4-digit display shares its eight segment wires between all four digits. The board lights one digit at a time, so fast that your eye sees all four.',
    run: 'Press **Run**: 1234. Change the `delay(3)` to `delay(300)` and watch the digits take turns.',
    parts: fourDigits('seven-segment-4digit-cc', multiplex('cathode')),
  },
  {
    id: 'multiplex-four-digits-ca',
    topic: TOPIC,
    title: 'Four digits, common anode',
    summary:
      'The same display with a common anode: each digit’s common Pin goes HIGH to light it, and a segment lights when its Pin is LOW.',
    run: 'Press **Run**: 1234. Swap in the common-cathode display and nothing lights: every LED is the wrong way round.',
    parts: fourDigits('seven-segment-4digit-ca', multiplex('anode')),
  },
  {
    id: 'sixteen-segment-letter',
    topic: TOPIC,
    title: 'A letter on a 16-segment display',
    summary:
      'Sixteen segments can draw letters a 7-segment display can’t. Each segment is its own LED with its own resistor; here five of them make a K.',
    run: 'Press **Run**: a K. Move a resistor to another segment Pin to change the letter.',
    supply: { def: 'battery', settings: { voltage: 5 } },
    parts: [
      part('letter', 'sixteen-segment', { e: 'e', f: 'f', g1: 'g1', j: 'j', l: 'l', com: '-' }),
      ...(['e', 'f', 'g1', 'j', 'l'] as const).map((s) => res(`r${s}`, '+', s, 330)),
    ],
  },
  {
    id: 'nixie-glow',
    topic: TOPIC,
    title: 'A nixie tube glows',
    summary:
      'A nixie needs about 170 V to strike. A boost module makes it from 12 V, and a 10 kΩ anode resistor holds the glow to about 2 mA. The grounded cathode glows in its number’s shape.',
    run: 'Press **Run** and the 7 glows orange. Move the wire to another cathode for another number. Take the anode resistor out and the tube burns out.',
    supply: { def: 'battery', settings: { voltage: 12 } },
    parts: [
      part('hv', 'nixie-hv-supply', { vin: '+', gnd: '-', hv: 'hv' }),
      res('ranode', 'hv', 'anode', 10_000),
      part('tube', 'nixie-in14', { a: 'anode', k7: '-' }),
    ],
  },
  {
    id: 'vfd-count',
    topic: TOPIC,
    title: 'A VFD tube counts',
    summary:
      'A vacuum fluorescent display: a hot filament gives off electrons, and each anode glows blue-green when it and the grid are well above the filament.',
    run: 'Press **Run**: it counts 0 to 9. Take out the 82 Ω resistor and 5 V burns the thin filament out.',
    parts: [
      uno(VFD, {
        D2: 'a',
        D3: 'b',
        D4: 'c',
        D5: 'd',
        D6: 'e',
        D7: 'f',
        D8: 'g',
        D9: 'grid',
      }),
      res('rfil', 'v5', 'fil', 82),
      part('tube', 'vfd-tube', {
        f1: '-',
        f2: 'fil',
        grid: 'grid',
        ...Object.fromEntries(SEGMENTS.slice(0, 7).map((s) => [s, s])),
      }),
    ],
  },
  {
    id: 'tft-st7789-bars',
    topic: TOPIC,
    title: 'Colour bars on a 240×240 TFT',
    summary:
      'The 1.3" ST7789 TFT is an IPS panel with no CS Pin. Adafruit_ST7789 talks to it in SPI mode 3.',
    run: 'Press **Run**: red, green and blue bars. Wire BLK to GND and the backlight goes out.',
    parts: [
      uno(ST7789, { D13: 'sck', D11: 'mosi', D9: 'dc', D8: 'res' }),
      part('tft', 'tft-st7789', {
        gnd: '-',
        vcc: 'v5',
        sck: 'sck',
        mosi: 'mosi',
        dc: 'dc',
        res: 'res',
      }),
    ],
  },
  {
    id: 'tft-gc9a01-sweep',
    topic: TOPIC,
    title: 'A round TFT clock hand',
    summary:
      'The GC9A01 round TFT is 240×240 pixels, but only the circle inside shows. A hand sweeps round it.',
    run: 'Press **Run**: the hand sweeps. Swap the SDA wire onto D12 (MISO) and the screen stays dark: **Why isn’t it working?** explains.',
    parts: [
      uno(GC9A01, { D13: 'sck', D11: 'mosi', D10: 'cs', D9: 'dc', D8: 'res' }),
      part('tft', 'tft-gc9a01', {
        gnd: '-',
        vcc: 'v5',
        sck: 'sck',
        mosi: 'mosi',
        cs: 'cs',
        dc: 'dc',
        res: 'res',
      }),
    ],
  },
  {
    id: 'lcd-st7920-u8g2',
    topic: TOPIC,
    title: 'A 128×64 LCD with U8g2',
    summary:
      'The ST7920 graphic LCD has a serial mode when its PSB Pin is LOW: three wires then carry the picture. U8g2 draws text and boxes.',
    run: 'Press **Run**: a title and a growing bar. Disconnect PSB from GND and the LCD stops listening.',
    parts: [
      uno(ST7920, { D13: 'e', D11: 'rw', D10: 'rs', D8: 'rst' }),
      part('lcd', 'lcd-st7920', {
        vss: '-',
        vdd: 'v5',
        rs: 'rs',
        rw: 'rw',
        e: 'e',
        psb: '-',
        rst: 'rst',
        bla: 'v5',
        blk: '-',
      }),
    ],
  },
  {
    id: 'apa102-rainbow',
    topic: TOPIC,
    title: 'An APA102 rainbow',
    summary:
      'APA102 LEDs have a clock wire as well as data, so FastLED sends them over SPI at any speed. Each LED takes four bytes: brightness, blue, green, red.',
    run: 'Press **Run**: a rainbow moves along. Change `BGR` to `RGB` and red and blue swap.',
    supply: { def: 'usb-supply' },
    parts: [
      {
        ...part('board', 'microcontroller', { '5V': '+', GND: '-', D11: 'di', D13: 'ci' }),
        program: APA102,
      },
      part('strip', 'apa102-strip', { gnd: '-', vcc: '+', sck: 'ci', mosi: 'di' }, { length: 8 }),
    ],
  },
  // ---- MicroPython on the Pico-style board ----
  {
    id: 'pico-tft-st7789',
    topic: TOPIC,
    title: 'Python: a 240×240 TFT',
    summary: 'MicroPython’s st7789 module fills rectangles and writes text on the ST7789 TFT.',
    run: 'Press **Run**: three bars and a word. Select the board to read its Python Program.',
    parts: [
      pico(PY_ST7789, { GP18: 'sck', GP19: 'mosi', GP20: 'dc', GP21: 'res' }),
      part('tft', 'tft-st7789', {
        gnd: '-',
        vcc: 'v3',
        sck: 'sck',
        mosi: 'mosi',
        dc: 'dc',
        res: 'res',
      }),
    ],
  },
  {
    id: 'pico-tft-gc9a01',
    topic: TOPIC,
    title: 'Python: a round TFT',
    summary: 'MicroPython’s gc9a01 module turns the round TFT red, green and blue in turn.',
    run: 'Press **Run**: the colours take turns each second.',
    parts: [
      pico(PY_GC9A01, { GP18: 'sck', GP19: 'mosi', GP17: 'cs', GP20: 'dc', GP21: 'res' }),
      part('tft', 'tft-gc9a01', {
        gnd: '-',
        vcc: 'v3',
        sck: 'sck',
        mosi: 'mosi',
        cs: 'cs',
        dc: 'dc',
        res: 'res',
      }),
    ],
  },
  {
    id: 'pico-lcd-st7920',
    topic: TOPIC,
    title: 'Python: a 128×64 LCD',
    summary:
      'MicroPython’s st7920 module draws with framebuf, then show() sends the picture. The LCD runs from VBUS (5 V).',
    run: 'Press **Run**: a word and a growing bar.',
    parts: [
      pico(PY_ST7920, { GP18: 'e', GP19: 'rw', GP17: 'rs' }),
      part('lcd', 'lcd-st7920', {
        vss: '-',
        vdd: 'v5',
        rs: 'rs',
        rw: 'rw',
        e: 'e',
        psb: '-',
        bla: 'v5',
        blk: '-',
      }),
    ],
  },
  {
    id: 'pico-apa102',
    topic: TOPIC,
    title: 'Python: an APA102 strip',
    summary:
      'The micropython_dotstar module: dots[i] = (red, green, blue), on SPI’s clock and data. A strip cuts between any two LEDs; this piece has four.',
    run: 'Press **Run**: a blue light runs along the strip.',
    parts: [
      part('strip', 'apa102-strip', { gnd: '-', vcc: 'v5', sck: 'ci', mosi: 'di' }, { length: 4 }),
      pico(PY_APA102, { GP18: 'ci', GP19: 'di' }),
    ],
  },
  // ---- Panel meters ----
  {
    id: 'panel-voltmeter-knob',
    topic: TOPIC,
    title: 'A moving-coil voltmeter',
    summary:
      'A panel voltmeter reads the voltage on a knob’s wiper. Its needle is a coil on a spring: it swings over and settles, not jumps.',
    run: 'Press **Run** and turn the knob: the needle follows a moment later. Swap its wires and the needle hits its stop.',
    parts: [
      pot('knob', '+', 'wiper', '-'),
      part('meter', 'panel-voltmeter', { pos: 'wiper', neg: '-' }),
    ],
  },
  {
    id: 'panel-ammeter-series',
    topic: TOPIC,
    title: 'A moving-coil ammeter',
    summary:
      'A panel ammeter goes in series, so the current flows through it. Its shunt is a tiny resistance, so it barely changes the current it reads.',
    run: 'Press **Run**: about 0.33 A through a 27 Ω power resistor. Put the ammeter straight across the battery and its shunt burns out.',
    parts: [
      part('meter', 'panel-ammeter', { pos: '+', neg: 'load' }),
      part('load', 'power-resistor-5w', { '1': 'load', '2': '-' }, { resistance: 27 }),
    ],
  },
  {
    id: 'panel-meter-digital-load',
    topic: TOPIC,
    title: 'A digital volts and amps meter',
    summary:
      'The digital panel meter shows a supply’s voltage on its top row and the current through its shunt on the bottom one. Its own electronics need at least 4 V.',
    run: 'Press **Run**: about 9 V and 0.33 A. Change the load resistor and watch the amps change.',
    parts: [
      part('meter', 'panel-meter-digital', { vcc: '+', vsense: '+', gnd: '-', load: 'load' }),
      part('load', 'power-resistor-5w', { '1': '+', '2': 'load' }, { resistance: 27 }),
    ],
  },
];
