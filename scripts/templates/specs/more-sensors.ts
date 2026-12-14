import type { TemplateSpec } from '../layout';
import { ledWithResistor, part, res } from './parts';

/**
 * Templates for the #283 sensors: water quality probes, a weather station,
 * microphones (analog and I2S), the fingerprint reader, the OV7670 camera
 * and the Geiger counter. The programmable ones have a sample Program in C
 * (Adafruit_Fingerprint, I2S, Arduino_OV767X) and one in MicroPython
 * (adafruit_fingerprint, machine.I2S, ov7670).
 */

export const WATER_C = `// A water tester: a pH board's PO on A0, a TDS board on A1
// and a turbidity sensor on A2, all on 5 V.
void setup() {
  Serial.begin(9600);
}

float volts(int pin) {
  return analogRead(pin) * 5.0 / 1024.0;
}

void loop() {
  // pH 7 gives 2.5 V; each pH unit is 0.18 V, lower for more alkaline water.
  float ph = 7 + (2.5 - volts(A0)) / 0.18;
  // The TDS board's own curve, from its maker's example.
  float v = volts(A1);
  float ppm = (133.42 * v * v * v - 255.86 * v * v + 857.39 * v) * 0.5;
  // The turbidity sensor's curve: about 4.2 V in clear water.
  float t = volts(A2);
  float ntu = -1120.4 * t * t + 5742.3 * t - 4352.9;
  if (ntu < 0) ntu = 0;
  Serial.print("pH ");
  Serial.print(ph, 1);
  Serial.print("  TDS ");
  Serial.print(ppm, 0);
  Serial.print(" ppm  Cloudiness ");
  Serial.print(ntu, 0);
  Serial.println(" NTU");
  delay(1000);
}
`;

export const WEATHER_C = `// A weather station: the anemometer on D2 and the rain gauge on D3 close a
// switch to GND (counted on interrupts), and the wind vane with a 10 kOhm
// resistor to 5 V makes a divider on A0.
volatile unsigned long windClicks = 0;
volatile unsigned long rainTips = 0;

void wind() { windClicks++; }
void rain() { rainTips++; }

// The vane's 16 resistances, from north round to north-north-west.
long vane[16] = {33000, 6570, 8200, 891, 1000, 688, 2200, 1410,
                 3900, 3140, 16000, 14120, 120000, 42120, 64900, 21880};

void setup() {
  Serial.begin(9600);
  pinMode(2, INPUT_PULLUP);
  pinMode(3, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(2), wind, FALLING);
  attachInterrupt(digitalPinToInterrupt(3), rain, FALLING);
}

void loop() {
  delay(1000);
  noInterrupts();
  unsigned long clicks = windClicks;
  windClicks = 0;
  unsigned long tips = rainTips;
  interrupts();
  // One click a second is 2.4 km/h; each tip is 0.2794 mm of rain.
  float kmh = clicks * 2.4;
  float mm = tips * 0.2794;
  // The vane's resistance from the divider, then the nearest of its 16.
  int reading = analogRead(A0);
  long ohms = 10000L * reading / (1024 - reading);
  int nearest = 0;
  for (int i = 1; i < 16; i++) {
    if (abs(vane[i] - ohms) < abs(vane[nearest] - ohms)) nearest = i;
  }
  Serial.print("Wind ");
  Serial.print(kmh, 1);
  Serial.print(" km/h from ");
  Serial.print(nearest * 22.5, 1);
  Serial.print(" degrees  Rain so far ");
  Serial.print(mm, 2);
  Serial.println(" mm");
}
`;

