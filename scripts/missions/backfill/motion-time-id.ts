/**
 * Backfill Missions: motion, position, time and ID (#239, #241, ADR-0099).
 * A parking sensor two ways (VL53L0X and GP2Y0A21), a burglar alarm
 * (RCWL-0516 and SW-420), a hiking compass (QMC5883L and ADXL345), a wake-up
 * alarm (DS3231) and a GPS that says where it is (NEO-6M).
 */
import type { PartSpec } from '../../templates/layout';
import { GPS_C } from '../../templates/specs/clock-gps-rfid';
import { ledWithResistor, part } from '../../templates/specs/parts';
import {
  current,
  exists,
  MINUS,
  noShort,
  pin,
  sameNet,
  sel,
  serialContains,
  type MissionSpec,
} from '../types';

const topic = 'sensors';
const SHORT = 'Something joins + straight to −. Check each wire on the rails.';

const N = (id: string) => pin('microcontroller', id);
const E = (id: string) => pin('esp32-board', id);

/** An LED of one colour, for a Circuit with more than one. */
const ledOf = (colour: string) => sel('led', { colour: { oneOf: [colour] } });
const LIT = { min: 0.003 } as const;
const DARK = { max: 0.0005 } as const;

/** The Nano-style board on the battery, its 5 V Pin on `v5`. */
const nano = (program: string, pins: Readonly<Record<string, string>>): PartSpec => ({
  ...part('board', 'microcontroller', { VIN: '+', GND: '-', '5V': 'v5', ...pins }),
  program,
});

/** Four wires from an I2C module to the Nano-style board. */
const i2cChecks = (kind: string, reason: string, power = 'vcc') => [
  sameNet(reason, pin(kind, power), N('5V')),
  sameNet(reason, pin(kind, 'gnd'), MINUS),
  sameNet(reason, pin(kind, 'sda'), N('A4')),
  sameNet(reason, pin(kind, 'scl'), N('A5')),
];

const PARKING_C = `#include <Wire.h>
#include <Adafruit_VL53L0X.h>

// A parking sensor two ways: a VL53L0X laser on I2C (red LED on 13)
// and a GP2Y0A21 IR sensor on A0 (yellow LED on 12).
Adafruit_VL53L0X lox = Adafruit_VL53L0X();
bool haveLaser = false;

void setup() {
  Serial.begin(9600);
  pinMode(12, OUTPUT);
  pinMode(13, OUTPUT);
  haveLaser = lox.begin();
  if (!haveLaser) {
    Serial.println("No laser sensor found");
  }
}

void loop() {
  if (haveLaser) {
    VL53L0X_RangingMeasurementData_t measure;
    lox.rangingTest(&measure, false);
    if (measure.RangeStatus != 4) {
      Serial.print("Laser: ");
      Serial.print(measure.RangeMilliMeter);
      Serial.print(" mm   ");
      // Closer than 20 cm.
      digitalWrite(13, measure.RangeMilliMeter < 200);
    } else {
      Serial.print("Laser: out of range   ");
      digitalWrite(13, LOW);
    }
  }
  // The IR sensor's voltage rises as things come closer.
  float volts = analogRead(A0) * 5.0 / 1023.0;
  Serial.print("IR: ");
  Serial.print(volts);
  Serial.println(" V");
  // Closer than about 20 cm: 1.3 V or more.
  digitalWrite(12, volts > 1.3);
  delay(100);
}
`;

const ALARM_C = `// A burglar alarm: an RCWL-0516 radar on D2 (yellow LED on 12)
// and an SW-420 shake sensor on the window, on D3 (red LED on 13).
const int RADAR = 2;
const int SHAKE = 3;
bool wasMoving = false;
bool wasShaken = false;

void setup() {
  Serial.begin(9600);
  pinMode(RADAR, INPUT);
  pinMode(SHAKE, INPUT);
  pinMode(12, OUTPUT);
  pinMode(13, OUTPUT);
}

void loop() {
  bool moving = digitalRead(RADAR) == HIGH;
  bool shaken = digitalRead(SHAKE) == HIGH;
  digitalWrite(12, moving);
  digitalWrite(13, shaken);
  if (moving && !wasMoving) {
    Serial.println("Someone is moving!");
  }
  if (shaken && !wasShaken) {
    Serial.println("The window is shaking!");
  }
  wasMoving = moving;
  wasShaken = shaken;
  delay(20);
}
`;

