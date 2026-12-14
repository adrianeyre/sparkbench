/**
 * Missions: the #284 displays and meters. Multiplexing a bare 4-digit display
 * (common cathode, then common anode), a nixie clock's digit on its
 * high-voltage supply, a VFD kitchen timer, a 16-segment taxi sign, the bench
 * meters, and four builds on the Pico-style board: a round watch face, a name
 * badge, a 3D printer's status screen and APA102 shelf lights. The Pico ones
 * start with a MicroPython Program and have a C one too (`programs`).
 */
import { part, res } from '../templates/specs/parts';
import type { PartSpec } from '../templates/layout';
import {
  current,
  exists,
  ledsLit,
  MINUS,
  pin,
  PLUS,
  sameNet,
  screenShows,
  series,
  type MissionSpec,
} from './types';

const topic = 'screens-and-displays';

/** The Pico-style board on its own USB: GND on `-`, 3.3 V on `v3`, VBUS (5 V) on `v5`. */
const pico = (program: string, pins: Readonly<Record<string, string>>): PartSpec => ({
  ...part('pico', 'pico-board', { GND: '-', '3V3': 'v3', VBUS: 'v5', ...pins }),
  program,
  programLanguage: 'python',
});
const P = (id: string) => pin('pico-board', id);
const U = (id: string) => pin('microcontroller', id);

// ---- 1 and 2. Multiplexed digits --------------------------------------------------------

const SEGMENTS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'dp'] as const;
const SEGMENT_PINS = SEGMENTS.map((_, i) => `D${i + 2}`);
const DIGIT_PINS = ['A0', 'A1', 'A2', 'A3'] as const;

const multiplexProgram = (common: 'cathode' | 'anode', what: string, shapes: string) => {
  const cathode = common === 'cathode';
  const lit = cathode ? 'HIGH' : 'LOW';
  const select = cathode ? 'LOW' : 'HIGH';
  return `// ${what} on a bare 4-digit display, common ${common}.
// The four digits share the eight segment wires, so the board lights one
// digit at a time, each for 3 ms: too fast for your eye to see the switching.
const int segs[8] = {2, 3, 4, 5, 6, 7, 8, 9};   // a, b, c, d, e, f, g, dp
const int digits[4] = {A0, A1, A2, A3};         // digit 1 to digit 4
// What each digit shows: bit 0 is segment a, bit 7 the point.
const byte shapes[4] = {${shapes}};

void setup() {
  // Every Pin starts as an INPUT: let go, so nothing lights.
}

void loop() {
  for (int d = 0; d < 4; d++) {
    // A segment lights when its Pin is ${lit} while its digit's common Pin is ${select}.
    for (int s = 0; s < 8; s++) {
      if ((shapes[d] >> s) & 1) {
        pinMode(segs[s], OUTPUT);
        digitalWrite(segs[s], ${lit});
      } else {
        pinMode(segs[s], INPUT);
      }
    }
    pinMode(digits[d], OUTPUT);
    digitalWrite(digits[d], ${select});
    delay(3);
    // Let the digit go before the next: Pins let go (INPUT) never put 5 V
    // backwards across a dark segment, whose reverse rating is only 5 V.
    pinMode(digits[d], INPUT);
  }
}
`;
};

/** 3.141: 3 and its point, 1, 4, 1. */
const PI_C = multiplexProgram('cathode', 'Pi to four figures', '0xCF, 0x06, 0x66, 0x06');
/** 2.500: 2 and its point, 5, 0, 0. */
const SCALE_C = multiplexProgram(
  'anode',
  'A kitchen scale showing 2.500 kg',
  '0xDB, 0x6D, 0x3F, 0x3F',
);

function multiplexMission(
  id: string,
  def: 'seven-segment-4digit-cc' | 'seven-segment-4digit-ca',
  program: string,
  words: {
    title: string;
    summary: string;
    complete: string;
    displayText: string;
    runText: string;
    deeper: Record<string, string>;
  },
): MissionSpec {
  const D = (pinId: string) => pin(def, pinId);
  return {
    id,
    topic,
    title: words.title,
    summary: words.summary,
    complete: words.complete,
    parts: [
      {
        ...part('board', 'microcontroller', {
          VIN: '+',
          GND: '-',
          ...Object.fromEntries(SEGMENTS.map((s, i) => [SEGMENT_PINS[i]!, `p${s}`])),
          A0: 'd1',
          A1: 'd2',
          A2: 'd3',
          A3: 'd4',
        }),
        program,
      },
      part('digits', def, {
        ...Object.fromEntries(SEGMENTS.map((s) => [s, s])),
        d1: 'd1',
        d2: 'd2',
        d3: 'd3',
        d4: 'd4',
      }),
      ...SEGMENTS.map((s) => res(`r${s}`, `p${s}`, s, 680)),
    ],
    steps: [
      {
        id: 'add-display',
        text: words.displayText,
        add: ['digits'],
        check: [
          exists('needs-display', def),
          ...DIGIT_PINS.map((p, i) => sameNet('digit-not-wired', D(`d${i + 1}`), U(p))),
        ],
      },
      {
        id: 'add-resistors',
        text: 'Each segment needs its own **680 Ω resistor**: one from each of **D2**–**D9** to the segments **A**, **B**, **C**, **D**, **E**, **F**, **G** and **DP**, in that order. One resistor on a digit’s common Pin would not do: the more segments lit, the dimmer each would be.',
        add: SEGMENTS.map((s) => `r${s}`),
        play: SEGMENTS.map((s) => ({ set: [`r${s}`, 'resistance', 680] as const })),
        check: [
          exists('needs-resistors', 'resistor', 8),
          ...SEGMENTS.map((s, i) =>
            series('segment-not-wired', ['resistor'], U(SEGMENT_PINS[i]!), D(s)),
          ),
        ],
      },
      {
        id: 'run-it',
        text: words.runText,
        tip: 'Press **Run** and look at the display.',
        // Segment b of 3.141 and segment a of 2.500 light in every digit: their resistors always carry current.
        check: [current('digits-dark', 'resistor', { min: 0.002 }, { tooLow: 'digits-dark' })],
        play: [{ run: 0.3 }],
      },
    ],
    hints: {
      'needs-display': `Drag the **${def.endsWith('-ca') ? 'common-anode' : 'common-cathode'} 4-digit display** from the **Parts** drawer.`,
      'digit-not-wired':
        'Each digit’s common Pin goes to its own board Pin: **D1** to **A0**, **D2** to **A1**, **D3** to **A2** and **D4** to **A3**.',
      'needs-resistors': 'Add eight **resistors**, one for each segment.',
      'segment-not-wired':
        'Each segment Pin needs a resistor to its own board Pin: **A** from **D2**, **B** from **D3**, and so on to **DP** from **D9**.',
      'digits-dark':
        'Nothing lights. Check that you used the display the Program is written for: common cathode and common anode need opposite levels.',
    },
    deeper: words.deeper,
  };
}

