import type { ValueChip } from '../../../src/model/value-chips';
import type { TemplateSpec } from '../layout';
import { ledWithResistor, part, pot } from './parts';

/**
 * Templates for buses and the Wi-Fi boards (ADR-0063, ADR-0064): serial
 * between boards and from the Serial monitor (#171), I2C and the OLED screen
 * (#172, #173), the DHT sensors (#174), the ESP32-style and NodeMCU-style
 * boards (#168) and the pretend network (#179).
 */

/** Value chips (#251) for a blink: how long the LED stays on, then off. */
const BLINK_CHIPS: readonly ValueChip[] = [
  {
    id: 'on-time',
    kind: 'number',
    label: 'onTime',
    match: { before: 'delay(', occurrence: 1 },
    unit: 'milliseconds',
    min: 50,
    max: 2000,
    step: 50,
    componentId: 'led',
  },
  {
    id: 'off-time',
    kind: 'number',
    label: 'offTime',
    match: { before: 'delay(', occurrence: 2 },
    unit: 'milliseconds',
    min: 50,
    max: 2000,
    step: 50,
    componentId: 'led',
  },
];

const SERIAL_ECHO = `// Type in the Serial monitor and press Send: the board answers.
void setup() {
  Serial.begin(9600);
  Serial.println("Type something and press Send.");
}

void loop() {
  if (Serial.available() > 0) {
    String line = Serial.readStringUntil('\\n');
    Serial.print("You said: ");
    Serial.println(line);
  }
}
`;

const OLED_COUNTER = `#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

// A 128x64 OLED screen at I2C address 0x3C, on the board's SDA and SCL Pins.
Adafruit_SSD1306 display(128, 64, &Wire, -1);
int count = 0;

void setup() {
  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  display.setTextColor(SSD1306_WHITE);
}

void loop() {
  display.clearDisplay();
  display.setTextSize(2);
  display.setCursor(0, 0);
  display.println("Count");
  display.setTextSize(4);
  display.println(count);
  display.drawRect(0, 60, 128, 4, SSD1306_WHITE);
  display.fillRect(0, 60, (count % 10) * 13, 4, SSD1306_WHITE);
  display.display();
  count++;
  delay(500);
}
`;

const I2C_SCANNER = `#include <Wire.h>

// Tries every I2C address and prints the ones a device answers.
void setup() {
  Serial.begin(9600);
  Wire.begin();
  Serial.println("Scanning...");
  int found = 0;
  for (byte address = 1; address < 127; address++) {
    Wire.beginTransmission(address);
    if (Wire.endTransmission() == 0) {
      Serial.print("Device at 0x");
      Serial.println(address, HEX);
      found++;
    }
  }
  Serial.print(found);
  Serial.println(" device(s) found.");
}

void loop() {}
`;

const TWO_DHTS = `#include <DHT.h>

// The same air, two sensors: the DHT22 reads tenths, the DHT11 whole numbers.
DHT dht22(2, DHT22);
DHT dht11(3, DHT11);

void setup() {
  Serial.begin(9600);
  dht22.begin();
  dht11.begin();
}

void loop() {
  delay(2000);
  float t22 = dht22.readTemperature();
  float h22 = dht22.readHumidity();
  float t11 = dht11.readTemperature();
  float h11 = dht11.readHumidity();
  if (isnan(t22) || isnan(t11)) {
    Serial.println("A sensor didn't answer: check its DATA wire.");
    return;
  }
  Serial.print("DHT22: ");
  Serial.print(t22, 1);
  Serial.print(" C, ");
  Serial.print(h22, 1);
  Serial.print(" %   DHT11: ");
  Serial.print(t11, 0);
  Serial.print(" C, ");
  Serial.print(h11, 0);
  Serial.println(" %");
}
`;

const SENDER = `// Sends a number to the other board every second over TX.
int n = 0;

void setup() {
  Serial.begin(9600);
}

void loop() {
  Serial.println(n);
  n++;
  delay(1000);
}
`;

const RECEIVER = `// Reads lines arriving on RX and lights the LED for odd numbers.
void setup() {
  Serial.begin(9600);
  pinMode(13, OUTPUT);
}

void loop() {
  if (Serial.available() > 0) {
    int n = Serial.parseInt();
    Serial.read();
    digitalWrite(13, n % 2 == 1 ? HIGH : LOW);
  }
}
`;

