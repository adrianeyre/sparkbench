import type { TemplateSpec } from '../layout';
import { ledWithResistor, part } from './parts';

/**
 * Templates for the input parts (#242, ADR-0094): the membrane keypads, the
 * rotary encoder, the joystick, the 5-way switch, the touch keypad and the AD
 * keypad, each with a Program in C or Python that shows what it reads.
 */

const KEYPAD_SERIAL = `#include <Keypad.h>

// The 4x4 keypad: 4 row Pins and 4 column Pins. The library scans them.
const byte ROWS = 4;
const byte COLS = 4;
char keys[ROWS][COLS] = {
  {'1', '2', '3', 'A'},
  {'4', '5', '6', 'B'},
  {'7', '8', '9', 'C'},
  {'*', '0', '#', 'D'}
};
byte rowPins[ROWS] = {9, 8, 7, 6};
byte colPins[COLS] = {5, 4, 3, 2};
Keypad keypad = Keypad(makeKeymap(keys), rowPins, colPins, ROWS, COLS);

void setup() {
  Serial.begin(9600);
  pinMode(13, OUTPUT);
  Serial.println("Press a key.");
}

void loop() {
  char key = keypad.getKey();
  if (key != NO_KEY) {
    Serial.print("Key: ");
    Serial.println(key);
  }
  // The LED stays lit while a key is held down.
  digitalWrite(13, keypad.getState() == PRESSED || keypad.getState() == HOLD ? HIGH : LOW);
}
`;

const PICO_KEYPAD_SCANNER = `# Scans a 3x4 keypad by hand: one column LOW at a time,
# then each row that reads LOW has its key pressed.
from machine import Pin
import time

KEYS = ["123", "456", "789", "*0#"]
rows = []
for n in (2, 3, 4, 5):
    rows.append(Pin(n, Pin.IN, Pin.PULL_UP))
cols = []
for n in (6, 7, 8):
    cols.append(Pin(n, Pin.IN))
led = Pin(25, Pin.OUT)

def scan():
    for c, col in enumerate(cols):
        col.init(Pin.OUT)
        col.value(0)
        for r, row in enumerate(rows):
            if row.value() == 0:
                col.init(Pin.IN)
                return KEYS[r][c]
        col.init(Pin.IN)
    return None

last = None
while True:
    key = scan()
    if key != last and key is not None:
        print("Key:", key)
    led.value(1 if key else 0)
    last = key
    time.sleep_ms(20)
`;

const STRIP_OF_FOUR = `// The 1x4 keypad: COM to GND, and each key to its own Pin.
// A key reads LOW while it is pressed.
int keyPins[4] = {2, 3, 4, 5};
int ledPins[4] = {9, 10, 11, 12};

void setup() {
  for (int i = 0; i < 4; i++) {
    pinMode(keyPins[i], INPUT_PULLUP);
    pinMode(ledPins[i], OUTPUT);
  }
}

void loop() {
  for (int i = 0; i < 4; i++) {
    digitalWrite(ledPins[i], digitalRead(keyPins[i]) == LOW ? HIGH : LOW);
  }
}
`;

const ENCODER_DIMMER = `#include <Encoder.h>

// The Encoder library counts 4 steps for each click of the knob.
Encoder knob(2, 3);
long shown = -1;

void setup() {
  Serial.begin(9600);
  pinMode(4, INPUT_PULLUP);
  pinMode(9, OUTPUT);
}

void loop() {
  long clicks = knob.read() / 4;
  if (clicks < 0) {
    clicks = 0;
    knob.write(0);
  }
  if (clicks > 10) {
    clicks = 10;
    knob.write(40);
  }
  // Press the knob to go back to 0.
  if (digitalRead(4) == LOW) {
    clicks = 0;
    knob.write(0);
  }
  if (clicks != shown) {
    shown = clicks;
    Serial.print("Brightness: ");
    Serial.println(clicks);
    analogWrite(9, clicks * 25);
  }
}
`;

