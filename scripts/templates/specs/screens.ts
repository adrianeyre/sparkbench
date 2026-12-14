import type { PartSpec, TemplateSpec } from '../layout';
import { cap, part, pot, res } from './parts';

/**
 * Templates for the screens and displays (#229–#233, #254, #253): one per
 * new part with a C Program on an Uno-style board, and MicroPython ones on
 * the Pico-style board for the main kinds. The addressable LEDs have the
 * series resistor on DIN and the capacitor across their supply that real
 * guides recommend.
 */

const TOPIC = 'screens-and-displays';

/** An Uno-style board on the battery, its 5 V Pin on `v5`, with these Pins too. */
const uno = (program: string, pins: Readonly<Record<string, string>>): PartSpec => ({
  ...part('board', 'microcontroller', { VIN: '+', GND: '-', '5V': 'v5', ...pins }),
  program,
});

/** An Uno-style board fed 5 V from a USB supply on its 5 V Pin, for the LED Templates. */
const uno5 = (program: string, pins: Readonly<Record<string, string>>): PartSpec => ({
  ...part('board', 'microcontroller', { '5V': '+', GND: '-', ...pins }),
  program,
});

/** LED chains take more than a board's 5 V Pin can give: a 5 V supply feeds the board and the LEDs. */
const LED_SUPPLY = { def: 'usb-supply' } as const;

/** A Pico-style board on its own USB running MicroPython: 3.3 V on `v3`, VBUS (5 V) on `v5`. */
const pico = (program: string, pins: Readonly<Record<string, string>>): PartSpec => ({
  ...part('pico', 'pico-board', { GND: '-', '3V3': 'v3', VBUS: 'v5', ...pins }),
  program,
  programLanguage: 'python',
});

// ---- C Programs ------------------------------------------------------------------------

export const LCD_I2C_HELLO = `#include <Wire.h>
#include <LiquidCrystal_I2C.h>

// A 16x2 LCD with an I2C backpack at address 0x27.
LiquidCrystal_I2C lcd(0x27, 16, 2);
int seconds = 0;

void setup() {
  lcd.init();
  lcd.backlight();
  lcd.print("Hello, bench!");
}

void loop() {
  lcd.setCursor(0, 1);
  lcd.print("Up for ");
  lcd.print(seconds);
  lcd.print(" s");
  seconds++;
  delay(1000);
}
`;

const LCD_2004 = `#include <Wire.h>
#include <LiquidCrystal_I2C.h>

// A 20x4 LCD: four rows of twenty characters.
LiquidCrystal_I2C lcd(0x27, 20, 4);

void setup() {
  lcd.init();
  lcd.backlight();
  lcd.setCursor(0, 0);
  lcd.print("Row 0: twenty chars");
  lcd.setCursor(0, 1);
  lcd.print("Row 1");
  lcd.setCursor(0, 2);
  lcd.print("Row 2");
  lcd.setCursor(0, 3);
  lcd.print("Row 3: the last one");
}

void loop() {}
`;

const LCD_PARALLEL = `#include <LiquidCrystal.h>

// The bare 16x2 LCD on six wires: RS, E and the top four data lines.
LiquidCrystal lcd(12, 11, 5, 4, 3, 2);

byte heart[8] = {0, 10, 31, 31, 14, 4, 0, 0};

void setup() {
  lcd.begin(16, 2);
  lcd.createChar(0, heart);
  // createChar leaves the LCD writing to its character memory: move back to the screen.
  lcd.setCursor(0, 0);
  lcd.print("Six wires ");
  lcd.write(0);
}

void loop() {
  lcd.setCursor(0, 1);
  lcd.print(millis() / 1000);
  delay(500);
}
`;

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

export const ST7735 = `#include <SPI.h>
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

const ILI9341_TOUCH = `#include <SPI.h>
#include <Adafruit_GFX.h>
#include <Adafruit_ILI9341.h>
#include <XPT2046_Touchscreen.h>

// The 2.4" TFT (CS 10, DC 9, RST 8) and its touch panel (T_CS 4) share the SPI bus.
Adafruit_ILI9341 tft(10, 9, 8);
XPT2046_Touchscreen ts(4);