const MICS_C = `// Three microphones side by side: a MAX4466 board on A0, a MAX9814 board
// on A1 and a bare electret capsule with a 2.2 kOhm bias resistor on A2.
// Each loop measures how far each one swings in 50 ms.
void setup() {
  Serial.begin(9600);
}

void loop() {
  int low[3] = {1023, 1023, 1023};
  int high[3] = {0, 0, 0};
  unsigned long start = millis();
  while (millis() - start < 50) {
    for (int i = 0; i < 3; i++) {
      int v = analogRead(A0 + i);
      if (v < low[i]) low[i] = v;
      if (v > high[i]) high[i] = v;
    }
  }
  Serial.print("MAX4466 ");
  Serial.print(high[0] - low[0]);
  Serial.print("  MAX9814 ");
  Serial.print(high[1] - low[1]);
  Serial.print("  Electret ");
  Serial.println(high[2] - low[2]);
  delay(200);
}
`;

const I2S_MIC_C = `#include <I2S.h>

// An INMP441 I2S microphone on an ESP32: SCK on D18, WS on D19, SD on D5
// (no data out: -1). L/R to GND puts it in the left slot.
void setup() {
  Serial.begin(115200);
  pinMode(2, OUTPUT);
  I2S.setAllPins(18, 19, -1, -1, 5);
  if (!I2S.begin(I2S_PHILIPS_MODE, 16000, 32)) {
    Serial.println("I2S failed to start");
  }
}

void loop() {
  // 256 stereo frames: the left sample carries the microphone.
  long peak = 0;
  for (int i = 0; i < 256; i++) {
    long left = I2S.read();
    I2S.read();
    if (abs(left) > peak) peak = abs(left);
  }
  // 24 bits in a 32-bit word: full scale is 2147483647.
  float dbfs = 20 * log10(peak / 2147483647.0 + 0.0000001);
  Serial.print("Level ");
  Serial.print(dbfs, 1);
  Serial.println(" dBFS");
  // Loud: about 90 dB of sound or more lights the LED.
  digitalWrite(2, dbfs > -30);
}
`;

export const I2S_MIC_PY = `from machine import I2S, Pin

# An INMP441 on I2S0: SCK GP16, WS GP17, SD GP18, L/R to GND.
mic = I2S(0, sck=Pin(16), ws=Pin(17), sd=Pin(18), mode=I2S.RX, bits=16,
          format=I2S.MONO, rate=16000, ibuf=4000)
led = Pin(15, Pin.OUT)
buf = bytearray(512)

while True:
    n = mic.readinto(buf)
    peak = 0
    # Each sample is two bytes, low byte first, signed.
    for i in range(0, n, 2):
        v = buf[i] | (buf[i + 1] << 8)
        if v >= 32768:
            v -= 65536
        if abs(v) > peak:
            peak = abs(v)
    # Full scale is 32767: 100 dB of sound peaks near 4600, 90 dB near 1500.
    print('Peak', peak, 'of 32767')
    led.value(peak > 1000)
`;

export const FINGER_C = `#include <Adafruit_Fingerprint.h>
#include <SoftwareSerial.h>
#include <Servo.h>

// A fingerprint door lock: the reader's TX on D2 and RX on D3 at 57600 baud,
// the lock's servo on D9 and a green LED on D7.
SoftwareSerial mySerial(2, 3);
Adafruit_Fingerprint finger = Adafruit_Fingerprint(&mySerial);
Servo lock;

void setup() {
  Serial.begin(9600);
  pinMode(7, OUTPUT);
  lock.attach(9);
  lock.write(0);
  finger.begin(57600);
  if (finger.verifyPassword()) {
    Serial.println("Found the fingerprint reader");
  } else {
    Serial.println("No fingerprint reader: check TX and RX");
    while (1) delay(1);
  }
  finger.getTemplateCount();
  Serial.print("Fingers enrolled: ");
  Serial.println(finger.templateCount);
}

void loop() {
  if (finger.getImage() != FINGERPRINT_OK) return;
  if (finger.image2Tz() != FINGERPRINT_OK) return;
  if (finger.fingerFastSearch() == FINGERPRINT_OK) {
    Serial.print("Welcome, finger #");
    Serial.println(finger.fingerID);
    // Unlock for three seconds.
    digitalWrite(7, HIGH);
    lock.write(90);
    delay(3000);
    lock.write(0);
    digitalWrite(7, LOW);
  } else {
    Serial.println("Not a finger I know");
    delay(1000);
  }
}
`;