const PICO_ROTARY = `# RotaryIRQ counts the knob's clicks with Pin interrupts.
from rotary_irq_rp2 import RotaryIRQ
from machine import Pin, PWM
import time

r = RotaryIRQ(pin_num_clk=14, pin_num_dt=15, min_val=0, max_val=10,
              range_mode=RotaryIRQ.RANGE_BOUNDED)
button = Pin(13, Pin.IN, Pin.PULL_UP)
led = PWM(Pin(16))
led.freq(1000)

last = -1
while True:
    if button.value() == 0:
        r.set(value=0)
    value = r.value()
    if value != last:
        print("Brightness:", value)
        led.duty_u16(value * 6553)
        last = value
    time.sleep_ms(20)
`;

const TOUCH_PADS = `#include <Wire.h>
#include <Adafruit_MPR121.h>

// The touch keypad answers on I2C at 0x5A. Touch a pad to see its number.
Adafruit_MPR121 cap = Adafruit_MPR121();
uint16_t before = 0;

void setup() {
  Serial.begin(9600);
  pinMode(13, OUTPUT);
  if (!cap.begin(0x5A)) {
    Serial.println("No touch keypad found. Check its wires.");
    while (true) {
    }
  }
  Serial.println("Touch a pad.");
}

void loop() {
  uint16_t now = cap.touched();
  for (int i = 0; i < 12; i++) {
    if ((now & (1 << i)) && !(before & (1 << i))) {
      Serial.print(i);
      Serial.println(" touched");
    }
  }
  digitalWrite(13, now != 0 ? HIGH : LOW);
  before = now;
  delay(10);
}
`;

const PICO_TOUCH = `# Reads the 12 touch pads over I2C and lights the LED while one is touched.
from machine import Pin, I2C
import mpr121
import time

i2c = I2C(0, sda=Pin(4), scl=Pin(5))
pads = mpr121.MPR121(i2c, 0x5A)
led = Pin(25, Pin.OUT)
before = 0

while True:
    now = pads.touched()
    for i in range(12):
        if now & (1 << i) and not before & (1 << i):
            print("Pad", i, "touched")
    led.value(1 if now else 0)
    before = now
    time.sleep_ms(20)
`;

const JOYSTICK = `// The joystick gives two voltages: X on A0 and Y on A1.
// The LEDs brighten as you push the stick right and up.
void setup() {
  Serial.begin(9600);
  pinMode(2, INPUT_PULLUP);
  pinMode(9, OUTPUT);
  pinMode(10, OUTPUT);
}

void loop() {
  int x = analogRead(A0);
  int y = analogRead(A1);
  bool pressed = digitalRead(2) == LOW;
  analogWrite(9, x / 4);
  analogWrite(10, y / 4);
  Serial.print("X: ");
  Serial.print(x);
  Serial.print("  Y: ");
  Serial.print(y);
  Serial.println(pressed ? "  pressed" : "");
  delay(200);
}
`;

const MENU_BUTTONS = `// The 5-way switch: one Pin for each way, LOW while pushed.
// The AD keypad: 5 buttons on A0, each with its own reading.
int navPins[5] = {2, 3, 4, 5, 6};
String navNames[5] = {"Up", "Down", "Left", "Right", "Middle"};

String adButton(int reading) {
  if (reading < 70) return "Button 1";
  if (reading < 240) return "Button 2";
  if (reading < 420) return "Button 3";
  if (reading < 620) return "Button 4";
  if (reading < 880) return "Button 5";
  return "";
}

String shown = "";

void setup() {
  Serial.begin(9600);
  pinMode(13, OUTPUT);
  for (int i = 0; i < 5; i++) {
    pinMode(navPins[i], INPUT_PULLUP);
  }
}

void loop() {
  String now = adButton(analogRead(A0));
  for (int i = 0; i < 5; i++) {
    if (digitalRead(navPins[i]) == LOW) {
      now = navNames[i];
    }
  }
  if (now != shown) {
    if (now != "") {
      Serial.println(now);
    }
    shown = now;
  }
  digitalWrite(13, now != "" ? HIGH : LOW);
  delay(10);
}
`;