const COMPASS_C = `#include <Wire.h>
#include <Adafruit_Sensor.h>
#include <Adafruit_ADXL345_U.h>
#include <QMC5883LCompass.h>

// A hiking compass: the ADXL345 checks it is held level (green LED on 12),
// and the QMC5883L finds north (red LED on 13).
Adafruit_ADXL345_Unified accel = Adafruit_ADXL345_Unified(12345);
QMC5883LCompass compass;
bool haveAccel = false;

void setup() {
  Serial.begin(9600);
  pinMode(12, OUTPUT);
  pinMode(13, OUTPUT);
  haveAccel = accel.begin();
  compass.init();
}

void loop() {
  // Level within about 5 degrees: X and Y feel almost none of gravity.
  bool level = false;
  if (haveAccel) {
    sensors_event_t event;
    accel.getEvent(&event);
    level = abs(event.acceleration.x) < 0.9 && abs(event.acceleration.y) < 0.9;
  }
  compass.read();
  int a = compass.getAzimuth();
  if (a < 0) {
    a += 360;
  }
  Serial.print(level ? "Level   " : "Tilted  ");
  Serial.print("Heading ");
  Serial.println(a);
  digitalWrite(12, level);
  // Only trust the heading while the compass is level.
  digitalWrite(13, level && (a < 20 || a > 340));
  delay(250);
}
`;

const WAKE_UP_C = `#include <Wire.h>
#include <RTClib.h>

// A wake-up alarm: a DS3231 clock rings 5 seconds after the start (LED on 13),
// and prints the time and its own temperature every second.
RTC_DS3231 rtc;
const int LED = 13;

void setup() {
  Serial.begin(9600);
  pinMode(LED, OUTPUT);
  if (!rtc.begin()) {
    Serial.println("Couldn't find the RTC");
  }
  if (rtc.lostPower()) {
    rtc.adjust(DateTime(F(__DATE__), F(__TIME__)));
  }
  rtc.writeSqwPinMode(DS3231_OFF);
  rtc.clearAlarm(1);
  rtc.setAlarm1(rtc.now() + TimeSpan(5), DS3231_A1_Second);
}

void loop() {
  DateTime now = rtc.now();
  Serial.print(now.timestamp(DateTime::TIMESTAMP_TIME));
  Serial.print("  ");
  Serial.print(rtc.getTemperature());
  Serial.println(" C");
  if (rtc.alarmFired(1)) {
    Serial.println("Wake up!");
    digitalWrite(LED, HIGH);
  }
  delay(1000);
}
`;

