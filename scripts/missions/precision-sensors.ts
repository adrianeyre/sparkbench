/**
 * Missions: light, motion and distance sensors (#282). Each is a small real
 * thing on the Nano-style board, and together their Steps check every one of
 * the #282 Catalogue entries: a gesture-controlled lamp (PAJ7620), a lidar
 * parking sensor (TF-Luna), a sunshine meter (TSL2561, VEML7700 and
 * GUVA-S12SD), a tomato ripeness tester (AS7341), three ways to tell which
 * way is up (ADXL335, MPU9250 and BNO055) and a pump room (JSN-SR04T, the
 * slotted speed sensor and INA226). They come after the motion sensor
 * Missions, so the Missions before them keep their numbers.
 */
import { colourValue } from '../../src/model/definitions/stimulus-colour';
import { ledWithResistor, part, res } from '../templates/specs/parts';
import type { PartSpec } from '../templates/layout';
import { exists, netVoltage, pin, sameNet, serialContains, type MissionSpec } from './types';

/** The Nano-style board on the 9 V battery: GND on `-`, its 5 V on `v5`, 3.3 V on `v3`. */
const nano = (program: string, pins: Readonly<Record<string, string>>): PartSpec => ({
  ...part('board', 'microcontroller', { VIN: '+', GND: '-', '5V': 'v5', '3V3': 'v3', ...pins }),
  program,
});
const N = (id: string) => pin('microcontroller', id);
/** The (only) LED is lit, or dark. */
const ledOn = (reason: string) => netVoltage(reason, pin('led', 'anode'), { min: 1.5 });
const ledOff = (reason: string) => netVoltage(reason, pin('led', 'anode'), { max: 0.5 });

/** An I2C module's four wires to the board: power, GND, SCL to A5 and SDA to A4. */
const i2cChecks = (reason: string, kind: string, vcc: string, supply = '5V') => [
  sameNet(reason, pin(kind, vcc), N(supply)),
  sameNet(reason, pin(kind, 'gnd'), N('GND')),
  sameNet(reason, pin(kind, 'scl'), N('A5')),
  sameNet(reason, pin(kind, 'sda'), N('A4')),
];

// ---- 1. Gesture-controlled lamp -------------------------------------------------------

const GESTURE_C = `#include <RevEng_PAJ7620.h>

// A lamp you switch with a wave of your hand: no button to touch.
RevEng_PAJ7620 sensor = RevEng_PAJ7620();
bool found = false;

void setup() {
  Serial.begin(115200);
  pinMode(13, OUTPUT);
}

void loop() {
  if (!found) {
    found = sensor.begin();
    if (!found) {
      Serial.println("No gesture sensor yet");
      delay(500);
      return;
    }
    Serial.println("Sweep up for on, down for off");
  }
  Gesture gesture = sensor.readGesture();
  if (gesture == GES_UP) {
    Serial.println("Lamp on");
    digitalWrite(13, HIGH);
  } else if (gesture == GES_DOWN) {
    Serial.println("Lamp off");
    digitalWrite(13, LOW);
  }
  delay(100);
}
`;

// ---- 2. Lidar parking sensor ------------------------------------------------------------

const LIDAR_C = `#include <Wire.h>
#include <TFLI2C.h>

// A parking sensor on the garage wall: a TF-Luna lidar measures how far away the car is.
TFLI2C lidar;
int16_t dist;
int16_t address = TFL_DEF_ADR;

void setup() {
  Serial.begin(115200);
  Wire.begin();
  pinMode(13, OUTPUT);
}

void loop() {
  if (lidar.getData(dist, address)) {
    Serial.print("Car at ");
    Serial.print(dist);
    Serial.println(" cm");
    // Closer than 30 cm: the red LED says stop.
    digitalWrite(13, dist < 30);
  } else {
    Serial.println("No reading: is CONFIG grounded?");
  }
  delay(100);
}
`;

// ---- 3. Sunshine meter ------------------------------------------------------------------