const PICO_KEYPAD_4X4 = `# Scans the 4x4 keypad: one column LOW at a time, then each
# row that reads LOW has its key pressed. The LED lights while one is held.
from machine import Pin
import time

KEYS = ["123A", "456B", "789C", "*0#D"]
rows = []
for n in (2, 3, 4, 5):
    rows.append(Pin(n, Pin.IN, Pin.PULL_UP))
cols = []
for n in (6, 7, 8, 9):
    cols.append(Pin(n, Pin.IN))
led = Pin(15, Pin.OUT)

def scan():
    for c, col in enumerate(cols):
        col.init(Pin.OUT)
        col.value(0)
        for r, row in enumerate(rows):
            if row.value() == 0:
                col.init(Pin.IN)
                return KEYS[r][c]
        col.init(Pin.IN)
    return None

last = None
while True:
    key = scan()
    if key != last and key is not None:
        print("Key:", key)
    led.value(1 if key else 0)
    last = key
    time.sleep_ms(20)
`;

const PICO_STRIP_OF_FOUR = `# The 1x4 keypad: COM to GND, and each key to its own Pin with a pull-up.
# A key reads 0 while it is pressed and lights the LED in the same place.
from machine import Pin
import time

keys = []
for n in (2, 3, 4, 5):
    keys.append(Pin(n, Pin.IN, Pin.PULL_UP))
leds = []
for n in (10, 11, 12, 13):
    leds.append(Pin(n, Pin.OUT))

while True:
    for i in range(4):
        pressed = keys[i].value() == 0
        leds[i].value(1 if pressed else 0)
    time.sleep_ms(10)
`;

const PICO_JOYSTICK = `# The joystick gives two voltages: X on GP26 and Y on GP27.
# The LEDs brighten as you push the stick right and up.
from machine import Pin, ADC, PWM
import time

x_axis = ADC(26)
y_axis = ADC(27)
button = Pin(15, Pin.IN, Pin.PULL_UP)
led_x = PWM(Pin(16))
led_y = PWM(Pin(17))
led_x.freq(1000)
led_y.freq(1000)

while True:
    x = x_axis.read_u16()
    y = y_axis.read_u16()
    led_x.duty_u16(x)
    led_y.duty_u16(y)
    pressed = "  pressed" if button.value() == 0 else ""
    print("X: " + str(x) + "  Y: " + str(y) + pressed)
    time.sleep_ms(200)
`;

const PICO_MENU_BUTTONS = `# The 5-way switch: one Pin for each way, 0 while pushed.
# The AD keypad: 5 buttons on GP26, each with its own reading.
from machine import Pin, ADC
import time

NAMES = ["Up", "Down", "Left", "Right", "Middle"]
nav = []
for n in (2, 3, 4, 5, 6):
    nav.append(Pin(n, Pin.IN, Pin.PULL_UP))
ad = ADC(26)
led = Pin(15, Pin.OUT)

def ad_button(reading):
    if reading < 4500:
        return "Button 1"
    if reading < 15000:
        return "Button 2"
    if reading < 26500:
        return "Button 3"
    if reading < 40000:
        return "Button 4"
    if reading < 56000:
        return "Button 5"
    return ""

shown = ""
while True:
    now = ad_button(ad.read_u16())
    for i in range(5):
        if nav[i].value() == 0:
            now = NAMES[i]
    if now != shown:
        if now != "":
            print(now)
        shown = now
    led.value(1 if now != "" else 0)
    time.sleep_ms(10)
`;

const NANO_POWER = { VIN: '+', GND: '-', GND2: '-' };