// ---- 3. Nixie clock ---------------------------------------------------------------------

const NIXIE_C = `// The hours' tens digit of a 24-hour nixie clock only ever shows 0, 1 or 2.
// Each of those cathodes has its own MPSA42 transistor: HIGH on its base
// lights that number. This one runs ten thousand times fast.
const int cathodes[3] = {2, 3, 4};   // the 0, 1 and 2 cathodes

void setup() {
  for (int i = 0; i < 3; i++) pinMode(cathodes[i], OUTPUT);
}

void loop() {
  for (int n = 0; n < 3; n++) {
    for (int i = 0; i < 3; i++) digitalWrite(cathodes[i], i == n ? HIGH : LOW);
    delay(1000);
  }
}
`;

// ---- 4. VFD kitchen timer ---------------------------------------------------------------

const VFD_C = `// A kitchen timer's last digit on a VFD tube: it counts the seconds.
// The grid and each anode glow when they're well above the filament.
const int anodes[7] = {2, 3, 4, 5, 6, 7, 8};   // a to g
const byte shapes[10] = {0x3F, 0x06, 0x5B, 0x4F, 0x66, 0x6D, 0x7D, 0x07, 0x7F, 0x6F};

void setup() {
  for (int i = 0; i < 7; i++) pinMode(anodes[i], OUTPUT);
  pinMode(9, OUTPUT);
  digitalWrite(9, HIGH);   // the grid lets the glow through
}

void loop() {
  for (int n = 0; n < 10; n++) {
    for (int s = 0; s < 7; s++) digitalWrite(anodes[s], (shapes[n] >> s) & 1);
    delay(1000);
  }
}
`;

// ---- 7. Round watch face ----------------------------------------------------------------

const WATCH_PY = `from machine import Pin, SPI
import gc9a01

# A smartwatch face on the round 240x240 TFT: only the circle shows.
spi = SPI(0, baudrate=20000000, sck=Pin(18), mosi=Pin(19))
tft = gc9a01.GC9A01(spi, dc=Pin(20, Pin.OUT), cs=Pin(17, Pin.OUT), reset=Pin(21, Pin.OUT))
tft.fill(gc9a01.BLACK)
tft.text('10:09', 100, 116, gc9a01.WHITE)
`;

const WATCH_C = `#include <SPI.h>
#include <Adafruit_GFX.h>
#include <Adafruit_GC9A01A.h>

// A smartwatch face on the round 240x240 TFT: only the circle shows.
Adafruit_GC9A01A tft(17, 20, 21);   // CS, DC, RST

void setup() {
  tft.begin();
  tft.fillScreen(GC9A01A_BLACK);
  tft.drawCircle(120, 120, 110, GC9A01A_WHITE);
  tft.setTextColor(GC9A01A_WHITE);
  tft.setTextSize(3);
  tft.setCursor(75, 108);
  tft.print("10:09");
}

void loop() {}
`;

// ---- 8. Name badge ----------------------------------------------------------------------

const BADGE_PY = `from machine import Pin, SPI
import st7789

# A conference name badge on the 240x240 ST7789 TFT. It has no CS Pin.
NAME = 'Hello, Sam'
spi = SPI(0, baudrate=20000000, sck=Pin(18), mosi=Pin(19))
tft = st7789.ST7789(spi, 240, 240, reset=Pin(21, Pin.OUT), dc=Pin(20, Pin.OUT))
tft.fill(st7789.BLUE)
tft.fill_rect(0, 100, 240, 40, st7789.WHITE)
tft.text(NAME, 80, 116, st7789.BLACK)
`;

const BADGE_C = `#include <SPI.h>
#include <Adafruit_GFX.h>
#include <Adafruit_ST7789.h>

// A conference name badge on the 240x240 ST7789 TFT. It has no CS Pin: -1.
Adafruit_ST7789 tft(-1, 20, 21);   // CS, DC, RST

void setup() {
  tft.init(240, 240, SPI_MODE3);
  tft.fillScreen(ST77XX_BLUE);
  tft.fillRect(0, 100, 240, 40, ST77XX_WHITE);
  tft.setTextColor(ST77XX_BLACK);
  tft.setTextSize(2);
  tft.setCursor(60, 112);
  tft.print("Hello, Sam");
}

void loop() {}
`;