const WEATHER_POST = `#include <WiFi.h>
#include <HTTPClient.h>
#include <DHT.h>

// Joins the pretend network and posts the temperature every 3 seconds.
DHT dht(4, DHT22);
HTTPClient http;

void setup() {
  Serial.begin(115200);
  dht.begin();
  WiFi.begin("Sparkbench", "password");
  while (WiFi.status() != WL_CONNECTED) {
    delay(250);
  }
  Serial.print("Connected as ");
  Serial.println(WiFi.localIP());
}

void loop() {
  String body = "t=" + String(dht.readTemperature(), 1);
  http.begin("http://sparkbench.local/weather");
  int code = http.POST(body);
  http.end();
  Serial.print("POST ");
  Serial.print(body);
  Serial.print(" -> ");
  Serial.println(code);
  delay(3000);
}
`;

const WEATHER_GET = `#include <ESP8266WiFi.h>
#include <ESP8266HTTPClient.h>

// Reads the latest weather from the pretend server and lights the LED when it's warm.
HTTPClient http;

void setup() {
  Serial.begin(115200);
  pinMode(D5, OUTPUT);
  WiFi.begin("Sparkbench", "password");
  while (WiFi.status() != WL_CONNECTED) {
    delay(250);
  }
}

void loop() {
  http.begin("http://sparkbench.local/weather");
  int code = http.GET();
  String body = http.getString();
  http.end();
  Serial.print("GET -> ");
  Serial.print(code);
  Serial.print(" ");
  Serial.println(body);
  if (code == 200) {
    float t = body.substring(2).toFloat();
    digitalWrite(D5, t >= 25 ? HIGH : LOW);
  }
  delay(3000);
}
`;

const ESP32_BLINK = `// Blinks the board's blue LED (GPIO 2) and an LED on GPIO 23.
void setup() {
  pinMode(LED_BUILTIN, OUTPUT);
  pinMode(23, OUTPUT);
}

void loop() {
  digitalWrite(LED_BUILTIN, HIGH);
  digitalWrite(23, HIGH);
  delay(500);
  digitalWrite(LED_BUILTIN, LOW);
  digitalWrite(23, LOW);
  delay(500);
}
`;

const NODEMCU_BLINK = `// Blinks an LED on D5. The board's own LED (D4) is active low: LOW lights it.
void setup() {
  pinMode(D5, OUTPUT);
  pinMode(LED_BUILTIN, OUTPUT);
}

void loop() {
  digitalWrite(D5, HIGH);
  digitalWrite(LED_BUILTIN, LOW);
  delay(500);
  digitalWrite(D5, LOW);
  digitalWrite(LED_BUILTIN, HIGH);
  delay(500);
}
`;

const ESP32_TIMER_PYTHON = `from machine import Pin, Timer, TouchPad
import time

# MicroPython on the ESP32-style board: a Timer blinks the LED on GPIO 23
# while the main loop reads the touch Pin on GPIO 4.
led = Pin(23, Pin.OUT)
touch = TouchPad(Pin(4))

def toggle(t):
    led.value(not led.value())

blink = Timer(0)
blink.init(period=500, mode=Timer.PERIODIC, callback=toggle)

while True:
    print("touch:", touch.read())
    time.sleep(2)
`;

const PICO_W_BLINK_PYTHON = `from machine import Pin
import time

# The Pico W's own LED is on the Wi-Fi chip, so it is Pin("LED"), not Pin(25).
onboard = Pin("LED", Pin.OUT)
led = Pin(15, Pin.OUT)

while True:
    onboard.value(1)
    led.value(0)
    time.sleep(0.5)
    onboard.value(0)
    led.value(1)
    time.sleep(0.5)
`;

const ESP32S3_WIFI_PYTHON = `from machine import Pin, ADC
import network
import neopixel
import time
import urequests

# Joins the pretend Wi-Fi, then posts the knob's reading every 3 seconds.
# The RGB LED turns green after a good POST and red after a failed one.
rgb = neopixel.NeoPixel(Pin(48), 1)
knob = ADC(Pin(4))
knob.atten(ADC.ATTN_11DB)

wlan = network.WLAN(network.STA_IF)
wlan.active(True)
wlan.connect("Sparkbench", "password")
while not wlan.isconnected():
    time.sleep(0.25)
print("Connected:", wlan.ifconfig()[0])

while True:
    reading = knob.read()
    r = urequests.post("http://sparkbench.local/knob", data="knob=" + str(reading))
    print("POST knob=" + str(reading), "->", r.status_code)
    rgb[0] = (0, 64, 0) if r.status_code == 200 else (64, 0, 0)
    rgb.write()
    r.close()
    time.sleep(3)
`;