const SUNSHINE_C = `#include <Wire.h>
#include <Adafruit_Sensor.h>
#include <Adafruit_TSL2561_U.h>
#include <Adafruit_VEML7700.h>

// Two light sensors and a UV sensor: how bright is it, and do we need sun cream?
Adafruit_TSL2561_Unified tsl = Adafruit_TSL2561_Unified(TSL2561_ADDR_FLOAT, 1);
Adafruit_VEML7700 veml = Adafruit_VEML7700();
bool haveTsl = false;
bool haveVeml = false;

void setup() {
  Serial.begin(115200);
  pinMode(13, OUTPUT);
}

void loop() {
  if (!haveTsl) {
    haveTsl = tsl.begin();
    if (haveTsl) tsl.enableAutoRange(true);
  }
  if (!haveVeml) haveVeml = veml.begin();
  if (haveTsl) {
    sensors_event_t event;
    tsl.getEvent(&event);
    Serial.print("TSL2561: ");
    Serial.print(event.light, 0);
    Serial.println(" lux");
  }
  if (haveVeml) {
    Serial.print("VEML7700: ");
    Serial.print(veml.readLux(VEML_LUX_AUTO), 0);
    Serial.println(" lux");
  }
  // The GUVA-S12SD gives 0.1 V for each step of the UV index.
  float uv = analogRead(A0) * 5.0 / 1023.0 / 0.1;
  Serial.print("UV index: ");
  Serial.println(uv, 0);
  digitalWrite(13, uv >= 6);
  delay(500);
}
`;

// ---- 4. Is the tomato ripe? -------------------------------------------------------------

const RIPE_C = `#include <Adafruit_AS7341.h>

// Is the tomato ripe? The AS7341 measures how much of each colour of light comes off it.
Adafruit_AS7341 as7341;
bool found = false;

void setup() {
  Serial.begin(115200);
  pinMode(13, OUTPUT);
}

void loop() {
  if (!found) {
    found = as7341.begin();
    if (!found) {
      delay(500);
      return;
    }
    as7341.setATIME(100);
    as7341.setASTEP(999);
    as7341.setGain(AS7341_GAIN_4X);
  }
  if (!as7341.readAllChannels()) return;
  uint16_t green = as7341.getChannel(AS7341_CHANNEL_555nm_F5);
  uint16_t red = as7341.getChannel(AS7341_CHANNEL_630nm_F7);
  Serial.print("Green 555nm: ");
  Serial.print(green);
  Serial.print("  Red 630nm: ");
  Serial.println(red);
  // Ripe: much more red than green.
  if (red > 3 * green) {
    Serial.println("Ripe!");
    digitalWrite(13, HIGH);
  } else {
    Serial.println("Not ripe yet");
    digitalWrite(13, LOW);
  }
}
`;

// ---- 5. Which way is up? ----------------------------------------------------------------

const UP_C = `#include <Wire.h>
#include <Adafruit_Sensor.h>
#include <Adafruit_BNO055.h>
#include <MPU9250.h>

// Three sensors that each know which way is up, in three different ways.
MPU9250 mpu;
Adafruit_BNO055 bno = Adafruit_BNO055(55, 0x28, &Wire);
bool haveMpu = false;
bool haveBno = false;

void setup() {
  Serial.begin(115200);
  Wire.begin();
  pinMode(13, OUTPUT);
}

void loop() {
  // The ADXL335 gives a voltage for each axis: 1.65 V for no pull, 0.33 V more for each g.
  float z = (analogRead(A2) * 5.0 / 1023.0 - 1.65) / 0.33;
  Serial.print("ADXL335 Z: ");
  Serial.print(z, 1);
  Serial.println(" g");
  // Upside down: gravity pulls the other way along Z.
  digitalWrite(13, z < -0.5);
  if (!haveMpu) haveMpu = mpu.setup(0x68);
  if (haveMpu && mpu.update()) {
    Serial.print("MPU9250 heading: ");
    Serial.println(mpu.getYaw(), 0);
  }
  if (!haveBno) haveBno = bno.begin();
  if (haveBno) {
    sensors_event_t event;
    bno.getEvent(&event);
    Serial.print("BNO055 heading: ");
    Serial.println(event.orientation.x, 0);
  }
  delay(200);
}
`;

// ---- 6. Pump room -----------------------------------------------------------------------

