/**
 * Missions: Screens and displays (#253). Eight builds on the Pico-style board,
 * each a small real thing: a café sign, a bakery queue sign on a bare LCD, a
 * bus departure board, a parking helper, a greenhouse thermometer, a name
 * badge, a weather card and a mood ring. Each starts with
 * a MicroPython Program loaded and has a C one too: choosing C for the board
 * during the Mission starts from it (`programs`).
 */
import { cap, part, pot, res } from '../templates/specs/parts';
import type { PartSpec } from '../templates/layout';
import { exists, ledsLit, pin, sameNet, screenShows, type MissionSpec } from './types';

const topic = 'screens-and-displays';

/** The Pico-style board on its own USB: GND on `-`, 3.3 V on `v3`, VBUS (5 V) on `v5`. */
const pico = (program: string, pins: Readonly<Record<string, string>>): PartSpec => ({
  ...part('pico', 'pico-board', { GND: '-', '3V3': 'v3', VBUS: 'v5', ...pins }),
  program,
  programLanguage: 'python',
});

const P = (id: string) => pin('pico-board', id);

// ---- 1. Hello on an LCD -------------------------------------------------------------

const CAFE_PY = `from machine import Pin, I2C
from i2c_lcd import I2cLcd

# The cafe's door sign: a 16x2 LCD with an I2C backpack at 0x27.
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
lcd = I2cLcd(i2c, 0x27, 2, 16)

lcd.putstr('Bench Cafe')
lcd.move_to(0, 1)
lcd.putstr('We are OPEN')
`;

const CAFE_C = `#include <Wire.h>
#include <LiquidCrystal_I2C.h>

// The cafe's door sign: a 16x2 LCD with an I2C backpack at 0x27.
LiquidCrystal_I2C lcd(0x27, 16, 2);

void setup() {
  lcd.init();
  lcd.backlight();
  lcd.print("Bench Cafe");
  lcd.setCursor(0, 1);
  lcd.print("We are OPEN");
}

void loop() {}
`;

// ---- 2. A bare LCD on six wires -----------------------------------------------------

const BAKERY_PY = `from machine import Pin
from gpio_lcd import GpioLcd
import time

# A bakery's queue sign: the bare 16x2 LCD on six wires, no backpack.
lcd = GpioLcd(rs_pin=Pin(6), enable_pin=Pin(7),
              d4_pin=Pin(8), d5_pin=Pin(9), d6_pin=Pin(10), d7_pin=Pin(11),
              num_lines=2, num_columns=16)

# A custom character: 8 rows of 5 dots, 1 lights a dot.
lcd.custom_char(0, bytearray([0, 10, 31, 31, 14, 4, 0, 0]))
lcd.putstr('Now serving ' + chr(0))
ticket = 1
while True:
    lcd.move_to(0, 1)
    lcd.putstr('Ticket ' + str(ticket) + '  ')
    ticket += 1
    time.sleep(1)
`;

const BAKERY_C = `#include <LiquidCrystal.h>

// A bakery's queue sign: the bare 16x2 LCD on six wires, no backpack.
// RS GP6, E GP7, D4-D7 on GP8-GP11.
LiquidCrystal lcd(6, 7, 8, 9, 10, 11);

// A custom character: 8 rows of 5 dots, 1 lights a dot.
byte heart[8] = {0, 10, 31, 31, 14, 4, 0, 0};
int ticket = 1;

void setup() {
  lcd.begin(16, 2);
  lcd.createChar(0, heart);
  // createChar leaves the LCD writing to its character memory: move back to the screen.
  lcd.setCursor(0, 0);
  lcd.print("Now serving ");
  lcd.write(0);
}

void loop() {
  lcd.setCursor(0, 1);
  lcd.print("Ticket ");
  lcd.print(ticket);
  lcd.print("  ");
  ticket++;
  delay(1000);
}
`;

// ---- 3. A departure board on a 20x4 LCD ---------------------------------------------

const BUS_PY = `from machine import Pin, I2C
from i2c_lcd import I2cLcd

# A bus stop's departure board: a 20x4 LCD, four rows of twenty.
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
board = I2cLcd(i2c, 0x27, 4, 20)

board.clear()
board.putstr('Bus  To         Due')
board.move_to(0, 1)
board.putstr('12   Town Hall  2 min')
board.move_to(0, 2)
board.putstr('7    Station    9 min')
board.move_to(0, 3)
board.putstr('31   Seafront  14 min')
`;

const BUS_C = `#include <Wire.h>
#include <LiquidCrystal_I2C.h>

// A bus stop's departure board: a 20x4 LCD, four rows of twenty.
LiquidCrystal_I2C board(0x27, 20, 4);

void setup() {
  board.init();
  board.backlight();
  board.print("Bus  To         Due");
  board.setCursor(0, 1);
  board.print("12   Town Hall  2 min");
  board.setCursor(0, 2);
  board.print("7    Station    9 min");
  board.setCursor(0, 3);
  board.print("31   Seafront  14 min");
}

void loop() {}
`;

// ---- 4. Distance meter on an OLED ---------------------------------------------------

const PARKING_PY = `from machine import Pin, I2C, time_pulse_us
import ssd1306
import time

# A parking helper: the sensor measures the gap, the OLED shows it.
trig = Pin(2, Pin.OUT)
echo = Pin(3, Pin.IN)
oled = ssd1306.SSD1306_I2C(128, 64, I2C(0, sda=Pin(4), scl=Pin(5)))

def distance_cm():
    trig.value(1)
    time.sleep_us(10)
    trig.value(0)
    # Sound goes there and back: about 58 microseconds for each cm.
    return time_pulse_us(echo, 1, 30000) // 58

while True:
    cm = distance_cm()
    oled.fill(0)
    oled.text('Distance', 0, 0)
    oled.text(str(cm) + ' cm', 0, 16)
    oled.fill_rect(0, 40, min(cm, 128), 10, 1)
    oled.show()
    time.sleep(0.2)
`;

