import type { TemplateSpec } from '../layout';
import { ledWithResistor, part } from './parts';

/**
 * Templates for the light and colour sensors (#237, ADR-0092): each sensor
 * with a sample Program in C on the Nano-style board and in MicroPython on
 * the Pico-style board, mirroring the real libraries' examples.
 */

const BH1750_C = `#include <Wire.h>
#include <BH1750.h>

// A BH1750 light meter on I2C. ADDR is left open, so its address is 0x23.
BH1750 lightMeter;

void setup() {
  Serial.begin(9600);
  Wire.begin();
  lightMeter.begin(BH1750::CONTINUOUS_HIGH_RES_MODE);
  pinMode(13, OUTPUT);
  Serial.println("BH1750 ready");
}

void loop() {
  if (lightMeter.measurementReady()) {
    float lux = lightMeter.readLightLevel();
    Serial.print("Light: ");
    Serial.print(lux);
    Serial.println(" lx");
    // A night light: the LED comes on below 50 lx.
    if (lux < 50) {
      digitalWrite(13, HIGH);
    } else {
      digitalWrite(13, LOW);
    }
  }
  delay(200);
}
`;

const BH1750_PY = `from machine import I2C, Pin
from bh1750 import BH1750
import time

# A BH1750 light meter on I2C0: SDA on GP4, SCL on GP5.
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
meter = BH1750(i2c)
led = Pin(15, Pin.OUT)

while True:
    lux = meter.luminance(BH1750.CONT_HIRES_1)
    print("Light:", round(lux), "lx")
    # A night light: the LED comes on below 50 lx.
    if lux < 50:
        led.on()
    else:
        led.off()
    time.sleep(0.5)
`;

const TCS34725_C = `#include <Wire.h>
#include "Adafruit_TCS34725.h"

// A TCS34725 colour sensor at 0x29: 50 ms readings at 4x gain.
Adafruit_TCS34725 tcs = Adafruit_TCS34725(TCS34725_INTEGRATIONTIME_50MS, TCS34725_GAIN_4X);

void setup() {
  Serial.begin(9600);
  Wire.begin();
  pinMode(9, OUTPUT);
  pinMode(10, OUTPUT);
  pinMode(11, OUTPUT);
  if (tcs.begin()) {
    Serial.println("Found sensor");
  } else {
    Serial.println("No TCS34725 found: check the wiring");
  }
}

void loop() {
  uint16_t r, g, b, c;
  tcs.getRawData(&r, &g, &b, &c);
  Serial.print("R: ");
  Serial.print(r);
  Serial.print(" G: ");
  Serial.print(g);
  Serial.print(" B: ");
  Serial.print(b);
  Serial.print(" C: ");
  Serial.print(c);
  Serial.print(" Lux: ");
  Serial.println(tcs.calculateLux(r, g, b));
  // Light the LED for the strongest colour.
  digitalWrite(9, r > g && r > b);
  digitalWrite(10, g > r && g > b);
  digitalWrite(11, b > r && b > g);
}
`;

const TCS34725_PY = `from machine import I2C, Pin
import tcs34725
import time

# A TCS34725 colour sensor on I2C0: SDA on GP4, SCL on GP5.
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
sensor = tcs34725.TCS34725(i2c)
sensor.gain(4)
sensor.integration_time(50)
red = Pin(13, Pin.OUT)
green = Pin(14, Pin.OUT)
blue = Pin(15, Pin.OUT)

while True:
    r, g, b, c = sensor.read(True)
    print("R", r, "G", g, "B", b, "C", c, "#" + tcs34725.html_hex((r, g, b, c)))
    # Light the LED for the strongest colour.
    red.value(r > g and r > b)
    green.value(g > r and g > b)
    blue.value(b > r and b > g)
    time.sleep(0.2)
`;

