import type { TemplateSpec } from '../layout';
import { ledWithResistor, part } from './parts';

/**
 * Templates for the motion and position sensors (#239): each sensor with a
 * sample Program in C on the Nano-style board and in MicroPython on the
 * Pico-style board, mirroring the real libraries' examples, each lighting
 * LEDs so what it reads shows on the Bench.
 */

const MPU6050_C = `#include <Wire.h>
#include <Adafruit_MPU6050.h>
#include <Adafruit_Sensor.h>

// An MPU6050 on I2C at 0x68 (AD0 left open). Tilt it to light an LED.
Adafruit_MPU6050 mpu;

void setup() {
  Serial.begin(115200);
  pinMode(5, OUTPUT);
  pinMode(6, OUTPUT);
  if (!mpu.begin()) {
    Serial.println("Failed to find MPU6050 chip");
    while (1) {
      delay(10);
    }
  }
  mpu.setAccelerometerRange(MPU6050_RANGE_8_G);
  mpu.setGyroRange(MPU6050_RANGE_500_DEG);
  Serial.println("MPU6050 Found!");
}

void loop() {
  sensors_event_t a, g, temp;
  mpu.getEvent(&a, &g, &temp);
  Serial.print("Accel X: ");
  Serial.print(a.acceleration.x);
  Serial.print(" Y: ");
  Serial.print(a.acceleration.y);
  Serial.print(" Z: ");
  Serial.print(a.acceleration.z);
  Serial.print(" m/s^2  Rotation Z: ");
  Serial.print(g.gyro.z);
  Serial.print(" rad/s  Temp: ");
  Serial.print(temp.temperature);
  Serial.println(" C");
  // Tipped more than about 15 degrees: Y feels a quarter of gravity.
  digitalWrite(5, a.acceleration.y < -2.5);
  digitalWrite(6, a.acceleration.y > 2.5);
  delay(200);
}
`;

const MPU6050_PY = `from machine import I2C, Pin
from mpu6050 import MPU6050
import time

# An MPU6050 on I2C0: SDA on GP4, SCL on GP5. Tilt it to light an LED.
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
mpu = MPU6050(i2c)
mpu.wake()
left = Pin(14, Pin.OUT)
right = Pin(15, Pin.OUT)

while True:
    ax, ay, az = mpu.read_accel_data()
    gx, gy, gz = mpu.read_gyro_data()
    print("Accel (g):", round(ax, 2), round(ay, 2), round(az, 2), "Turning Z:", gz)
    # Tipped more than about 15 degrees: Y feels a quarter of gravity.
    left.value(ay < -0.25)
    right.value(ay > 0.25)
    time.sleep(0.2)
`;

const ADXL345_C = `#include <Wire.h>
#include <Adafruit_Sensor.h>
#include <Adafruit_ADXL345_U.h>

// An ADXL345 on I2C at 0x53 (SDO left low). The LED lights while it lies level.
Adafruit_ADXL345_Unified accel = Adafruit_ADXL345_Unified(12345);

void setup() {
  Serial.begin(9600);
  pinMode(13, OUTPUT);
  if (!accel.begin()) {
    Serial.println("Ooops, no ADXL345 detected ... Check your wiring!");
    while (1);
  }
  accel.setRange(ADXL345_RANGE_4_G);
}

void loop() {
  sensors_event_t event;
  accel.getEvent(&event);
  Serial.print("X: ");
  Serial.print(event.acceleration.x);
  Serial.print("  Y: ");
  Serial.print(event.acceleration.y);
  Serial.print("  Z: ");
  Serial.print(event.acceleration.z);
  Serial.println("  m/s^2");
  // Level within about 5 degrees: X and Y feel almost none of gravity.
  bool level = abs(event.acceleration.x) < 0.9 && abs(event.acceleration.y) < 0.9;
  digitalWrite(13, level);
  delay(200);
}
`;

const ADXL345_PY = `from machine import I2C, Pin
from adxl345 import ADXL345
import time

# An ADXL345 on I2C0: SDA on GP4, SCL on GP5. Tap it to toggle the LED.
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
accel = ADXL345(i2c)
accel.enable_tap_detection()
led = Pin(15, Pin.OUT)

while True:
    x, y, z = accel.acceleration
    print("%.2f %.2f %.2f" % (x, y, z))
    if accel.events["tap"]:
        print("Tapped!")
        led.toggle()
    time.sleep(0.1)
`;

