/** Backfill Missions: #301 Screens and displays (ADR-0099). */
import { cap, part, pot, res } from '../../templates/specs/parts';
import type { PartSpec } from '../../templates/layout';
import { exists, fam, ledsLit, pin, sameNet, screenShows, type MissionSpec } from '../types';

const topic = 'screens-and-displays';

/** An Uno-style board on the battery, its 5 V Pin on `v5`, with these Pins too. */
const uno = (program: string, pins: Readonly<Record<string, string>>): PartSpec => ({
  ...part('board', 'microcontroller', { VIN: '+', GND: '-', '5V': 'v5', ...pins }),
  program,
});

/** An Uno-style board fed 5 V on its 5 V Pin from a USB supply, for the LED chains. */
const uno5 = (program: string, pins: Readonly<Record<string, string>>): PartSpec => ({
  ...part('board', 'microcontroller', { '5V': '+', GND: '-', ...pins }),
  program,
});

const LED_SUPPLY = { def: 'usb-supply' } as const;

const B = (id: string) => pin('microcontroller', id);

/** Checks that each of a screen's Pins is wired to a board Pin: `[screen pin, board pin]`. */
const wired = (
  reason: string,
  screen: Parameters<typeof pin>[0],
  pairs: readonly (readonly [string, string])[],
) => pairs.map(([s, b]) => sameNet(reason, pin(screen, s), B(b)));

/** The data resistor, the capacitor and the LED chain itself, as in the Templates. */
const chain = (id: string, def: string, settings = {}): PartSpec[] => [
  res(`${id}-data`, 'data', `${id}-din`, 330),
  cap(`${id}-cap`, '+', '-', 1000e-6),
  part(id, def, { din: `${id}-din`, vcc: '+', gnd: '-' }, settings),
];

/** What the Step that adds a chain sets, so the Ghost hints match the build. */
const chainPlay = (id: string) =>
  [
    { set: [`${id}-data`, 'resistance', 330] },
    { set: [`${id}-cap`, 'capacitance', 1000e-6] },
  ] as const;

const OLED_32 = `#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

// The small 128x32 OLED.
Adafruit_SSD1306 display(128, 32, &Wire, -1);

void setup() {
  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);
}

void loop() {
  display.clearDisplay();
  display.setTextSize(2);
  display.setTextColor(SSD1306_WHITE);
  display.setCursor(0, 0);
  display.print(analogRead(A0));
  display.drawRect(0, 24, 128, 8, SSD1306_WHITE);
  display.fillRect(0, 24, analogRead(A0) / 8, 8, SSD1306_WHITE);
  display.display();
  delay(100);
}
`;

const SH1106 = `#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SH110X.h>

// The 1.3" OLED has an SH1106 controller: use its own library.
Adafruit_SH1106G display(128, 64, &Wire, -1);

void setup() {
  display.begin(0x3C, true);
  display.clearDisplay();
  display.drawRect(0, 0, 128, 64, SH110X_WHITE);
  display.drawCircle(64, 32, 20, SH110X_WHITE);
  display.setTextColor(SH110X_WHITE);
  display.setCursor(40, 28);
  display.print("SH1106");
  display.display();
}

void loop() {}
`;

const OLED_SPI = `#include <SPI.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

// The 7-pin OLED on hardware SPI: DC on 9, RES on 8, CS on 10.
Adafruit_SSD1306 display(128, 64, &SPI, 9, 8, 10);
int x = 0;

void setup() {
  display.begin(SSD1306_SWITCHCAPVCC);
}

void loop() {
  display.clearDisplay();
  display.fillCircle(x, 32, 8, SSD1306_WHITE);
  display.display();
  x = (x + 4) % 128;
  delay(30);
}
`;

const NOKIA = `#include <SPI.h>
#include <Adafruit_GFX.h>
#include <Adafruit_PCD8544.h>

// The Nokia 5110 screen: DC on 5, CS on 4, RST on 3. It runs at 3.3 V.
Adafruit_PCD8544 display(5, 4, 3);

void setup() {
  display.begin();
  display.setContrast(60);
  display.clearDisplay();
  display.setTextColor(BLACK);
  display.setCursor(0, 0);
  display.println("Nokia 5110");
  display.drawLine(0, 12, 83, 12, BLACK);
  display.display();
}

void loop() {}
`;