export const MOTION_TIME_ID: MissionSpec[] = [
  {
    id: 'parking-sensor-two-ways',
    topic,
    title: 'Parking sensor, two ways',
    summary:
      'A garage needs a light that warns when the car is close to the wall. Try two distance sensors: a laser one and an infrared one.',
    complete:
      'Both sensors see the wall. The laser sensor times how long its light takes to come back, so it gives millimetres straight away. The IR sensor measures the angle of its reflected spot, so its voltage follows a curve, and very close it reads like far away.',
    parts: [
      nano(PARKING_C, { A4: 'sda', A5: 'scl', A0: 'vo', D13: 'laser', D12: 'ir' }),
      ...ledWithResistor('red', 'laser', '-', 'red', 330),
      ...ledWithResistor('yellow', 'ir', '-', 'yellow', 330),
      part('tof', 'vl53l0x-module', { vin: 'v5', gnd: '-', scl: 'scl', sda: 'sda' }),
      part('ir', 'gp2y0a21', { vcc: 'v5', gnd: '-', vo: 'vo' }),
    ],
    steps: [
      {
        id: 'add-laser',
        text: 'The board has a Program that reads two distance sensors. Select the board to read it.\n\nAdd the **VL53L0X laser distance sensor**. Wire **VIN** to the board’s **5V** pin, **GND** to −, **SDA** to **A4** and **SCL** to **A5**. Press **Run**, select the laser sensor and set its **Obstacle distance** to **150 mm**. The red LED lights.',
        add: ['tof'],
        check: [
          exists('needs-laser', 'vl53l0x-module'),
          noShort(),
          ...i2cChecks('vl53l0x-module', 'laser-not-wired', 'vin'),
          serialContains('laser-silent', 'Laser:', 'microcontroller'),
          current('laser-led-dark', ledOf('red'), LIT),
        ],
        play: [{ run: 0.3 }, { stimulus: ['tof', 'distance', 150] }, { run: 0.3 }],
      },
      {
        id: 'add-ir',
        text: 'Now add the **GP2Y0A21 IR distance sensor**. Wire **VCC** to **5V**, **GND** to − and **Vo** to **A0**. Press **Run**, select it and set its **Obstacle distance** to **15 cm**. The yellow LED lights.',
        add: ['ir'],
        check: [
          exists('needs-ir', 'gp2y0a21'),
          sameNet('ir-not-wired', pin('gp2y0a21', 'vcc'), N('5V')),
          sameNet('ir-not-wired', pin('gp2y0a21', 'gnd'), MINUS),
          sameNet('ir-not-on-a0', pin('gp2y0a21', 'vo'), N('A0')),
          current('ir-led-dark', ledOf('yellow'), LIT),
        ],
        play: [{ run: 0.3 }, { stimulus: ['ir', 'distance', 15] }, { run: 0.3 }],
      },
      {
        id: 'too-close',
        text: 'Now the car rolls right up to the wall. Set the IR sensor’s **Obstacle distance** to **2 cm**. The yellow LED goes out, even though the wall is closer! Watch the voltage in the **Serial monitor**: it fell again.',
        tip: 'Keep it running, select the IR distance sensor and set **Obstacle distance** to 2 cm.',
        check: [current('ir-still-lit', ledOf('yellow'), DARK)],
        play: [{ stimulus: ['ir', 'distance', 2] }, { run: 0.3 }],
      },
    ],
    hints: {
      'needs-laser': 'Drag a **VL53L0X laser distance sensor** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'laser-not-wired':
        'The laser sensor needs four wires: **VIN** to **5V**, **GND** to −, **SDA** to **A4** and **SCL** to **A5**.',
      'laser-silent':
        'The board can’t find the laser sensor. Check **SDA** goes to **A4** and **SCL** to **A5**, then press **Run** again.',
      'laser-led-dark':
        'The red LED is off. Select the laser sensor and set **Obstacle distance** to 150 mm while it runs.',
      'needs-ir': 'Drag a **GP2Y0A21 IR distance sensor** from the **Parts** drawer.',
      'ir-not-wired': 'The IR sensor needs **VCC** on the board’s **5V** pin and **GND** on −.',
      'ir-not-on-a0': 'Wire the IR sensor’s **Vo** to **A0**, so the board can read its voltage.',
      'ir-led-dark':
        'The yellow LED is off. Select the IR sensor and set **Obstacle distance** to 15 cm while it runs.',
      'ir-still-lit':
        'The yellow LED is still on. Set the IR sensor’s **Obstacle distance** right down to 2 cm.',
    },
    deeper: {
      'time-of-flight':
        'Light travels 30 cm in a billionth of a second. The VL53L0X sends out pulses of invisible laser light and counts how long they take to come back, very finely. That is why it is called a time-of-flight sensor.',
      'ir-curve':
        'The GP2Y0A21 shines an IR spot and looks at it through a lens. The closer the wall, the further the spot lands along its detector. Closer than about 7 cm the spot goes past the end, so the voltage falls again. Mount it so nothing can get that close.',
    },
  },
  {
    id: 'burglar-alarm-radar-and-shake',
    topic,
    title: 'Burglar alarm: radar and shake',
    summary:
      'A shed needs an alarm. Add a radar that sees someone moving, even through a wooden wall, and a sensor that feels the window being forced.',
    complete:
      'The shed is guarded. The radar sends out microwaves and notices when the echo changes, so it sees movement through wood and plastic. The vibration sensor has a tiny spring inside that rattles open when it is shaken.',
    parts: [
      nano(ALARM_C, { D2: 'radar', D3: 'shake', D12: 'moving', D13: 'shaken' }),
      ...ledWithResistor('yellow', 'moving', '-', 'yellow', 330),
      ...ledWithResistor('red', 'shaken', '-', 'red', 330),
      part('radar', 'rcwl0516', { vin: 'v5', gnd: '-', out: 'radar' }),
      part('shake', 'sw420', { vcc: 'v5', gnd: '-', do: 'shake' }),
    ],
    steps: [
      {
        id: 'add-radar',
        text: 'The board has a Program that watches two sensors. Select the board to read it.\n\nAdd the **RCWL-0516 radar motion sensor**. Wire **VIN** to the board’s **5V** pin, **GND** to − and **OUT** to **D2**. Press **Run**, select the radar and turn on **Movement**. The yellow LED lights.',
        add: ['radar'],
        check: [
          exists('needs-radar', 'rcwl0516'),
          noShort(),
          sameNet('radar-not-powered', pin('rcwl0516', 'vin'), N('5V')),
          sameNet('radar-not-powered', pin('rcwl0516', 'gnd'), MINUS),
          sameNet('radar-not-on-d2', pin('rcwl0516', 'out'), N('D2')),
          serialContains('no-movement', 'Someone is moving', 'microcontroller'),
          current('radar-led-dark', ledOf('yellow'), LIT),
        ],
        play: [{ run: 0.3 }, { stimulus: ['radar', 'motion', true] }, { run: 0.3 }],
      },
      {
        id: 'radar-holds',
        text: 'Turn **Movement** off. The yellow LED stays on for about 2 seconds, then goes out: the radar holds its output high for a moment after the last movement.',
        tip: 'Select the radar and turn **Movement** off, then wait.',
        check: [current('radar-still-on', ledOf('yellow'), DARK)],
        play: [{ stimulus: ['radar', 'motion', false] }, { run: 3 }],
      },
      {
        id: 'add-shake',
        text: 'Now add the **SW-420 vibration sensor** for the window. Wire **VCC** to **5V**, **GND** to − and **DO** to **D3**. Press **Run**, select it and raise its **Shaking** to **80%**. The red LED lights.',
        add: ['shake'],
        check: [
          exists('needs-shake', 'sw420'),
          sameNet('shake-not-powered', pin('sw420', 'vcc'), N('5V')),
          sameNet('shake-not-powered', pin('sw420', 'gnd'), MINUS),
          sameNet('shake-not-on-d3', pin('sw420', 'do'), N('D3')),
          serialContains('no-shake', 'The window is shaking', 'microcontroller'),
          current('shake-led-dark', ledOf('red'), LIT),
        ],
        play: [{ run: 0.3 }, { stimulus: ['shake', 'shake', 80] }, { run: 0.3 }],
      },
    ],
    hints: {
      'needs-radar': 'Drag an **RCWL-0516 radar motion sensor** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'radar-not-powered': 'The radar needs **VIN** on the board’s **5V** pin and **GND** on −.',
      'radar-not-on-d2': 'Wire the radar’s **OUT** to **D2**.',
      'no-movement':
        'The board hasn’t seen any movement yet. Press **Run**, select the radar and turn on **Movement**.',
      'radar-led-dark':
        'The yellow LED is off. Turn on the radar’s **Movement** while it runs, and check the LED’s wires.',
      'radar-still-on': 'The yellow LED is still on. Turn **Movement** off and wait a few seconds.',
      'needs-shake': 'Drag an **SW-420 vibration sensor** from the **Parts** drawer.',
      'shake-not-powered':
        'The vibration sensor needs **VCC** on the board’s **5V** pin and **GND** on −.',
      'shake-not-on-d3': 'Wire the vibration sensor’s **DO** to **D3**.',
      'no-shake':
        'The board hasn’t felt a shake yet. Select the vibration sensor and raise **Shaking** to 80% while it runs.',
      'shake-led-dark':
        'The red LED is off. Raise the vibration sensor’s **Shaking**, and check the LED’s wires.',
    },
    deeper: {
      'radar-or-pir':
        'A PIR sensor sees the warmth of a body moving, so it needs a clear view. The RCWL-0516 sends out microwaves and listens for the echo to change, like a police speed gun. It sees through wood, plastic and glass, so it can hide inside a box. But it can also see a curtain moving in a draught.',
      sensitivity:
        'The vibration sensor has a knob. Select it and change its **Sensitivity**: turned up, a gentle knock sets it off; turned down, it needs a hard shake. Set it so a passing lorry doesn’t trip the alarm.',
    },
  },
  {
    id: 'hiking-compass',
    topic,
    title: 'Hiking compass',
    summary:
      'A walker wants a compass that only points the way when it is held flat. Add an accelerometer to check that it is level, then a compass chip.',
    complete:
      'Your compass works. The QMC5883L measures the Earth’s weak magnetic field along three axes, and the heading comes from how it is shared between them. Tilt it and that sharing changes, so the ADXL345 checks it is level first.',
    parts: [
      nano(COMPASS_C, { A4: 'sda', A5: 'scl', D12: 'level', D13: 'north' }),
      ...ledWithResistor('green', 'level', '-', 'green', 330),
      ...ledWithResistor('red', 'north', '-', 'red', 330),
      part('compass', 'compass-module', { vcc: 'v5', gnd: '-', scl: 'scl', sda: 'sda' }),
      part('accel', 'adxl345-module', { vcc: 'v5', gnd: '-', scl: 'scl', sda: 'sda' }),
    ],
    steps: [
      {
        id: 'add-accel',
        text: 'The board has a Program that reads an accelerometer and a compass. Select the board to read it.\n\nAdd the **ADXL345 accelerometer**. Wire **VCC** to the board’s **5V** pin, **GND** to −, **SDA** to **A4** and **SCL** to **A5**. Press **Run**: it lies flat, so the green LED lights.',
        add: ['accel'],
        check: [
          exists('needs-accel', 'adxl345-module'),
          noShort(),
          ...i2cChecks('adxl345-module', 'accel-not-wired'),
          current('not-level', ledOf('green'), LIT),
        ],
        play: [{ run: 0.6 }],
      },
      {
        id: 'add-compass',
        text: 'Now add the **QMC5883L compass** on the same two I2C wires. Wire **VCC** to **5V**, **GND** to −, **SDA** to **A4** and **SCL** to **A5**. Press **Run**, select the compass and set its **Heading (from north)** to **270°**: west. The **Serial monitor** shows **Heading 270**, and the red LED stays dark.',
        add: ['compass'],
        check: [
          exists('needs-compass', 'compass-module'),
          ...i2cChecks('compass-module', 'compass-not-wired'),
          serialContains('not-west', 'Heading 270', 'microcontroller'),
          current('north-while-west', ledOf('red'), DARK),
        ],
        play: [{ run: 0.3 }, { stimulus: ['compass', 'heading', 270] }, { run: 0.6 }],
      },
      {
        id: 'face-north',
        text: 'Now turn to face north: set the **Heading (from north)** to **0°**. It is level and facing north, so the red LED lights too.',
        tip: 'Select the compass and set **Heading (from north)** to 0.',
        check: [current('not-north', ledOf('red'), LIT)],
        play: [{ stimulus: ['compass', 'heading', 0] }, { run: 0.6 }],
      },
      {
        id: 'tilt',
        text: 'Now tip it: select the accelerometer and set its **Roll (side tilt)** to **20°**. Both LEDs go out. A tilted compass can’t be trusted, so the Program doesn’t show north.',
        tip: 'Select the accelerometer and set **Roll (side tilt)** to 20.',
        check: [
          current('still-level', ledOf('green'), DARK),
          current('north-while-tilted', ledOf('red'), DARK),
        ],
        play: [{ stimulus: ['accel', 'roll', 20] }, { run: 0.6 }],
      },
    ],
    hints: {
      'needs-compass': 'Drag a **QMC5883L compass** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'compass-not-wired':
        'The compass needs four wires: **VCC** to **5V**, **GND** to −, **SDA** to **A4** and **SCL** to **A5**.',
      'needs-accel': 'Drag an **ADXL345 accelerometer** from the **Parts** drawer.',
      'accel-not-wired':
        'The accelerometer needs four wires: **VCC** to **5V**, **GND** to −, **SDA** to **A4** and **SCL** to **A5**.',
      'not-level':
        'The green LED is off. Check the accelerometer’s wires, and that its **Roll** and **Pitch** are 0.',
      'not-west':
        'The Serial monitor doesn’t show Heading 270 yet. Select the compass and set **Heading (from north)** to 270 while it runs.',
      'north-while-west':
        'The red LED is on, but the compass faces west. Set its **Heading (from north)** to 270.',
      'not-north':
        'The red LED is off. Set the compass’s **Heading (from north)** to 0, and keep the accelerometer flat.',
      'still-level':
        'The green LED is still on. Select the accelerometer and set **Roll (side tilt)** to 20.',
      'north-while-tilted':
        'The red LED is still on. Tip the accelerometer by setting **Roll (side tilt)** to 20.',
    },
    deeper: {
      'two-chips-one-bus':
        'The compass answers at address 0x0D and the accelerometer at 0x53, so they share SDA and SCL. Real phones put both in one chip and use the tilt to correct the heading, instead of just refusing it.',
      'magnetic-north':
        'A compass finds magnetic north, which is not quite the North Pole. The difference is called declination. In London it is about 1°, but in parts of Canada it is more than 15°.',
    },
  },
  {
    id: 'wake-up-alarm',
    topic,
    title: 'Wake-up alarm',
    summary:
      'A bedside clock needs an alarm. Add a DS3231 clock chip, set its alarm, and read the thermometer built into it.',
    complete:
      'Your alarm clock rang. The DS3231 keeps time by itself and has two alarms of its own, so the board only asks whether one has gone off. It even knows the temperature, which it uses to keep its crystal accurate.',
    parts: [
      nano(WAKE_UP_C, { A4: 'sda', A5: 'scl', D13: 'alarm' }),
      ...ledWithResistor('led', 'alarm', '-', 'red', 330),
      part('rtc', 'ds3231-rtc', { vcc: 'v5', gnd: '-', scl: 'scl', sda: 'sda' }),
    ],
    steps: [
      {
        id: 'add-rtc',
        text: 'The board has a Program that uses **RTClib**. Select the board to read it.\n\nAdd the **DS3231 precision real-time clock**. Wire **VCC** to the board’s **5V** pin, **GND** to −, **SDA** to **A4** and **SCL** to **A5**. Press **Run** and open the **Serial monitor**: each second it prints the time and **21.00 C**.',
        add: ['rtc'],
        check: [
          exists('needs-rtc', 'ds3231-rtc'),
          noShort(),
          ...i2cChecks('ds3231-rtc', 'rtc-not-wired'),
          serialContains('rtc-silent', '21.00 C', 'microcontroller'),
        ],
        play: [{ run: 1.5 }],
      },
      {
        id: 'alarm',
        text: 'The Program set the alarm for 5 seconds after the start. Keep it running: “Wake up!” appears and the LED lights.',
        tip: 'Press **Run** and wait 5 seconds.',
        check: [
          serialContains('no-alarm', 'Wake up!', 'microcontroller'),
          current('alarm-led-dark', 'led', LIT),
        ],
        play: [{ run: 5 }],
      },
      {
        id: 'warm-room',
        text: 'The sun shines on the clock. Select it and set its **Temperature** to **30 °C**. The Serial monitor shows **30.00 C**.',
        tip: 'Select the clock and set **Temperature** to 30.',
        check: [serialContains('not-warm', '30.00 C', 'microcontroller')],
        play: [{ stimulus: ['rtc', 'temperature', 30] }, { run: 1.5 }],
      },
    ],
    hints: {
      'needs-rtc': 'Drag a **DS3231 precision real-time clock** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'rtc-not-wired':
        'The clock needs four wires: **VCC** to **5V**, **GND** to −, **SDA** to **A4** and **SCL** to **A5**.',
      'rtc-silent':
        'The board can’t read the clock yet. Check its four wires, press **Run** and open the **Serial monitor**.',
      'no-alarm': 'The alarm hasn’t gone off yet. Keep it running for more than 5 seconds.',
      'alarm-led-dark': 'The LED is off. Check the LED and its resistor go from **D13** to −.',
      'not-warm':
        'The Serial monitor doesn’t show 30.00 C yet. Select the clock and set **Temperature** to 30 while it runs.',
    },
    deeper: {
      'ds1307-or-ds3231':
        'The DS1307 uses a separate crystal, which runs a little fast or slow as the room warms and cools: a few seconds a day. The DS3231 has its crystal inside, measures the temperature and corrects for it, so it drifts only about a minute a year. It also works on 3.3 V, which the DS1307 can’t.',
      'quarter-degrees':
        'The DS3231 measures temperature in steps of a quarter of a degree. Set it to 30.1 °C and it still says 30.00 C.',
    },
  },
  {
    id: 'where-am-i-gps',
    topic,
    title: 'Where am I?',
    summary:
      'An explorer wants a box that says where it is. Add a GPS module that listens to satellites and sends the location to the board.',
    complete:
      'Your box knows where it is. The GPS hears timing signals from satellites high above. From how late each one arrives, it works out how far away each satellite is, and so where on Earth it must be.',
    parts: [
      {
        ...part('board', 'esp32-board', {
          GND_2: '-',
          '3V3': 'v33',
          RX2: 'gpsTx',
          TX2: 'gpsRx',
          D2: 'fix',
        }),
        program: GPS_C,
      },
      ...ledWithResistor('led', 'fix', '-', 'green', 100),
      part('gps', 'gps-neo6m', { vcc: 'v33', gnd: '-', tx: 'gpsTx', rx: 'gpsRx' }),
    ],
    steps: [
      {
        id: 'add-gps',
        text: 'The board has a Program that uses **TinyGPS++**. Select the board to read it.\n\nAdd the **NEO-6M GPS module**. Wire **VCC** to the board’s **3V3** pin and **GND** to −. Then cross the serial wires: the GPS’s **TX** to the board’s **RX2**, and its **RX** to **TX2**. Press **Run** and open the **Serial monitor**: “No fix yet”.',
        add: ['gps'],
        check: [
          exists('needs-gps', 'gps-neo6m'),
          noShort(),
          sameNet('gps-not-powered', pin('gps-neo6m', 'vcc'), E('3V3')),
          sameNet('gps-not-powered', pin('gps-neo6m', 'gnd'), MINUS),
          sameNet('gps-not-crossed', pin('gps-neo6m', 'tx'), E('RX2')),
          sameNet('gps-not-crossed', pin('gps-neo6m', 'rx'), E('TX2')),
          serialContains('gps-silent', 'No fix yet', 'esp32-board'),
        ],
        play: [{ run: 2.5 }],
      },
      {
        id: 'fix',
        text: 'Take it outside: select the GPS and switch **Satellite fix** on. The location appears in the Serial monitor and the green LED lights.',
        tip: 'Select the GPS and switch **Satellite fix** on.',
        check: [
          serialContains('no-fix', 'Lat 51.50', 'esp32-board'),
          current('fix-led-dark', 'led', LIT),
        ],
        play: [{ stimulus: ['gps', 'fix', true] }, { run: 2.5 }],
      },
      {
        id: 'travel',
        text: 'Now fly to Sydney: set the GPS’s **Latitude** to **-33.8568** and **Longitude** to **151.2153**. A minus latitude means south of the equator.',
        tip: 'Select the GPS and change **Latitude** and **Longitude**.',
        check: [serialContains('not-in-sydney', 'Lat -33.85', 'esp32-board')],
        play: [
          { stimulus: ['gps', 'latitude', -33.8568] },
          { stimulus: ['gps', 'longitude', 151.2153] },
          { run: 2.5 },
        ],
      },
    ],
    hints: {
      'needs-gps': 'Drag a **NEO-6M GPS module** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'gps-not-powered': 'The GPS needs **VCC** on the board’s **3V3** pin and **GND** on −.',
      'gps-not-crossed':
        'Serial wires cross over: the GPS’s **TX** (what it sends) goes to the board’s **RX2** (what it hears), and its **RX** to **TX2**.',
      'gps-silent':
        'The board hasn’t heard the GPS yet. Check **TX** goes to **RX2**, press **Run** and wait a couple of seconds.',
      'no-fix':
        'No location yet. Select the GPS and switch **Satellite fix** on, then wait a couple of seconds.',
      'fix-led-dark': 'The green LED is off. Check the LED and its resistor go from **D2** to −.',
      'not-in-sydney':
        'The Serial monitor doesn’t show Sydney yet. Set the GPS’s **Latitude** to -33.8568 while it runs.',
    },
    deeper: {
      nmea: 'The GPS sends plain text lines called NMEA sentences, once a second. Each starts with a dollar sign and a name such as `GPRMC`. TinyGPS++ reads them one character at a time and picks out the numbers.',
      'cold-start':
        'A real GPS can take a minute to get its first fix outdoors, and may get none indoors. It has to find at least four satellites: three for where it is, and one more to correct its own clock.',
    },
  },
];