export const BUSES: readonly TemplateSpec[] = [
  {
    id: 'serial-echo',
    topic: 'communication-and-wireless',
    title: 'Serial echo',
    summary:
      'A microcontroller board reads what you type in the Serial monitor and answers it, one line at a time.',
    run: 'Press **Run**, open the **Serial monitor**, type a word and press **Send**: the board prints it back.',
    parts: [
      {
        ...part('board', 'microcontroller', { VIN: '+', GND: '-', D13: 'd13' }),
        program: SERIAL_ECHO,
      },
      ...ledWithResistor('led', 'd13', '-', 'green', 330),
    ],
  },
  {
    id: 'board-to-board-serial',
    topic: 'communication-and-wireless',
    title: 'Board-to-board serial',
    summary:
      "One board counts and sends each number over its TX Pin to the other board's RX; the receiver lights its LED for odd numbers. Both share a ground.",
    run: "Press **Run**: the receiver's LED blinks every other second. Remove the ground wire between the boards, or swap TX for RX, and nothing arrives: **Why isn't it working?** explains.",
    parts: [
      {
        ...part('sender', 'microcontroller', { VIN: '+', GND: '-', D1: 'link', D0: 'back' }),
        program: SENDER,
      },
      {
        ...part('receiver', 'microcontroller', {
          VIN: '+',
          GND: '-',
          D0: 'link',
          D1: 'back',
          D13: 'odd',
        }),
        program: RECEIVER,
      },
      ...ledWithResistor('led', 'odd', '-', 'yellow', 330),
    ],
  },
  {
    id: 'oled-counter',
    topic: 'logic-and-digital',
    title: 'OLED counter',
    summary:
      'A board counts up twice a second and draws the number on a 128×64 OLED screen over I2C, with a bar that fills as it goes.',
    run: 'Press **Run** and watch the screen: the count goes up every half second. The screen module has its own pull-up resistors on SDA and SCL.',
    parts: [
      {
        ...part('board', 'microcontroller', {
          VIN: '+',
          GND: '-',
          '5V': 'v5',
          A4: 'sda',
          A5: 'scl',
        }),
        program: OLED_COUNTER,
      },
      part('screen', 'oled-screen', { gnd: '-', vcc: 'v5', sda: 'sda', scl: 'scl' }),
    ],
  },
  {
    id: 'i2c-scanner',
    topic: 'logic-and-digital',
    title: 'I2C scanner',
    summary:
      'A program that tries every I2C address and prints each one a device answers: the first thing to run when a screen or sensor stays silent.',
    run: "Press **Run** and open the **Serial monitor**: it finds the screen at 0x3C. Change the screen's **I2C address** to 0x3D and run it again.",
    parts: [
      {
        ...part('board', 'microcontroller', {
          VIN: '+',
          GND: '-',
          '5V': 'v5',
          A4: 'sda',
          A5: 'scl',
        }),
        program: I2C_SCANNER,
      },
      part('screen', 'oled-screen', { gnd: '-', vcc: 'v5', sda: 'sda', scl: 'scl' }),
    ],
  },
  {
    id: 'dht-weather-pair',
    topic: 'sensors',
    title: 'Two weather sensors',
    summary:
      'A DHT22 and a DHT11 measure the same air: the DHT22 to a tenth of a degree every 2 seconds, the DHT11 in whole numbers.',
    run: 'Press **Run** and open the **Serial monitor**. Select a sensor and change its **Temperature** or **Humidity**: the DHT22 shows tenths, the DHT11 rounds.',
    parts: [
      {
        ...part('board', 'microcontroller', {
          VIN: '+',
          GND: '-',
          '5V': 'v5',
          D2: 'd22',
          D3: 'd11',
        }),
        program: TWO_DHTS,
      },
      part('dht22', 'dht22', { vcc: 'v5', data: 'd22', gnd: '-' }),
      part('dht11', 'dht11', { vcc: 'v5', data: 'd11', gnd: '-' }),
    ],
  },
  {
    id: 'esp32-blink',
    topic: 'logic-and-digital',
    title: 'ESP32 blink',
    summary:
      'An ESP32-style board blinks its blue LED and an LED on GPIO 23. Its Pins work at 3.3 V, not 5 V.',
    run: 'Press **Run**: both LEDs blink twice a second. Select the board to read its program.',
    parts: [
      {
        ...part('board', 'esp32-board', { GND_2: '-', D23: 'led' }),
        program: ESP32_BLINK,
        valueChips: BLINK_CHIPS,
      },
      ...ledWithResistor('led', 'led', '-', 'blue', 100),
    ],
  },
  {
    id: 'nodemcu-blink',
    topic: 'logic-and-digital',
    title: 'NodeMCU blink',
    summary:
      'A NodeMCU-style board blinks an LED on D5 and its own LED on D4, which lights when its Pin is LOW.',
    run: 'Press **Run**: the two LEDs take turns. Select the board to read its program.',
    parts: [
      {
        ...part('board', 'nodemcu-board', { GND_3: '-', D5: 'led' }),
        program: NODEMCU_BLINK,
        valueChips: [
          ...BLINK_CHIPS,
          // The board's own LED is active low: flip it to light both LEDs together.
          {
            id: 'board-led',
            kind: 'boolean',
            label: 'level',
            match: { before: 'digitalWrite(LED_BUILTIN, ' },
            componentId: 'board',
          },
        ],
      },
      ...ledWithResistor('led', 'led', '-', 'red', 100),
    ],
  },
  {
    id: 'wifi-weather',
    topic: 'communication-and-wireless',
    title: 'Wi-Fi weather station',
    summary:
      'An ESP32-style board posts its DHT22 temperature to a pretend server; a NodeMCU-style board reads it back and lights an LED when it is warm. Nothing leaves your browser.',
    run: 'Press **Run** and open the **Network monitor** to see each POST and GET. Raise the DHT22 **Temperature** above 25 °C: the NodeMCU LED lights.',
    parts: [
      {
        ...part('station', 'esp32-board', { GND_2: '-', '3V3': 'v33', D4: 'dht' }),
        program: WEATHER_POST,
      },
      part('dht', 'dht22', { vcc: 'v33', data: 'dht', gnd: '-' }),
      {
        ...part('display', 'nodemcu-board', { GND_3: '-', D5: 'warm' }),
        program: WEATHER_GET,
      },
      ...ledWithResistor('led', 'warm', '-', 'red', 100),
    ],
  },
  {
    id: 'esp32-micropython-timer',
    topic: 'logic-and-digital',
    title: 'ESP32 MicroPython timer',
    summary:
      'An ESP32-style board runs MicroPython: a machine.Timer blinks an LED on GPIO 23 in the background while the main loop reads the touch Pin on GPIO 4.',
    run: 'Press **Run**: the LED blinks twice a second and the Serial monitor shows the touch reading. Select the board to read its program.',
    parts: [
      {
        ...part('board', 'esp32-board', { GND_2: '-', D23: 'led' }),
        program: ESP32_TIMER_PYTHON,
        programLanguage: 'python',
      },
      ...ledWithResistor('led', 'led', '-', 'green', 100),
    ],
  },
  {
    id: 'pico-w-blink',
    topic: 'logic-and-digital',
    title: 'Pico W blink',
    summary:
      'A Pico W-style board blinks its own LED and an LED on GP15 in turn. Its own LED hangs off the Wi-Fi chip, so MicroPython calls it Pin("LED").',
    run: 'Press **Run**: the two LEDs take turns. Select the board to read its program.',
    parts: [
      {
        ...part('board', 'pico-w-board', { GND_4: '-', GP15: 'led' }),
        program: PICO_W_BLINK_PYTHON,
        programLanguage: 'python',
      },
      ...ledWithResistor('led', 'led', '-', 'red', 100),
    ],
  },
  {
    id: 'esp32-s3-wifi-knob',
    topic: 'communication-and-wireless',
    title: 'ESP32-S3 Wi-Fi knob',
    summary:
      'An ESP32-S3-style board reads a knob and posts it to a pretend server over Wi-Fi with MicroPython; its RGB LED shows whether the POST worked. Nothing leaves your browser.',
    run: 'Press **Run** and open the **Network monitor** to see each POST. Turn the knob: the next POST carries the new reading.',
    parts: [
      {
        ...part('board', 'esp32-s3-board', { GND: '-', '3V3': 'v33', IO4: 'knob' }),
        program: ESP32S3_WIFI_PYTHON,
        programLanguage: 'python',
      },
      pot('knob', 'v33', 'knob', '-'),
    ],
  },
];