// ---- 9. Printer status screen -----------------------------------------------------------

const PRINTER_PY = `from machine import Pin, SPI
import st7920
import time

# A 3D printer's status screen: the 128x64 ST7920 LCD in serial mode.
spi = SPI(0, baudrate=500000, sck=Pin(18), mosi=Pin(19))
lcd = st7920.ST7920(spi, Pin(17, Pin.OUT))
done = 0
while True:
    lcd.fill(0)
    lcd.text('Printing', 0, 0, 1)
    lcd.rect(0, 20, 128, 12, 1)
    lcd.fill_rect(2, 22, done * 124 // 100, 8, 1)
    lcd.text(str(done) + '%', 0, 40, 1)
    lcd.show()
    done = min(done + 5, 100)
    time.sleep(0.5)
`;

const PRINTER_C = `#include <U8g2lib.h>

// A 3D printer's status screen: the 128x64 ST7920 LCD in serial mode.
U8G2_ST7920_128X64_F_SW_SPI u8g2(U8G2_R0, 18, 19, 17);   // E, R/W, RS
int done = 0;

void setup() {
  u8g2.begin();
}

void loop() {
  u8g2.clearBuffer();
  u8g2.setFont(u8g2_font_6x10_tr);
  u8g2.drawStr(0, 10, "Printing");
  u8g2.drawFrame(0, 20, 128, 12);
  u8g2.drawBox(2, 22, done * 124 / 100, 8);
  u8g2.setCursor(0, 50);
  u8g2.print(done);
  u8g2.print("%");
  u8g2.sendBuffer();
  done = min(done + 5, 100);
  delay(500);
}
`;

// ---- 10. Shelf lights -------------------------------------------------------------------

const SHELF_PY = `from machine import Pin, SPI
from micropython_dotstar import DotStar

# Warm white lights under a shelf: four APA102 LEDs on SPI's clock and data.
spi = SPI(0, baudrate=4000000, sck=Pin(18), mosi=Pin(19))
dots = DotStar(spi, 4, brightness=0.5)
dots.fill((255, 160, 60))
`;

const SHELF_C = `#include <FastLED.h>

// Warm white lights under a shelf: four APA102 LEDs on SPI's clock and data.
CRGB leds[4];

void setup() {
  FastLED.addLeds<APA102, 19, 18, BGR>(leds, 4);   // DATA, CLOCK, colour order
  FastLED.setBrightness(128);
  fill_solid(leds, 4, CRGB(255, 160, 60));
  FastLED.show();
}

void loop() {}
`;