const PARKING_C = `#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

// A parking helper: the sensor measures the gap, the OLED shows it.
Adafruit_SSD1306 oled(128, 64, &Wire, -1);

void setup() {
  pinMode(2, OUTPUT);
  pinMode(3, INPUT);
  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);
}

void loop() {
  digitalWrite(2, HIGH);
  delayMicroseconds(10);
  digitalWrite(2, LOW);
  // Sound goes there and back: about 58 microseconds for each cm.
  long cm = pulseIn(3, HIGH, 30000) / 58;
  oled.clearDisplay();
  oled.setTextColor(SSD1306_WHITE);
  oled.setCursor(0, 0);
  oled.print("Distance");
  oled.setCursor(0, 16);
  oled.print(cm);
  oled.print(" cm");
  oled.fillRect(0, 40, min(cm, 128), 10, SSD1306_WHITE);
  oled.display();
  delay(200);
}
`;

// ---- 5. Thermometer dial on a TFT ---------------------------------------------------

const DIAL_PY = `from machine import Pin, SPI
import ili9341, dht, math, time

# A greenhouse thermometer: a DHT22 on GP15 and a dial on the TFT.
sensor = dht.DHT22(Pin(15))
spi = SPI(0, baudrate=10000000, sck=Pin(18), mosi=Pin(19))
display = ili9341.Display(spi, Pin(17), Pin(20), Pin(21))
WHITE = ili9341.color565(255, 255, 255)
RED = ili9341.color565(255, 40, 40)
CX, CY, R = 120, 170, 90

def needle(temp, colour):
    # 0 C points left, 40 C points right: half a turn over the top.
    t = min(max(temp, 0), 40)
    angle = math.pi * (1 - t / 40)
    x = CX + int(R * math.cos(angle))
    y = CY - int(R * math.sin(angle))
    display.draw_line(CX, CY, x, y, colour)

display.clear(0)
display.draw_circle(CX, CY, R + 6, WHITE)
display.fill_rectangle(0, CY + 1, 240, 120, 0)
display.text('Greenhouse', 80, 40, WHITE)
temp = 0
while True:
    sensor.measure()
    needle(temp, 0)
    temp = sensor.temperature()
    needle(temp, RED)
    display.fill_rectangle(80, 200, 100, 10, 0)
    display.text(str(temp) + ' C', 90, 200, WHITE)
    time.sleep(2)
`;

const DIAL_C = `#include <SPI.h>
#include <Adafruit_GFX.h>
#include <Adafruit_ILI9341.h>
#include <DHT.h>

// A greenhouse thermometer: a DHT22 on GP15 and a dial on the TFT.
Adafruit_ILI9341 tft(17, 20, 21);
DHT sensor(15, DHT22);
const int CX = 120;
const int CY = 170;
const int R = 90;
float shown = 0;

void needle(float temp, int colour) {
  // 0 C points left, 40 C points right: half a turn over the top.
  float t = constrain(temp, 0, 40);
  float angle = 3.14159 * (1 - t / 40);
  tft.drawLine(CX, CY, CX + R * cos(angle), CY - R * sin(angle), colour);
}

void setup() {
  sensor.begin();
  tft.begin();
  tft.fillScreen(ILI9341_BLACK);
  tft.drawCircle(CX, CY, R + 6, ILI9341_WHITE);
  tft.fillRect(0, CY + 1, 240, 120, ILI9341_BLACK);
  tft.setTextColor(ILI9341_WHITE);
  tft.setCursor(80, 40);
  tft.print("Greenhouse");
}

void loop() {
  needle(shown, ILI9341_BLACK);
  shown = sensor.readTemperature();
  needle(shown, ILI9341_RED);
  tft.fillRect(80, 200, 100, 10, ILI9341_BLACK);
  tft.setCursor(90, 200);
  tft.print(shown, 1);
  tft.print(" C");
  delay(2000);
}
`;

// ---- 6. Scrolling name badge on a matrix --------------------------------------------

const BADGE_PY = `from machine import Pin, SPI
import max7219
import time

# A name badge: the name scrolls across an 8x8 LED matrix.
NAME = 'ADA'
spi = SPI(0, baudrate=1000000, sck=Pin(18), mosi=Pin(19))
badge = max7219.Matrix8x8(spi, Pin(17), 1)
badge.brightness(3)

x = 8
while True:
    badge.fill(0)
    badge.text(NAME, x, 0, 1)
    badge.show()
    x -= 1
    # Each letter is 8 dots wide: start again when the name has gone.
    if x < -8 * len(NAME):
        x = 8
    time.sleep(0.08)
`;

const BADGE_C = `#include <LedControl.h>

// A name badge: the name scrolls across an 8x8 LED matrix.
// DIN on GP19, CLK on GP18, CS on GP17, one matrix.
LedControl badge(19, 18, 17, 1);

// Each letter is 8 rows of dots; a 1 lights that dot.
byte A[8] = {0x18, 0x24, 0x42, 0x42, 0x7E, 0x42, 0x42, 0x00};
byte D[8] = {0x78, 0x44, 0x42, 0x42, 0x42, 0x44, 0x78, 0x00};
byte* NAME[3] = {A, D, A};

void setup() {
  badge.shutdown(0, false);
  badge.setIntensity(0, 3);
}

void loop() {
  // Slide each letter in from the right, one column at a time.
  for (int letter = 0; letter < 3; letter++) {
    for (int shift = 8; shift >= -8; shift--) {
      for (int row = 0; row < 8; row++) {
        int bits = NAME[letter][row];
        badge.setRow(0, row, shift >= 0 ? bits >> shift : bits << -shift);
      }
      delay(60);
    }
  }
}
`;