const FINGER_PY = `from machine import UART, Pin
import adafruit_fingerprint
import time

# The fingerprint reader on UART0: its TX to GP1 (RX), its RX to GP0 (TX).
uart = UART(0, baudrate=57600, tx=Pin(0), rx=Pin(1))
finger = adafruit_fingerprint.Adafruit_Fingerprint(uart)
green = Pin(14, Pin.OUT)
red = Pin(15, Pin.OUT)

finger.count_templates()
print('Fingers enrolled:', finger.template_count)

while True:
    if finger.get_image() == adafruit_fingerprint.OK:
        finger.image_2_tz(1)
        if finger.finger_search() == adafruit_fingerprint.OK:
            print('Welcome, finger', finger.finger_id)
            green.value(1)
        else:
            print('Not a finger I know')
            red.value(1)
        time.sleep(2)
        green.value(0)
        red.value(0)
    time.sleep(0.2)
`;

export const CAMERA_C = `#include <Arduino_OV767X.h>

// An OV7670 camera on a Pico-style board: SIOD/SIOC on I2C (GP4, GP5) with
// 4.7 kOhm pull-ups to 3.3 V, data D0-D7 on GP6-GP13, PCLK GP14,
// VSYNC GP15, HREF GP16 and XCLK GP17.
// A Program's array holds at most 16384 values: the top 100 rows of the 160 x 120 frame.
byte pixels[160 * 100];
int dataPins[8] = {6, 7, 8, 9, 10, 11, 12, 13};

void setup() {
  Serial.begin(115200);
  pinMode(18, OUTPUT);
  Camera.setPins(15, 16, 14, 17, dataPins);
  if (!Camera.begin(QQVGA, GRAYSCALE, 1)) {
    Serial.println("No camera: check the wiring and the pull-ups");
    while (1);
  }
}

void loop() {
  Camera.readFrame(pixels);
  long total = 0;
  for (int i = 0; i < 160 * 100; i++) {
    total += pixels[i];
  }
  int brightness = total / (160 * 100);
  Serial.print("Brightness ");
  Serial.println(brightness);
  // A night light: the LED comes on when the picture is dark.
  digitalWrite(18, brightness < 60);
  delay(500);
}
`;

export const CAMERA_PY = `from machine import I2C, Pin
import ov7670
import time

# An OV7670 on a Pico-style board: SIOD/SIOC on I2C0 (GP4, GP5) with
# 4.7 kOhm pull-ups, data D0-D7 on GP6-GP13, PCLK GP14, VSYNC GP15,
# HREF GP16 and XCLK GP17.
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
data = [Pin(6), Pin(7), Pin(8), Pin(9), Pin(10), Pin(11), Pin(12), Pin(13)]
cam = ov7670.OV7670(i2c, data_pins=data, clock=Pin(14), vsync=Pin(15),
                    href=Pin(16), mclk=Pin(17))
# An 80 x 60 picture in YUV: every other byte is a pixel's brightness.
cam.size = ov7670.OV7670_SIZE_DIV8
cam.colorspace = ov7670.OV7670_COLOR_YUV
buf = bytearray(cam.width * cam.height * 2)
led = Pin(18, Pin.OUT)

while True:
    cam.capture(buf)
    total = 0
    for i in range(0, len(buf), 2):
        total += buf[i]
    brightness = total // (cam.width * cam.height)
    print('Brightness', brightness)
    led.value(brightness < 60)
    time.sleep(0.5)
`;