const COMPASS_C = `#include <QMC5883LCompass.h>

// A QMC5883L compass on I2C at 0x0D. The LED lights while it faces north.
QMC5883LCompass compass;

void setup() {
  Serial.begin(9600);
  pinMode(13, OUTPUT);
  compass.init();
}

void loop() {
  compass.read();
  int a = compass.getAzimuth();
  if (a < 0) {
    a += 360;
  }
  char direction[3];
  compass.getDirection(direction, a);
  Serial.print("Azimuth: ");
  Serial.print(a);
  Serial.print("  Direction: ");
  Serial.print(direction[0]);
  Serial.print(direction[1]);
  Serial.println(direction[2]);
  // North, within 20 degrees either side.
  digitalWrite(13, a < 20 || a > 340);
  delay(250);
}
`;

const COMPASS_PY = `from machine import I2C, Pin
from qmc5883l import QMC5883L
import time

# A QMC5883L compass on I2C0: SDA on GP4, SCL on GP5. The LED lights facing north.
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
compass = QMC5883L(i2c)
led = Pin(15, Pin.OUT)

while True:
    heading = compass.get_bearing()
    print("Heading:", round(heading), "degrees")
    led.value(heading < 20 or heading > 340)
    time.sleep(0.25)
`;

const VL53L0X_C = `#include <Adafruit_VL53L0X.h>

// A VL53L0X laser distance sensor on I2C at 0x29. Closer than 20 cm lights the LED.
Adafruit_VL53L0X lox = Adafruit_VL53L0X();

void setup() {
  Serial.begin(115200);
  pinMode(13, OUTPUT);
  if (!lox.begin()) {
    Serial.println("Failed to boot VL53L0X");
    while (1);
  }
  Serial.println("VL53L0X API Simple Ranging example");
}

void loop() {
  VL53L0X_RangingMeasurementData_t measure;
  lox.rangingTest(&measure, false);
  if (measure.RangeStatus != 4) {
    Serial.print("Distance (mm): ");
    Serial.println(measure.RangeMilliMeter);
    digitalWrite(13, measure.RangeMilliMeter < 200);
  } else {
    Serial.println(" out of range ");
    digitalWrite(13, LOW);
  }
  delay(100);
}
`;

const VL53L0X_PY = `from machine import I2C, Pin
from vl53l0x import VL53L0X
import time

# A VL53L0X laser distance sensor on I2C0: SDA on GP4, SCL on GP5.
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
tof = VL53L0X(i2c)
led = Pin(15, Pin.OUT)

while True:
    mm = tof.range
    print("Range:", mm, "mm")
    # Closer than 20 cm lights the LED.
    led.value(mm < 200)
    time.sleep(0.1)
`;

const GP2Y0A21_C = `// A GP2Y0A21 IR distance sensor on A0. Its voltage rises as things come
// closer (10 to 80 cm), so the board turns it back into centimetres.
const int SENSOR = A0;

void setup() {
  Serial.begin(9600);
  pinMode(13, OUTPUT);
}

void loop() {
  float volts = analogRead(SENSOR) * 5.0 / 1023.0;
  Serial.print(volts);
  Serial.print(" V  ");
  if (volts < 0.45) {
    Serial.println("nothing in range");
  } else {
    // A fit to the sensor's curve, good from 10 to 80 cm.
    float cm = 27.0 / (volts - 0.03);
    Serial.print(cm);
    Serial.println(" cm");
  }
  // Closer than about 20 cm: 1.3 V or more.
  digitalWrite(13, volts > 1.3);
  delay(100);
}
`;

const GP2Y0A21_PY = `from machine import ADC, Pin
import time

# A GP2Y0A21 IR distance sensor on GP26 (ADC0). Its voltage rises as
# things come closer (10 to 80 cm).
sensor = ADC(26)
led = Pin(15, Pin.OUT)

while True:
    volts = sensor.read_u16() * 3.3 / 65535
    if volts < 0.45:
        print(round(volts, 2), "V: nothing in range")
    else:
        # A fit to the sensor's curve, good from 10 to 80 cm.
        print(round(volts, 2), "V:", round(27 / (volts - 0.03)), "cm")
    # Closer than about 20 cm: 1.3 V or more.
    led.value(volts > 1.3)
    time.sleep(0.1)
`;

const RCWL0516_C = `// An RCWL-0516 radar on D2: OUT goes high when it sees movement and
// stays high for about 2 seconds after it stops.
const int RADAR = 2;

void setup() {
  Serial.begin(9600);
  pinMode(RADAR, INPUT);
  pinMode(13, OUTPUT);
}

bool wasMoving = false;

void loop() {
  bool moving = digitalRead(RADAR) == HIGH;
  digitalWrite(13, moving);
  if (moving && !wasMoving) {
    Serial.println("Movement!");
  }
  if (!moving && wasMoving) {
    Serial.println("All still");
  }
  wasMoving = moving;
  delay(50);
}
`;