void setup() {
  Serial.begin(9600);
  tft.begin();
  ts.begin();
  tft.fillScreen(ILI9341_BLACK);
  tft.setTextColor(ILI9341_WHITE);
  tft.setTextSize(2);
  tft.setCursor(10, 10);
  tft.print("Touch me");
}

void loop() {
  if (ts.touched()) {
    // Touch readings go 0 to 4095 across the screen.
    int x = map(ts.getX(), 0, 4095, 0, 239);
    int y = map(ts.getY(), 0, 4095, 0, 319);
    tft.fillCircle(x, y, 6, ILI9341_YELLOW);
    Serial.print(x);
    Serial.print(", ");
    Serial.println(y);
  }
  delay(20);
}
`;

const EPAPER = `#include <SPI.h>
#include <GxEPD2_BW.h>

// The 2.9" e-paper: CS 10, DC 9, RST 8, BUSY 7.
GxEPD2_BW<GxEPD2_290_T94, GxEPD2_290_T94::HEIGHT> display(GxEPD2_290_T94(10, 9, 8, 7));

void setup() {
  display.init();
  display.setRotation(1);
  display.setFullWindow();
  display.firstPage();
  do {
    display.fillScreen(GxEPD_WHITE);
    display.setTextColor(GxEPD_BLACK);
    display.setTextSize(3);
    display.setCursor(10, 40);
    display.print("Kept image");
  } while (display.nextPage());
  // The picture stays, even with the power off.
  display.hibernate();
}

void loop() {}
`;

const MAX7219 = `#include <LedControl.h>

// One MAX7219 8x8 matrix: DIN 11, CLK 13, CS 10.
LedControl lc(11, 13, 10, 1);

byte smile[8] = {60, 66, 165, 129, 165, 153, 66, 60};