const PUMP_C = `#include <Wire.h>
#include <INA226.h>

// The pump room: how full is the tank, how fast is the pump turning, and how much current does it take?
INA226 meter(0x40);
bool haveMeter = false;
volatile unsigned long pulses = 0;

void count() {
  pulses++;
}

float waterDistance() {
  digitalWrite(9, LOW);
  delayMicroseconds(5);
  digitalWrite(9, HIGH);
  delayMicroseconds(10);
  digitalWrite(9, LOW);
  long us = pulseIn(10, HIGH, 60000);
  return us * 0.0343 / 2;
}

void setup() {
  Serial.begin(115200);
  Wire.begin();
  pinMode(9, OUTPUT);
  pinMode(10, INPUT);
  pinMode(2, INPUT);
  pinMode(13, OUTPUT);
  attachInterrupt(digitalPinToInterrupt(2), count, RISING);
}

void loop() {
  float cm = waterDistance();
  if (cm > 0) {
    Serial.print("Water: ");
    Serial.print(cm, 0);
    Serial.println(" cm down");
  }
  // The pump's encoder wheel has 20 slots: pulses in half a second, times 2, times 60, over 20.
  delay(500);
  noInterrupts();
  unsigned long n = pulses;
  pulses = 0;
  interrupts();
  Serial.print("Pump: ");
  Serial.print(n * 2 * 60 / 20);
  Serial.println(" rpm");
  if (!haveMeter) {
    haveMeter = meter.begin();
    if (haveMeter) meter.setMaxCurrentShunt(0.8, 0.1);
  }
  if (haveMeter) {
    Serial.print("Pump current: ");
    Serial.print(meter.getCurrent_mA(), 0);
    Serial.println(" mA");
  }
  // The tank is nearly empty when the water is more than 150 cm down.
  digitalWrite(13, cm > 150);
}
`;

const topic = 'sensors';