export const DISPLAY_METER_MISSIONS: MissionSpec[] = [
  multiplexMission('multiplex-four-digits', 'seven-segment-4digit-cc', PI_C, {
    title: 'Multiplex four digits',
    summary:
      'Show pi to four figures on a bare 4-digit display. It has only twelve Pins for 32 segments, so the board must light one digit at a time.',
    complete:
      'Pi glows on all four digits, yet only one is ever lit. Each shows for 3 ms in turn, and your eye blends them: that’s multiplexing, and every digital clock does it.',
    displayText:
      'The board’s Program is loaded. Select the board to read it.\n\nAdd the **common-cathode 4-digit display**. Wire each digit’s common Pin to the board: **D1** to **A0**, **D2** to **A1**, **D3** to **A2** and **D4** to **A3**.',
    runText:
      'Press **Run**: 3.141. Change **delay(3)** to **delay(300)** in the Program and Run again: now you can watch the digits take turns.',
    deeper: {
      'twelve-pins':
        'Four digits of eight LEDs would need 33 Pins wired one each. Multiplexed, all the **a** segments share one Pin, all the **b** segments another, and each digit has one common Pin: 8 + 4 = 12.',
      'persistence-of-vision':
        'Your eye holds a picture for about a twentieth of a second. Each digit comes round every 12 ms, so it never looks dark, just a quarter as bright as if it were lit all the time.',
    },
  }),
  multiplexMission('common-anode-scale', 'seven-segment-4digit-ca', SCALE_C, {
    title: 'Common-anode kitchen scale',
    summary:
      'A kitchen scale’s readout uses a common-anode display: the same twelve Pins, but every LED faces the other way. Wire it, and see what the Program does differently.',
    complete:
      'The scale reads 2.500. On a common-anode display a digit lights when its common Pin is HIGH and a segment when its Pin is LOW: the opposite of common cathode.',
    displayText:
      'The board’s Program is written for a **common-anode** display. Select the board to read it: segments are **LOW** to light.\n\nAdd the **common-anode 4-digit display**. Wire **D1** to **A0**, **D2** to **A1**, **D3** to **A2** and **D4** to **A3**.',
    runText:
      'Press **Run**: 2.500. In the Program, the digit’s common Pin goes **HIGH** to light it. Change **HIGH** to **LOW** there and Run: every LED is now backwards, and nothing lights.',
    deeper: {
      family:
        'Common cathode and common anode are one Family: the same shape and Pins, with every LED turned round. A Program for one shows nothing on the other, so check which you have before you wire it.',
      'why-anode':
        'Common anode suits drivers that are better at pulling down than pushing up, such as transistor arrays and many shift registers.',
    },
  }),
  {
    id: 'nixie-clock',
    topic,
    title: 'Nixie clock',
    summary:
      'Build one digit of a nixie clock: the hours’ tens, which only ever shows 0, 1 or 2. The tube needs about 170 V, so a high-voltage module makes it from 12 V.',
    complete:
      'The digit glows orange and changes. Each number is a wire cathode inside the neon; a transistor that can stand off high voltage connects one at a time, and the anode resistor holds the glow to about 2 mA.',
    supply: { def: 'battery', settings: { voltage: 12 } },
    parts: [
      {
        ...part('board', 'microcontroller', { VIN: '+', GND: '-', D2: 'b0', D3: 'b1', D4: 'b2' }),
        program: NIXIE_C,
      },
      part('hv', 'nixie-hv-supply', { vin: '+', gnd: '-', hv: 'hv' }),
      res('ranode', 'hv', 'anode', 10_000),
      part('tube', 'nixie-in14', { a: 'anode', k0: 'c0', k1: 'c1', k2: 'c2' }),
      ...[0, 1, 2].flatMap((n) => [
        part(`q${n}`, 'mpsa42-transistor', { collector: `c${n}`, base: `g${n}`, emitter: '-' }),
        res(`rb${n}`, `b${n}`, `g${n}`, 10_000),
      ]),
    ],
    steps: [
      {
        id: 'add-supply',
        text: 'The board’s Program is loaded. Select the board to read it.\n\nAdd the **nixie high-voltage supply**. Wire its **VIN** to the **+** rail and **GND** to the **−** rail. Its **HV** Pin will be at 170 V: on a real bench, keep fingers off it.',
        add: ['hv'],
        check: [
          exists('needs-supply', 'nixie-hv-supply'),
          sameNet('supply-not-powered', pin('nixie-hv-supply', 'vin'), PLUS),
          sameNet('supply-not-powered', pin('nixie-hv-supply', 'gnd'), MINUS),
        ],
      },
      {
        id: 'add-tube',
        text: 'Add the **nixie tube** and a **10 kΩ resistor** from the supply’s **HV** to the tube’s anode **A**. A neon glow, once struck, takes all the current it can get: the resistor sets it.',
        add: ['tube', 'ranode'],
        play: [{ set: ['ranode', 'resistance', 10_000] }],
        check: [
          exists('needs-tube', 'nixie-in14'),
          series(
            'no-anode-resistor',
            ['resistor'],
            pin('nixie-hv-supply', 'hv'),
            pin('nixie-in14', 'a'),
          ),
        ],
      },
      {
        id: 'add-drivers',
        text: 'Add three **MPSA42** transistors, one per cathode. Each one’s **collector** goes to a cathode (**0**, **1** and **2**) and its **emitter** to **−**. Each **base** takes a **10 kΩ resistor** from its board Pin: **D2**, **D3** and **D4**. The MPSA42 can stand 300 V on its collector; an ordinary small transistor can’t.',
        add: ['q0', 'rb0', 'q1', 'rb1', 'q2', 'rb2'],
        play: [0, 1, 2].map((n) => ({ set: [`rb${n}`, 'resistance', 10_000] as const })),
        check: [
          exists('needs-transistors', 'mpsa42-transistor', 3),
          ...[0, 1, 2].map((n) =>
            sameNet(
              'cathode-not-switched',
              pin('mpsa42-transistor', 'collector'),
              pin('nixie-in14', `k${n}`),
            ),
          ),
          sameNet('emitter-not-grounded', pin('mpsa42-transistor', 'emitter'), MINUS),
          ...['D2', 'D3', 'D4'].map((p) =>
            series('base-not-driven', ['resistor'], U(p), pin('mpsa42-transistor', 'base')),
          ),
        ],
      },
      {
        id: 'run-it',
        text: 'Press **Run**. The supply takes a moment to start, then the 0 glows. Each second the next number lights: 0, 1, 2, as the clock would through a day.',
        tip: 'Press **Run** and watch the tube.',
        check: [
          current(
            'tube-dark',
            'nixie-in14',
            { min: 0.001, max: 0.004 },
            { tooLow: 'tube-dark', tooHigh: 'tube-too-bright' },
          ),
        ],
        play: [{ run: 0.6 }],
      },
    ],
    hints: {
      'needs-supply': 'Drag the **nixie high-voltage supply** from the **Parts** drawer.',
      'supply-not-powered':
        'The supply’s **VIN** goes to the **+** rail and its **GND** to the **−** rail.',
      'needs-tube': 'Drag the **nixie tube** from the **Parts** drawer.',
      'no-anode-resistor':
        'Put a **10 kΩ resistor** between the supply’s **HV** and the tube’s **A**. Without it the glow would take too much current and wear the cathode out.',
      'needs-transistors': 'Add three **MPSA42** transistors from the **Parts** drawer.',
      'cathode-not-switched':
        'Each transistor’s **collector** goes to one cathode: **0**, **1** and **2**.',
      'emitter-not-grounded': 'Each transistor’s **emitter** goes to the **−** rail.',
      'base-not-driven':
        'Each transistor’s **base** needs a **10 kΩ resistor** from its board Pin: **D2**, **D3** and **D4**.',
      'tube-dark':
        'The 0 doesn’t glow. Is the anode resistor between **HV** and **A**, and is the 0 cathode’s transistor on **D2**?',
      'tube-too-bright':
        'Too much current flows through the glow. Check the anode resistor is **10 kΩ**.',
    },
    deeper: {
      'high-voltage':
        'A nixie strikes at about 170 V, then burns at about 140 V. The difference, across the anode resistor, sets the current. 170 V DC can give a painful shock, which is why nixie clocks keep it inside their case.',
      'whole-clock':
        'A full clock has six tubes and sixty cathodes. Real ones drive them with chips such as the K155ID1, made for nixies, and multiplex the tubes as you multiplexed the LED digits.',
    },
  },
  {
    id: 'vfd-kitchen-timer',
    topic,
    title: 'VFD kitchen timer',
    summary:
      'Old microwaves and car radios glow blue-green: that’s a vacuum fluorescent display. Light a single VFD tube from the board and count seconds.',
    complete:
      'The tube counts. Its thin filament, warmed by about 1 V, gives off electrons; they fly to whichever anodes the board holds HIGH, and the phosphor on them glows.',
    parts: [
      {
        ...part('board', 'microcontroller', {
          VIN: '+',
          GND: '-',
          '5V': 'v5',
          D2: 'a',
          D3: 'b',
          D4: 'c',
          D5: 'd',
          D6: 'e',
          D7: 'f',
          D8: 'g',
          D9: 'grid',
        }),
        program: VFD_C,
      },
      part('tube', 'vfd-tube', {
        f1: '-',
        f2: 'fil',
        grid: 'grid',
        a: 'a',
        b: 'b',
        c: 'c',
        d: 'd',
        e: 'e',
        f: 'f',
        g: 'g',
      }),
      res('rfil', 'v5', 'fil', 82),
    ],
    steps: [
      {
        id: 'add-tube',
        text: 'The board’s Program is loaded. Select the board to read it.\n\nAdd the **VFD tube**. Wire its first filament Pin **F** to **GND**, the grid **G** to **D9**, and the anodes **a**–**g** to **D2**–**D8**.',
        add: ['tube'],
        check: [
          exists('needs-tube', 'vfd-tube'),
          sameNet('tube-not-wired', pin('vfd-tube', 'f1'), U('GND')),
          sameNet('tube-not-wired', pin('vfd-tube', 'grid'), U('D9')),
          ...['a', 'b', 'c', 'd', 'e', 'f', 'g'].map((s, i) =>
            sameNet('tube-not-wired', pin('vfd-tube', s), U(`D${i + 2}`)),
          ),
        ],
      },
      {
        id: 'add-filament',
        text: 'The filament needs about 1 V. Add an **82 Ω resistor** from the board’s **5V** to the other filament Pin **F**: it drops the rest. Straight on 5 V the thin filament would burn out.',
        add: ['rfil'],
        play: [{ set: ['rfil', 'resistance', 82] }],
        check: [series('filament-not-wired', ['resistor'], U('5V'), pin('vfd-tube', 'f2'))],
      },
      {
        id: 'run-it',
        text: 'Press **Run**: the tube shows 0, then counts up each second.',
        tip: 'Press **Run** and watch the tube.',
        check: [screenShows('tube-dark', '0', 'vfd-tube')],
        play: [{ run: 0.4 }],
      },
    ],
    hints: {
      'needs-tube': 'Drag the **VFD tube** from the **Parts** drawer.',
      'tube-not-wired':
        'Wire **F** to **GND**, **G** to **D9**, and **a**–**g** to **D2**–**D8** in order.',
      'filament-not-wired':
        'Put an **82 Ω resistor** between the board’s **5V** and the tube’s second **F** Pin.',
      'tube-dark': 'Nothing glows. Is the filament warm? Check the 82 Ω resistor to **5V**.',
    },
    deeper: {
      'how-it-glows':
        'A VFD is a tiny vacuum tube. The grid is a fine mesh: held above the filament, it lets electrons through to the anodes; held below, it blocks them all. Multiplexing many digits switches their grids in turn.',
    },
  },
  {
    id: 'taxi-sign',
    topic,
    title: 'Taxi sign letter',
    summary:
      'A 7-segment display can’t write most letters. A 16-segment one can: light the first letter of TAXI with four segments and their resistors.',
    complete:
      'A T glows. Each of the 16 segments (and the point) is its own LED, so with enough of them lit, the display writes any capital letter.',
    supply: { def: 'battery', settings: { voltage: 5 } },
    parts: [
      part('letter', 'sixteen-segment', { a1: 'a1', a2: 'a2', i: 'i', l: 'l', com: '-' }),
      ...(['a1', 'a2', 'i', 'l'] as const).map((s) => res(`r${s}`, '+', s, 330)),
    ],
    steps: [
      {
        id: 'add-display',
        text: 'Add the **16-segment display**. Wire its common cathode **COM** to the **−** rail.',
        add: ['letter'],
        check: [
          exists('needs-display', 'sixteen-segment'),
          sameNet('com-not-grounded', pin('sixteen-segment', 'com'), MINUS),
        ],
      },
      {
        id: 'add-resistors',
        text: 'A T is the top bar, in two halves (**A1** and **A2**), and the middle upright, in two halves (**I** and **L**). Add a **330 Ω resistor** from the **+** rail to each of those four Pins.',
        add: ['ra1', 'ra2', 'ri', 'rl'],
        play: (['ra1', 'ra2', 'ri', 'rl'] as const).map((r) => ({
          set: [r, 'resistance', 330] as const,
        })),
        check: [
          exists('needs-resistors', 'resistor', 4),
          ...(['a1', 'a2', 'i', 'l'] as const).map((s) =>
            series('segment-not-wired', ['resistor'], PLUS, pin('sixteen-segment', s)),
          ),
        ],
      },
      {
        id: 'run-it',
        text: 'Press **Run**: a T glows. Which segments would an A need?',
        tip: 'Press **Run** and look at the display.',
        check: [
          current('letter-dark', 'sixteen-segment', { min: 0.004 }, { tooLow: 'letter-dark' }),
        ],
        play: [{ run: 0.1 }],
      },
    ],
    hints: {
      'needs-display': 'Drag the **16-segment display** from the **Parts** drawer.',
      'com-not-grounded': 'Wire **COM** to the **−** rail.',
      'needs-resistors': 'Add four **resistors**, one per segment.',
      'segment-not-wired':
        'Each of **A1**, **A2**, **I** and **L** needs a resistor from the **+** rail.',
      'letter-dark':
        'The T doesn’t light. Check the resistors go to **A1**, **A2**, **I** and **L**.',
    },
    deeper: {
      'sixteen-not-fourteen':
        'A 14-segment display has one top bar and one bottom bar. The 16-segment one splits both in two, so letters such as B and D look rounder.',
    },
  },
  {
    id: 'bench-meters',
    topic,
    title: 'Bench meters',
    summary:
      'Fit a test bench with meters: a moving-coil voltmeter across the supply, a digital meter for volts and amps, and a moving-coil ammeter in series with a load.',
    complete:
      'Every meter reads. The voltmeter takes a tiny current through its coil; the ammeters let the whole current through a shunt and read the small voltage across it. And the needles swing over and settle, while the digits update a few times a second.',
    parts: [
      part('volts', 'panel-voltmeter', { pos: '+', neg: '-' }),
      part('digital', 'panel-meter-digital', { vcc: '+', vsense: '+', gnd: '-', load: 'dl' }),
      part('amps', 'panel-ammeter', { pos: '+', neg: 'load' }),
      part('load', 'power-resistor-5w', { '1': 'load', '2': 'dl' }, { resistance: 27 }),
    ],
    steps: [
      {
        id: 'add-voltmeter',
        text: 'Add the **moving-coil panel voltmeter** across the battery: **+** to the **+** rail and **−** to the **−** rail. Press **Run** and watch the needle swing to 9 V, overshoot a little and settle.',
        add: ['volts'],
        play: [{ run: 1.5 }],
        check: [
          exists('needs-voltmeter', 'panel-voltmeter'),
          sameNet('voltmeter-not-across', pin('panel-voltmeter', 'pos'), PLUS),
          sameNet('voltmeter-not-across', pin('panel-voltmeter', 'neg'), MINUS),
          current('voltmeter-still', 'panel-voltmeter', { min: 0.0004 }),
        ],
      },
      {
        id: 'add-digital',
        text: 'Add the **digital panel meter**. Its electronics run from **VCC** to **GND**: wire them to the **+** and **−** rails. **V+** measures: wire it to **+** as well.',
        add: ['digital'],
        play: [{ run: 0.5 }],
        check: [
          exists('needs-digital', 'panel-meter-digital'),
          sameNet('digital-not-powered', pin('panel-meter-digital', 'vcc'), PLUS),
          sameNet('digital-not-powered', pin('panel-meter-digital', 'gnd'), MINUS),
          sameNet('digital-not-powered', pin('panel-meter-digital', 'vsense'), PLUS),
          screenShows('digital-blank', 'V', 'panel-meter-digital'),
        ],
      },
      {
        id: 'add-load',
        text: 'Now a load to measure: the **moving-coil panel ammeter** from the **+** rail, then a **27 Ω power resistor**, then into the digital meter’s **LOAD** Pin, whose shunt takes the current to **GND**. Press **Run**: both meters read about a third of an amp.',
        add: ['amps', 'load'],
        play: [{ set: ['load', 'resistance', 27] }, { run: 1.5 }],
        check: [
          exists('needs-ammeter', 'panel-ammeter'),
          sameNet('ammeter-not-in-series', pin('panel-ammeter', 'pos'), PLUS),
          series(
            'load-not-wired',
            ['power-resistor-5w'],
            pin('panel-ammeter', 'neg'),
            pin('panel-meter-digital', 'load'),
          ),
          current('ammeter-still', 'panel-ammeter', { min: 0.2 }),
        ],
      },
    ],
    hints: {
      'needs-voltmeter': 'Drag the **panel voltmeter** from the **Parts** drawer.',
      'voltmeter-not-across':
        'A voltmeter goes across what it measures: **+** to the **+** rail, **−** to the **−** rail.',
      'voltmeter-still': 'The needle doesn’t move. Press **Run**, and check its wires.',
      'needs-digital': 'Drag the **digital panel meter** from the **Parts** drawer.',
      'digital-not-powered':
        'Wire **VCC** and **V+** to the **+** rail, and **GND** to the **−** rail.',
      'digital-blank':
        'The digits are dark. Press **Run**: the meter needs at least 4 V on **VCC**.',
      'needs-ammeter': 'Drag the **panel ammeter** from the **Parts** drawer.',
      'ammeter-not-in-series':
        'An ammeter goes in series: the current flows in at its **+** from the **+** rail.',
      'load-not-wired':
        'The **27 Ω power resistor** goes from the ammeter’s **−** to the digital meter’s **LOAD**.',
      'ammeter-still': 'No current flows. Check the path: **+** rail, ammeter, resistor, **LOAD**.',
    },
    deeper: {
      'never-across':
        'Never put an ammeter straight across a supply. Its shunt is a tiny resistance, so a huge current would flow and burn it out.',
      'needle-lag':
        'A moving-coil needle is a coil on a spring, slowed by a damper so it doesn’t swing back and forth for long. It takes about a second to settle, so it shows a steady reading, not every flicker.',
    },
  },
  {
    id: 'round-watch-face',
    topic,
    title: 'Round watch face',
    summary:
      'Smartwatches have round screens. Wire the round GC9A01 TFT to the Pico-style board and show the time on it.',
    complete:
      'The watch shows the time. The panel is 240×240 pixels like a square one, but only the circle inside has glass: drawing in the corners does nothing you can see.',
    parts: [
      pico(WATCH_PY, { GP18: 'sck', GP19: 'mosi', GP17: 'cs', GP20: 'dc', GP21: 'res' }),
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
    programs: { pico: { python: WATCH_PY, c: WATCH_C } },
    steps: [
      {
        id: 'add-screen',
        text: 'The board has a **Python** Program loaded. Select the board to read it.\n\nAdd the **round GC9A01 TFT**. Power: **VCC** to **3V3**, **GND** to **GND**. SPI: **SCL** to **GP18** and **SDA** to **GP19**. Then **CS** to **GP17**, **DC** to **GP20** and **RST** to **GP21**.',
        add: ['tft'],
        check: [
          exists('needs-screen', 'tft-gc9a01'),
          sameNet('screen-not-powered', pin('tft-gc9a01', 'vcc'), P('3V3')),
          sameNet('screen-not-powered', pin('tft-gc9a01', 'gnd'), P('GND')),
          sameNet('screen-not-wired', pin('tft-gc9a01', 'sck'), P('GP18')),
          sameNet('screen-not-wired', pin('tft-gc9a01', 'mosi'), P('GP19')),
          sameNet('screen-not-wired', pin('tft-gc9a01', 'cs'), P('GP17')),
          sameNet('screen-not-wired', pin('tft-gc9a01', 'dc'), P('GP20')),
          sameNet('screen-not-wired', pin('tft-gc9a01', 'res'), P('GP21')),
        ],
      },
      {
        id: 'run-it',
        text: 'Press **Run**: the time appears. To try **C**, choose it for the board above the code.',
        tip: 'Press **Run** and look at the watch.',
        check: [screenShows('screen-blank', '10:09', 'tft-gc9a01')],
        play: [{ run: 0.5 }],
      },
    ],
    hints: {
      'needs-screen': 'Drag the **round TFT (GC9A01)** from the **Parts** drawer.',
      'screen-not-powered': 'Wire **VCC** to **3V3** and **GND** to **GND**.',
      'screen-not-wired':
        'Check the five signal wires: **SCL** to **GP18**, **SDA** to **GP19**, **CS** to **GP17**, **DC** to **GP20** and **RST** to **GP21**.',
      'screen-blank':
        'The screen stays dark. **SDA** is the SPI data in (MOSI), not I2C: it goes to **GP19**.',
    },
    deeper: {
      'sda-scl':
        'The board prints **SCL** and **SDA** on its Pins, but this is SPI, not I2C: SCL is the SPI clock and SDA the data in. Many cheap screen boards label them this way.',
    },
  },
  {
    id: 'name-badge-tft',
    topic,
    title: 'Colour name badge',
    summary:
      'Make a name badge for a conference with the 240×240 ST7789 TFT. It has no chip select Pin, so it needs one wire fewer.',
    complete:
      'Your badge shows your name. With no CS Pin, the TFT listens to every byte on the bus, so it must be the only SPI device there; it uses SPI mode 3 to tell the start of each byte.',
    parts: [
      pico(BADGE_PY, { GP18: 'sck', GP19: 'mosi', GP20: 'dc', GP21: 'res' }),
      part('tft', 'tft-st7789', {
        gnd: '-',
        vcc: 'v3',
        sck: 'sck',
        mosi: 'mosi',
        dc: 'dc',
        res: 'res',
      }),
    ],
    programs: { pico: { python: BADGE_PY, c: BADGE_C } },
    steps: [
      {
        id: 'add-screen',
        text: 'The board has a **Python** Program loaded. Select the board to read it, and put your own name in **NAME**.\n\nAdd the **ST7789 TFT**. **VCC** to **3V3**, **GND** to **GND**, **SCL** to **GP18**, **SDA** to **GP19**, **DC** to **GP20** and **RES** to **GP21**. Leave **BLK** unwired: it turns the backlight on by itself.',
        add: ['tft'],
        check: [
          exists('needs-screen', 'tft-st7789'),
          sameNet('screen-not-powered', pin('tft-st7789', 'vcc'), P('3V3')),
          sameNet('screen-not-powered', pin('tft-st7789', 'gnd'), P('GND')),
          sameNet('screen-not-wired', pin('tft-st7789', 'sck'), P('GP18')),
          sameNet('screen-not-wired', pin('tft-st7789', 'mosi'), P('GP19')),
          sameNet('screen-not-wired', pin('tft-st7789', 'dc'), P('GP20')),
          sameNet('screen-not-wired', pin('tft-st7789', 'res'), P('GP21')),
        ],
      },
      {
        id: 'run-it',
        text: 'Press **Run**: the badge says hello.',
        tip: 'Press **Run** and look at the badge.',
        check: [screenShows('screen-blank', 'Hello', 'tft-st7789')],
        play: [{ run: 0.5 }],
      },
    ],
    hints: {
      'needs-screen': 'Drag the **ST7789 TFT** from the **Parts** drawer.',
      'screen-not-powered': 'Wire **VCC** to **3V3** and **GND** to **GND**.',
      'screen-not-wired':
        'Check the four signal wires: **SCL** to **GP18**, **SDA** to **GP19**, **DC** to **GP20** and **RES** to **GP21**.',
      'screen-blank': 'Nothing shows. Check **SDA** is on **GP19** and **SCL** on **GP18**.',
    },
    deeper: {
      ips: 'This is an IPS panel: its colours stay true when you look from the side. IPS panels show colours inverted unless told not to, which the library does for you.',
    },
  },
  {
    id: 'printer-status-screen',
    topic,
    title: '3D printer status screen',
    summary:
      'Many 3D printers show their progress on a 128×64 ST7920 LCD. Wire one in its three-wire serial mode and show a print’s progress.',
    complete:
      'The printer’s progress grows. The ST7920 has a parallel mode too; holding **PSB** LOW picks serial mode, where **E** carries the clock, **R/W** the data and **RS** the chip select.',
    parts: [
      pico(PRINTER_PY, { GP18: 'e', GP19: 'rw', GP17: 'rs' }),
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
    programs: { pico: { python: PRINTER_PY, c: PRINTER_C } },
    steps: [
      {
        id: 'add-lcd',
        text: 'The board has a **Python** Program loaded. Select the board to read it.\n\nAdd the **ST7920 graphic LCD**. Power it from 5 V: **VSS** to **GND**, **VDD** to **VBUS**. The backlight: **BLA** to **VBUS** and **BLK** to **GND**. Then the serial wires: **E** to **GP18** (clock), **R/W** to **GP19** (data) and **RS** to **GP17** (chip select). Last, wire **PSB** to **GND**: left alone it is pulled HIGH, and the LCD waits for parallel data instead.',
        add: ['lcd'],
        check: [
          exists('needs-lcd', 'lcd-st7920'),
          sameNet('lcd-not-powered', pin('lcd-st7920', 'vss'), P('GND')),
          sameNet('lcd-not-powered', pin('lcd-st7920', 'vdd'), P('VBUS')),
          sameNet('no-backlight', pin('lcd-st7920', 'bla'), P('VBUS')),
          sameNet('no-backlight', pin('lcd-st7920', 'blk'), P('GND')),
          sameNet('lcd-not-wired', pin('lcd-st7920', 'e'), P('GP18')),
          sameNet('lcd-not-wired', pin('lcd-st7920', 'rw'), P('GP19')),
          sameNet('lcd-not-wired', pin('lcd-st7920', 'rs'), P('GP17')),
          sameNet('psb-not-low', pin('lcd-st7920', 'psb'), P('GND')),
        ],
      },
      {
        id: 'run-it',
        text: 'Press **Run**: the status screen shows the print’s progress.',
        tip: 'Press **Run** and look at the LCD.',
        check: [screenShows('lcd-blank', 'Printing', 'lcd-st7920')],
        play: [{ run: 0.6 }],
      },
    ],
    hints: {
      'needs-lcd': 'Drag the **ST7920 graphic LCD** from the **Parts** drawer.',
      'lcd-not-powered': 'Wire **VSS** to **GND** and **VDD** to **VBUS**.',
      'no-backlight': 'Wire **BLA** to **VBUS** and **BLK** to **GND**.',
      'lcd-not-wired': 'Wire **E** to **GP18**, **R/W** to **GP19** and **RS** to **GP17**.',
      'psb-not-low': 'Wire **PSB** to **GND** to choose serial mode.',
      'lcd-blank': 'Nothing shows. Is **PSB** on **GND**?',
    },
    deeper: {
      'serial-mode':
        'In serial mode every byte goes as a sync byte, then its two halves. It is slower than parallel, but needs three wires instead of eleven.',
    },
  },
  {
    id: 'shelf-lights',
    topic,
    title: 'APA102 shelf lights',
    summary:
      'Light a shelf with a short piece of APA102 strip. Unlike other addressable LEDs, these take a clock wire too, so the board can send their colours at any speed.',
    complete:
      'The shelf glows warm white. Each LED takes four bytes, brightness then blue, green and red, and passes the rest along the strip in time with the clock.',
    parts: [
      part('strip', 'apa102-strip', { gnd: '-', vcc: 'v5', sck: 'ci', mosi: 'di' }, { length: 4 }),
      pico(SHELF_PY, { GP18: 'ci', GP19: 'di' }),
    ],
    programs: { pico: { python: SHELF_PY, c: SHELF_C } },
    steps: [
      {
        id: 'add-strip',
        text: 'The board has a **Python** Program loaded. Select the board to read it.\n\nAdd the **APA102 LED strip** and set its **Number of LEDs** to **4**: a strip cuts between any two LEDs. Wire **5V** to **VBUS**, **GND** to **GND**, **CI** (clock) to **GP18** and **DI** (data) to **GP19**.',
        add: ['strip'],
        play: [{ set: ['strip', 'length', 4] }],
        check: [
          exists('needs-strip', 'apa102-strip'),
          sameNet('strip-not-powered', pin('apa102-strip', 'vcc'), P('VBUS')),
          sameNet('strip-not-powered', pin('apa102-strip', 'gnd'), P('GND')),
          sameNet('strip-not-wired', pin('apa102-strip', 'sck'), P('GP18')),
          sameNet('strip-not-wired', pin('apa102-strip', 'mosi'), P('GP19')),
        ],
      },
      {
        id: 'run-it',
        text: 'Press **Run**: all four LEDs glow warm white.',
        tip: 'Press **Run** and look at the strip.',
        check: [ledsLit('strip-dark', 'apa102-strip', 4)],
        play: [{ run: 0.3 }],
      },
    ],
    hints: {
      'needs-strip': 'Drag the **APA102 LED strip** from the **Parts** drawer.',
      'strip-not-powered': 'Wire **5V** to **VBUS** and **GND** to **GND**.',
      'strip-not-wired': 'Wire **CI** to **GP18** and **DI** to **GP19**.',
      'strip-dark':
        'The LEDs stay dark. Are **CI** and **DI** swapped? The clock must go to **GP18**.',
    },
    deeper: {
      'clock-wire':
        'WS2812-style LEDs have one data wire and need its timing exact to a fraction of a microsecond. The APA102’s separate clock tells it when each bit is ready, so slow boards and Python can drive it too.',
    },
  },
];