// ---- 7. Weather e-paper that keeps its image ----------------------------------------

const PAPER_PY = `from machine import Pin, SPI
import epaper, dht, time

# A weather card: e-paper shows the reading and keeps it with no power.
sensor = dht.DHT22(Pin(15))
spi = SPI(0, baudrate=4000000, sck=Pin(18), mosi=Pin(19))
paper = epaper.EPD_2in9(spi, Pin(17), Pin(20), Pin(21), Pin(22))

sensor.measure()
# 0 is black ink; 0xff (anything else) is white paper.
paper.fill(0xff)
paper.text('Weather', 8, 8, 0)
paper.text('Temp ' + str(sensor.temperature()) + ' C', 8, 40, 0)
paper.text('Damp ' + str(sensor.humidity()) + ' %', 8, 64, 0)
# A full refresh takes about 2 seconds: BUSY stays high until it is done.
paper.show()
paper.sleep()
`;

const PAPER_C = `#include <SPI.h>
#include <GxEPD2_BW.h>
#include <DHT.h>

// A weather card: e-paper shows the reading and keeps it with no power.
// CS GP17, DC GP20, RST GP21, BUSY GP22.
GxEPD2_BW<GxEPD2_290_T94, GxEPD2_290_T94::HEIGHT> paper(GxEPD2_290_T94(17, 20, 21, 22));
DHT sensor(15, DHT22);

void setup() {
  sensor.begin();
  paper.init();
  paper.setFullWindow();
  paper.firstPage();
  do {
    paper.fillScreen(GxEPD_WHITE);
    paper.setTextColor(GxEPD_BLACK);
    paper.setCursor(8, 8);
    paper.print("Weather");
    paper.setCursor(8, 40);
    paper.print("Temp ");
    paper.print(sensor.readTemperature(), 1);
    paper.print(" C");
    paper.setCursor(8, 64);
    paper.print("Damp ");
    paper.print(sensor.readHumidity(), 1);
    paper.print(" %");
  } while (paper.nextPage());
  // A full refresh takes about 2 seconds. Then the picture stays, power or not.
  paper.hibernate();
}

void loop() {}
`;

// ---- 8. Mood ring with addressable LEDs ---------------------------------------------

const MOOD_PY = `from machine import Pin, ADC
import neopixel
import time

# A mood ring: the knob sets the mood, from calm blue to fiery red.
ring = neopixel.NeoPixel(Pin(2), 12)
knob = ADC(26)

while True:
    mood = knob.read_u16() >> 8
    # Low colour values keep the current down: 12 LEDs add up.
    ring.fill((mood // 4, 8, (255 - mood) // 4))
    ring.write()
    time.sleep(0.05)
`;

const MOOD_C = `#include <Adafruit_NeoPixel.h>

// A mood ring: the knob sets the mood, from calm blue to fiery red.
Adafruit_NeoPixel ring(12, 2, NEO_GRB + NEO_KHZ800);

void setup() {
  ring.begin();
}

void loop() {
  int mood = analogRead(26) / 4;
  // Low colour values keep the current down: 12 LEDs add up.
  ring.fill(ring.Color(mood / 4, 8, (255 - mood) / 4));
  ring.show();
  delay(50);
}
`;

/** LEDs need more current than a board Pin: the USB supply feeds the ring and the board's VBUS. */
const LED_SUPPLY = { def: 'usb-supply' } as const;