const RCWL0516_PY = `from machine import Pin
import time

# An RCWL-0516 radar on GP16: OUT goes high when it sees movement.
radar = Pin(16, Pin.IN)
led = Pin(15, Pin.OUT)
was = 0

while True:
    now = radar.value()
    led.value(now)
    if now and not was:
        print("Movement!")
    if was and not now:
        print("All still")
    was = now
    time.sleep(0.05)
`;

const SW420_C = `// An SW-420 vibration sensor on D2: DO goes high while it is shaken.
// The LED stays on for a second after the last shake.
const int SENSOR = 2;
unsigned long lastShake = 0;
bool shaken = false;

void setup() {
  Serial.begin(9600);
  pinMode(SENSOR, INPUT);
  pinMode(13, OUTPUT);
}

void loop() {
  if (digitalRead(SENSOR) == HIGH) {
    if (!shaken) {
      Serial.println("Shake detected!");
    }
    shaken = true;
    lastShake = millis();
  }
  if (shaken && millis() - lastShake > 1000) {
    shaken = false;
    Serial.println("Still again");
  }
  digitalWrite(13, shaken);
  delay(10);
}
`;

const SW420_PY = `from machine import Pin
import time

# An SW-420 vibration sensor on GP16: DO goes high while it is shaken.
# The LED stays on for a second after the last shake.
sensor = Pin(16, Pin.IN)
led = Pin(15, Pin.OUT)
last = None

while True:
    if sensor.value():
        if last is None:
            print("Shake detected!")
        last = time.ticks_ms()
    if last is not None and time.ticks_diff(time.ticks_ms(), last) > 1000:
        last = None
        print("Still again")
    led.value(last is not None)
    time.sleep(0.01)
`;

const nano = (pins: Readonly<Record<string, string>>) =>
  part('board', 'microcontroller', { VIN: '+', GND: '-', ...pins });
const pico = (pins: Readonly<Record<string, string>>) =>
  part('pico', 'pico-board', { GND: '-', ...pins });

