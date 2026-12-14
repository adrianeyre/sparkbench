/**
 * New Lessons: Screens and displays (#253). Each Circuit is one of the topic's
 * Template builds (or two of its parts together), so what a Lesson explains is
 * what the Templates and Missions use: character LCDs, I2C addresses, RGB565
 * colour, and addressable LEDs and power. Pixels and frame buffers, and drawing
 * in Python, are hand-written Lessons.
 */
import { cap, part, res } from '../templates/specs/parts';
import { LCD_I2C_HELLO, RING_12 } from '../templates/specs/screens';
import type { LessonSpec, PartSpec } from './types';

const topic = 'screens-and-displays';

/** An Uno-style board on the battery, its 5 V Pin on `v5`. */
const uno = (program: string, pins: Readonly<Record<string, string>>): PartSpec => ({
  ...part('board', 'microcontroller', { VIN: '+', GND: '-', '5V': 'v5', ...pins }),
  program,
});

const TWO_SCREENS = `#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <LiquidCrystal_I2C.h>

// Two screens on the same two wires: each answers to its own address.
Adafruit_SSD1306 oled(128, 64, &Wire, -1);
LiquidCrystal_I2C lcd(0x27, 16, 2);

void setup() {
  Serial.begin(9600);
  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  oled.clearDisplay();
  oled.setTextColor(SSD1306_WHITE);
  oled.setCursor(0, 0);
  oled.print("I answer to 0x3C");
  oled.display();
  lcd.init();
  lcd.backlight();
  lcd.print("I answer to 0x27");
  // Call every address in turn, and print the ones that answer.
  for (int address = 1; address < 127; address++) {
    Wire.beginTransmission(address);
    if (Wire.endTransmission() == 0) {
      Serial.print("Found ");
      Serial.println(address);
    }
  }
}

void loop() {}
`;

const COLOURS = `#include <SPI.h>
#include <Adafruit_GFX.h>
#include <Adafruit_ST7735.h>

// The 1.8" colour TFT: CS on 10, DC on 9, RST on 8.
Adafruit_ST7735 tft(10, 9, 8);

void setup() {
  tft.initR(INITR_BLACKTAB);
  tft.fillScreen(ST77XX_BLACK);
  // color565 packs red, green and blue (0 to 255 each) into 16 bits.
  tft.fillRect(0, 0, 128, 40, tft.color565(255, 0, 0));
  tft.fillRect(0, 40, 128, 40, tft.color565(255, 128, 0));
  tft.fillRect(0, 80, 128, 40, tft.color565(0, 128, 255));
  tft.setTextColor(ST77XX_WHITE);
  tft.setCursor(4, 130);
  tft.print("Red, orange, sky");
}

void loop() {}
`;

/** Addressable LEDs off a USB supply, with 330 Ω on DIN and 1000 µF across VCC and GND. */
const ringParts = (program: string): PartSpec[] => [
  { ...part('board', 'microcontroller', { '5V': '+', GND: '-', D6: 'data' }), program },
  res('ring-data', 'data', 'ring-din', 330),
  cap('ring-cap', '+', '-', 1000e-6),
  part('ring', 'led-ring-12', { din: 'ring-din', vcc: '+', gnd: '-' }),
];