export const SCREEN_MISSIONS: MissionSpec[] = [
  {
    id: 'hello-on-an-lcd',
    topic,
    title: 'Hello on an LCD',
    summary:
      'A café wants a sign on its door. Wire a 16×2 LCD to the Pico-style board and make it say the café is open.',
    complete:
      'The sign is up. Two wires of I2C carry every letter, and the backpack on the LCD turns them into the dots of each character.',
    parts: [
      pico(CAFE_PY, { GP4: 'sda', GP5: 'scl' }),
      part('lcd', 'lcd-1602-i2c', { gnd: '-', vcc: 'v3', sda: 'sda', scl: 'scl' }),
    ],
    programs: { pico: { python: CAFE_PY, c: CAFE_C } },
    steps: [
      {
        id: 'add-lcd',
        text: 'The **Pico-style board** has a **Python** Program loaded. Select the board to read it.\n\nAdd the **16×2 LCD (I2C)**. Wire **GND** to **GND**, **VCC** to **3V3**, **SDA** to **GP4** and **SCL** to **GP5**.',
        add: ['lcd'],
        check: [
          exists('needs-lcd', 'lcd-1602-i2c'),
          sameNet('lcd-not-wired', pin('lcd-1602-i2c', 'gnd'), P('GND')),
          sameNet('lcd-not-wired', pin('lcd-1602-i2c', 'vcc'), P('3V3')),
          sameNet('lcd-not-wired', pin('lcd-1602-i2c', 'sda'), P('GP4')),
          sameNet('lcd-not-wired', pin('lcd-1602-i2c', 'scl'), P('GP5')),
        ],
      },
      {
        id: 'run-it',
        text: 'Press **Run**. The sign says the café is open. To try **C**, choose it for the board above the code: the C Program does the same.',
        tip: 'Press **Run** and watch the LCD.',
        check: [screenShows('lcd-blank', 'OPEN', 'lcd-1602-i2c')],
        play: [{ run: 0.5 }],
      },
    ],
    hints: {
      'needs-lcd': 'Drag a **16×2 LCD (I2C)** from the **Parts** drawer.',
      'lcd-not-wired':
        'The LCD needs four wires: **GND** to **GND**, **VCC** to **3V3**, **SDA** to **GP4** and **SCL** to **GP5**.',
      'lcd-blank':
        'The LCD shows no words yet. Check that **SDA** and **SCL** are not swapped. If there is an error under the code, it names the line that failed.',
    },
    deeper: {
      backpack:
        'The bare LCD needs at least six wires. The small board on its back, the **backpack**, is an I2C port expander: it turns two wires into eight outputs. The Program never sets a dot itself. It sends a letter code, and the LCD draws that letter from its own font.',
      'three-volts':
        'Many LCDs are made for 5 V. Here it runs from **3V3**, because the backpack pulls SDA and SCL up to its own supply. At 5 V it would pull the Pico’s Pins above 3.3 V, which they can’t take.',
    },
  },
  {
    id: 'bakery-queue-on-a-bare-lcd',
    topic,
    title: 'Bakery queue sign on a bare LCD',
    summary:
      'A bakery wants a “Now serving” sign. This time the LCD has no backpack: wire its six signal lines yourself, and set its contrast with a knob.',
    complete:
      'The queue sign counts. Without a backpack, the board drives the LCD’s own lines: RS picks command or letter, E says “read now”, and four data lines carry each byte in two halves.',
    parts: [
      pico(BAKERY_PY, { GP6: 'rs', GP7: 'e', GP8: 'd4', GP9: 'd5', GP10: 'd6', GP11: 'd7' }),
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
    programs: { pico: { python: BAKERY_PY, c: BAKERY_C } },
    steps: [
      {
        id: 'add-lcd',
        text: 'The board’s **Python** Program uses **GpioLcd** to drive a bare LCD. Select the board to read it.\n\nAdd the **16×2 LCD** (the one with 16 pins). Power it: **VSS** to **GND**, **VDD** to **VBUS** (5 V), and **RW** to **GND**, so the LCD only listens. Then the six signal lines: **RS** to **GP6**, **E** to **GP7**, and **D4**–**D7** to **GP8**–**GP11**.',
        add: ['lcd'],
        check: [
          exists('needs-lcd', 'lcd-1602'),
          sameNet('lcd-not-powered', pin('lcd-1602', 'vss'), P('GND')),
          sameNet('lcd-not-powered', pin('lcd-1602', 'vdd'), P('VBUS')),
          sameNet('lcd-not-powered', pin('lcd-1602', 'rw'), P('GND')),
          sameNet('lcd-not-wired', pin('lcd-1602', 'rs'), P('GP6')),
          sameNet('lcd-not-wired', pin('lcd-1602', 'e'), P('GP7')),
          sameNet('lcd-not-wired', pin('lcd-1602', 'd4'), P('GP8')),
          sameNet('lcd-not-wired', pin('lcd-1602', 'd5'), P('GP9')),
          sameNet('lcd-not-wired', pin('lcd-1602', 'd6'), P('GP10')),
          sameNet('lcd-not-wired', pin('lcd-1602', 'd7'), P('GP11')),
        ],
      },
      {
        id: 'add-contrast',
        text: 'Add a **10 kΩ potentiometer** for contrast: its ends to **VBUS** and **GND**, its middle pin to the LCD’s **V0**. Add a **220 Ω resistor** from **VBUS** to **A** (the backlight), and wire **K** to **GND**.',
        add: ['contrast', 'backlight'],
        play: [
          { set: ['contrast', 'resistance', 10000] },
          { set: ['contrast', 'wiper', 0.9] },
          { set: ['backlight', 'resistance', 220] },
        ],
        check: [
          sameNet('no-contrast', pin('potentiometer', 'wiper'), pin('lcd-1602', 'v0')),
          sameNet('no-backlight', pin('lcd-1602', 'k'), P('GND')),
        ],
      },
      {
        id: 'run-it',
        text: 'Press **Run**. The sign says who is being served, with a heart the Program drew dot by dot, and the ticket number goes up each second. Turn the knob: too far one way and the letters fade away, too far the other and every cell is a dark block.',
        tip: 'Press **Run** and watch the LCD. If it is blank, turn the contrast knob.',
        check: [screenShows('lcd-blank', 'Now serving', 'lcd-1602')],
        play: [{ run: 1.5 }],
      },
    ],
    hints: {
      'needs-lcd': 'Drag a **16×2 LCD** (the bare one, with 16 pins) from the **Parts** drawer.',
      'lcd-not-powered':
        'The LCD needs **VSS** on **GND**, **VDD** on **VBUS** and **RW** on **GND**.',
      'lcd-not-wired':
        'Check the six signal wires: **RS** to **GP6**, **E** to **GP7**, **D4** to **GP8**, **D5** to **GP9**, **D6** to **GP10** and **D7** to **GP11**.',
      'no-contrast':
        'The potentiometer’s middle pin goes to the LCD’s **V0**. Its ends go to **VBUS** and **GND**.',
      'no-backlight':
        'The backlight is an LED: **A** through a **220 Ω resistor** to **VBUS**, and **K** to **GND**.',
      'lcd-blank':
        'The LCD shows no words yet. Check that **E** and **RS** are not swapped, and turn the contrast knob. **Why isn’t it working?** can tell you more.',
    },
    deeper: {
      'four-bit':
        'The LCD has eight data lines, D0–D7. In 4-bit mode it uses only D4–D7 and takes each byte in two halves, top half first. That saves four of the board’s Pins and is only a little slower.',
      'logic-levels':
        'The LCD runs from 5 V, but the Pico’s Pins give only 3.3 V. That still counts as HIGH for the LCD’s inputs, so it works, as long as the LCD never drives a Pin back. Tying **RW** to GND keeps it listening.',
    },
  },
  {
    id: 'departure-board-on-a-20x4-lcd',
    topic,
    title: 'Departure board on a 20×4 LCD',
    summary:
      'A bus stop needs a board showing the next three buses. Two rows are not enough: use a 20×4 LCD, which has four rows of twenty characters.',
    complete:
      'The departure board is up. The 20×4 LCD is driven just like the 16×2: the Program only tells it which row and column to write to next.',
    parts: [
      pico(BUS_PY, { GP4: 'sda', GP5: 'scl' }),
      part('lcd', 'lcd-2004-i2c', { gnd: '-', vcc: 'v3', sda: 'sda', scl: 'scl' }),
    ],
    programs: { pico: { python: BUS_PY, c: BUS_C } },
    steps: [
      {
        id: 'add-lcd',
        text: 'The board’s **Python** Program writes one bus on each row. Select the board to read it.\n\nAdd the **20×4 LCD (I2C)**. Wire **GND** to **GND**, **VCC** to **3V3**, **SDA** to **GP4** and **SCL** to **GP5**.',
        add: ['lcd'],
        check: [
          exists('needs-lcd', 'lcd-2004-i2c'),
          sameNet('lcd-not-wired', pin('lcd-2004-i2c', 'gnd'), P('GND')),
          sameNet('lcd-not-wired', pin('lcd-2004-i2c', 'vcc'), P('3V3')),
          sameNet('lcd-not-wired', pin('lcd-2004-i2c', 'sda'), P('GP4')),
          sameNet('lcd-not-wired', pin('lcd-2004-i2c', 'scl'), P('GP5')),
        ],
      },
      {
        id: 'run-it',
        text: 'Press **Run**. Four rows fill: a heading, then three buses. Change a time in the Program and run it again.',
        tip: 'Press **Run** and watch the LCD.',
        check: [screenShows('lcd-blank', 'Seafront', 'lcd-2004-i2c')],
        play: [{ run: 0.5 }],
      },
    ],
    hints: {
      'needs-lcd': 'Drag a **20×4 LCD (I2C)** from the **Parts** drawer.',
      'lcd-not-wired':
        'The LCD needs four wires: **GND** to **GND**, **VCC** to **3V3**, **SDA** to **GP4** and **SCL** to **GP5**.',
      'lcd-blank':
        'The LCD shows no words yet. Check that **SDA** and **SCL** are not swapped, and that its **Address** Setting is 0x27, as the Program says.',
    },
    deeper: {
      'row-order':
        'Inside the LCD, row 2 carries on from where row 0 ends, and row 3 from row 1. So text that runs past the end of row 0 shows up on row 2, not row 1. That’s why the Program moves to each row before writing it.',
    },
  },
  {
    id: 'distance-meter-on-an-oled',
    topic,
    title: 'Distance meter on an OLED',
    summary:
      'Help a driver park in a tight garage: an ultrasonic sensor measures the gap to the wall, and an OLED shows it in centimetres.',
    complete:
      'Your parking helper works. Real parking sensors use the same trick: time an echo, then turn that time into a distance.',
    // The board's 3.3 V feeds the red rail, for the sensor and the screen.
    supply: null,
    parts: [
      pico(PARKING_PY, { GP2: 'trig', GP3: 'echo', GP4: 'sda', GP5: 'scl', '3V3': '+' }),
      part('sensor', 'ultrasonic-sensor', { vcc: '+', trig: 'trig', echo: 'echo', gnd: '-' }),
      part('oled', 'oled-screen', { gnd: '-', vcc: '+', scl: 'scl', sda: 'sda' }),
    ],
    programs: { pico: { python: PARKING_PY, c: PARKING_C } },
    steps: [
      {
        id: 'add-sensor',
        text: 'The board’s **Python** Program sends a short beep of sound, then times how long its echo takes. Select the board to read it.\n\nAdd the **ultrasonic sensor**. Wire **VCC** to **3V3**, **Trig** to **GP2**, **Echo** to **GP3** and **GND** to **GND**.',
        add: ['sensor'],
        check: [
          exists('needs-sensor', 'ultrasonic-sensor'),
          sameNet('sensor-not-wired', pin('ultrasonic-sensor', 'vcc'), P('3V3')),
          sameNet('sensor-not-wired', pin('ultrasonic-sensor', 'trig'), P('GP2')),
          sameNet('sensor-not-wired', pin('ultrasonic-sensor', 'echo'), P('GP3')),
          sameNet('sensor-not-wired', pin('ultrasonic-sensor', 'gnd'), P('GND')),
        ],
      },
      {
        id: 'add-screen',
        text: 'Now add the **OLED screen**. Wire **GND** to **GND**, **VCC** to **3V3**, **SCL** to **GP5** and **SDA** to **GP4**.',
        add: ['oled'],
        check: [
          sameNet('screen-not-wired', pin('oled-screen', 'gnd'), P('GND')),
          sameNet('screen-not-wired', pin('oled-screen', 'vcc'), P('3V3')),
          sameNet('screen-not-wired', pin('oled-screen', 'scl'), P('GP5')),
          sameNet('screen-not-wired', pin('oled-screen', 'sda'), P('GP4')),
        ],
      },
      {
        id: 'park',
        text: 'Press **Run**. The screen shows 100 cm. Now drive closer: select the sensor and set its **Distance** to **20 cm**. The number and the bar follow.',
        tip: 'Press **Run**, then select the sensor and set **Distance** to 20 cm.',
        check: [screenShows('not-closer', '20 cm', 'oled-screen')],
        play: [{ run: 0.5 }, { stimulus: ['sensor', 'distance', 20] }, { run: 0.6 }],
      },
    ],
    hints: {
      'needs-sensor': 'Drag an **ultrasonic sensor** from the **Parts** drawer.',
      'sensor-not-wired':
        'The sensor needs four wires: **VCC** to **3V3**, **Trig** to **GP2**, **Echo** to **GP3** and **GND** to **GND**.',
      'screen-not-wired':
        'The screen needs four wires: **GND** to **GND**, **VCC** to **3V3**, **SCL** to **GP5** and **SDA** to **GP4**.',
      'not-closer':
        'The screen doesn’t show 20 cm yet. Keep it running, select the sensor and set **Distance** to 20.',
    },
    deeper: {
      echo: 'Sound travels about 343 metres a second, or 0.0343 cm a microsecond. It goes to the wall and back, so each centimetre of gap adds about 2 ÷ 0.0343 ≈ 58 microseconds. That is why the Program divides by 58.',
      'five-volts':
        'The common HC-SR04 sensor needs 5 V, and its Echo would then be 5 V too: too much for a Pico Pin. Use a 3.3 V sensor, or a divider or level shifter on Echo.',
    },
  },
  {
    id: 'thermometer-dial-on-a-tft',
    topic,
    title: 'Thermometer dial on a TFT',
    summary:
      'A greenhouse needs a thermometer you can read from the door. Draw a dial with a needle on a colour TFT screen.',
    complete:
      'The greenhouse has its dial. The needle is just a line, worked out with sine and cosine and drawn again each time the reading changes.',
    parts: [
      pico(DIAL_PY, {
        GP15: 'data',
        GP18: 'sck',
        GP19: 'mosi',
        GP17: 'cs',
        GP20: 'dc',
        GP21: 'res',
      }),
      part('sensor', 'dht22', { vcc: 'v3', data: 'data', gnd: '-' }),
      part('tft', 'tft-ili9341', {
        gnd: '-',
        vcc: 'v3',
        led: 'v3',
        sck: 'sck',
        mosi: 'mosi',
        cs: 'cs',
        dc: 'dc',
        res: 'res',
      }),
    ],
    programs: { pico: { python: DIAL_PY, c: DIAL_C } },
    steps: [
      {
        id: 'add-sensor',
        text: 'The board’s **Python** Program reads a **DHT22** every two seconds and draws a dial. Select the board to read it.\n\nAdd the **DHT22**. Wire **VCC** to **3V3**, **DATA** to **GP15** and **GND** to **GND**.',
        add: ['sensor'],
        check: [
          sameNet('sensor-not-wired', pin('dht22', 'vcc'), P('3V3')),
          sameNet('sensor-not-wired', pin('dht22', 'data'), P('GP15')),
          sameNet('sensor-not-wired', pin('dht22', 'gnd'), P('GND')),
        ],
      },
      {
        id: 'add-tft',
        text: 'Add the **2.4" TFT**. It talks over **SPI**: **SCK** to **GP18**, **MOSI** to **GP19** and **CS** to **GP17**. Then **DC** to **GP20** and **RESET** to **GP21**. Power it from **3V3** on **VCC** and **LED**, and **GND** to **GND**.',
        add: ['tft'],
        check: [
          sameNet('tft-not-wired', pin('tft-ili9341', 'sck'), P('GP18')),
          sameNet('tft-not-wired', pin('tft-ili9341', 'mosi'), P('GP19')),
          sameNet('tft-not-wired', pin('tft-ili9341', 'cs'), P('GP17')),
          sameNet('tft-not-wired', pin('tft-ili9341', 'dc'), P('GP20')),
          sameNet('tft-not-wired', pin('tft-ili9341', 'res'), P('GP21')),
          sameNet('tft-not-powered', pin('tft-ili9341', 'vcc'), P('3V3')),
          sameNet('tft-not-powered', pin('tft-ili9341', 'gnd'), P('GND')),
        ],
      },
      {
        id: 'warm-up',
        text: 'Press **Run**. The needle points to 20 °C. The sun comes out: select the DHT22 and set its **Temperature** to **30**. Two seconds later the needle swings right.',
        tip: 'Press **Run**, then set the DHT22’s **Temperature** to 30.',
        check: [screenShows('not-warmer', '30.0 C', 'tft-ili9341')],
        play: [{ run: 1 }, { stimulus: ['sensor', 'temperature', 30] }, { run: 2.5 }],
      },
    ],
    hints: {
      'sensor-not-wired':
        'The DHT22 needs three wires: **VCC** to **3V3**, **DATA** to **GP15** and **GND** to **GND**.',
      'tft-not-wired':
        'Check the five signal wires: **SCK** to **GP18**, **MOSI** to **GP19**, **CS** to **GP17**, **DC** to **GP20** and **RESET** to **GP21**.',
      'tft-not-powered': 'The TFT needs **VCC** on **3V3** and **GND** on **GND**.',
      'not-warmer':
        'The dial doesn’t show 30.0 C yet. Keep it running, set the DHT22’s **Temperature** to 30, and wait two seconds.',
    },
    deeper: {
      'sine-cosine':
        'The needle turns through half a circle, π radians, from 0 °C to 40 °C. For an angle a, the tip is R × cos(a) across and R × sin(a) up from the middle. The screen’s y grows downwards, so the Program takes it away.',
      'rub-out':
        'A TFT keeps every pixel it was given. To move the needle, the Program first draws the old needle again in black, then the new one in red. Clearing the whole screen would make it flicker.',
    },
  },
  {
    id: 'scrolling-name-badge',
    topic,
    title: 'Scrolling name badge on a matrix',
    summary: 'Make a name badge for a maker fair: a name that scrolls across an 8×8 LED matrix.',
    complete:
      'Your badge scrolls. The matrix chip keeps all 64 dots lit, so the board only sends a new picture now and then.',
    parts: [
      pico(BADGE_PY, { GP18: 'sck', GP19: 'mosi', GP17: 'cs' }),
      part('matrix', 'max7219-matrix', { gnd: '-', vcc: 'v5', sck: 'sck', mosi: 'mosi', cs: 'cs' }),
    ],
    programs: { pico: { python: BADGE_PY, c: BADGE_C } },
    steps: [
      {
        id: 'add-matrix',
        text: 'The board’s **Python** Program slides a name across the matrix. Select the board to read it, and put your own name in **NAME**.\n\nAdd the **MAX7219 LED matrix**. Wire **VCC** to **VBUS** (5 V) and **GND** to **GND**. Then **CLK** to **GP18**, **DIN** to **GP19** and **CS** to **GP17**.',
        add: ['matrix'],
        check: [
          exists('needs-matrix', 'max7219-matrix'),
          sameNet('matrix-not-powered', pin('max7219-matrix', 'vcc'), P('VBUS')),
          sameNet('matrix-not-powered', pin('max7219-matrix', 'gnd'), P('GND')),
          sameNet('matrix-not-wired', pin('max7219-matrix', 'sck'), P('GP18')),
          sameNet('matrix-not-wired', pin('max7219-matrix', 'mosi'), P('GP19')),
          sameNet('matrix-not-wired', pin('max7219-matrix', 'cs'), P('GP17')),
        ],
      },
      {
        id: 'run-it',
        text: 'Press **Run**. The name slides in from the right, one column at a time.',
        tip: 'Press **Run** and watch the matrix.',
        check: [screenShows('matrix-dark', undefined, 'max7219-matrix')],
        play: [{ run: 0.6 }],
      },
    ],
    hints: {
      'needs-matrix': 'Drag a **MAX7219 LED matrix** from the **Parts** drawer.',
      'matrix-not-powered':
        'The matrix needs **VCC** on **VBUS** (5 V) and **GND** on **GND**. Its 64 LEDs want more than 3.3 V.',
      'matrix-not-wired':
        'Check the three signal wires: **CLK** to **GP18**, **DIN** to **GP19** and **CS** to **GP17**.',
      'matrix-dark':
        'The matrix stays dark. Check **DIN** and **CLK** are not swapped. **Why isn’t it working?** can tell you more.',
    },
    deeper: {
      scrolling:
        'Scrolling is drawing the same text again, one dot further left each time. The Program clears the picture, draws the name at x, then takes 1 from x. Once the whole name has gone past, x starts again at the right.',
      multiplexing:
        'The MAX7219 lights one row of 8 dots at a time, very fast. Your eye blends the rows into one picture. That way 64 LEDs need only 16 wires from the chip, and 3 from the board.',
    },
  },
  {
    id: 'weather-e-paper',
    topic,
    title: 'Weather e-paper that keeps its image',
    summary:
      'Make a weather card for a garden shed with no mains power. E-paper shows the reading, then keeps it without using any power at all.',
    complete:
      'Your weather card works. E-paper only uses power to change the picture, which is why it’s used for shop shelf labels and e-readers.',
    parts: [
      pico(PAPER_PY, {
        GP15: 'data',
        GP18: 'sck',
        GP19: 'mosi',
        GP17: 'cs',
        GP20: 'dc',
        GP21: 'res',
        GP22: 'busy',
      }),
      part('sensor', 'dht22', { vcc: 'v3', data: 'data', gnd: '-' }),
      part('paper', 'epaper-29', {
        gnd: '-',
        vcc: 'v3',
        sck: 'sck',
        mosi: 'mosi',
        cs: 'cs',
        dc: 'dc',
        res: 'res',
        busy: 'busy',
      }),
    ],
    programs: { pico: { python: PAPER_PY, c: PAPER_C } },
    steps: [
      {
        id: 'add-sensor',
        text: 'The board’s **Python** Program reads a **DHT22** once and draws the reading on e-paper. Select the board to read it.\n\nAdd the **DHT22**. Wire **VCC** to **3V3**, **DATA** to **GP15** and **GND** to **GND**.',
        add: ['sensor'],
        check: [
          sameNet('sensor-not-wired', pin('dht22', 'vcc'), P('3V3')),
          sameNet('sensor-not-wired', pin('dht22', 'data'), P('GP15')),
          sameNet('sensor-not-wired', pin('dht22', 'gnd'), P('GND')),
        ],
      },
      {
        id: 'add-paper',
        text: 'Add the **2.9" e-paper**. It talks over **SPI**: **CLK** to **GP18**, **DIN** to **GP19** and **CS** to **GP17**. Then **DC** to **GP20**, **RST** to **GP21** and **BUSY** to **GP22**. Power it from **3V3** and **GND**.',
        add: ['paper'],
        check: [
          sameNet('paper-not-wired', pin('epaper-29', 'sck'), P('GP18')),
          sameNet('paper-not-wired', pin('epaper-29', 'mosi'), P('GP19')),
          sameNet('paper-not-wired', pin('epaper-29', 'cs'), P('GP17')),
          sameNet('paper-not-wired', pin('epaper-29', 'dc'), P('GP20')),
          sameNet('paper-not-wired', pin('epaper-29', 'res'), P('GP21')),
          sameNet('paper-not-wired', pin('epaper-29', 'busy'), P('GP22')),
          sameNet('paper-not-powered', pin('epaper-29', 'vcc'), P('3V3')),
          sameNet('paper-not-powered', pin('epaper-29', 'gnd'), P('GND')),
        ],
      },
      {
        id: 'run-it',
        text: 'Press **Run** and watch the panel. It flashes as it refreshes, for about two seconds, then shows the reading. The Program has ended, but the picture stays.',
        tip: 'Press **Run** and wait about three seconds.',
        check: [screenShows('paper-blank', 'Temp 20.0 C', 'epaper-29')],
        play: [{ run: 3 }],
      },
    ],
    hints: {
      'sensor-not-wired':
        'The DHT22 needs three wires: **VCC** to **3V3**, **DATA** to **GP15** and **GND** to **GND**.',
      'paper-not-wired':
        'Check the six signal wires: **CLK** to **GP18**, **DIN** to **GP19**, **CS** to **GP17**, **DC** to **GP20**, **RST** to **GP21** and **BUSY** to **GP22**.',
      'paper-not-powered': 'The e-paper needs **VCC** on **3V3** and **GND** on **GND**.',
      'paper-blank':
        'The panel shows no reading yet. A refresh takes about two seconds, so keep it running. If **BUSY** isn’t wired, the Program can’t tell when it has finished.',
    },
    deeper: {
      ink: 'Each dot of e-paper is a tiny capsule of black and white grains. A voltage pulls one colour to the top. Once the voltage is gone, the grains stay where they are, so the picture stays too.',
      battery:
        'A shed card could wake once an hour, read the sensor, refresh for two seconds, then sleep. Most of the time it uses almost nothing, so a small battery lasts for months.',
    },
  },
  {
    id: 'mood-ring',
    topic,
    title: 'Mood ring with addressable LEDs',
    summary:
      'Build a mood lamp: a ring of 12 addressable LEDs glows from calm blue to fiery red as you turn a knob.',
    complete:
      'Your mood ring glows. One data wire sets every LED’s colour, and the resistor and capacitor keep the LEDs safe, as real guides advise.',
    supply: LED_SUPPLY,
    parts: [
      pico(MOOD_PY, { GP2: 'data', GP26: 'knob', VBUS: '+' }),
      res('ring-data', 'data', 'ring-din', 330),
      cap('ring-cap', '+', '-', 1000e-6),
      part('ring', 'led-ring-12', { din: 'ring-din', vcc: '+', gnd: '-' }),
      pot('knob', 'v3', 'knob', '-'),
    ],
    programs: { pico: { python: MOOD_PY, c: MOOD_C } },
    steps: [
      {
        id: 'add-ring',
        text: 'A USB supply feeds 5 V to the red rail, and the board takes its power from there. The board’s **Python** Program sets the colour of every LED. Select the board to read it.\n\nAdd the **LED ring**, with a **330 Ω resistor** from **GP2** to its **DIN**. Add a **1000 µF capacitor** across the rails. Wire the ring’s **VCC** to **+** and **GND** to **−**.',
        add: ['ring-data', 'ring-cap', 'ring'],
        play: [
          { set: ['ring-data', 'resistance', 330] },
          { set: ['ring-cap', 'capacitance', 1000e-6] },
        ],
        check: [
          exists('needs-ring', 'led-ring-12'),
          sameNet('ring-not-powered', pin('led-ring-12', 'vcc'), { supply: '+' }),
          sameNet('ring-not-powered', pin('led-ring-12', 'gnd'), { supply: '-' }),
          exists('needs-capacitor', 'capacitor'),
        ],
      },
      {
        id: 'add-knob',
        text: 'Add a **potentiometer** as the mood knob. Wire one end to **3V3**, the other to **GND**, and its middle pin to **GP26**. Press **Run**: every LED glows.',
        add: ['knob'],
        check: [
          sameNet('knob-not-wired', pin('potentiometer', 'wiper'), P('GP26')),
          ledsLit('ring-dark', 'led-ring-12', 12),
        ],
        play: [{ run: 0.3 }],
      },
    ],
    hints: {
      'needs-ring': 'Drag a **12-LED ring** from the **Parts** drawer.',
      'ring-not-powered':
        'The ring needs **VCC** on the red **+** rail and **GND** on the blue **−** rail.',
      'needs-capacitor':
        'Add a **1000 µF capacitor** across the rails: **+** to **+**, **−** to **−**. It gives the LEDs a quick burst of current when they change.',
      'knob-not-wired':
        'The knob’s middle pin goes to **GP26**. Its ends go to **3V3** and **GND**.',
      'ring-dark':
        'The ring stays dark. Check the **330 Ω resistor** goes from **GP2** to **DIN**, not to **DOUT**. Then press **Run**.',
    },
    deeper: {
      power:
        'Each LED has a red, a green and a blue part, each taking up to 20 mA at full brightness. Twelve LEDs at full white could take 12 × 3 × 20 = 720 mA: more than a board’s 5 V Pin should give. That’s why the ring has its own supply, and the Program keeps the colours low.',
      'data-chain':
        'Each LED keeps the first 24 bits that reach it, its own colour, and passes the rest on through DOUT. So one wire reaches them all. The 330 Ω resistor softens the edges of the data pulses, and stops the line ringing.',
    },
  },
];