const ST7735 = `#include <SPI.h>
#include <Adafruit_GFX.h>
#include <Adafruit_ST7735.h>

// The 1.8" colour TFT: CS on 10, DC on 9, RST on 8.
Adafruit_ST7735 tft(10, 9, 8);

void setup() {
  tft.initR(INITR_BLACKTAB);
  tft.fillScreen(ST77XX_BLACK);
  tft.fillRect(0, 0, 128, 40, ST77XX_RED);
  tft.fillRect(0, 40, 128, 40, ST77XX_GREEN);
  tft.fillRect(0, 80, 128, 40, ST77XX_BLUE);
  tft.setTextColor(ST77XX_WHITE);
  tft.setCursor(4, 130);
  tft.print("Red, green, blue");
}

void loop() {}
`;

const TM1637 = `#include <TM1637Display.h>

// A 4-digit clock display: CLK on 2, DIO on 3 (any two pins).
TM1637Display display(2, 3);

void setup() {
  display.setBrightness(5);
}

void loop() {
  int seconds = millis() / 1000;
  int clock = (seconds / 60) * 100 + seconds % 60;
  display.showNumberDecEx(clock, 0b01000000, true);
  delay(200);
}
`;

const HT16K33 = `#include <Wire.h>
#include <Adafruit_LEDBackpack.h>

// Four 14-segment characters on an I2C backpack at 0x70.
Adafruit_AlphaNum4 alpha;

void setup() {
  alpha.begin(0x70);
  alpha.writeDigitAscii(0, 'C');
  alpha.writeDigitAscii(1, 'O');
  alpha.writeDigitAscii(2, 'O');
  alpha.writeDigitAscii(3, 'L');
  alpha.writeDisplay();
}

void loop() {}
`;

const RING_16 = `#include <FastLED.h>

// A ring of 16 LEDs with FastLED: a rainbow that turns.
CRGB leds[16];
int hue = 0;

void setup() {
  FastLED.addLeds<WS2812B, 6, GRB>(leds, 16);
  FastLED.setBrightness(40);
}

void loop() {
  fill_rainbow(leds, 16, hue, 16);
  FastLED.show();
  hue = (hue + 4) % 256;
  delay(30);
}
`;

const STRIP = `#include <Adafruit_NeoPixel.h>

// A strip of 8 LEDs: a bar that grows with the knob on A0.
Adafruit_NeoPixel strip(8, 6, NEO_GRB + NEO_KHZ800);

void setup() {
  strip.begin();
  strip.setBrightness(50);
}

void loop() {
  int lit = map(analogRead(A0), 0, 1023, 0, 8);
  strip.clear();
  for (int i = 0; i < lit; i++) strip.setPixelColor(i, strip.Color(0, 200, 60));
  strip.show();
  delay(50);
}
`;