const GEIGER_C = `// A Geiger counter: each particle pulls VIN low for 100 us,
// counted on an interrupt on D2.
volatile unsigned long counts = 0;

void click() {
  counts++;
}

void setup() {
  Serial.begin(9600);
  pinMode(13, OUTPUT);
  attachInterrupt(digitalPinToInterrupt(2), click, FALLING);
}

void loop() {
  // Count for 10 s, then scale to counts per minute.
  delay(10000);
  noInterrupts();
  unsigned long n = counts;
  counts = 0;
  interrupts();
  unsigned long cpm = n * 6;
  // An M4011 tube gives about 151.5 CPM for each microsievert an hour.
  float usvh = cpm / 151.5;
  Serial.print(cpm);
  Serial.print(" CPM  ");
  Serial.print(usvh, 2);
  Serial.println(" uSv/h");
  // Far above the background: the warning LED.
  digitalWrite(13, usvh > 1);
}
`;

const nano = (pins: Readonly<Record<string, string>>) =>
  part('board', 'microcontroller', { VIN: '+', GND: '-', ...pins });
const pico = (pins: Readonly<Record<string, string>>) =>
  part('pico', 'pico-board', { GND: '-', ...pins });
const esp32 = (pins: Readonly<Record<string, string>>) =>
  part('board', 'esp32-board', { GND_2: '-', ...pins });