void setup() {
  lc.shutdown(0, false);
  lc.setIntensity(0, 4);
  lc.clearDisplay(0);
  for (int row = 0; row < 8; row++) lc.setRow(0, row, smile[row]);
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

export const RING_12 = `#include <Adafruit_NeoPixel.h>

// A ring of 12 addressable LEDs on pin 6. Low brightness keeps the current down.
Adafruit_NeoPixel ring(12, 6, NEO_GRB + NEO_KHZ800);
int lit = 0;

void setup() {
  ring.begin();
  ring.setBrightness(40);
}

void loop() {
  ring.clear();
  ring.setPixelColor(lit, ring.Color(0, 120, 255));
  ring.show();
  lit = (lit + 1) % 12;
  delay(80);
}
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

// ---- MicroPython Programs ----------------------------------------------------------------

export const PY_OLED_SPI = `from machine import Pin, SPI
import ssd1306
import time

# The 7-pin OLED on SPI 0: SCK GP18, MOSI GP19; DC GP20, RES GP21, CS GP17.
spi = SPI(0, baudrate=8000000, sck=Pin(18), mosi=Pin(19))
oled = ssd1306.SSD1306_SPI(128, 64, spi, Pin(20), Pin(21), Pin(17))

n = 0
while True:
    oled.fill(0)
    oled.text('Python on SPI', 0, 0)
    oled.text(str(n), 0, 20)
    oled.rect(0, 40, 128, 10, 1)
    oled.fill_rect(0, 40, (n % 17) * 8, 10, 1)
    oled.show()
    n += 1
    time.sleep(0.5)
`;

const PY_LCD = `from machine import Pin, I2C
from i2c_lcd import I2cLcd
import time

# A 16x2 LCD with an I2C backpack at 0x27, on GP4 (SDA) and GP5 (SCL).
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
lcd = I2cLcd(i2c, 0x27, 2, 16)
lcd.putstr('Hello from\\nMicroPython')
time.sleep(2)
lcd.clear()
seconds = 0
while True:
    lcd.move_to(0, 0)
    lcd.putstr('Up for ' + str(seconds) + ' s')
    seconds += 1
    time.sleep(1)
`;

const PY_TFT_TOUCH = `from machine import Pin, SPI
import ili9341, xpt2046
import time

# The 2.4" TFT and its touch panel share SPI 0 (GP18, GP19, GP16).
spi = SPI(0, baudrate=10000000, sck=Pin(18), mosi=Pin(19), miso=Pin(16))
display = ili9341.Display(spi, Pin(17), Pin(20), Pin(21))
touch = xpt2046.Touch(spi, Pin(22))

display.clear(0)
display.text('Touch me', 10, 10, ili9341.color565(255, 255, 255))
while True:
    point = touch.get_touch()
    if point:
        x, y = point
        display.fill_circle(x, y, 6, ili9341.color565(255, 220, 0))
        print(x, y)
    time.sleep(0.02)
`;

const PY_RING = `from machine import Pin
import neopixel
import time

# A ring of 12 addressable LEDs on GP2.
ring = neopixel.NeoPixel(Pin(2), 12)
lit = 0
while True:
    ring.fill((0, 0, 0))
    ring[lit] = (0, 60, 120)
    ring.write()
    lit = (lit + 1) % 12
    time.sleep(0.08)
`;

const PY_TM1637 = `from machine import Pin
import tm1637
import time

# A 4-digit display: CLK on GP2, DIO on GP3.
tm = tm1637.TM1637(clk=Pin(2), dio=Pin(3))
tm.brightness(5)
start = time.ticks_ms()
while True:
    seconds = time.ticks_diff(time.ticks_ms(), start) // 1000
    tm.numbers(seconds // 60, seconds % 60)
    time.sleep(0.2)
`;

const PY_MATRIX = `from machine import Pin, SPI
import max7219
import time

# A MAX7219 8x8 matrix on SPI 0 (CLK GP18, DIN GP19), CS on GP17.
spi = SPI(0, baudrate=1000000, sck=Pin(18), mosi=Pin(19))
m = max7219.Matrix8x8(spi, Pin(17), 1)
m.brightness(3)
x = 0
while True:
    m.fill(0)
    m.text('A', x, 0, 1)
    m.show()
    x = 8 if x <= -8 else x - 1
    time.sleep(0.1)
`;

/** Addressable LEDs off a supply, with 330 Ω on DIN and 1000 µF across VCC and GND. */
const ledChain = (
  id: string,
  def: string,
  data: string,
  supply: string,
  settings = {},
): PartSpec[] => [
  res(`${id}-data`, data, `${id}-din`, 330),
  cap(`${id}-cap`, supply, '-', 1000e-6),
  part(id, def, { din: `${id}-din`, vcc: supply, gnd: '-' }, settings),
];

export const SCREENS: readonly TemplateSpec[] = [
  {
    id: 'lcd-i2c-hello',
    topic: TOPIC,
    title: 'Hello on an I2C LCD',
    summary:
      'A 16×2 character LCD with an I2C backpack says hello and counts the seconds since the board started. Only four wires: power, ground, SDA and SCL.',
    run: "Press **Run**: the top row says hello and the bottom row counts. Turn the LCD's **Contrast** Setting down and the letters fade; change its **I2C address** and the screen shows only its power-on blocks.",
    parts: [
      uno(LCD_I2C_HELLO, { A4: 'sda', A5: 'scl' }),
      part('lcd', 'lcd-1602-i2c', { gnd: '-', vcc: 'v5', sda: 'sda', scl: 'scl' }),
    ],
  },
  {
    id: 'lcd-2004-rows',
    topic: TOPIC,
    title: 'Four rows on a 20×4 LCD',
    summary:
      'A 20×4 LCD with an I2C backpack: four rows of twenty characters, each started with setCursor(column, row).',
    run: 'Press **Run**: each row shows its own line. Notice row 2 follows row 0 in the LCD’s memory, so text that runs off row 0 carries on in row 2.',
    parts: [
      uno(LCD_2004, { A4: 'sda', A5: 'scl' }),
      part('lcd', 'lcd-2004-i2c', { gnd: '-', vcc: 'v5', sda: 'sda', scl: 'scl' }),
    ],
  },
  {
    id: 'lcd-parallel',
    topic: TOPIC,
    title: 'A bare LCD on six wires',
    summary:
      'The 16×2 LCD without a backpack: RS, E and four data lines from the board, a 10 kΩ potentiometer for contrast on V0, and a resistor for the backlight. It shows a custom heart character.',
    run: 'Press **Run**: text and a heart appear. Turn the potentiometer: too far one way and nothing shows, too far the other and every cell is a dark block.',
    parts: [
      uno(LCD_PARALLEL, { D12: 'rs', D11: 'e', D5: 'd4', D4: 'd5', D3: 'd6', D2: 'd7' }),
      { ...pot('contrast', 'v5', 'v0', '-'), settings: { resistance: 10000, wiper: 0.9 } },
      res('backlight', 'v5', 'bl', 220),
      part('lcd', 'lcd-1602', {
        vss: '-',
        vdd: 'v5',
        v0: 'v0',
        rs: 'rs',
        rw: '-',
        e: 'e',
        d4: 'd4',
        d5: 'd5',
        d6: 'd6',
        d7: 'd7',
        a: 'bl',
        k: '-',
      }),
    ],
  },
  {
    id: 'oled-128x32-meter',
    topic: TOPIC,
    title: 'Knob meter on a 128×32 OLED',
    summary:
      'A potentiometer sets a number from 0 to 1023; the small OLED shows it and a bar that fills to match.',
    run: 'Press **Run** and turn the knob: the number and the bar follow it.',
    parts: [
      uno(OLED_32, { A4: 'sda', A5: 'scl', A0: 'knob' }),
      pot('knob', 'v5', 'knob', '-'),
      part('oled', 'oled-128x32', { gnd: '-', vcc: 'v5', sda: 'sda', scl: 'scl' }),
    ],
  },
  {
    id: 'oled-sh1106',
    topic: TOPIC,
    title: 'The 1.3" SH1106 OLED',
    summary:
      'The bigger OLED has an SH1106 controller. With its own library the frame and circle sit in the middle; with the SSD1306 library the picture would be shifted, as on a real screen.',
    run: 'Press **Run**: a frame, a circle and a label. Change the Program to the SSD1306 library and Run again to see the shift.',
    parts: [
      uno(SH1106, { A4: 'sda', A5: 'scl' }),
      part('oled', 'oled-sh1106', { gnd: '-', vcc: 'v5', sda: 'sda', scl: 'scl' }),
    ],
  },
  {
    id: 'oled-spi-ball',
    topic: TOPIC,
    title: 'A ball on the SPI OLED',
    summary:
      'The 7-pin OLED takes SPI: SCK and MOSI from the board’s SPI Pins, and chip select, data/command and reset on three more. A ball rolls across it.',
    run: 'Press **Run**: the ball rolls. Swap the D0 (SCK) and D1 (MOSI) wires and nothing shows: **Why isn’t it working?** explains.',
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
  },
  {
    id: 'nokia-5110',
    topic: TOPIC,
    title: 'The Nokia 5110 screen',
    summary:
      'The classic 84×48 phone screen on SPI. It runs at 3.3 V, so its power comes from the board’s 3.3 V Pin.',
    run: 'Press **Run**: a title and a line. Change the **Backlight** Setting to see the other colours.',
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
  },
  {
    id: 'tft-st7735-colours',
    topic: TOPIC,
    title: 'Colour bars on a 1.8" TFT',
    summary:
      'Three bars of red, green and blue on the 128×160 colour TFT. Each pixel is a 16-bit RGB565 colour.',
    run: "Press **Run**: red, green and blue bars. Change the TFT's **Colour order** to RGB and red and blue swap places, as when a library guesses a panel wrong.",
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
  },
  {
    id: 'tft-ili9341-touch',
    topic: TOPIC,
    title: 'Touch paint on a 2.4" TFT',
    summary:
      'The 240×320 TFT and its touch panel share the SPI bus with separate chip selects. Wherever you touch, a yellow dot appears.',
    run: 'Press **Run**, then click on the screen to touch it: a dot appears there and the Serial monitor prints where.',
    parts: [
      uno(ILI9341_TOUCH, {
        D13: 'sck',
        D11: 'mosi',
        D12: 'miso',
        D10: 'cs',
        D9: 'dc',
        D8: 'res',
        D4: 'tcs',
      }),
      part('tft', 'tft-ili9341', {
        gnd: '-',
        vcc: 'v5',
        led: 'v5',
        sck: 'sck',
        mosi: 'mosi',
        miso: 'miso',
        cs: 'cs',
        dc: 'dc',
        res: 'res',
        tclk: 'sck',
        tdin: 'mosi',
        tdo: 'miso',
        tcs: 'tcs',
      }),
    ],
  },
  {
    id: 'epaper-kept-image',
    topic: TOPIC,
    title: 'E-paper keeps its image',
    summary:
      'The 2.9" e-paper draws once, slowly (about 2 s, while BUSY is high), then keeps the picture with no power at all.',
    run: 'Press **Run** and watch the panel refresh. Then disconnect its power: the words stay.',
    parts: [
      uno(EPAPER, { D13: 'sck', D11: 'mosi', D10: 'cs', D9: 'dc', D8: 'res', D7: 'busy' }),
      part('paper', 'epaper-29', {
        gnd: '-',
        vcc: 'v5',
        sck: 'sck',
        mosi: 'mosi',
        cs: 'cs',
        dc: 'dc',
        res: 'res',
        busy: 'busy',
      }),
    ],
  },
  {
    id: 'max7219-smile',
    topic: TOPIC,
    title: 'A smile on an LED matrix',
    summary:
      'A MAX7219 module drives 64 LEDs from three wires. Each row of the face is one byte: a 1 lights that dot.',
    run: 'Press **Run**: a smiling face. Change the bytes in the Program to draw your own.',
    parts: [
      uno(MAX7219, { D13: 'sck', D11: 'mosi', D10: 'cs' }),
      part('matrix', 'max7219-matrix', { gnd: '-', vcc: 'v5', sck: 'sck', mosi: 'mosi', cs: 'cs' }),
    ],
  },
  {
    id: 'tm1637-clock',
    topic: TOPIC,
    title: 'A 4-digit stopwatch',
    summary:
      'A TM1637 display shows minutes and seconds with its colon. Its two wires look like I2C but aren’t: any two Pins do.',
    run: 'Press **Run**: it counts up. Swap CLK and DIO and it shows nothing.',
    parts: [
      uno(TM1637, { D2: 'clk', D3: 'dio' }),
      part('digits', 'tm1637-display', { gnd: '-', vcc: 'v5', clk: 'clk', dio: 'dio' }),
    ],
  },
  {
    id: 'ht16k33-letters',
    topic: TOPIC,
    title: 'Letters on a 14-segment display',
    summary:
      'Fourteen segments per digit are enough for letters. An HT16K33 backpack drives them over I2C.',
    run: 'Press **Run**: it spells COOL. Change the address Setting and the board can’t find it.',
    parts: [
      uno(HT16K33, { A4: 'sda', A5: 'scl' }),
      part('letters', 'ht16k33-alphanumeric', { gnd: '-', vcc: 'v5', sda: 'sda', scl: 'scl' }),
    ],
  },
  {
    id: 'led-ring-spinner',
    topic: TOPIC,
    title: 'Spinner on an LED ring',
    summary:
      'One blue light runs round a ring of 12 addressable LEDs. A 330 Ω resistor protects the data line, and a 1000 µF capacitor steadies the supply.',
    run: 'Press **Run**: the light spins. Try different colours in **ring.Color(red, green, blue)**.',
    supply: LED_SUPPLY,
    parts: [uno5(RING_12, { D6: 'data' }), ...ledChain('ring', 'led-ring-12', 'data', '+')],
  },
  {
    id: 'led-ring-rainbow',
    topic: TOPIC,
    title: 'FastLED rainbow ring',
    summary: 'A ring of 16 LEDs turns a rainbow with FastLED’s fill_rainbow.',
    run: 'Press **Run**: the rainbow turns. Change the brightness and watch the supply current.',
    supply: LED_SUPPLY,
    parts: [uno5(RING_16, { D6: 'data' }), ...ledChain('ring', 'led-ring-16', 'data', '+')],
  },
  {
    id: 'led-strip-bar',
    topic: TOPIC,
    title: 'Knob-controlled LED bar',
    summary: 'A strip of 8 addressable LEDs lights a bar as long as the knob is turned.',
    run: 'Press **Run** and turn the knob. Set the strip’s **Number of LEDs** Setting to 60 and full white: the 5 V Pin can’t give that much current.',
    supply: LED_SUPPLY,
    parts: [
      uno5(STRIP, { D6: 'data', A0: 'knob' }),
      pot('knob', '+', 'knob', '-'),
      ...ledChain('strip', 'led-strip', 'data', '+', { length: 8 }),
    ],
  },
  {
    id: 'led-grid-cross',
    topic: TOPIC,
    title: 'A cross on an 8×8 LED grid',
    summary:
      'The 64 LEDs of the grid are wired as a snake, so every other row runs backwards. A small function turns (x, y) into the LED number.',
    run: 'Press **Run**: a red and a blue diagonal. Change the grid’s **LED order** Setting to row by row and see what the function was for.',
    supply: LED_SUPPLY,
    parts: [uno5(MATRIX, { D6: 'data' }), ...ledChain('grid', 'led-matrix-8x8', 'data', '+')],
  },
  // ---- MicroPython on the Pico-style board ----
  {
    id: 'pico-oled-spi',
    topic: TOPIC,
    title: 'Python: an SPI OLED',
    summary: 'MicroPython draws on the 7-pin OLED with machine.SPI and the ssd1306 module.',
    run: 'Press **Run**: a count and a growing bar. Select the board to read its Python Program.',
    parts: [
      pico(PY_OLED_SPI, { GP18: 'sck', GP19: 'mosi', GP17: 'cs', GP20: 'dc', GP21: 'res' }),
      part('oled', 'oled-spi', {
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
    id: 'pico-lcd-i2c',
    topic: TOPIC,
    title: 'Python: an I2C LCD',
    summary:
      'MicroPython’s i2c_lcd module writes to a 16×2 LCD backpack: putstr, move_to and clear. The backpack runs from 3.3 V here, so its pull-ups never lift the Pico’s Pins above 3.3 V.',
    run: 'Press **Run**: a greeting, then a seconds count.',
    parts: [
      pico(PY_LCD, { GP4: 'sda', GP5: 'scl' }),
      part('lcd', 'lcd-1602-i2c', { gnd: '-', vcc: 'v3', sda: 'sda', scl: 'scl' }),
    ],
  },
  {
    id: 'pico-tft-touch',
    topic: TOPIC,
    title: 'Python: touch paint on a TFT',
    summary: 'MicroPython’s ili9341 and xpt2046 modules: draw where the screen is touched.',
    run: 'Press **Run**, then click on the screen: a dot appears and the Serial monitor prints where.',
    parts: [
      pico(PY_TFT_TOUCH, {
        GP18: 'sck',
        GP19: 'mosi',
        GP16: 'miso',
        GP17: 'cs',
        GP20: 'dc',
        GP21: 'res',
        GP22: 'tcs',
      }),
      part('tft', 'tft-ili9341', {
        gnd: '-',
        vcc: 'v3',
        led: 'v3',
        sck: 'sck',
        mosi: 'mosi',
        miso: 'miso',
        cs: 'cs',
        dc: 'dc',
        res: 'res',
        tclk: 'sck',
        tdin: 'mosi',
        tdo: 'miso',
        tcs: 'tcs',
      }),
    ],
  },
  {
    id: 'pico-led-ring',
    topic: TOPIC,
    title: 'Python: an LED ring',
    summary:
      'MicroPython’s neopixel module: np[i] = (red, green, blue), then write(). The 3.3 V data into 5 V LEDs only just works: a Diagnosis says why.',
    run: 'Press **Run**: a light runs round the ring.',
    supply: LED_SUPPLY,
    parts: [
      pico(PY_RING, { GP2: 'data', VBUS: '+' }),
      ...ledChain('ring', 'led-ring-12', 'data', '+'),
    ],
  },
  {
    id: 'pico-tm1637',
    topic: TOPIC,
    title: 'Python: a 4-digit stopwatch',
    summary: 'MicroPython’s tm1637 module counts minutes and seconds.',
    run: 'Press **Run**: it counts up.',
    parts: [
      pico(PY_TM1637, { GP2: 'clk', GP3: 'dio' }),
      part('digits', 'tm1637-display', { gnd: '-', vcc: 'v3', clk: 'clk', dio: 'dio' }),
    ],
  },
  {
    id: 'pico-matrix-scroll',
    topic: TOPIC,
    title: 'Python: a scrolling letter',
    summary:
      'MicroPython’s max7219 module draws with framebuf’s text and scrolls a letter across an 8×8 matrix.',
    run: 'Press **Run**: the letter scrolls past.',
    parts: [
      pico(PY_MATRIX, { GP18: 'sck', GP19: 'mosi', GP17: 'cs' }),
      part('matrix', 'max7219-matrix', { gnd: '-', vcc: 'v5', sck: 'sck', mosi: 'mosi', cs: 'cs' }),
    ],
  },
];