const MATRIX = `#include <Adafruit_NeoPixel.h>

// An 8x8 grid of addressable LEDs, wired as a snake (serpentine).
Adafruit_NeoPixel grid(64, 6, NEO_GRB + NEO_KHZ800);

int at(int x, int y) {
  return y % 2 == 0 ? y * 8 + x : y * 8 + 7 - x;
}

void setup() {
  grid.begin();
  grid.setBrightness(20);
  for (int i = 0; i < 8; i++) {
    grid.setPixelColor(at(i, i), grid.Color(255, 0, 0));
    grid.setPixelColor(at(7 - i, i), grid.Color(0, 0, 255));
  }
  grid.show();
}

void loop() {}
`;
export const SCREENS: MissionSpec[] = [
  {
    id: 'knob-meter-on-a-small-oled',
    topic,
    title: 'Knob meter on a small OLED',
    summary:
      'A knob sets a number from 0 to 1023. Show it on a slim OLED that is only 32 dots tall, with a bar that fills to match.',
    complete:
      'The little screen follows the knob. Any OLED on this wiring would work: they all share four wires, power, ground, SCL and SDA, and the Program picks the screen size.',
    parts: [
      uno(OLED_32, { A4: 'sda', A5: 'scl', A0: 'knob' }),
      pot('knob', 'v5', 'knob', '-'),
      part('oled', 'oled-128x32', { gnd: '-', vcc: 'v5', sda: 'sda', scl: 'scl' }),
    ],
    steps: [
      {
        id: 'add-oled',
        text: 'The board has a **C** Program, and a knob is already wired to **A0**. Select the board to read the Program.\n\nAdd a **128×32 OLED**. Any small OLED from the **Parts** drawer will do, but use this one. Wire **GND** to **GND**, **VCC** to **5V**, **SDA** to **A4** and **SCL** to **A5**.',
        add: ['oled'],
        check: [
          exists('needs-oled', fam('i2c-oleds')),
          ...wired('oled-not-wired', fam('i2c-oleds'), [
            ['gnd', 'GND'],
            ['vcc', '5V'],
            ['sda', 'A4'],
            ['scl', 'A5'],
          ]),
        ],
      },
      {
        id: 'turn-it',
        text: 'Press **Run**. The number and the bar follow the knob. Turn the knob right up: the bar fills the screen.',
        tip: 'Press **Run**, then turn the knob up.',
        check: [screenShows('oled-blank', undefined, 'oled-128x32')],
        play: [{ run: 0.3 }, { set: ['knob', 'wiper', 0.95] }, { run: 0.3 }],
      },
    ],
    hints: {
      'needs-oled': 'Drag a **128×32 OLED** from the **Parts** drawer.',
      'oled-not-wired':
        'The OLED needs four wires: **GND** to **GND**, **VCC** to **5V**, **SDA** to **A4** and **SCL** to **A5**.',
      'oled-blank':
        'The screen shows nothing yet. Check that **SDA** and **SCL** are not swapped, then press **Run**.',
    },
    deeper: {
      sizes:
        'The 128×32 OLED has 128 dots across and 32 down: half the height of the common 128×64 one. It uses the same chip and the same four wires. Only the Program changes: it says 32 instead of 64.',
    },
  },
  {
    id: 'frame-on-the-big-oled',
    topic,
    title: 'A frame on the big OLED',
    summary:
      'The 1.3 inch OLED looks like the small ones, but it has a different chip inside. Wire it up and draw a frame, a circle and a label.',
    complete:
      'The picture sits in the middle. The screen has an SH1106 chip, so the Program uses the SH1106 library. The older library would draw the same picture a little off to one side.',
    parts: [
      uno(SH1106, { A4: 'sda', A5: 'scl' }),
      part('oled', 'oled-sh1106', { gnd: '-', vcc: 'v5', sda: 'sda', scl: 'scl' }),
    ],
    steps: [
      {
        id: 'add-oled',
        text: 'The board has a **C** Program that draws a frame and a circle. Select the board to read it.\n\nAdd the **1.3" OLED (SH1106)**. Wire **GND** to **GND**, **VCC** to **5V**, **SDA** to **A4** and **SCL** to **A5**.',
        add: ['oled'],
        check: [
          exists('needs-oled', 'oled-sh1106'),
          ...wired('oled-not-wired', 'oled-sh1106', [
            ['gnd', 'GND'],
            ['vcc', '5V'],
            ['sda', 'A4'],
            ['scl', 'A5'],
          ]),
        ],
      },
      {
        id: 'run-it',
        text: 'Press **Run**. The frame fits the screen, with the circle and the word **SH1106** in the middle.',
        tip: 'Press **Run** and watch the OLED.',
        check: [screenShows('oled-blank', undefined, 'oled-sh1106')],
        play: [{ run: 0.3 }],
      },
    ],
    hints: {
      'needs-oled': 'Drag a **1.3" OLED (SH1106)** from the **Parts** drawer.',
      'oled-not-wired':
        'The OLED needs four wires: **GND** to **GND**, **VCC** to **5V**, **SDA** to **A4** and **SCL** to **A5**.',
      'oled-blank':
        'The screen shows no label yet. Check that **SDA** and **SCL** are not swapped, then press **Run**.',
    },
    deeper: {
      chips:
        'The SSD1306 chip has 128 columns of memory. The SH1106 has 132, and the screen shows the middle 128. A Program for the wrong chip starts two columns too early, so the picture shifts. That is why the Program names its chip.',
    },
  },
  {
    id: 'ball-on-an-spi-oled',
    topic,
    title: 'A ball on the SPI OLED',
    summary:
      'This OLED has seven pins, not four. Wire it to the board’s SPI Pins and roll a ball across the screen.',
    complete:
      'The ball rolls. SPI uses a clock wire and a data wire, plus three more: one to choose the screen, one to say “this is a command or a dot”, and one to reset it. It is faster than I2C, but needs more wires.',
    parts: [
      uno(OLED_SPI, { D13: 'sck', D11: 'mosi', D10: 'cs', D9: 'dc', D8: 'res' }),
      part('oled', 'oled-spi', {
        gnd: '-',
        vcc: 'v5',
        sck: 'sck',
        mosi: 'mosi',
        cs: 'cs',
        dc: 'dc',
        res: 'res',
      }),
    ],
    steps: [
      {
        id: 'add-power',
        text: 'The board has a **C** Program that rolls a ball. Select the board to read it.\n\nAdd the **7-pin OLED (SPI)**. Wire **GND** to **GND** and **VCC** to **5V**. Then the five signal wires. **SCK** (the clock) goes to **D13** and **MOSI** (the data) to **D11**. **CS** goes to **D10**, **DC** to **D9** and **RES** to **D8**.',
        add: ['oled'],
        check: [
          exists('needs-oled', 'oled-spi'),
          ...wired('oled-not-powered', 'oled-spi', [
            ['gnd', 'GND'],
            ['vcc', '5V'],
          ]),
          ...wired('oled-not-wired', 'oled-spi', [
            ['sck', 'D13'],
            ['mosi', 'D11'],
            ['cs', 'D10'],
            ['dc', 'D9'],
            ['res', 'D8'],
          ]),
        ],
      },
      {
        id: 'run-it',
        text: 'Press **Run**. The ball rolls across the screen.',
        tip: 'Press **Run** and watch the OLED.',
        check: [screenShows('oled-blank', undefined, 'oled-spi')],
        play: [{ run: 0.3 }],
      },
    ],
    hints: {
      'needs-oled': 'Drag a **7-pin OLED (SPI)** from the **Parts** drawer.',
      'oled-not-powered': 'The OLED needs **GND** on **GND** and **VCC** on **5V**.',
      'oled-not-wired':
        'Check the five signal wires: **SCK** to **D13**, **MOSI** to **D11**, **CS** to **D10**, **DC** to **D9** and **RES** to **D8**.',
      'oled-blank':
        'The screen shows nothing yet. Check that **SCK** and **MOSI** are not swapped, then press **Run**.',
    },
    deeper: {
      spi: 'On SPI the board, the master, sends bits down MOSI, and one pulse on SCK says “read one now”. Chip select, CS, goes low to wake only this screen, so several parts can share SCK and MOSI.',
    },
  },
  {
    id: 'a-phone-screen-from-the-nineties',
    topic,
    title: 'A phone screen from the nineties',
    summary:
      'The Nokia 5110 screen is tiny, grey and very cheap. It runs at 3.3 V, so power it from the board’s 3.3 V Pin and show a title.',
    complete:
      'The old phone screen works. It has 84 dots across and 48 down, and only runs at 3.3 V. Its backlight Pin is an LED, so it shares the same 3.3 V.',
    parts: [
      uno(NOKIA, { '3V3': 'v3', D13: 'sck', D11: 'mosi', D4: 'cs', D5: 'dc', D3: 'res' }),
      part('lcd', 'nokia-5110', {
        gnd: '-',
        vcc: 'v3',
        light: 'v3',
        sck: 'sck',
        mosi: 'mosi',
        cs: 'cs',
        dc: 'dc',
        res: 'res',
      }),
    ],
    steps: [
      {
        id: 'add-power',
        text: 'The board has a **C** Program that writes a title. Select the board to read it.\n\nAdd the **Nokia 5110** screen. Wire **GND** to **GND**. Wire **VCC** and **LIGHT** to the board’s **3V3** Pin, not **5V**. Then the five signal wires. **SCK** goes to **D13** and **MOSI** to **D11**. **CS** goes to **D4**, **DC** to **D5** and **RES** to **D3**.',
        add: ['lcd'],
        check: [
          exists('needs-screen', 'nokia-5110'),
          ...wired('screen-not-powered', 'nokia-5110', [
            ['gnd', 'GND'],
            ['vcc', '3V3'],
            ['light', '3V3'],
          ]),
          ...wired('screen-not-wired', 'nokia-5110', [
            ['sck', 'D13'],
            ['mosi', 'D11'],
            ['cs', 'D4'],
            ['dc', 'D5'],
            ['res', 'D3'],
          ]),
        ],
      },
      {
        id: 'run-it',
        text: 'Press **Run**. The title appears, with a line under it.',
        tip: 'Press **Run** and watch the screen.',
        check: [screenShows('screen-blank', 'Nokia', 'nokia-5110')],
        play: [{ run: 0.3 }],
      },
    ],
    hints: {
      'needs-screen': 'Drag a **Nokia 5110** screen from the **Parts** drawer.',
      'screen-not-powered':
        'The screen needs **GND** on **GND**, and **VCC** and **LIGHT** both on **3V3**.',
      'screen-not-wired':
        'Check the five signal wires: **SCK** to **D13**, **MOSI** to **D11**, **CS** to **D4**, **DC** to **D5** and **RES** to **D3**.',
      'screen-blank':
        'The screen shows no title yet. It needs **3V3**, not **5V**, so check its power wires. Then press **Run**.',
    },
    deeper: {
      voltage:
        'The 5110 chip is made for 3.3 V. At 5 V it can be damaged. This board gives 5 V on its signal Pins too, which real builders fix with resistors that cut the signal down. The simulator is kinder than the real thing.',
    },
  },
  {
    id: 'colour-bars-on-a-small-tft',
    topic,
    title: 'Colour bars on a small TFT',
    summary: 'The 1.8 inch TFT shows colour. Wire it up and draw three bars: red, green and blue.',
    complete:
      'Three bars of colour. Every dot gets 16 bits: five for red, six for green and five for blue. Any small TFT on this wiring does the same job, and only the Program’s library changes.',
    parts: [
      uno(ST7735, { D13: 'sck', D11: 'mosi', D10: 'cs', D9: 'dc', D8: 'res' }),
      part('tft', 'tft-st7735', {
        gnd: '-',
        vcc: 'v5',
        led: 'v5',
        sck: 'sck',
        mosi: 'mosi',
        cs: 'cs',
        dc: 'dc',
        res: 'res',
      }),
    ],
    steps: [
      {
        id: 'add-power',
        text: 'The board has a **C** Program that draws the bars. Select the board to read it.\n\nAdd the **1.8" TFT**. Any TFT from the **Parts** drawer shares these Pins, but use this one. Wire **GND** to **GND**. Wire **VCC** and **LED** (the backlight) to **5V**. Then the five signal wires. **SCK** goes to **D13** and **MOSI** to **D11**. **CS** goes to **D10**, **DC** to **D9** and **RESET** to **D8**.',
        add: ['tft'],
        check: [
          exists('needs-tft', fam('tft-screens')),
          ...wired('tft-not-powered', fam('tft-screens'), [
            ['gnd', 'GND'],
            ['vcc', '5V'],
            ['led', '5V'],
          ]),
          ...wired('tft-not-wired', fam('tft-screens'), [
            ['sck', 'D13'],
            ['mosi', 'D11'],
            ['cs', 'D10'],
            ['dc', 'D9'],
            ['res', 'D8'],
          ]),
        ],
      },
      {
        id: 'run-it',
        text: 'Press **Run**. Three bars of colour appear: red, green and blue.',
        tip: 'Press **Run** and watch the TFT.',
        check: [screenShows('tft-blank', 'Red', 'tft-st7735')],
        play: [{ run: 0.5 }],
      },
    ],
    hints: {
      'needs-tft': 'Drag a **1.8" TFT** from the **Parts** drawer.',
      'tft-not-powered':
        'The TFT needs **GND** on **GND**, and **VCC** and **LED** both on **5V**.',
      'tft-not-wired':
        'Check the five signal wires: **SCK** to **D13**, **MOSI** to **D11**, **CS** to **D10**, **DC** to **D9** and **RESET** to **D8**.',
      'tft-blank':
        'The screen shows no bars yet. Check that **SCK** and **MOSI** are not swapped, then press **Run**.',
    },
    deeper: {
      rgb565:
        'A colour dot is 16 bits: 5 for red, 6 for green and 5 for blue. Green gets the extra bit because our eyes are best at telling greens apart. That gives 65 536 colours.',
    },
  },
  {
    id: 'a-four-digit-stopwatch',
    topic,
    title: 'A four-digit stopwatch',
    summary:
      'Count minutes and seconds on a four-digit display, with its colon in the middle. It has only two signal wires.',
    complete:
      'The stopwatch counts. The two wires look like I2C, but they are not: the TM1637 chip has its own simple signal, so any two Pins on the board will do.',
    parts: [
      uno(TM1637, { D2: 'clk', D3: 'dio' }),
      part('digits', 'tm1637-display', { gnd: '-', vcc: 'v5', clk: 'clk', dio: 'dio' }),
    ],
    steps: [
      {
        id: 'add-display',
        text: 'The board has a **C** Program that counts the seconds since it started. Select the board to read it.\n\nAdd the **TM1637 4-digit display**. Wire **GND** to **GND**, **VCC** to **5V**, **CLK** to **D2** and **DIO** to **D3**.',
        add: ['digits'],
        check: [
          exists('needs-display', 'tm1637-display'),
          ...wired('display-not-wired', 'tm1637-display', [
            ['gnd', 'GND'],
            ['vcc', '5V'],
            ['clk', 'D2'],
            ['dio', 'D3'],
          ]),
        ],
      },
      {
        id: 'run-it',
        text: 'Press **Run**. The digits count up, with a colon between the minutes and the seconds.',
        tip: 'Press **Run** and watch the digits.',
        check: [screenShows('display-dark', undefined, 'tm1637-display')],
        play: [{ run: 1.5 }],
      },
    ],
    hints: {
      'needs-display': 'Drag a **TM1637 4-digit display** from the **Parts** drawer.',
      'display-not-wired':
        'The display needs four wires: **GND** to **GND**, **VCC** to **5V**, **CLK** to **D2** and **DIO** to **D3**.',
      'display-dark':
        'The display is dark. Check that **CLK** and **DIO** are not swapped, then press **Run**.',
    },
    deeper: {
      segments:
        'Each digit is seven segments, plus a dot. The chip keeps all the segments lit for you, one digit at a time, very fast. The board only sends a number now and then. The colon is just one more segment, switched on by a bit in the number.',
    },
  },
  {
    id: 'letters-on-a-segment-display',
    topic,
    title: 'Letters on a segment display',
    summary:
      'Seven segments can only draw a few letters. A 14-segment display can spell real words. Make it say COOL.',
    complete:
      'The display spells COOL. Fourteen segments per character is enough for the whole alphabet, and a small chip on the back, the HT16K33, takes the letters over I2C.',
    parts: [
      uno(HT16K33, { A4: 'sda', A5: 'scl' }),
      part('letters', 'ht16k33-alphanumeric', { gnd: '-', vcc: 'v5', sda: 'sda', scl: 'scl' }),
    ],
    steps: [
      {
        id: 'add-display',
        text: 'The board has a **C** Program that writes four letters. Select the board to read it.\n\nAdd the **14-segment display**. Wire **GND** to **GND**, **VCC** to **5V**, **SDA** to **A4** and **SCL** to **A5**.',
        add: ['letters'],
        check: [
          exists('needs-display', 'ht16k33-alphanumeric'),
          ...wired('display-not-wired', 'ht16k33-alphanumeric', [
            ['gnd', 'GND'],
            ['vcc', '5V'],
            ['sda', 'A4'],
            ['scl', 'A5'],
          ]),
        ],
      },
      {
        id: 'run-it',
        text: 'Press **Run**. The display spells **COOL**. Change a letter in the Program and run it again.',
        tip: 'Press **Run** and read the display.',
        check: [screenShows('display-dark', undefined, 'ht16k33-alphanumeric')],
        play: [{ run: 0.3 }],
      },
    ],
    hints: {
      'needs-display': 'Drag a **14-segment display** from the **Parts** drawer.',
      'display-not-wired':
        'The display needs four wires: **GND** to **GND**, **VCC** to **5V**, **SDA** to **A4** and **SCL** to **A5**.',
      'display-dark':
        'The display is dark. Check that **SDA** and **SCL** are not swapped. The Program looks for it at address 0x70, so leave its **Address** Setting alone.',
    },
    deeper: {
      address:
        'On I2C each part has an address, like a house number. This display starts at 0x70, and its solder pads can move it up to 0x77. The Program has to ask for the right number, or nobody answers.',
    },
  },
  {
    id: 'rainbow-on-a-sixteen-led-ring',
    topic,
    title: 'Rainbow on a 16-LED ring',
    summary:
      'Turn a ring of 16 addressable LEDs into a rainbow that spins. One data wire sets the colour of every LED.',
    complete:
      'The rainbow turns. Each LED passes the data on to the next, so one wire reaches all sixteen. Any addressable LED part works the same: only the number of LEDs changes.',
    supply: LED_SUPPLY,
    parts: [uno5(RING_16, { D6: 'data' }), ...chain('ring', 'led-ring-16')],
    steps: [
      {
        id: 'add-ring',
        text: 'A USB supply feeds 5 V to the red rail, and the board takes its power from there. The board has a **C** Program that makes a rainbow. Select the board to read it.\n\nAdd the **16-LED ring**, with a **330 Ω resistor** from **D6** to its **DIN**. Add a **1000 µF capacitor** across the rails. Wire the ring’s **VCC** to **+** and **GND** to **−**.',
        add: ['ring-data', 'ring-cap', 'ring'],
        play: chainPlay('ring'),
        check: [
          exists('needs-ring', fam('addressable-leds')),
          sameNet('ring-not-powered', pin(fam('addressable-leds'), 'vcc'), { supply: '+' }),
          sameNet('ring-not-powered', pin(fam('addressable-leds'), 'gnd'), { supply: '-' }),
          exists('needs-capacitor', 'capacitor'),
        ],
      },
      {
        id: 'run-it',
        text: 'Press **Run**. All sixteen LEDs light, in every colour of the rainbow, and the colours turn round the ring.',
        tip: 'Press **Run** and watch the ring.',
        check: [ledsLit('ring-dark', 'led-ring-16', 16)],
        play: [{ run: 0.3 }],
      },
    ],
    hints: {
      'needs-ring': 'Drag a **16-LED ring** from the **Parts** drawer.',
      'ring-not-powered':
        'The ring needs **VCC** on the red **+** rail and **GND** on the blue **−** rail.',
      'needs-capacitor':
        'Add a **1000 µF capacitor** across the rails: **+** to **+**, **−** to **−**.',
      'ring-dark':
        'The ring stays dark. Check the **330 Ω resistor** goes from **D6** to **DIN**, not to **DOUT**. Then press **Run**.',
    },
    deeper: {
      hue: 'The Program picks a colour for each LED by its hue, a number from 0 to 255 that goes round the colour wheel. LED 0 gets the start number and each next LED gets 16 more. Each time round, the start number moves on a little, and the rainbow turns.',
    },
  },
  {
    id: 'a-bar-that-follows-a-knob',
    topic,
    title: 'A bar that follows a knob',
    summary:
      'A strip of 8 addressable LEDs makes a bar graph. The further you turn the knob, the more LEDs light.',
    complete:
      'The bar follows the knob. The strip is a long chain of LEDs on one data wire. Longer strips work the same way, but they need much more current from the supply.',
    supply: LED_SUPPLY,
    parts: [
      uno5(STRIP, { D6: 'data', A0: 'knob' }),
      pot('knob', '+', 'knob', '-'),
      ...chain('strip', 'led-strip'),
    ],
    steps: [
      {
        id: 'add-strip',
        text: 'A USB supply feeds 5 V to the red rail, and a knob is already wired to **A0**. The board has a **C** Program that lights a bar. Select the board to read it.\n\nAdd the **LED strip**, with a **330 Ω resistor** from **D6** to its **DIN**. Add a **1000 µF capacitor** across the rails. Wire the strip’s **VCC** to **+** and **GND** to **−**.',
        add: ['strip-data', 'strip-cap', 'strip'],
        play: chainPlay('strip'),
        check: [
          exists('needs-strip', fam('addressable-leds')),
          sameNet('strip-not-powered', pin(fam('addressable-leds'), 'vcc'), { supply: '+' }),
          sameNet('strip-not-powered', pin(fam('addressable-leds'), 'gnd'), { supply: '-' }),
          exists('needs-capacitor', 'capacitor'),
        ],
      },
      {
        id: 'turn-it',
        text: 'Press **Run**. With the knob in the middle, about half the LEDs light in a green bar. Turn the knob up and down: the bar grows and shrinks.',
        tip: 'Press **Run**, then turn the knob.',
        check: [ledsLit('strip-dark', 'led-strip', 3)],
        play: [{ run: 0.5 }],
      },
    ],
    hints: {
      'needs-strip': 'Drag an **LED strip** from the **Parts** drawer.',
      'strip-not-powered':
        'The strip needs **VCC** on the red **+** rail and **GND** on the blue **−** rail.',
      'needs-capacitor':
        'Add a **1000 µF capacitor** across the rails: **+** to **+**, **−** to **−**.',
      'strip-dark':
        'Too few LEDs are lit. Check the knob’s middle pin goes to **A0**. Check the **330 Ω resistor** goes from **D6** to **DIN**, not to **DOUT**.',
    },
    deeper: {
      current:
        'Each LED can take about 60 mA at full white. Eight LEDs could take nearly half an amp, and a 60-LED strip could take 3.6 A. The Program sets a low brightness, and long strips need their own power supply, not the board.',
    },
  },
  {
    id: 'a-cross-on-an-led-grid',
    topic,
    title: 'A cross on an LED grid',
    summary:
      'An 8×8 grid has 64 addressable LEDs. Draw a red and a blue diagonal that make a cross.',
    complete:
      'The cross is drawn. The 64 LEDs sit in one long chain that snakes back and forth, so every other row runs backwards. A small function in the Program turns an x and y into the LED’s place in the chain.',
    supply: LED_SUPPLY,
    parts: [uno5(MATRIX, { D6: 'data' }), ...chain('grid', 'led-matrix-8x8')],
    steps: [
      {
        id: 'add-grid',
        text: 'A USB supply feeds 5 V to the red rail. The board has a **C** Program that draws two diagonals. Select the board to read it.\n\nAdd the **8×8 LED grid**, with a **330 Ω resistor** from **D6** to its **DIN**. Add a **1000 µF capacitor** across the rails. Wire the grid’s **VCC** to **+** and **GND** to **−**.',
        add: ['grid-data', 'grid-cap', 'grid'],
        play: chainPlay('grid'),
        check: [
          exists('needs-grid', fam('addressable-leds')),
          sameNet('grid-not-powered', pin(fam('addressable-leds'), 'vcc'), { supply: '+' }),
          sameNet('grid-not-powered', pin(fam('addressable-leds'), 'gnd'), { supply: '-' }),
          exists('needs-capacitor', 'capacitor'),
        ],
      },
      {
        id: 'run-it',
        text: 'Press **Run**. A red diagonal and a blue diagonal cross in the middle. Sixteen LEDs are lit.',
        tip: 'Press **Run** and watch the grid.',
        check: [ledsLit('grid-dark', 'led-matrix-8x8', 15)],
        play: [{ run: 0.3 }],
      },
    ],
    hints: {
      'needs-grid': 'Drag an **8×8 LED grid** from the **Parts** drawer.',
      'grid-not-powered':
        'The grid needs **VCC** on the red **+** rail and **GND** on the blue **−** rail.',
      'needs-capacitor':
        'Add a **1000 µF capacitor** across the rails: **+** to **+**, **−** to **−**.',
      'grid-dark':
        'The grid is dark. Check the **330 Ω resistor** goes from **D6** to **DIN**, not to **DOUT**. Then press **Run**.',
    },
    deeper: {
      snake:
        'Wiring the chain as a snake saves long wires: the end of one row sits right next to the start of the next. The cost is in the Program. On odd rows the LED number goes from right to left, so the function counts back from the row’s end.',
    },
  },
];