export const INPUT_PARTS: readonly TemplateSpec[] = [
  {
    id: 'keypad-4x4-serial',
    topic: 'switches-and-buttons',
    title: 'Keypad to the Serial monitor',
    summary:
      'A 4×4 membrane keypad is 16 switches in a grid of rows and columns. The Keypad library scans it and prints each key you press.',
    run: 'Press **Run** and open the **Serial monitor**. Press a key on the keypad: its legend is printed, and the LED lights while you hold it.',
    parts: [
      {
        ...part('board', 'microcontroller', {
          ...NANO_POWER,
          D9: 'r1',
          D8: 'r2',
          D7: 'r3',
          D6: 'r4',
          D5: 'c1',
          D4: 'c2',
          D3: 'c3',
          D2: 'c4',
          D13: 'd13',
        }),
        program: KEYPAD_SERIAL,
      },
      part('keypad', 'keypad-4x4', {
        r1: 'r1',
        r2: 'r2',
        r3: 'r3',
        r4: 'r4',
        c1: 'c1',
        c2: 'c2',
        c3: 'c3',
        c4: 'c4',
      }),
      ...ledWithResistor('led', 'd13', '-', 'green', 330),
    ],
  },
  {
    id: 'pico-keypad-scanner',
    topic: 'switches-and-buttons',
    title: 'Scan a keypad in Python',
    summary:
      'A Pico-style board scans a 3×4 keypad itself: it pulls one column LOW at a time and looks for a row that goes LOW with it.',
    run: "Press **Run** and open the **Serial monitor**. Press a key: the board prints it and lights its own LED. Hold three keys at three corners of a square and the fourth corner's key shows up too: that is ghosting.",
    parts: [
      {
        ...part('pico', 'pico-board', {
          GND: '-',
          GP2: 'r1',
          GP3: 'r2',
          GP4: 'r3',
          GP5: 'r4',
          GP6: 'c1',
          GP7: 'c2',
          GP8: 'c3',
        }),
        program: PICO_KEYPAD_SCANNER,
        programLanguage: 'python',
      },
      part('keypad', 'keypad-3x4', {
        r1: 'r1',
        r2: 'r2',
        r3: 'r3',
        r4: 'r4',
        c1: 'c1',
        c2: 'c2',
        c3: 'c3',
      }),
    ],
  },
  {
    id: 'keypad-1x4-leds',
    topic: 'switches-and-buttons',
    title: 'Four keys, four LEDs',
    summary:
      'A 1×4 keypad has one common line and a line for each key. With INPUT_PULLUP, each key reads LOW while pressed and lights its own LED.',
    run: 'Press **Run**, then press the keys: each one lights the LED in the same place.',
    parts: [
      {
        ...part('board', 'microcontroller', {
          ...NANO_POWER,
          D2: 'k1',
          D3: 'k2',
          D4: 'k3',
          D5: 'k4',
          D9: 'l1',
          D10: 'l2',
          D11: 'l3',
          D12: 'l4',
        }),
        program: STRIP_OF_FOUR,
      },
      part('keys', 'keypad-1x4', { com: '-', k1: 'k1', k2: 'k2', k3: 'k3', k4: 'k4' }),
      ...ledWithResistor('led1', 'l1', '-', 'red', 330),
      ...ledWithResistor('led2', 'l2', '-', 'yellow', 330),
      ...ledWithResistor('led3', 'l3', '-', 'green', 330),
      ...ledWithResistor('led4', 'l4', '-', 'blue', 330),
    ],
  },
  {
    id: 'encoder-dimmer',
    topic: 'switches-and-buttons',
    title: 'Rotary encoder dimmer',
    summary:
      'A rotary encoder turns with clicks and no end stop. The Encoder library counts its pulses, and the count sets how bright the LED is.',
    run: 'Press **Run**. Drag or scroll the knob to turn it: each click makes the LED brighter or dimmer, from 0 to 10. Press the knob to go back to 0.',
    parts: [
      {
        ...part('board', 'microcontroller', {
          ...NANO_POWER,
          '5V': 'v5',
          D2: 'clk',
          D3: 'dt',
          D4: 'sw',
          D9: 'd9',
        }),
        program: ENCODER_DIMMER,
      },
      part('encoder', 'rotary-encoder', { clk: 'clk', dt: 'dt', sw: 'sw', vcc: 'v5', gnd: '-' }),
      ...ledWithResistor('led', 'd9', '-', 'yellow', 330),
    ],
  },
  {
    id: 'pico-rotary-encoder',
    topic: 'switches-and-buttons',
    title: 'Rotary encoder in Python',
    summary:
      'A Pico-style board counts a rotary encoder with RotaryIRQ, which uses Pin interrupts, and dims an LED with the count.',
    run: 'Press **Run**, then turn the knob: the count goes from 0 to 10 and the LED follows. Press the knob to go back to 0.',
    parts: [
      {
        ...part('pico', 'pico-board', {
          GND: '-',
          '3V3': 'p3v3',
          GP13: 'sw',
          GP14: 'clk',
          GP15: 'dt',
          GP16: 'gp16',
        }),
        program: PICO_ROTARY,
        programLanguage: 'python',
      },
      part('encoder', 'rotary-encoder', { clk: 'clk', dt: 'dt', sw: 'sw', vcc: 'p3v3', gnd: '-' }),
      ...ledWithResistor('led', 'gp16', '-', 'green', 100),
    ],
  },
  {
    id: 'touch-keypad-serial',
    topic: 'sensors',
    title: 'Touch keypad',
    summary:
      'Twelve touch pads with no moving parts. An MPR121-style chip senses a finger near a pad and tells the board over I2C.',
    run: 'Press **Run** and open the **Serial monitor**. Touch a pad: its number is printed and the LED lights. Change the keypad\'s **I2C address** to 0x5B and run it again: "No touch keypad found".',
    parts: [
      {
        ...part('board', 'microcontroller', {
          ...NANO_POWER,
          '3V3': 'v33',
          A4: 'sda',
          A5: 'scl',
          D13: 'd13',
        }),
        program: TOUCH_PADS,
      },
      part('touch', 'touch-keypad-mpr121', { vcc: 'v33', gnd: '-', sda: 'sda', scl: 'scl' }),
      ...ledWithResistor('led', 'd13', '-', 'blue', 330),
    ],
  },
  {
    id: 'pico-touch-keypad',
    topic: 'sensors',
    title: 'Touch keypad in Python',
    summary:
      'A Pico-style board reads the 12 touch pads with the mpr121 module, over I2C on GP4 and GP5.',
    run: 'Press **Run** and open the **Serial monitor**. Touch a pad: the board prints its number and lights its own LED.',
    parts: [
      {
        ...part('pico', 'pico-board', { GND: '-', '3V3': 'p3v3', GP4: 'sda', GP5: 'scl' }),
        program: PICO_TOUCH,
        programLanguage: 'python',
      },
      part('touch', 'touch-keypad-mpr121', { vcc: 'p3v3', gnd: '-', sda: 'sda', scl: 'scl' }),
    ],
  },
  {
    id: 'joystick-reader',
    topic: 'sensors',
    title: 'Joystick reader',
    summary:
      'A thumb joystick is two potentiometers: one for left and right, one for down and up. The board reads both and lights two LEDs to match.',
    run: 'Press **Run** and open the **Serial monitor**. Drag the stick: X and Y change from about 0 to 1023, and the LEDs brighten. Let go and it springs back to the middle, about 512.',
    parts: [
      {
        ...part('board', 'microcontroller', {
          ...NANO_POWER,
          '5V': 'v5',
          A0: 'vrx',
          A1: 'vry',
          D2: 'sw',
          D9: 'd9',
          D10: 'd10',
        }),
        program: JOYSTICK,
      },
      part('stick', 'joystick-module', { gnd: '-', vcc: 'v5', vrx: 'vrx', vry: 'vry', sw: 'sw' }),
      ...ledWithResistor('ledx', 'd9', '-', 'red', 330),
      ...ledWithResistor('ledy', 'd10', '-', 'green', 330),
    ],
  },
  {
    id: 'menu-buttons',
    topic: 'switches-and-buttons',
    title: 'Menu buttons',
    summary:
      'Two ways to read many buttons: a 5-way switch uses a Pin for each way, and an AD keypad puts 5 buttons on one analog Pin.',
    run: 'Press **Run** and open the **Serial monitor**. Push the 5-way switch, or press a button on the AD keypad: the board prints which one.',
    parts: [
      {
        ...part('board', 'microcontroller', {
          ...NANO_POWER,
          '5V': 'v5',
          A0: 'ad',
          D2: 'up',
          D3: 'down',
          D4: 'left',
          D5: 'right',
          D6: 'mid',
          D13: 'd13',
        }),
        program: MENU_BUTTONS,
      },
      part('nav', 'nav-switch', {
        com: '-',
        up: 'up',
        down: 'down',
        left: 'left',
        right: 'right',
        mid: 'mid',
      }),
      part('ad', 'ad-keypad', { out: 'ad', vcc: 'v5', gnd: '-' }),
      ...ledWithResistor('led', 'd13', '-', 'yellow', 330),
    ],
  },
  {
    id: 'pico-keypad-4x4',
    topic: 'switches-and-buttons',
    title: '4×4 keypad in Python',
    summary:
      'A Pico-style board scans a 4×4 membrane keypad itself, one column at a time, and prints each key you press.',
    run: 'Press **Run** and open the **Serial monitor**. Press a key on the keypad: its legend is printed, and the LED lights while you hold it.',
    parts: [
      {
        ...part('pico', 'pico-board', {
          GND: '-',
          GP2: 'r1',
          GP3: 'r2',
          GP4: 'r3',
          GP5: 'r4',
          GP6: 'c1',
          GP7: 'c2',
          GP8: 'c3',
          GP9: 'c4',
          GP15: 'gp15',
        }),
        program: PICO_KEYPAD_4X4,
        programLanguage: 'python',
      },
      part('keypad', 'keypad-4x4', {
        r1: 'r1',
        r2: 'r2',
        r3: 'r3',
        r4: 'r4',
        c1: 'c1',
        c2: 'c2',
        c3: 'c3',
        c4: 'c4',
      }),
      ...ledWithResistor('led', 'gp15', '-', 'green', 100),
    ],
  },
  {
    id: 'pico-keypad-1x4',
    topic: 'switches-and-buttons',
    title: 'Four keys in Python',
    summary:
      "A 1×4 keypad on a Pico-style board: each key's Pin has a pull-up, reads 0 while pressed, and lights its own LED.",
    run: 'Press **Run**, then press the keys: each one lights the LED in the same place.',
    parts: [
      {
        ...part('pico', 'pico-board', {
          GND: '-',
          GP2: 'k1',
          GP3: 'k2',
          GP4: 'k3',
          GP5: 'k4',
          GP10: 'l1',
          GP11: 'l2',
          GP12: 'l3',
          GP13: 'l4',
        }),
        program: PICO_STRIP_OF_FOUR,
        programLanguage: 'python',
      },
      part('keys', 'keypad-1x4', { com: '-', k1: 'k1', k2: 'k2', k3: 'k3', k4: 'k4' }),
      ...ledWithResistor('led1', 'l1', '-', 'red', 100),
      ...ledWithResistor('led2', 'l2', '-', 'yellow', 100),
      ...ledWithResistor('led3', 'l3', '-', 'green', 100),
      ...ledWithResistor('led4', 'l4', '-', 'blue', 100),
    ],
  },
  {
    id: 'pico-joystick',
    topic: 'sensors',
    title: 'Joystick in Python',
    summary:
      "A Pico-style board reads the joystick's two potentiometers with ADC on GP26 and GP27, and dims two LEDs to match.",
    run: 'Press **Run** and open the **Serial monitor**. Drag the stick: X and Y change from about 0 to 65535, and the LEDs brighten. Let go and it springs back to the middle, about 32768.',
    parts: [
      {
        ...part('pico', 'pico-board', {
          GND: '-',
          '3V3': 'p3v3',
          GP26: 'vrx',
          GP27: 'vry',
          GP15: 'sw',
          GP16: 'gp16',
          GP17: 'gp17',
        }),
        program: PICO_JOYSTICK,
        programLanguage: 'python',
      },
      part('stick', 'joystick-module', { gnd: '-', vcc: 'p3v3', vrx: 'vrx', vry: 'vry', sw: 'sw' }),
      ...ledWithResistor('ledx', 'gp16', '-', 'red', 100),
      ...ledWithResistor('ledy', 'gp17', '-', 'green', 100),
    ],
  },
  {
    id: 'pico-menu-buttons',
    topic: 'switches-and-buttons',
    title: 'Menu buttons in Python',
    summary:
      'A Pico-style board reads a 5-way switch on five Pins and an AD keypad on one ADC Pin, where each button gives its own reading.',
    run: 'Press **Run** and open the **Serial monitor**. Push the 5-way switch, or press a button on the AD keypad: the board prints which one and lights the LED.',
    parts: [
      {
        ...part('pico', 'pico-board', {
          GND: '-',
          '3V3': 'p3v3',
          GP26: 'ad',
          GP2: 'up',
          GP3: 'down',
          GP4: 'left',
          GP5: 'right',
          GP6: 'mid',
          GP15: 'gp15',
        }),
        program: PICO_MENU_BUTTONS,
        programLanguage: 'python',
      },
      part('nav', 'nav-switch', {
        com: '-',
        up: 'up',
        down: 'down',
        left: 'left',
        right: 'right',
        mid: 'mid',
      }),
      part('ad', 'ad-keypad', { out: 'ad', vcc: 'p3v3', gnd: '-' }),
      ...ledWithResistor('led', 'gp15', '-', 'yellow', 100),
    ],
  },
];