const TCS3200_C = `// A TCS3200 colour sensor: S0 and S1 set the output scaling (here 20%),
// S2 and S3 pick the colour filter, and OUT is a square wave.
const int S0 = 4;
const int S1 = 5;
const int S2 = 6;
const int S3 = 7;
const int SENSOR_OUT = 8;

// How long OUT stays low through one filter: a shorter pulse means more light.
int readColour(int s2, int s3) {
  digitalWrite(S2, s2);
  digitalWrite(S3, s3);
  delay(5);
  return pulseIn(SENSOR_OUT, LOW);
}

void setup() {
  Serial.begin(9600);
  pinMode(S0, OUTPUT);
  pinMode(S1, OUTPUT);
  pinMode(S2, OUTPUT);
  pinMode(S3, OUTPUT);
  pinMode(SENSOR_OUT, INPUT);
  pinMode(9, OUTPUT);
  pinMode(10, OUTPUT);
  pinMode(11, OUTPUT);
  digitalWrite(S0, HIGH);
  digitalWrite(S1, LOW);
}

void loop() {
  int red = readColour(LOW, LOW);
  int green = readColour(HIGH, HIGH);
  int blue = readColour(LOW, HIGH);
  Serial.print("R = ");
  Serial.print(red);
  Serial.print(" G = ");
  Serial.print(green);
  Serial.print(" B = ");
  Serial.println(blue);
  // The shortest pulse is the strongest colour.
  digitalWrite(9, red < green && red < blue);
  digitalWrite(10, green < red && green < blue);
  digitalWrite(11, blue < red && blue < green);
  delay(100);
}
`;

const TCS3200_PY = `from machine import Pin
import time

# A TCS3200 colour sensor. 2% scaling keeps OUT slow enough to count every edge.
s0 = Pin(2, Pin.OUT)
s1 = Pin(3, Pin.OUT)
s2 = Pin(6, Pin.OUT)
s3 = Pin(7, Pin.OUT)
out = Pin(8, Pin.IN)
red = Pin(13, Pin.OUT)
green = Pin(14, Pin.OUT)
blue = Pin(15, Pin.OUT)
s0.value(0)
s1.value(1)

count = 0

def edge(pin):
    global count
    count += 1

out.irq(handler=edge, trigger=Pin.IRQ_RISING)

def frequency(a, b):
    # Pick a filter, then count rising edges for 100 ms.
    global count
    s2.value(a)
    s3.value(b)
    time.sleep_ms(10)
    count = 0
    time.sleep_ms(100)
    return count * 10

while True:
    r = frequency(0, 0)
    g = frequency(1, 1)
    b = frequency(0, 1)
    print("R", r, "Hz  G", g, "Hz  B", b, "Hz")
    red.value(r > g and r > b)
    green.value(g > r and g > b)
    blue.value(b > r and b > g)
`;

const APDS9960_C = `#include <Wire.h>
#include "Adafruit_APDS9960.h"

// An APDS-9960 at 0x39. Its VCC is on 3V3: 5 V would damage it.
Adafruit_APDS9960 apds;

// Lights the LED on one Pin (4 up, 5 down, 6 left, 7 right).
void show(int pin) {
  for (int p = 4; p <= 7; p++) {
    digitalWrite(p, p == pin);
  }
}

void setup() {
  Serial.begin(115200);
  Wire.begin();
  for (int p = 4; p <= 7; p++) {
    pinMode(p, OUTPUT);
  }
  if (!apds.begin()) {
    Serial.println("No APDS-9960 found: check the wiring");
  }
  apds.enableProximity(true);
  apds.enableGesture(true);
}

void loop() {
  uint8_t gesture = apds.readGesture();
  if (gesture == APDS9960_UP) {
    Serial.println("Up");
    show(4);
  }
  if (gesture == APDS9960_DOWN) {
    Serial.println("Down");
    show(5);
  }
  if (gesture == APDS9960_LEFT) {
    Serial.println("Left");
    show(6);
  }
  if (gesture == APDS9960_RIGHT) {
    Serial.println("Right");
    show(7);
  }
  delay(20);
}
`;

const APDS9960_PY = `from machine import I2C, Pin
from apds9960 import uAPDS9960 as APDS9960
from apds9960.const import APDS9960_DIR_UP, APDS9960_DIR_DOWN, APDS9960_DIR_LEFT, APDS9960_DIR_RIGHT
import time

# An APDS-9960 on I2C0: SDA on GP4, SCL on GP5, VCC on 3V3.
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
apds = APDS9960(i2c)
apds.enableProximitySensor()
apds.enableGestureSensor()

# One LED and one name for each way, in the same order.
ways = [APDS9960_DIR_UP, APDS9960_DIR_DOWN, APDS9960_DIR_LEFT, APDS9960_DIR_RIGHT]
names = ["up", "down", "left", "right"]
leds = [Pin(10, Pin.OUT), Pin(11, Pin.OUT), Pin(12, Pin.OUT), Pin(13, Pin.OUT)]

while True:
    time.sleep(0.1)
    if apds.isGestureAvailable():
        motion = apds.readGesture()
        for i in range(4):
            if ways[i] == motion:
                print("Gesture:", names[i])
            leds[i].value(ways[i] == motion)
`;