export const PRECISION_SENSOR_MISSIONS: MissionSpec[] = [
  {
    id: 'gesture-controlled-lamp',
    topic,
    title: 'Gesture-controlled lamp',
    summary:
      'Your hands are covered in flour. Build a kitchen lamp you switch on and off with a wave: a PAJ7620 gesture sensor sees which way your hand sweeps.',
    complete:
      'Your lamp follows your hand. The PAJ7620 is a tiny camera with its own infrared light: it watches the shape of your hand move and works out the gesture itself.',
    parts: [
      nano(GESTURE_C, { A4: 'sda', A5: 'scl', D13: 'lamp' }),
      part('gesture', 'paj7620', { vcc: 'v5', gnd: '-', scl: 'scl', sda: 'sda' }),
      ...ledWithResistor('led', 'lamp', '-', 'white', 330),
    ],
    steps: [
      {
        id: 'add-gesture',
        text: 'The board has a **C** Program and a white **lamp** LED on D13. Select the board to read it.\n\nAdd the **PAJ7620 gesture sensor**. Wire **VCC** to **5V**, **GND** to **GND**, **SCL** to **A5** and **SDA** to **A4**.',
        add: ['gesture'],
        check: [
          exists('needs-gesture', 'paj7620'),
          ...i2cChecks('gesture-not-wired', 'paj7620', 'vcc'),
        ],
      },
      {
        id: 'swipe-up',
        text: 'Press **Run**. Select the gesture sensor and press **Swipe up**: the lamp comes on.',
        tip: 'Press **Run**, then press the gesture sensor’s **Swipe up**.',
        check: [ledOn('lamp-off')],
        play: [{ run: 0.3 }, { stimulus: ['gesture', 'swipeUp', true] }, { run: 0.5 }],
      },
      {
        id: 'swipe-down',
        text: 'Now press **Swipe down**: the lamp goes out.',
        tip: 'Keep it running and press the gesture sensor’s **Swipe down**.',
        check: [ledOff('lamp-on')],
        play: [
          { stimulus: ['gesture', 'swipeUp', false] },
          { stimulus: ['gesture', 'swipeDown', true] },
          { run: 0.5 },
        ],
      },
    ],
    hints: {
      'needs-gesture': 'Drag a **PAJ7620 gesture sensor** from the **Parts** drawer.',
      'gesture-not-wired':
        'The gesture sensor needs four wires: **VCC** to **5V**, **GND** to **GND**, **SCL** to **A5** and **SDA** to **A4**.',
      'lamp-off':
        'The lamp is off. Press **Run**, select the gesture sensor and press **Swipe up**.',
      'lamp-on': 'The lamp is still on. Keep it running and press **Swipe down**.',
    },
    deeper: {
      camera:
        'Inside the PAJ7620 is a camera only 30 by 30 pixels, and an infrared LED that lights your hand. It watches the bright blob of your hand move and names the gesture: up, down, left, right, forward, backward, round and round, or a wave.',
      flags:
        'The sensor keeps a note of the last gesture until the board reads it. Reading clears it, so each sweep is seen once, however often the board asks.',
    },
  },
  {
    id: 'lidar-parking-sensor',
    topic,
    title: 'Lidar parking sensor',
    summary:
      'Stop the car before it hits the garage wall. A TF-Luna lidar times flashes of infrared light to measure how far away the car is, and a red LED says stop.',
    complete:
      'The car parks safely. Self-driving cars and robot vacuum cleaners use lidar the same way: it times how long light takes to bounce back, to the nearest centimetre.',
    parts: [
      nano(LIDAR_C, { A4: 'sda', A5: 'scl', D13: 'stop' }),
      part('lidar', 'tf-luna', { vcc: 'v5', gnd: '-', rxd: 'sda', txd: 'scl', config: '-' }),
      res('pullsda', 'v3', 'sda', 4700),
      res('pullscl', 'v3', 'scl', 4700),
      ...ledWithResistor('led', 'stop', '-', 'red', 330),
    ],
    steps: [
      {
        id: 'add-lidar',
        text: 'The board has a **C** Program, a red **stop** LED on D13, and two 4.7 kΩ resistors that pull **A4** and **A5** up to 3.3 V: the TF-Luna has none of its own.\n\nAdd the **TF-Luna lidar**. Wire **VCC** to **5V** and **GND** to **GND**. On I2C its **RXD** pin is SDA, so wire it to **A4**, and **TXD** is SCL, so wire it to **A5**. Wire **CONFIG** to **GND** too: that tells it to talk I2C, not serial. Press **Run** and open the **Serial monitor**.',
        add: ['lidar'],
        check: [
          exists('needs-lidar', 'tf-luna'),
          sameNet('lidar-not-wired', pin('tf-luna', 'vcc'), N('5V')),
          sameNet('lidar-not-wired', pin('tf-luna', 'gnd'), N('GND')),
          sameNet('lidar-not-wired', pin('tf-luna', 'rxd'), N('A4')),
          sameNet('lidar-not-wired', pin('tf-luna', 'txd'), N('A5')),
          sameNet('config-not-grounded', pin('tf-luna', 'config'), N('GND')),
          serialContains('no-distance', 'Car at'),
        ],
        play: [{ run: 0.5 }],
      },
      {
        id: 'park',
        text: 'Drive the car in: select the lidar and lower its **Obstacle distance** to **20 cm**. The red LED says stop.',
        tip: 'Keep it running and set the lidar’s **Obstacle distance** to 20.',
        check: [ledOn('no-stop')],
        play: [{ stimulus: ['lidar', 'distance', 20] }, { run: 0.4 }],
      },
    ],
    hints: {
      'needs-lidar': 'Drag a **TF-Luna lidar** from the **Parts** drawer.',
      'lidar-not-wired':
        'The lidar needs **VCC** to **5V**, **GND** to **GND**, **RXD** (SDA) to **A4** and **TXD** (SCL) to **A5**.',
      'config-not-grounded':
        'Wire the lidar’s **CONFIG** pin to **GND**. Left open, the TF-Luna sends its readings on a serial port instead of answering on I2C.',
      'no-distance':
        'The Serial monitor doesn’t show a distance yet. Check the wiring, ground **CONFIG**, and press **Run**.',
      'no-stop':
        'The stop LED is off. Keep it running and set the lidar’s **Obstacle distance** below 30 cm.',
    },
    deeper: {
      'time-of-flight':
        'Light travels 30 cm in a billionth of a second. The TF-Luna doesn’t time one flash: it flickers its infrared light and measures how far behind the flicker the reflection comes back.',
      'two-ways':
        'The TF-Luna can talk two ways. With CONFIG open it sends a 9-byte frame on TXD 100 times a second, at 115200 baud. With CONFIG on GND its two pins become an I2C bus at address 0x10.',
    },
  },
  {
    id: 'sunshine-meter',
    topic,
    title: 'Sunshine meter',
    summary:
      'Is it a good day for a picnic, and will you need sun cream? Measure the light two ways, in lux, and the sun’s ultraviolet as a UV index.',
    complete:
      'Your sunshine meter works. Weather stations measure both: lux tells you how bright it looks to your eyes, but sunburn comes from ultraviolet, which you can’t see at all.',
    parts: [
      nano(SUNSHINE_C, { A4: 'sda', A5: 'scl', A0: 'uv', D13: 'suncream' }),
      part('tsl', 'tsl2561', { vcc: 'v3', gnd: '-', scl: 'scl', sda: 'sda' }),
      part('veml', 'veml7700', { vin: 'v5', gnd: '-', scl: 'scl', sda: 'sda' }),
      part('uvsensor', 'guva-s12sd', { gnd: '-', vcc: 'v5', out: 'uv' }),
      ...ledWithResistor('led', 'suncream', '-', 'red', 330),
    ],
    steps: [
      {
        id: 'add-tsl2561',
        text: 'The board has a **C** Program and a red **sun cream** LED on D13. Select the board to read it.\n\nAdd the **TSL2561 light sensor**. It runs on 3.3 V only: wire **VCC** to **3V3**, not 5V. Wire **GND** to **GND**, **SCL** to **A5** and **SDA** to **A4**. Press **Run** and open the **Serial monitor**.',
        add: ['tsl'],
        check: [
          exists('needs-tsl2561', 'tsl2561'),
          ...i2cChecks('tsl2561-not-wired', 'tsl2561', 'vcc', '3V3'),
          serialContains('no-tsl2561', 'TSL2561:'),
        ],
        play: [{ run: 1 }],
      },
      {
        id: 'add-veml7700',
        text: 'Add a second opinion: the **VEML7700 light sensor**, on the same two wires. It has its own regulator, so wire **VIN** to **5V**. Wire **GND** to **GND**, **SCL** to **A5** and **SDA** to **A4**. Press **Run**: both readings are in the Serial monitor.',
        add: ['veml'],
        check: [
          exists('needs-veml7700', 'veml7700'),
          ...i2cChecks('veml7700-not-wired', 'veml7700', 'vin'),
          serialContains('no-veml7700', 'VEML7700:'),
        ],
        play: [{ run: 1.5 }],
      },
      {
        id: 'add-uv',
        text: 'Add the **GUVA-S12SD UV sensor**. Wire **VCC** to **5V**, **GND** to **GND** and **OUT** to **A0**. Press **Run**, select it and raise its **UV index** to **7**: the sun cream LED lights.',
        add: ['uvsensor'],
        check: [
          exists('needs-uv', 'guva-s12sd'),
          sameNet('uv-not-wired', pin('guva-s12sd', 'vcc'), N('5V')),
          sameNet('uv-not-wired', pin('guva-s12sd', 'gnd'), N('GND')),
          sameNet('uv-not-wired', pin('guva-s12sd', 'out'), N('A0')),
          ledOn('no-suncream'),
        ],
        play: [{ stimulus: ['uvsensor', 'uvIndex', 7] }, { run: 1 }],
      },
    ],
    hints: {
      'needs-tsl2561': 'Drag a **TSL2561 light sensor** from the **Parts** drawer.',
      'tsl2561-not-wired':
        'The TSL2561 needs **VCC** to **3V3**, **GND** to **GND**, **SCL** to **A5** and **SDA** to **A4**.',
      'no-tsl2561': 'Press **Run** and open the **Serial monitor**.',
      'needs-veml7700': 'Drag a **VEML7700 light sensor** from the **Parts** drawer.',
      'veml7700-not-wired':
        'The VEML7700 needs **VIN** to **5V**, **GND** to **GND**, **SCL** to **A5** and **SDA** to **A4**.',
      'no-veml7700': 'Press **Run** and open the **Serial monitor**.',
      'needs-uv': 'Drag a **GUVA-S12SD UV sensor** from the **Parts** drawer.',
      'uv-not-wired':
        'The UV sensor needs **VCC** to **5V**, **GND** to **GND** and **OUT** to **A0**.',
      'no-suncream':
        'The sun cream LED is off. Keep it running, select the UV sensor and set its **UV index** to 7.',
    },
    deeper: {
      addresses:
        'The TSL2561 answers at address 0x39 and the VEML7700 at 0x10, so they share SDA and SCL. A second TSL2561 could go at 0x29 or 0x49, chosen by its ADDR pin.',
      'uv-index':
        'The UV index goes from 0 at night to about 8 on a British summer’s day, and over 11 near the equator. At 3 and above you need sun cream; at 6 and above, a hat and shade at midday too.',
    },
  },
  {
    id: 'is-the-tomato-ripe',
    topic,
    title: 'Is the tomato ripe?',
    summary:
      'A greenhouse robot needs to pick only ripe tomatoes. Use an AS7341 spectral sensor to compare the red and green light coming off a tomato.',
    complete:
      'Your ripeness tester works. Fruit sorting machines do this thousands of times a minute, and some look at colours we can’t see, in the near infrared, to tell if fruit is bruised inside.',
    parts: [
      nano(RIPE_C, { A4: 'sda', A5: 'scl', D13: 'ripe' }),
      part('spectral', 'as7341', { vin: 'v5', gnd: '-', scl: 'scl', sda: 'sda' }),
      ...ledWithResistor('led', 'ripe', '-', 'green', 330),
    ],
    steps: [
      {
        id: 'add-spectral',
        text: 'The board has a **C** Program and a green **ripe** LED on D13. Select the board to read it.\n\nAdd the **AS7341 spectral sensor**. Wire **VIN** to **5V**, **GND** to **GND**, **SCL** to **A5** and **SDA** to **A4**. Press **Run** and open the **Serial monitor**.',
        add: ['spectral'],
        check: [
          exists('needs-spectral', 'as7341'),
          ...i2cChecks('spectral-not-wired', 'as7341', 'vin'),
          serialContains('no-spectrum', 'Red 630nm'),
        ],
        play: [{ stimulus: ['spectral', 'colour', colourValue(60, 200, 40, 1)] }, { run: 2 }],
      },
      {
        id: 'ripe',
        text: 'Hold up a ripe tomato: select the AS7341 and set its **Colour** to **red**. Much more red light than green: the ripe LED lights.',
        tip: 'Keep it running and set the AS7341’s **Colour** to red.',
        check: [ledOn('not-ripe')],
        play: [{ stimulus: ['spectral', 'colour', colourValue(230, 20, 10, 1)] }, { run: 2 }],
      },
    ],
    hints: {
      'needs-spectral': 'Drag an **AS7341 spectral sensor** from the **Parts** drawer.',
      'spectral-not-wired':
        'The AS7341 needs **VIN** to **5V**, **GND** to **GND**, **SCL** to **A5** and **SDA** to **A4**.',
      'no-spectrum': 'Press **Run** and open the **Serial monitor**.',
      'not-ripe':
        'The ripe LED is off. Keep it running, select the AS7341 and set its **Colour** to red.',
    },
    deeper: {
      channels:
        'A colour sensor has three channels, red, green and blue, like your eyes. The AS7341 has eight narrow ones from violet (415 nm) to deep red (680 nm), plus clear and near infrared, so it can tell apart colours that look the same to us.',
      smux: 'The AS7341 has only six converters for its ten channels, so it reads in two halves: F1 to F4 first, then F5 to F8. The library switches between them with a little switchboard inside the chip, the SMUX.',
    },
  },
  {
    id: 'which-way-is-up',
    topic,
    title: 'Which way is up?',
    summary:
      'A drone has to know which way is up, and which way it faces. Try three sensors that find out in three different ways: an ADXL335, an MPU9250 and a BNO055.',
    complete:
      'All three know which way is up. The ADXL335 just gives voltages, the MPU9250 gives raw readings for the board to work on, and the BNO055 does all the maths itself.',
    parts: [
      nano(UP_C, { A4: 'sda', A5: 'scl', A0: 'ax', A1: 'ay', A2: 'az', D13: 'flip' }),
      part('accel', 'adxl335', { vcc: 'v5', x: 'ax', y: 'ay', z: 'az', gnd: '-' }),
      part('imu', 'mpu9250', { vcc: 'v3', gnd: '-', scl: 'scl', sda: 'sda' }),
      part('orientation', 'bno055', { vin: 'v3', gnd: '-', scl: 'scl', sda: 'sda' }),
      ...ledWithResistor('led', 'flip', '-', 'red', 330),
    ],
    steps: [
      {
        id: 'add-adxl335',
        text: 'The board has a **C** Program and a red **upside-down** LED on D13. Select the board to read it.\n\nAdd the **ADXL335 accelerometer**. Wire **VCC** to **5V**, **GND** to **GND**, and **X**, **Y** and **Z** to **A0**, **A1** and **A2**. Press **Run**, select it and set its **Pull along Z** to **-1**: it is upside down, and the LED lights.',
        add: ['accel'],
        check: [
          exists('needs-adxl335', 'adxl335'),
          sameNet('adxl335-not-wired', pin('adxl335', 'vcc'), N('5V')),
          sameNet('adxl335-not-wired', pin('adxl335', 'gnd'), N('GND')),
          sameNet('adxl335-not-wired', pin('adxl335', 'x'), N('A0')),
          sameNet('adxl335-not-wired', pin('adxl335', 'y'), N('A1')),
          sameNet('adxl335-not-wired', pin('adxl335', 'z'), N('A2')),
          ledOn('not-upside-down'),
        ],
        play: [{ stimulus: ['accel', 'accelZ', -1] }, { run: 0.5 }],
      },
      {
        id: 'add-mpu9250',
        text: 'The ADXL335 can’t tell which way it faces. Add the **MPU9250**: it has a compass inside. Wire **VCC** to **3V3**, **GND** to **GND**, **SCL** to **A5** and **SDA** to **A4**. Press **Run**: the Serial monitor shows its heading.',
        add: ['imu'],
        check: [
          exists('needs-mpu9250', 'mpu9250'),
          ...i2cChecks('mpu9250-not-wired', 'mpu9250', 'vcc', '3V3'),
          serialContains('no-mpu9250', 'MPU9250 heading'),
        ],
        play: [{ run: 1 }],
      },
      {
        id: 'add-bno055',
        text: 'Add the **BNO055** on the same two wires: **VIN** to **3V3**, **GND** to **GND**, **SCL** to **A5** and **SDA** to **A4**. Press **Run**, select it and turn its **Compass heading** to **90**: the Serial monitor shows **BNO055 heading: 90**.',
        add: ['orientation'],
        check: [
          exists('needs-bno055', 'bno055'),
          ...i2cChecks('bno055-not-wired', 'bno055', 'vin', '3V3'),
          serialContains('no-bno055', 'BNO055 heading: 90'),
        ],
        play: [{ stimulus: ['orientation', 'heading', 90] }, { run: 2 }],
      },
    ],
    hints: {
      'needs-adxl335': 'Drag an **ADXL335 accelerometer** from the **Parts** drawer.',
      'adxl335-not-wired':
        'The ADXL335 needs **VCC** to **5V**, **GND** to **GND**, **X** to **A0**, **Y** to **A1** and **Z** to **A2**.',
      'not-upside-down':
        'The LED is off. Keep it running, select the ADXL335 and set **Pull along Z** to -1.',
      'needs-mpu9250': 'Drag an **MPU9250** from the **Parts** drawer.',
      'mpu9250-not-wired':
        'The MPU9250 needs **VCC** to **3V3**, **GND** to **GND**, **SCL** to **A5** and **SDA** to **A4**.',
      'no-mpu9250': 'Press **Run** and open the **Serial monitor**.',
      'needs-bno055': 'Drag a **BNO055** from the **Parts** drawer.',
      'bno055-not-wired':
        'The BNO055 needs **VIN** to **3V3**, **GND** to **GND**, **SCL** to **A5** and **SDA** to **A4**.',
      'no-bno055':
        'The Serial monitor doesn’t show BNO055 heading: 90 yet. Keep it running and set the BNO055’s **Compass heading** to 90. It takes a moment to start.',
    },
    deeper: {
      'nine-axes':
        'The MPU9250 and BNO055 are “9-axis”: three for the pull of gravity, three for turning, and three for the Earth’s magnetic field. Together they say which way is up and which way is north.',
      fusion:
        'The BNO055 has its own little processor that fuses all nine readings into one steady answer: heading, roll and pitch. With the MPU9250, the board has to do that maths itself.',
    },
  },
  {
    id: 'pump-room',
    topic,
    title: 'Pump room',
    summary:
      'Look after a farm’s water pump: measure how full the tank is with a waterproof JSN-SR04T, how fast the pump spins with a slotted speed sensor, and how much current it takes with an INA226.',
    complete:
      'The pump room is under control. Real pump controllers watch the same three things: a pump spinning fast but taking little current has run dry, and that wrecks it.',
    parts: [
      nano(PUMP_C, { D9: 'trig', D10: 'echo', D2: 'pulses', A4: 'sda', A5: 'scl', D13: 'empty' }),
      part('tank', 'jsn-sr04t', { vcc: 'v5', trig: 'trig', echo: 'echo', gnd: '-' }),
      part('speed', 'speed-sensor', { vcc: 'v5', gnd: '-', out: 'pulses' }),
      part('meter', 'ina226', {
        vcc: 'v5',
        gnd: '-',
        scl: 'scl',
        sda: 'sda',
        inp: 'v5',
        inm: 'pump',
        vbus: 'pump',
      }),
      ...ledWithResistor('pump', 'pump', '-', 'red', 220),
      ...ledWithResistor('led', 'empty', '-', 'yellow', 330),
    ],
    steps: [
      {
        id: 'add-tank',
        text: 'The board has a **C** Program and a yellow **tank empty** LED on D13. Select the board to read it.\n\nAdd the **JSN-SR04T waterproof ultrasonic sensor** at the top of the tank. Wire **5V** to **5V**, **GND** to **GND**, **Trig** to **D9** and **Echo** to **D10**. Press **Run**, select it and set its **Obstacle distance** to **200 cm**: the water is low, and the LED lights.',
        add: ['tank'],
        check: [
          exists('needs-tank-sensor', 'jsn-sr04t'),
          sameNet('tank-not-wired', pin('jsn-sr04t', 'vcc'), N('5V')),
          sameNet('tank-not-wired', pin('jsn-sr04t', 'gnd'), N('GND')),
          sameNet('tank-not-wired', pin('jsn-sr04t', 'trig'), N('D9')),
          sameNet('tank-not-wired', pin('jsn-sr04t', 'echo'), N('D10')),
          netVoltage('tank-not-empty', N('D13'), { min: 3 }),
        ],
        play: [{ stimulus: ['tank', 'distance', 200] }, { run: 1.5 }],
      },
      {
        id: 'add-speed',
        text: 'Add the **slotted speed sensor** around the pump’s encoder wheel. Wire **VCC** to **5V**, **GND** to **GND** and **OUT** to **D2**. Press **Run**, select it and set its **Wheel speed** to **300 rpm**: the Serial monitor shows **Pump: 300 rpm**.',
        add: ['speed'],
        check: [
          exists('needs-speed-sensor', 'speed-sensor'),
          sameNet('speed-not-wired', pin('speed-sensor', 'vcc'), N('5V')),
          sameNet('speed-not-wired', pin('speed-sensor', 'gnd'), N('GND')),
          sameNet('speed-not-wired', pin('speed-sensor', 'out'), N('D2')),
          serialContains('no-rpm', 'Pump: 3'),
        ],
        play: [{ stimulus: ['speed', 'wheelSpeed', 300] }, { run: 2 }],
      },
      {
        id: 'add-meter',
        text: 'Add the **INA226 power monitor**, and a red LED with a 220 Ω resistor that stands in for the pump. Wire the INA226’s **VCC** to **5V**, **GND** to **GND**, **SCL** to **A5** and **SDA** to **A4**. The pump’s current must flow through it: wire **IN+** to **5V**, and **IN−** and **VBS** (the bus voltage) to the pump. Press **Run**: the Serial monitor shows the pump’s current.',
        add: ['meter', 'pump', 'pump-resistor'],
        check: [
          exists('needs-meter', 'ina226'),
          ...i2cChecks('meter-not-wired', 'ina226', 'vcc'),
          sameNet('meter-not-in-supply', pin('ina226', 'inp'), N('5V')),
          sameNet('meter-not-in-supply', pin('ina226', 'inm'), pin('ina226', 'vbus')),
          serialContains('no-current', 'Pump current'),
        ],
        play: [{ run: 2 }],
      },
    ],
    hints: {
      'needs-tank-sensor':
        'Drag a **JSN-SR04T waterproof ultrasonic sensor** from the **Parts** drawer.',
      'tank-not-wired':
        'The JSN-SR04T needs **5V** to **5V**, **GND** to **GND**, **Trig** to **D9** and **Echo** to **D10**.',
      'tank-not-empty':
        'The tank empty LED is off. Keep it running and set the JSN-SR04T’s **Obstacle distance** to 200 cm.',
      'needs-speed-sensor': 'Drag a **slotted speed sensor** from the **Parts** drawer.',
      'speed-not-wired':
        'The speed sensor needs **VCC** to **5V**, **GND** to **GND** and **OUT** to **D2**.',
      'no-rpm':
        'The Serial monitor doesn’t show the pump at 300 rpm yet. Keep it running and set the speed sensor’s **Wheel speed** to 300.',
      'needs-meter': 'Drag an **INA226 power monitor** from the **Parts** drawer.',
      'meter-not-wired':
        'The INA226 needs **VCC** to **5V**, **GND** to **GND**, **SCL** to **A5** and **SDA** to **A4**.',
      'meter-not-in-supply':
        'The pump’s current must flow through the INA226: **IN+** to **5V**, and **IN−** and **VBS** to the pump.',
      'no-current': 'Press **Run** and open the **Serial monitor**.',
    },
    deeper: {
      waterproof:
        'The JSN-SR04T has one sealed transducer on a cable, which both sends and listens. That makes it waterproof, but it is still ringing when close echoes come back, so it can’t measure anything nearer than about 25 cm.',
      'encoder-wheel':
        'The speed sensor shines infrared light across a slot. Each time one of the wheel’s 20 slots passes, the light gets through and OUT changes. Twenty pulses make one turn.',
      shunt:
        'The INA226 measures the tiny voltage across a 0.1 Ω resistor, its shunt, in the pump’s supply: 2.5 µV a count. Ohm’s law turns that into current.',
    },
  },
];