export const SCREENS_AND_DISPLAYS: LessonSpec[] = [
  {
    id: 'character-lcds',
    topic,
    parts: [
      uno(LCD_I2C_HELLO, { A4: 'sda', A5: 'scl' }),
      part('lcd', 'lcd-1602-i2c', { gnd: '-', vcc: 'v5', sda: 'sda', scl: 'scl' }),
    ],
    related: [
      'missions/hello-on-an-lcd',
      'missions/bakery-queue-on-a-bare-lcd',
      'missions/departure-board-on-a-20x4-lcd',
      'quizzes/find-the-display',
    ],
    words: `
## title

Character LCDs

## summary

A character LCD shows letters, not pictures. You send a letter code, and the LCD draws it from its own font.

## overview

A **character LCD** is made for text. This one has 2 rows of 16 spaces, so it is called a **16×2** LCD. Each space is a tiny grid of 5 × 8 dots.

The board never draws those dots. It sends a **letter code**, such as 72 for H, and the LCD's chip looks the letter up in its own font. That makes it easy to drive: one byte puts a whole letter on the screen.

The LCD has a **cursor**: the place where the next letter goes. \`setCursor(column, row)\` moves it. Counting starts at 0, so the bottom row is row 1.

An LCD makes no light of its own. A **backlight** shines through it, and the letters block the light. The **contrast** sets how dark the letters are.

## components

- **Uno-style board**: runs the Program that sends the letters.
- **16×2 LCD (I2C)**: the LCD with a small **backpack** board on its back. The backpack turns two I2C wires into the eight wires a bare LCD needs.

## circuit

Press **Run**. The top row says hello and the bottom row counts the seconds.

Select the LCD and turn its **Contrast** Setting down: the letters fade away. Select the board to read the Program. \`lcd.print\` writes at the cursor, and the cursor moves on by itself.

## maths

The LCD has a space for each letter:

$$ 16 × 2 = 32 letters $$

Each letter is a grid of dots:

$$ 5 × 8 = 40 dots $$

So the whole LCD has 32 × 40 = 1280 dots. Yet the board only sends 32 bytes to fill it, one for each letter.

## deeper:custom

The font has 8 spare spaces for letters you design. \`createChar\` sends 8 bytes, one for each row of a 5 × 8 grid. A heart, an arrow or a battery symbol all fit.
`,
  },
  {
    id: 'i2c-screens-and-addresses',
    topic,
    parts: [
      uno(TWO_SCREENS, { A4: 'sda', A5: 'scl' }),
      part('oled', 'oled-screen', { gnd: '-', vcc: 'v5', scl: 'scl', sda: 'sda' }),
      part('lcd', 'lcd-1602-i2c', { gnd: '-', vcc: 'v5', sda: 'sda', scl: 'scl' }),
    ],
    related: ['missions/hello-on-an-lcd', 'missions/distance-meter-on-an-oled'],
    words: `
## title

I2C screens and addresses

## summary

Many parts can share the same two I2C wires. Each one answers only to its own address.

## overview

**I2C** uses just two wires. **SDA** carries the data and **SCL** carries the clock. Many parts can hang on the same two wires, side by side.

So how does a message reach the right part? Every message starts with an **address**. Each part has its own, and only answers to that one. Here the OLED answers to **0x3C** and the LCD's backpack to **0x27**.

Two parts with the same address would both answer at once, and their replies would mix. Many modules let you change the address, with a Setting here or a small solder pad on a real board.

## components

- **Uno-style board**: the **controller**. It starts every message and drives the clock.
- **OLED screen (I2C)**: answers to 0x3C.
- **16×2 LCD (I2C)**: its backpack answers to 0x27.

## circuit

Press **Run** and open the **Serial monitor**. Each screen shows its own address. The Program also calls every address from 1 to 126 in turn, and prints the ones that answer: 39 and 60.

Select the LCD and change its **I2C address**, then Run again. The LCD stays blank, because the Program is calling the old address.

## maths

Addresses are often written in **hexadecimal**: base 16. The 0x at the front marks a hex number. The digits A to F stand for 10 to 15.

$$ 0x27 = 2 × 16 + 7 = 39 $$

$$ 0x3C = 3 × 16 + 12 = 60 $$

An address has 7 bits, so there are 2⁷ = 128 of them. A few are kept for special uses.

## deeper:pull-ups

Parts on I2C never drive a wire high. They only pull it low, or let go. Resistors called **pull-ups** bring the wires back up when nobody pulls. That way, two parts can never fight, one high and one low.
`,
  },
  {
    id: 'colour-and-rgb565',
    topic,
    parts: [
      uno(COLOURS, { D13: 'sck', D11: 'mosi', D10: 'cs', D9: 'dc', D8: 'res' }),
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
    related: ['missions/thermometer-dial-on-a-tft'],
    words: `
## title

Colour and RGB565

## summary

A colour screen mixes red, green and blue light. Each pixel's colour is packed into 16 bits, called RGB565.

## overview

Look closely at a colour screen and each pixel is three tiny lights: **red**, **green** and **blue**. Mix them and you get any colour. Red and green make yellow. All three at full make white.

A colour is often written as three numbers from 0 to 255: one for red, one for green, one for blue. That takes 24 bits. Small screens like this TFT save memory and time by using 16 bits instead:

- 5 bits for red,
- 6 bits for green,
- 5 bits for blue.

That's why it's called **RGB565**. Green gets the extra bit, because our eyes see small changes in green best.

## components

- **Uno-style board**: runs the Program that fills three bars.
- **1.8" TFT (ST7735)**: 128 × 160 colour pixels, on SPI.

## circuit

Press **Run**. The screen shows a red, an orange and a sky-blue bar. Select the board to read the Program: \`color565(red, green, blue)\` packs each colour.

Select the TFT and change its **Colour order** Setting. Red and blue swap places, as they do when a library guesses a screen wrong.

## maths

To pack a colour, keep the top bits of each number. Red keeps its top 5 bits, so 255 becomes 255 ÷ 8 = 31. Green keeps 6 bits, so 128 becomes 128 ÷ 4 = 32. Blue 0 stays 0. Then they go side by side:

$$ 31 × 2048 + 32 × 32 + 0 = 64512 $$

Red and blue each have this many levels:

$$ 2^5 = 32 $$

Green has twice as many:

$$ 2^6 = 64 $$

So RGB565 has 32 × 64 × 32 = 65,536 colours in all.

## deeper:draw-as-you-go

A 128 × 160 frame at 2 bytes a pixel is 40,960 bytes. That's twenty times all the memory of an Uno-style board. So TFT libraries don't keep a frame buffer. Each call sends its pixels straight to the screen, which keeps its own copy.
`,
  },
  {
    id: 'addressable-leds-and-power',
    topic,
    supply: { def: 'usb-supply' },
    parts: ringParts(RING_12),
    related: ['missions/mood-ring'],
    words: `
## title

Addressable LEDs and power

## summary

Each LED in a ring has its own tiny chip, so one data wire sets them all. Lots of LEDs need lots of current, so plan the power.

## overview

An **addressable LED** has a tiny chip inside, next to a red, a green and a blue LED. The chips sit in a chain. The board sends a long string of colours down one wire. The first LED keeps the first colour and passes the rest on, the next keeps the next, and so on. So one data wire controls the whole ring.

Two small parts keep them safe, as real guides advise:

- A **330 Ω resistor** on the data wire softens the edges of each pulse.
- A **1000 µF capacitor** across the supply gives a quick burst of current when many LEDs light at once.

LEDs add up. Each colour part can take up to 20 mA, so one LED at full white takes 60 mA. That's why the ring has its own **USB supply** here, and the Program turns the brightness down.

## components

- **USB supply**: 5 V for the board and the ring.
- **Uno-style board**: sends the colours on D6.
- **LED ring**: 12 addressable LEDs in a circle.
- **Resistor** (330 Ω) and **capacitor** (1000 µF).

## circuit

Press **Run**. One blue light runs round the ring. Select the board to read the Program: \`setPixelColor\` sets one LED in the board's memory, and \`show()\` sends them all.

## maths

At full white, every LED takes 60 mA:

$$ 12 × 60 = 720 mA $$

That is more than a board's 5 V Pin should give. The Program sets the brightness to 40 out of 255, so the most the ring can take is:

$$ 720 × 40 / 255 ≈ 113 mA $$

## deeper:timing

The data is 800,000 bits a second, so each bit is 1.25 µs long. A 1 is a long high pulse and a 0 a short one. Each LED needs 24 bits, so 12 LEDs take 12 × 24 × 1.25 = 360 µs to update.
`,
  },
];