const nano = (pins: Readonly<Record<string, string>>) =>
  part('board', 'microcontroller', { VIN: '+', GND: '-', ...pins });
const pico = (pins: Readonly<Record<string, string>>) =>
  part('pico', 'pico-board', { GND: '-', ...pins });

export const LIGHT_SENSORS: readonly TemplateSpec[] = [
  {
    id: 'bh1750-light-meter',
    topic: 'sensors',
    title: 'BH1750 light meter',
    summary:
      'A board reads a BH1750 light meter over I2C and prints the light in lux. Below 50 lux it lights an LED, like a night light.',
    run: 'Press **Run** and open the **Serial monitor**. Select the light meter and move its **Light level** down below 50 lx: the LED comes on.',
    parts: [
      { ...nano({ '5V': 'v5', A4: 'sda', A5: 'scl', D13: 'dark' }), program: BH1750_C },
      part('meter', 'bh1750', { vcc: 'v5', gnd: '-', scl: 'scl', sda: 'sda' }),
      ...ledWithResistor('led', 'dark', '-', 'yellow', 330),
    ],
  },
  {
    id: 'pico-bh1750-light-meter',
    topic: 'sensors',
    title: 'Pico light meter in Python',
    summary:
      'A Pico-style board reads a BH1750 light meter with the bh1750 MicroPython driver, prints the lux and lights an LED in the dark.',
    run: 'Press **Run** and open the **Serial monitor**. Select the light meter and lower its **Light level**: below 50 lx the LED lights.',
    parts: [
      {
        ...pico({ '3V3': 'v33', GP4: 'sda', GP5: 'scl', GP15: 'dark' }),
        program: BH1750_PY,
        programLanguage: 'python',
      },
      part('meter', 'bh1750', { vcc: 'v33', gnd: '-', scl: 'scl', sda: 'sda' }),
      ...ledWithResistor('led', 'dark', '-', 'yellow', 100),
    ],
  },
  {
    id: 'tcs34725-colour-reader',
    topic: 'sensors',
    title: 'TCS34725 colour reader',
    summary:
      'A board reads red, green, blue and clear light from a TCS34725 over I2C and lights the LED of the strongest colour.',
    run: 'Press **Run** and open the **Serial monitor**. Select the colour sensor and pick a **Colour**: the matching LED lights.',
    parts: [
      {
        ...nano({ '5V': 'v5', A4: 'sda', A5: 'scl', D9: 'r', D10: 'g', D11: 'b' }),
        program: TCS34725_C,
      },
      part('sensor', 'tcs34725', { vin: 'v5', gnd: '-', scl: 'scl', sda: 'sda' }),
      ...ledWithResistor('red', 'r', '-', 'red', 330),
      ...ledWithResistor('green', 'g', '-', 'green', 330),
      ...ledWithResistor('blue', 'b', '-', 'blue', 330),
    ],
  },
  {
    id: 'pico-tcs34725-colour',
    topic: 'sensors',
    title: 'Pico colour reader in Python',
    summary:
      'A Pico-style board reads a TCS34725 colour sensor with the tcs34725 MicroPython driver and lights the LED of the strongest colour.',
    run: 'Press **Run** and open the **Serial monitor**. Select the colour sensor and pick a **Colour**: the matching LED lights and the hex colour is printed.',
    parts: [
      {
        ...pico({ '3V3': 'v33', GP4: 'sda', GP5: 'scl', GP13: 'r', GP14: 'g', GP15: 'b' }),
        program: TCS34725_PY,
        programLanguage: 'python',
      },
      part('sensor', 'tcs34725', { vin: 'v33', gnd: '-', scl: 'scl', sda: 'sda' }),
      ...ledWithResistor('red', 'r', '-', 'red', 100),
      ...ledWithResistor('green', 'g', '-', 'green', 100),
      ...ledWithResistor('blue', 'b', '-', 'blue', 100),
    ],
  },
  {
    id: 'tcs3200-colour-sensor',
    topic: 'sensors',
    title: 'TCS3200 colour sensor',
    summary:
      'A board picks each colour filter of a TCS3200 in turn and times its square wave with pulseIn: the shortest pulse is the strongest colour.',
    run: 'Press **Run** and open the **Serial monitor**. Select the colour sensor and pick a **Colour**: the pulse for that colour gets shorter and its LED lights.',
    parts: [
      {
        ...nano({
          '5V': 'v5',
          D4: 's0',
          D5: 's1',
          D6: 's2',
          D7: 's3',
          D8: 'out',
          D9: 'r',
          D10: 'g',
          D11: 'b',
        }),
        program: TCS3200_C,
      },
      part('sensor', 'tcs3200', {
        s0: 's0',
        s1: 's1',
        gnd: '-',
        vcc: 'v5',
        out: 'out',
        s2: 's2',
        s3: 's3',
      }),
      ...ledWithResistor('red', 'r', '-', 'red', 330),
      ...ledWithResistor('green', 'g', '-', 'green', 330),
      ...ledWithResistor('blue', 'b', '-', 'blue', 330),
    ],
  },
  {
    id: 'pico-tcs3200-colour',
    topic: 'sensors',
    title: 'Pico TCS3200 in Python',
    summary:
      "A Pico-style board counts a TCS3200's edges with a Pin interrupt for each colour filter, to find its frequency, and lights the strongest colour's LED.",
    run: 'Press **Run** and open the **Serial monitor**. Select the colour sensor and pick a **Colour**: its frequency rises and its LED lights.',
    parts: [
      {
        ...pico({
          '3V3': 'v33',
          GP2: 's0',
          GP3: 's1',
          GP6: 's2',
          GP7: 's3',
          GP8: 'out',
          GP13: 'r',
          GP14: 'g',
          GP15: 'b',
        }),
        program: TCS3200_PY,
        programLanguage: 'python',
      },
      part('sensor', 'tcs3200', {
        s0: 's0',
        s1: 's1',
        gnd: '-',
        vcc: 'v33',
        out: 'out',
        s2: 's2',
        s3: 's3',
      }),
      ...ledWithResistor('red', 'r', '-', 'red', 100),
      ...ledWithResistor('green', 'g', '-', 'green', 100),
      ...ledWithResistor('blue', 'b', '-', 'blue', 100),
    ],
  },
  {
    id: 'apds9960-gestures',
    topic: 'sensors',
    title: 'APDS-9960 gestures',
    summary:
      'A board reads swipes from an APDS-9960 gesture sensor over I2C and lights one of four LEDs: up, down, left or right. The sensor runs on 3.3 V.',
    run: 'Press **Run** and open the **Serial monitor**. Select the gesture sensor and press **Swipe up**, **Swipe down**, **Swipe left** or **Swipe right**: the board names it and lights its LED.',
    parts: [
      {
        ...nano({
          '3V3': 'v33',
          A4: 'sda',
          A5: 'scl',
          D4: 'up',
          D5: 'down',
          D6: 'left',
          D7: 'right',
        }),
        program: APDS9960_C,
      },
      part('sensor', 'apds9960', { gnd: '-', vcc: 'v33', sda: 'sda', scl: 'scl' }),
      ...ledWithResistor('up', 'up', '-', 'green', 330),
      ...ledWithResistor('down', 'down', '-', 'red', 330),
      ...ledWithResistor('left', 'left', '-', 'yellow', 330),
      ...ledWithResistor('right', 'right', '-', 'blue', 330),
    ],
  },
  {
    id: 'pico-apds9960-gestures',
    topic: 'sensors',
    title: 'Pico gestures in Python',
    summary:
      'A Pico-style board reads swipes from an APDS-9960 with the apds9960 MicroPython driver and lights one of four LEDs.',
    run: 'Press **Run** and open the **Serial monitor**. Select the gesture sensor and press **Swipe left** or **Swipe right**: the board prints the gesture and lights its LED.',
    parts: [
      {
        ...pico({
          '3V3': 'v33',
          GP4: 'sda',
          GP5: 'scl',
          GP10: 'up',
          GP11: 'down',
          GP12: 'left',
          GP13: 'right',
        }),
        program: APDS9960_PY,
        programLanguage: 'python',
      },
      part('sensor', 'apds9960', { gnd: '-', vcc: 'v33', sda: 'sda', scl: 'scl' }),
      ...ledWithResistor('up', 'up', '-', 'green', 100),
      ...ledWithResistor('down', 'down', '-', 'red', 100),
      ...ledWithResistor('left', 'left', '-', 'yellow', 100),
      ...ledWithResistor('right', 'right', '-', 'blue', 100),
    ],
  },
];