export const MORE_SENSORS: readonly TemplateSpec[] = [
  {
    id: 'water-quality-tester',
    topic: 'sensors',
    title: 'Water quality tester',
    summary:
      'A board reads three probes in the water: a pH board, a TDS meter for dissolved solids and a turbidity sensor for cloudiness, and prints all three once a second.',
    run: 'Press **Run** and open the **Serial monitor**. Select each probe and change its **pH of the water**, **Dissolved solids (TDS)** or **Cloudiness (turbidity)**: the readings follow.',
    parts: [
      { ...nano({ '5V': 'v5', A0: 'ph', A1: 'tds', A2: 'ntu' }), program: WATER_C },
      part('ph', 'ph-sensor', { vcc: 'v5', gnd: '-', po: 'ph' }),
      part('tds', 'tds-sensor', { vcc: 'v5', gnd: '-', a: 'tds' }),
      part('turbidity', 'turbidity-sensor', { vcc: 'v5', gnd: '-', out: 'ntu' }),
    ],
  },
  {
    id: 'wind-and-rain-station',
    topic: 'sensors',
    title: 'Weather station with wind and rain',
    summary:
      'A weather station. The board counts the clicks of the cups and the tips of the rain bucket. It reads the wind vane through a 10 kΩ resistor. Then it prints the wind speed, where the wind comes from and the rain so far.',
    run: 'Press **Run** and open the **Serial monitor**. Select the anemometer and raise its **Wind speed**, turn the vane’s **Wind direction**, and set some **Rainfall** on the gauge.',
    parts: [
      { ...nano({ '5V': 'v5', D2: 'wind', D3: 'rain', A0: 'vane' }), program: WEATHER_C },
      part('anemometer', 'anemometer', { a: 'wind', b: '-' }),
      part('gauge', 'rain-gauge', { a: 'rain', b: '-' }),
      part('vane', 'wind-vane', { a: 'vane', b: '-' }),
      res('pull', 'v5', 'vane', 10_000),
    ],
  },
  {
    id: 'three-microphones',
    topic: 'sensors',
    title: 'Three microphones compared',
    summary:
      'A MAX4466 board, a MAX9814 board with automatic gain and a bare electret capsule on its bias resistor hear the same sound. A board measures how far each one’s voltage swings.',
    run: 'Press **Run** and open the **Serial monitor**. Select each microphone and raise its **Sound level**: the MAX4466 swings more and more, the MAX9814 holds back loud sounds, and the bare capsule barely moves.',
    parts: [
      { ...nano({ '5V': 'v5', A0: 'm1', A1: 'm2', A2: 'm3' }), program: MICS_C },
      part('max4466', 'max4466-mic', { vcc: 'v5', gnd: '-', out: 'm1' }),
      part('max9814', 'max9814-mic', { vdd: 'v5', gnd: '-', out: 'm2' }),
      part('electret', 'electret-mic', { plus: 'm3', minus: '-' }),
      res('bias', 'v5', 'm3', 2_200),
    ],
  },
  {
    id: 'inmp441-sound-meter',
    topic: 'sensors',
    title: 'INMP441 I2S sound meter',
    summary:
      'An ESP32-style board reads an INMP441 digital microphone over I2S with the I2S library and prints the sound level in dBFS. Loud sounds light the LED.',
    run: 'Press **Run** and open the **Serial monitor**. Select the microphone and raise its **Sound level** past 90 dB: the LED lights.',
    parts: [
      {
        ...esp32({ '3V3': 'v33', D18: 'sck', D19: 'ws', D5: 'sd', D2: 'loud' }),
        program: I2S_MIC_C,
      },
      part('mic', 'inmp441-mic', { vdd: 'v33', gnd: '-', lr: '-', sck: 'sck', ws: 'ws', sd: 'sd' }),
      ...ledWithResistor('led', 'loud', '-', 'red', 100),
    ],
  },
  {
    id: 'pico-inmp441-sound-meter',
    topic: 'sensors',
    title: 'Pico I2S sound meter in Python',
    summary:
      'A Pico-style board reads an INMP441 microphone with machine.I2S, finds the loudest sample in each block and lights an LED for loud sounds.',
    run: 'Press **Run** and open the **Serial monitor**. Select the microphone and change its **Sound level**.',
    parts: [
      {
        ...pico({ '3V3': 'v33', GP16: 'sck', GP17: 'ws', GP18: 'sd', GP15: 'loud' }),
        program: I2S_MIC_PY,
        programLanguage: 'python',
      },
      part('mic', 'inmp441-mic', { vdd: 'v33', gnd: '-', lr: '-', sck: 'sck', ws: 'ws', sd: 'sd' }),
      ...ledWithResistor('led', 'loud', '-', 'red', 100),
    ],
  },
  {
    id: 'fingerprint-door-lock',
    topic: 'sensors',
    title: 'Fingerprint door lock',
    summary:
      'A board talks to an optical fingerprint reader with the Adafruit Fingerprint library. A finger it knows turns the lock’s servo and lights the green LED for three seconds.',
    run: 'Press **Run** and open the **Serial monitor**. Select the reader and set **Finger on the glass** to **Finger A** or **Finger B**: the door unlocks. **Finger C** is a stranger.',
    parts: [
      {
        ...nano({ '5V': 'v5', D2: 'ftx', D3: 'frx', D9: 'servo', D7: 'open' }),
        program: FINGER_C,
      },
      part('reader', 'fingerprint-sensor', { vin: 'v5', gnd: '-', tx: 'ftx', rx: 'frx' }),
      part('servo', 'servo', { gnd: '-', vplus: 'v5', signal: 'servo' }),
      ...ledWithResistor('led', 'open', '-', 'green', 330),
    ],
  },
  {
    id: 'pico-fingerprint-reader',
    topic: 'sensors',
    title: 'Pico fingerprint reader in Python',
    summary:
      'A Pico-style board reads a fingerprint reader on UART0 with the adafruit_fingerprint driver: green for a finger it knows, red for any other.',
    run: 'Press **Run** and open the **Serial monitor**. Select the reader and change **Finger on the glass**.',
    parts: [
      {
        ...pico({ VBUS: 'v5', GP1: 'ftx', GP0: 'frx', GP14: 'ok', GP15: 'no' }),
        program: FINGER_PY,
        programLanguage: 'python',
      },
      part('reader', 'fingerprint-sensor', { vin: 'v5', gnd: '-', tx: 'ftx', rx: 'frx' }),
      ...ledWithResistor('green', 'ok', '-', 'green', 100),
      ...ledWithResistor('red', 'no', '-', 'red', 100),
    ],
  },
  {
    id: 'ov7670-night-light',
    topic: 'sensors',
    title: 'OV7670 camera night light',
    summary:
      'A Pico-style board, programmed in C, reads grey pictures from an OV7670 camera with the Arduino_OV767X library, works out how bright each one is, and lights an LED when the picture goes dark.',
    run: 'Press **Run** and open the **Serial monitor**. Select the camera and change its **Picture in front of the camera**: the night scene is dark and lights the LED, the plain wall is bright.',
    parts: [
      {
        ...pico({
          '3V3': 'v33',
          GP4: 'sda',
          GP5: 'scl',
          GP6: 'd0',
          GP7: 'd1',
          GP8: 'd2',
          GP9: 'd3',
          GP10: 'd4',
          GP11: 'd5',
          GP12: 'd6',
          GP13: 'd7',
          GP14: 'pclk',
          GP15: 'vsync',
          GP16: 'href',
          GP17: 'xclk',
          GP18: 'dark',
        }),
        programLanguage: 'c',
        program: CAMERA_C,
      },
      part('camera', 'ov7670-camera', {
        v33: 'v33',
        gnd: '-',
        sioc: 'scl',
        siod: 'sda',
        vsync: 'vsync',
        href: 'href',
        pclk: 'pclk',
        xclk: 'xclk',
        d0: 'd0',
        d1: 'd1',
        d2: 'd2',
        d3: 'd3',
        d4: 'd4',
        d5: 'd5',
        d6: 'd6',
        d7: 'd7',
      }),
      res('pullsda', 'v33', 'sda', 4_700),
      res('pullscl', 'v33', 'scl', 4_700),
      ...ledWithResistor('led', 'dark', '-', 'yellow', 100),
    ],
  },
  {
    id: 'pico-ov7670-camera',
    topic: 'sensors',
    title: 'Pico OV7670 camera in Python',
    summary:
      'A Pico-style board takes small pictures with an OV7670 camera, using the ov7670 driver in Python. It adds up how bright each dot is. When the picture is dark, the LED comes on.',
    run: 'Press **Run** and open the **Serial monitor**. Select the camera and change its **Picture in front of the camera**.',
    parts: [
      {
        ...pico({
          '3V3': 'v33',
          GP4: 'sda',
          GP5: 'scl',
          GP6: 'd0',
          GP7: 'd1',
          GP8: 'd2',
          GP9: 'd3',
          GP10: 'd4',
          GP11: 'd5',
          GP12: 'd6',
          GP13: 'd7',
          GP14: 'pclk',
          GP15: 'vsync',
          GP16: 'href',
          GP17: 'xclk',
          GP18: 'dark',
        }),
        program: CAMERA_PY,
        programLanguage: 'python',
      },
      part('camera', 'ov7670-camera', {
        v33: 'v33',
        gnd: '-',
        sioc: 'scl',
        siod: 'sda',
        vsync: 'vsync',
        href: 'href',
        pclk: 'pclk',
        xclk: 'xclk',
        d0: 'd0',
        d1: 'd1',
        d2: 'd2',
        d3: 'd3',
        d4: 'd4',
        d5: 'd5',
        d6: 'd6',
        d7: 'd7',
      }),
      res('pullsda', 'v33', 'sda', 4_700),
      res('pullscl', 'v33', 'scl', 4_700),
      ...ledWithResistor('led', 'dark', '-', 'yellow', 100),
    ],
  },
  {
    id: 'geiger-counter-cpm',
    topic: 'sensors',
    title: 'Geiger counter',
    summary:
      'A board counts a Geiger counter’s clicks on an interrupt for ten seconds at a time, turns them into counts per minute and microsieverts an hour, and lights a warning LED far above the background.',
    run: 'Press **Run** and open the **Serial monitor**: every ten seconds a reading prints. Select the counter and raise its **Radiation level** above 1 µSv/h: the LED lights.',
    parts: [
      { ...nano({ '5V': 'v5', D2: 'pulse', D13: 'warn' }), program: GEIGER_C },
      part('geiger', 'geiger-counter', { v5: 'v5', gnd: '-', vin: 'pulse' }),
      ...ledWithResistor('led', 'warn', '-', 'red', 330),
    ],
  },
];