export const MOTION_SENSORS: readonly TemplateSpec[] = [
  {
    id: 'mpu6050-tilt-lights',
    topic: 'sensors',
    title: 'MPU6050 tilt lights',
    summary:
      'A board reads an MPU6050 motion sensor with the Adafruit_MPU6050 library and prints its acceleration, turning rate and temperature. Tip it left or right and an LED on that side lights.',
    run: 'Press **Run** and open the **Serial monitor**. Select the motion sensor and move its **Roll (side tilt)** past 15° either way: the LED on that side lights.',
    parts: [
      {
        ...nano({ '5V': 'v5', A4: 'sda', A5: 'scl', D5: 'left', D6: 'right' }),
        program: MPU6050_C,
      },
      part('imu', 'mpu6050-module', { vcc: 'v5', gnd: '-', scl: 'scl', sda: 'sda' }),
      ...ledWithResistor('left', 'left', '-', 'yellow', 330),
      ...ledWithResistor('right', 'right', '-', 'green', 330),
    ],
  },
  {
    id: 'pico-mpu6050-tilt',
    topic: 'sensors',
    title: 'Pico tilt lights in Python',
    summary:
      'A Pico-style board reads an MPU6050 with the mpu6050 MicroPython module, prints its acceleration in g and lights the LED on the side it tips towards.',
    run: 'Press **Run** and open the **Serial monitor**. Select the motion sensor and change its **Roll (side tilt)**: past 15° the LED on that side lights.',
    parts: [
      {
        ...pico({ '3V3': 'v33', GP4: 'sda', GP5: 'scl', GP14: 'left', GP15: 'right' }),
        program: MPU6050_PY,
        programLanguage: 'python',
      },
      part('imu', 'mpu6050-module', { vcc: 'v33', gnd: '-', scl: 'scl', sda: 'sda' }),
      ...ledWithResistor('left', 'left', '-', 'yellow', 100),
      ...ledWithResistor('right', 'right', '-', 'green', 100),
    ],
  },
  {
    id: 'adxl345-level-light',
    topic: 'sensors',
    title: 'ADXL345 level light',
    summary:
      'A board reads an ADXL345 accelerometer over I2C with the Adafruit_ADXL345_U library and lights an LED while it lies level.',
    run: 'Press **Run** and open the **Serial monitor**. Select the accelerometer and change its **Roll (side tilt)** or **Pitch (front tilt)**: the LED goes out once it tips more than about 5°.',
    parts: [
      { ...nano({ '5V': 'v5', A4: 'sda', A5: 'scl', D13: 'level' }), program: ADXL345_C },
      part('accel', 'adxl345-module', { vcc: 'v5', gnd: '-', scl: 'scl', sda: 'sda' }),
      ...ledWithResistor('led', 'level', '-', 'green', 330),
    ],
  },
  {
    id: 'pico-adxl345-tap',
    topic: 'sensors',
    title: 'Pico tap switch in Python',
    summary:
      'A Pico-style board turns on tap sensing in the ADXL345 with the adxl345 MicroPython module. Each tap turns the LED on or off.',
    run: 'Press **Run** and open the **Serial monitor**. Select the accelerometer and press **Tap**: the LED toggles.',
    parts: [
      {
        ...pico({ '3V3': 'v33', GP4: 'sda', GP5: 'scl', GP15: 'led' }),
        program: ADXL345_PY,
        programLanguage: 'python',
      },
      part('accel', 'adxl345-module', { vcc: 'v33', gnd: '-', scl: 'scl', sda: 'sda' }),
      ...ledWithResistor('led', 'led', '-', 'blue', 100),
    ],
  },
  {
    id: 'qmc5883l-north-finder',
    topic: 'sensors',
    title: 'Compass north finder',
    summary:
      'A board reads a QMC5883L compass with the QMC5883LCompass library, prints its heading and direction, and lights an LED while it faces north.',
    run: 'Press **Run** and open the **Serial monitor**. Select the compass and change its **Heading (from north)**: the LED lights within 20° of north.',
    parts: [
      { ...nano({ '5V': 'v5', A4: 'sda', A5: 'scl', D13: 'north' }), program: COMPASS_C },
      part('compass', 'compass-module', { vcc: 'v5', gnd: '-', scl: 'scl', sda: 'sda' }),
      ...ledWithResistor('led', 'north', '-', 'red', 330),
    ],
  },
  {
    id: 'pico-qmc5883l-compass',
    topic: 'sensors',
    title: 'Pico compass in Python',
    summary:
      'A Pico-style board reads a QMC5883L compass with the qmc5883l MicroPython module, prints its bearing and lights an LED facing north.',
    run: 'Press **Run** and open the **Serial monitor**. Select the compass and change its **Heading (from north)**: the bearing follows, and the LED lights near north.',
    parts: [
      {
        ...pico({ '3V3': 'v33', GP4: 'sda', GP5: 'scl', GP15: 'north' }),
        program: COMPASS_PY,
        programLanguage: 'python',
      },
      part('compass', 'compass-module', { vcc: 'v33', gnd: '-', scl: 'scl', sda: 'sda' }),
      ...ledWithResistor('led', 'north', '-', 'red', 100),
    ],
  },
  {
    id: 'vl53l0x-laser-ruler',
    topic: 'sensors',
    title: 'VL53L0X laser ruler',
    summary:
      'A board measures distance with a VL53L0X time-of-flight sensor and the Adafruit_VL53L0X library, prints it in millimetres and lights an LED closer than 20 cm.',
    run: 'Press **Run** and open the **Serial monitor**. Select the laser sensor and move its **Obstacle distance** below 200 mm: the LED lights. Past 2 m it is out of range.',
    parts: [
      { ...nano({ '5V': 'v5', A4: 'sda', A5: 'scl', D13: 'near' }), program: VL53L0X_C },
      part('tof', 'vl53l0x-module', { vin: 'v5', gnd: '-', scl: 'scl', sda: 'sda' }),
      ...ledWithResistor('led', 'near', '-', 'red', 330),
    ],
  },
  {
    id: 'pico-vl53l0x-ruler',
    topic: 'sensors',
    title: 'Pico laser ruler in Python',
    summary:
      'A Pico-style board reads a VL53L0X with the vl53l0x MicroPython module and lights an LED when something is closer than 20 cm.',
    run: 'Press **Run** and open the **Serial monitor**. Select the laser sensor and lower its **Obstacle distance** below 200 mm: the LED lights.',
    parts: [
      {
        ...pico({ '3V3': 'v33', GP4: 'sda', GP5: 'scl', GP15: 'near' }),
        program: VL53L0X_PY,
        programLanguage: 'python',
      },
      part('tof', 'vl53l0x-module', { vin: 'v33', gnd: '-', scl: 'scl', sda: 'sda' }),
      ...ledWithResistor('led', 'near', '-', 'red', 100),
    ],
  },
  {
    id: 'gp2y0a21-distance',
    topic: 'sensors',
    title: 'GP2Y0A21 IR distance',
    summary:
      'A board reads a GP2Y0A21 IR distance sensor with analogRead and turns its curved voltage back into centimetres. Closer than about 20 cm an LED lights.',
    run: 'Press **Run** and open the **Serial monitor**. Select the IR distance sensor and move its **Obstacle distance**: the voltage rises as it comes closer, and below 20 cm the LED lights. Closer than 7 cm the voltage falls again.',
    parts: [
      { ...nano({ '5V': 'v5', A0: 'vo', D13: 'near' }), program: GP2Y0A21_C },
      part('ir', 'gp2y0a21', { vcc: 'v5', gnd: '-', vo: 'vo' }),
      ...ledWithResistor('led', 'near', '-', 'red', 330),
    ],
  },
  {
    id: 'pico-gp2y0a21-distance',
    topic: 'sensors',
    title: 'Pico IR distance in Python',
    summary:
      'A Pico-style board reads a GP2Y0A21 IR distance sensor on its ADC, powered from VBUS, and lights an LED when something is closer than about 20 cm.',
    run: 'Press **Run** and open the **Serial monitor**. Select the IR distance sensor and lower its **Obstacle distance** below 20 cm: the LED lights.',
    parts: [
      {
        ...pico({ VBUS: 'v5', GP26: 'vo', GP15: 'near' }),
        program: GP2Y0A21_PY,
        programLanguage: 'python',
      },
      part('ir', 'gp2y0a21', { vcc: 'v5', gnd: '-', vo: 'vo' }),
      ...ledWithResistor('led', 'near', '-', 'red', 100),
    ],
  },
  {
    id: 'rcwl0516-radar-light',
    topic: 'sensors',
    title: 'RCWL-0516 radar light',
    summary:
      'A board watches an RCWL-0516 microwave radar: its output goes high when something moves and stays high for 2 seconds after, lighting the LED.',
    run: 'Press **Run** and open the **Serial monitor**. Select the radar and turn on **Movement**: the LED lights. Turn it off: the LED stays on for 2 seconds, then goes out.',
    parts: [
      { ...nano({ '5V': 'v5', D2: 'out', D13: 'moving' }), program: RCWL0516_C },
      part('radar', 'rcwl0516', { vin: 'v5', gnd: '-', out: 'out' }),
      ...ledWithResistor('led', 'moving', '-', 'yellow', 330),
    ],
  },
  {
    id: 'pico-rcwl0516-radar',
    topic: 'sensors',
    title: 'Pico radar in Python',
    summary:
      'A Pico-style board reads an RCWL-0516 radar on a GPIO pin and lights an LED while it sees movement. The radar’s 3.3 V output suits the Pico.',
    run: 'Press **Run** and open the **Serial monitor**. Select the radar and turn on **Movement**: the LED lights, and stays on for 2 seconds after.',
    parts: [
      {
        ...pico({ VBUS: 'v5', GP16: 'out', GP15: 'moving' }),
        program: RCWL0516_PY,
        programLanguage: 'python',
      },
      part('radar', 'rcwl0516', { vin: 'v5', gnd: '-', out: 'out' }),
      ...ledWithResistor('led', 'moving', '-', 'yellow', 100),
    ],
  },
  {
    id: 'sw420-shake-alarm',
    topic: 'sensors',
    title: 'SW-420 shake alarm',
    summary:
      'A board watches an SW-420 vibration sensor: when it is shaken harder than its sensitivity pot is set for, the LED lights for a second.',
    run: 'Press **Run** and open the **Serial monitor**. Select the vibration sensor and raise its **Shaking** past its **Sensitivity**: the LED lights. Turn the sensitivity up and a gentler shake does it.',
    parts: [
      { ...nano({ '5V': 'v5', D2: 'do', D13: 'shaken' }), program: SW420_C },
      part('shake', 'sw420', { vcc: 'v5', gnd: '-', do: 'do' }),
      ...ledWithResistor('led', 'shaken', '-', 'red', 330),
    ],
  },
  {
    id: 'pico-sw420-shake',
    topic: 'sensors',
    title: 'Pico shake alarm in Python',
    summary:
      'A Pico-style board watches an SW-420 vibration sensor, run from 3.3 V, and lights an LED for a second after each shake.',
    run: 'Press **Run** and open the **Serial monitor**. Select the vibration sensor and raise its **Shaking**: the LED lights.',
    parts: [
      {
        ...pico({ '3V3': 'v33', GP16: 'do', GP15: 'shaken' }),
        program: SW420_PY,
        programLanguage: 'python',
      },
      part('shake', 'sw420', { vcc: 'v33', gnd: '-', do: 'do' }),
      ...ledWithResistor('led', 'shaken', '-', 'red', 100),
    ],
  },
];
