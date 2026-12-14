import type { TemplateSpec } from '../layout';
import { ledWithResistor, part, res } from './parts';

/**
 * Templates for the #282 light, motion and distance sensors: each I2C sensor
 * with a sample Program in C on the Nano-style board, mirroring the real
 * library's example, and in MicroPython on the Pico-style one; the
 * GUVA-S12SD, ADXL335, JSN-SR04T and speed sensor read with `analogRead`,
 * `pulseIn` and an interrupt. Every one lights an LED for something it
 * senses.
 */

const TSL2561_C = `#include <Wire.h>
#include <Adafruit_Sensor.h>
#include <Adafruit_TSL2561_U.h>

// A TSL2561 with ADDR left open, so its address is 0x39. It runs on 3.3 V only.
Adafruit_TSL2561_Unified tsl = Adafruit_TSL2561_Unified(TSL2561_ADDR_FLOAT, 12345);

void setup() {
  Serial.begin(9600);
  pinMode(13, OUTPUT);
  if (!tsl.begin()) {
    Serial.println("No TSL2561 found: check the wiring");
    while (1);
  }
  // Pick 1x or 16x gain by itself, and a 101 ms reading.
  tsl.enableAutoRange(true);
  tsl.setIntegrationTime(TSL2561_INTEGRATIONTIME_101MS);
}

void loop() {
  sensors_event_t event;
  tsl.getEvent(&event);
  Serial.print(event.light);
  Serial.println(" lux");
  // A night light: on below 50 lux.
  digitalWrite(13, event.light < 50);
  delay(250);
}
`;

const TSL2561_PY = `from machine import I2C, Pin
import tsl2561
import time

# A TSL2561 on I2C0 (SDA GP4, SCL GP5), ADDR open: 0x39.
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
sensor = tsl2561.TSL2561(i2c)
sensor.integration_time(101)
led = Pin(15, Pin.OUT)

while True:
    lux = sensor.read(autogain=True)
    print("Light:", round(lux), "lux")
    # A night light: on below 50 lux.
    led.value(lux < 50)
    time.sleep(0.25)
`;

const VEML7700_C = `#include <Adafruit_VEML7700.h>

// A VEML7700 at 0x10: it measures from moonlight to full sun.
Adafruit_VEML7700 veml = Adafruit_VEML7700();

void setup() {
  Serial.begin(115200);
  pinMode(13, OUTPUT);
  if (!veml.begin()) {
    Serial.println("No VEML7700 found: check the wiring");
    while (1);
  }
}

void loop() {
  // VEML_LUX_AUTO picks the gain and time, and corrects bright readings.
  float lux = veml.readLux(VEML_LUX_AUTO);
  Serial.print("Lux: ");
  Serial.println(lux);
  // Bright enough to read by: over 500 lux.
  digitalWrite(13, lux > 500);
}
`;

const VEML7700_PY = `from machine import I2C, Pin
import veml7700
import time

# A VEML7700 on I2C0: SDA GP4, SCL GP5.
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
veml = veml7700.VEML7700(address=0x10, i2c=i2c, it=100, gain=1/8)
led = Pin(15, Pin.OUT)

while True:
    lux = veml.read_lux()
    print("Lux:", round(lux))
    # Bright enough to read by: over 500 lux.
    led.value(lux > 500)
    time.sleep(0.2)
`;

const GUVA_C = `// A GUVA-S12SD UV sensor: OUT gives about 0.1 V for each step of the UV index.

void setup() {
  Serial.begin(9600);
  pinMode(13, OUTPUT);
}

void loop() {
  float volts = analogRead(A0) * 5.0 / 1023.0;
  float uvIndex = volts / 0.1;
  Serial.print("UV index: ");
  Serial.println(uvIndex, 1);
  // UV index 6 and above is high: time for sun cream.
  digitalWrite(13, uvIndex >= 6);
  delay(250);
}
`;

const AS7341_C = `#include <Adafruit_AS7341.h>

// An AS7341 at 0x39: eight colours of light, from violet to deep red.
Adafruit_AS7341 as7341;

void setup() {
  Serial.begin(115200);
  pinMode(13, OUTPUT);
  if (!as7341.begin()) {
    Serial.println("No AS7341 found: check the wiring");
    while (1);
  }
  // About 280 ms of light for each reading, at 4x gain.
  as7341.setATIME(100);
  as7341.setASTEP(999);
  as7341.setGain(AS7341_GAIN_4X);
}

void loop() {
  if (!as7341.readAllChannels()) {
    Serial.println("Error reading all channels!");
    return;
  }
  uint16_t violet = as7341.getChannel(AS7341_CHANNEL_415nm_F1);
  uint16_t blue = as7341.getChannel(AS7341_CHANNEL_445nm_F2);
  uint16_t green = as7341.getChannel(AS7341_CHANNEL_555nm_F5);
  uint16_t red = as7341.getChannel(AS7341_CHANNEL_630nm_F7);
  Serial.print("415nm: "); Serial.print(violet);
  Serial.print("  445nm: "); Serial.print(blue);
  Serial.print("  555nm: "); Serial.print(green);
  Serial.print("  630nm: "); Serial.println(red);
  // The LED lights for something red: more 630 nm than 555 nm and 445 nm together.
  digitalWrite(13, red > green + blue);
}
`;

const AS7341_PY = `from machine import I2C, Pin
import as7341
import time

# An AS7341 on I2C0 (SDA GP4, SCL GP5).
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
sensor = as7341.AS7341(i2c)
sensor.set_measure_mode(as7341.AS7341_MODE_SPM)
sensor.set_atime(29)
sensor.set_astep(599)
sensor.set_again(4)
led = Pin(15, Pin.OUT)

while True:
    sensor.start_measure("F1F4CN")
    f1, f2, f3, f4, clear, nir = sensor.get_spectral_data()
    sensor.start_measure("F5F8CN")
    f5, f6, f7, f8, clear, nir = sensor.get_spectral_data()
    print("violet", f1, "blue", f2, "green", f5, "red", f7)
    # The LED lights for something red.
    led.value(f7 > f5 + f2)
    time.sleep(0.2)
`;

const MPU9250_C = `#include <MPU9250.h>

// An MPU9250 at 0x68: accelerometer, gyroscope and an AK8963 compass inside.
MPU9250 mpu;

void setup() {
  Serial.begin(115200);
  pinMode(13, OUTPUT);
  Wire.begin();
  delay(200);
  if (!mpu.setup(0x68)) {
    Serial.println("MPU connection failed: check the wiring");
    while (1);
  }
}

void loop() {
  if (mpu.update()) {
    Serial.print("Yaw: ");
    Serial.print(mpu.getYaw(), 0);
    Serial.print("  Pitch: ");
    Serial.print(mpu.getPitch(), 0);
    Serial.print("  Roll: ");
    Serial.println(mpu.getRoll(), 0);
    // The LED lights while it faces north, to within 10 degrees.
    digitalWrite(13, abs(mpu.getYaw()) < 10);
  }
  delay(100);
}
`;

const MPU9250_PY = `from machine import I2C, Pin
from mpu9250 import MPU9250
import math
import time

# An MPU9250 on I2C0: SDA GP4, SCL GP5.
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
sensor = MPU9250(i2c)
led = Pin(15, Pin.OUT)

while True:
    mx, my, mz = sensor.magnetic
    # The compass's Y axis is the board's X: atan2 of the two gives the heading.
    heading = round(math.degrees(math.atan2(mx, my))) % 360
    print("Heading:", heading, "Temperature:", round(sensor.temperature))
    # The LED lights while it faces north, to within 10 degrees.
    led.value(heading < 10 or heading > 350)
    time.sleep(0.2)
`;

const BNO055_C = `#include <Wire.h>
#include <Adafruit_Sensor.h>
#include <Adafruit_BNO055.h>

// A BNO055 at 0x28: it fuses its three sensors into heading, roll and pitch.
Adafruit_BNO055 bno = Adafruit_BNO055(55, 0x28, &Wire);

void setup() {
  Serial.begin(115200);
  pinMode(13, OUTPUT);
  if (!bno.begin()) {
    Serial.println("No BNO055 detected: check the wiring or the I2C address");
    while (1);
  }
  delay(1000);
  bno.setExtCrystalUse(true);
}

void loop() {
  sensors_event_t event;
  bno.getEvent(&event);
  Serial.print("Heading: ");
  Serial.print(event.orientation.x, 0);
  Serial.print("  Roll: ");
  Serial.print(event.orientation.y, 0);
  Serial.print("  Pitch: ");
  Serial.println(event.orientation.z, 0);
  // The LED lights while it is level, to within 3 degrees.
  digitalWrite(13, abs(event.orientation.y) < 3 && abs(event.orientation.z) < 3);
  delay(100);
}
`;

const BNO055_PY = `from machine import I2C, Pin
from bno055 import BNO055
import time

# A BNO055 on I2C0 (SDA GP4, SCL GP5), ADR low: 0x28.
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
imu = BNO055(i2c)
led = Pin(15, Pin.OUT)

while True:
    heading, roll, pitch = imu.euler()
    print("Heading:", round(heading), "Roll:", round(roll), "Pitch:", round(pitch))
    # The LED lights while it is level, to within 3 degrees.
    led.value(abs(roll) < 3 and abs(pitch) < 3)
    time.sleep(0.1)
`;

const ADXL335_C = `// An ADXL335 on its GY-61 board: X, Y and Z are voltages,
// 1.65 V with no pull and 0.33 V more for each g.

float g(int pin) {
  float volts = analogRead(pin) * 5.0 / 1023.0;
  return (volts - 1.65) / 0.33;
}

void setup() {
  Serial.begin(9600);
  pinMode(13, OUTPUT);
}

void loop() {
  float x = g(A0);
  float y = g(A1);
  float z = g(A2);
  Serial.print("X: "); Serial.print(x, 2);
  Serial.print(" g  Y: "); Serial.print(y, 2);
  Serial.print(" g  Z: "); Serial.print(z, 2);
  Serial.println(" g");
  // Tipped over: gravity pulls more along X or Y than along Z.
  digitalWrite(13, abs(x) > abs(z) || abs(y) > abs(z));
  delay(200);
}
`;

const PAJ7620_C = `#include <RevEng_PAJ7620.h>

// A PAJ7620 gesture sensor at 0x73: sweep a hand over it.
RevEng_PAJ7620 sensor = RevEng_PAJ7620();

void setup() {
  Serial.begin(115200);
  pinMode(13, OUTPUT);
  if (!sensor.begin()) {
    Serial.println("PAJ7620 I2C error: check the wiring");
    while (1);
  }
  Serial.println("Sweep a hand up to switch on, down to switch off");
}

void loop() {
  Gesture gesture = sensor.readGesture();
  switch (gesture) {
    case GES_UP:
      Serial.println("Up: on");
      digitalWrite(13, HIGH);
      break;
    case GES_DOWN:
      Serial.println("Down: off");
      digitalWrite(13, LOW);
      break;
    case GES_WAVE:
      Serial.println("Wave");
      break;
    default:
      break;
  }
  delay(100);
}
`;

const PAJ7620_PY = `from machine import I2C, Pin
import paj7620
import time

# A PAJ7620 on I2C0 (SDA GP4, SCL GP5): sweep a hand over it.
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
sensor = paj7620.PAJ7620(i2c)
led = Pin(15, Pin.OUT)

while True:
    g = sensor.gesture()
    if g != paj7620.GES_NONE:
        print("Gesture:", paj7620.GESTURE_NAMES[g])
    if g == paj7620.GES_UP:
        led.on()
    elif g == paj7620.GES_DOWN:
        led.off()
    time.sleep(0.1)
`;

const JSN_C = `// A JSN-SR04T waterproof ultrasonic sensor looking down into a water tank.
const int TRIG = 9;
const int ECHO = 10;

void setup() {
  Serial.begin(9600);
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  pinMode(13, OUTPUT);
}

void loop() {
  digitalWrite(TRIG, LOW);
  delayMicroseconds(5);
  digitalWrite(TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  // The echo's length is the sound's round trip: 0.0343 cm a microsecond, there and back.
  long us = pulseIn(ECHO, HIGH, 60000);
  if (us == 0) {
    Serial.println("Out of range");
  } else {
    float cm = us * 0.0343 / 2;
    Serial.print("Water is ");
    Serial.print(cm, 0);
    Serial.println(" cm below the sensor");
    // The tank is full when the water is within 50 cm.
    digitalWrite(13, cm < 50);
  }
  delay(200);
}
`;

const TFLUNA_C = `#include <Wire.h>
#include <TFLI2C.h>

// A TF-Luna lidar with CONFIG grounded, so it talks I2C at 0x10.
TFLI2C tflI2C;
int16_t tfDist;
int16_t tfAddr = TFL_DEF_ADR;

void setup() {
  Serial.begin(115200);
  Wire.begin();
  pinMode(13, OUTPUT);
}

void loop() {
  if (tflI2C.getData(tfDist, tfAddr)) {
    Serial.print("Dist: ");
    Serial.print(tfDist);
    Serial.println(" cm");
    // Closer than 30 cm: stop!
    digitalWrite(13, tfDist < 30);
  } else {
    Serial.println("No reading: is CONFIG grounded?");
  }
  delay(50);
}
`;

const TFLUNA_PY = `from machine import UART, Pin
import time

# A TF-Luna with CONFIG open sends a 9-byte frame 100 times a second at 115200 baud:
# 0x59 0x59, distance (cm, low byte first), strength, temperature and a checksum.
uart = UART(0, baudrate=115200, tx=Pin(0), rx=Pin(1))
led = Pin(15, Pin.OUT)

while True:
    # Frames come faster than the loop: read them all and keep the newest.
    cm = None
    while uart.any() >= 9:
        if uart.read(1)[0] != 0x59:
            continue  # out of step: look for the next frame's start
        rest = uart.read(8)
        if rest[0] == 0x59 and (0x59 + sum(rest[0:7])) % 256 == rest[7]:
            cm = rest[1] + rest[2] * 256
    if cm is not None:
        print("Dist:", cm, "cm")
        # Closer than 30 cm: stop!
        led.value(cm < 30)
    time.sleep(0.05)
`;

const SPEED_C = `// A slotted speed sensor and its 20-slot encoder wheel:
// OUT pulses 20 times a turn, and an interrupt counts them.
volatile unsigned long pulses = 0;

void count() {
  pulses++;
}

void setup() {
  Serial.begin(9600);
  pinMode(2, INPUT);
  pinMode(13, OUTPUT);
  attachInterrupt(digitalPinToInterrupt(2), count, RISING);
}

void loop() {
  delay(500);
  noInterrupts();
  unsigned long n = pulses;
  pulses = 0;
  interrupts();
  // n pulses in half a second: n * 2 a second, 20 a turn, 60 seconds a minute.
  unsigned long rpm = n * 2 * 60 / 20;
  Serial.print("Speed: ");
  Serial.print(rpm);
  Serial.println(" rpm");
  // Too fast: over 300 rpm.
  digitalWrite(13, rpm > 300);
}
`;

const INA226_C = `#include <Wire.h>
#include <INA226.h>

// An INA226 at 0x40 with its 0.1 ohm shunt, in the white LED's supply.
INA226 INA(0x40);

void setup() {
  Serial.begin(115200);
  pinMode(13, OUTPUT);
  Wire.begin();
  if (!INA.begin()) {
    Serial.println("Could not connect: fix the wiring");
    while (1);
  }
  // Up to 0.8 A through a 0.1 ohm shunt.
  INA.setMaxCurrentShunt(0.8, 0.1);
}

void loop() {
  float volts = INA.getBusVoltage();
  float mA = INA.getCurrent_mA();
  Serial.print("Bus: ");
  Serial.print(volts, 2);
  Serial.print(" V  Current: ");
  Serial.print(mA, 1);
  Serial.print(" mA  Power: ");
  Serial.print(INA.getPower_mW(), 0);
  Serial.println(" mW");
  // The red LED warns when the load takes more than 10 mA.
  digitalWrite(13, mA > 10);
  delay(250);
}
`;

const INA226_PY = `from machine import I2C, Pin
import ina226
import time

# An INA226 on I2C0 (SDA GP4, SCL GP5) at 0x40, in the white LED's supply.
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
ina = ina226.INA226(i2c, 0x40)
ina.set_calibration()
led = Pin(15, Pin.OUT)

while True:
    ma = ina.current * 1000
    print("Bus:", round(ina.bus_voltage, 2), "V  Current:", round(ma, 1), "mA")
    # On 3.3 V the white LED takes less: the red LED warns over 5 mA.
    led.value(ma > 5)
    time.sleep(0.25)
`;

const nano = (pins: Readonly<Record<string, string>>) =>
  part('board', 'microcontroller', { VIN: '+', GND: '-', ...pins });
const pico = (pins: Readonly<Record<string, string>>) =>
  part('pico', 'pico-board', { GND: '-', ...pins });
const NANO_I2C = { '5V': 'v5', A4: 'sda', A5: 'scl', D13: 'led' };
const PICO_I2C = { '3V3': 'v33', GP4: 'sda', GP5: 'scl', GP15: 'led' };

export const PRECISION_SENSORS: readonly TemplateSpec[] = [
  {
    id: 'tsl2561-night-light',
    topic: 'sensors',
    title: 'TSL2561 night light',
    summary:
      'A board reads a TSL2561 light sensor over I2C in lux and lights an LED when it gets dark. The sensor runs on 3.3 V only.',
    run: 'Press **Run** and open the **Serial monitor**. Select the TSL2561 and lower its **Light level** below 50 lx: the LED comes on.',
    parts: [
      { ...nano({ '3V3': 'v33', A4: 'sda', A5: 'scl', D13: 'led' }), program: TSL2561_C },
      part('lux', 'tsl2561', { vcc: 'v33', gnd: '-', scl: 'scl', sda: 'sda' }),
      ...ledWithResistor('night', 'led', '-', 'yellow', 330),
    ],
  },
  {
    id: 'pico-tsl2561-night-light',
    topic: 'sensors',
    title: 'Pico night light in Python',
    summary:
      'A Pico-style board reads a TSL2561 with the tsl2561 MicroPython driver, letting it pick its own gain, and lights an LED in the dark.',
    run: 'Press **Run** and open the **Serial monitor**. Select the TSL2561 and lower its **Light level** below 50 lx.',
    parts: [
      { ...pico(PICO_I2C), program: TSL2561_PY, programLanguage: 'python' },
      part('lux', 'tsl2561', { vcc: 'v33', gnd: '-', scl: 'scl', sda: 'sda' }),
      ...ledWithResistor('night', 'led', '-', 'yellow', 100),
    ],
  },
  {
    id: 'veml7700-reading-light',
    topic: 'sensors',
    title: 'VEML7700 reading-light meter',
    summary:
      'A board reads a VEML7700 with the Adafruit library, which picks its own gain and corrects bright readings, and lights an LED when there is enough light to read by.',
    run: 'Press **Run** and open the **Serial monitor**. Select the VEML7700 and raise its **Light level** past 500 lx, then to full sun.',
    parts: [
      { ...nano(NANO_I2C), program: VEML7700_C },
      part('lux', 'veml7700', { vin: 'v5', gnd: '-', scl: 'scl', sda: 'sda' }),
      ...ledWithResistor('bright', 'led', '-', 'green', 330),
    ],
  },
  {
    id: 'pico-veml7700-light',
    topic: 'sensors',
    title: 'Pico light meter in Python',
    summary:
      'A Pico-style board reads lux from a VEML7700 with the veml7700 MicroPython driver and lights an LED over 500 lx.',
    run: 'Press **Run** and open the **Serial monitor**. Select the VEML7700 and change its **Light level**.',
    parts: [
      { ...pico(PICO_I2C), program: VEML7700_PY, programLanguage: 'python' },
      part('lux', 'veml7700', { vin: 'v33', gnd: '-', scl: 'scl', sda: 'sda' }),
      ...ledWithResistor('bright', 'led', '-', 'green', 100),
    ],
  },
  {
    id: 'guva-s12sd-uv-index',
    topic: 'sensors',
    title: 'GUVA-S12SD UV index meter',
    summary:
      'A board reads the voltage from a GUVA-S12SD UV sensor with analogRead and works out the UV index: 0.1 V a step. At 6 and above the LED says it is time for sun cream.',
    run: 'Press **Run** and open the **Serial monitor**. Select the UV sensor and raise its **UV index** to 6 or more.',
    parts: [
      { ...nano({ '5V': 'v5', A0: 'uv', D13: 'led' }), program: GUVA_C },
      part('uv', 'guva-s12sd', { gnd: '-', vcc: 'v5', out: 'uv' }),
      ...ledWithResistor('suncream', 'led', '-', 'red', 330),
    ],
  },
  {
    id: 'as7341-colour-spectrum',
    topic: 'sensors',
    title: 'AS7341 colour spectrum',
    summary:
      'A board reads eight colours of light from an AS7341 with the Adafruit library, two banks of channels at a time, and lights an LED when what it sees is red.',
    run: 'Press **Run** and open the **Serial monitor**. Select the AS7341 and pick a **Colour**: red lights the LED, blue and green do not.',
    parts: [
      { ...nano(NANO_I2C), program: AS7341_C },
      part('spectral', 'as7341', { vin: 'v5', gnd: '-', scl: 'scl', sda: 'sda' }),
      ...ledWithResistor('red', 'led', '-', 'red', 330),
    ],
  },
  {
    id: 'pico-as7341-spectrum',
    topic: 'sensors',
    title: 'Pico colour spectrum in Python',
    summary:
      'A Pico-style board measures F1–F4 and then F5–F8 with the as7341 MicroPython driver and lights an LED for red.',
    run: 'Press **Run** and open the **Serial monitor**. Select the AS7341 and pick a **Colour**.',
    parts: [
      { ...pico(PICO_I2C), program: AS7341_PY, programLanguage: 'python' },
      part('spectral', 'as7341', { vin: 'v33', gnd: '-', scl: 'scl', sda: 'sda' }),
      ...ledWithResistor('red', 'led', '-', 'red', 100),
    ],
  },
  {
    id: 'mpu9250-north-finder',
    topic: 'sensors',
    title: 'MPU9250 north finder',
    summary:
      'A board reads an MPU9250 and its compass with hideakitai’s MPU9250 library, prints yaw, pitch and roll, and lights an LED while it faces north.',
    run: 'Press **Run** and open the **Serial monitor**. Select the MPU9250 and turn its **Compass heading** away from 0°: the LED goes out.',
    parts: [
      { ...nano(NANO_I2C), program: MPU9250_C },
      part('imu', 'mpu9250', { vcc: 'v5', gnd: '-', scl: 'scl', sda: 'sda' }),
      ...ledWithResistor('north', 'led', '-', 'red', 330),
    ],
  },
  {
    id: 'pico-mpu9250-compass',
    topic: 'sensors',
    title: 'Pico 9-axis compass in Python',
    summary:
      'A Pico-style board reads the magnetic field from an MPU9250’s compass with the mpu9250 MicroPython driver and works out its heading.',
    run: 'Press **Run** and open the **Serial monitor**. Select the MPU9250 and turn its **Compass heading**.',
    parts: [
      { ...pico(PICO_I2C), program: MPU9250_PY, programLanguage: 'python' },
      part('imu', 'mpu9250', { vcc: 'v33', gnd: '-', scl: 'scl', sda: 'sda' }),
      ...ledWithResistor('north', 'led', '-', 'red', 100),
    ],
  },
  {
    id: 'bno055-orientation',
    topic: 'sensors',
    title: 'BNO055 orientation',
    summary:
      'A board reads heading, roll and pitch from a BNO055, which works them out itself from three sensors, and lights an LED while it is level.',
    run: 'Press **Run** and open the **Serial monitor**. It takes a moment to start. Select the BNO055 and change its **Roll (side tilt)** or **Pitch (front tilt)**.',
    parts: [
      { ...nano(NANO_I2C), program: BNO055_C },
      part('orientation', 'bno055', { vin: 'v5', gnd: '-', scl: 'scl', sda: 'sda' }),
      ...ledWithResistor('level', 'led', '-', 'green', 330),
    ],
  },
  {
    id: 'pico-bno055-orientation',
    topic: 'sensors',
    title: 'Pico orientation in Python',
    summary:
      'A Pico-style board reads Euler angles from a BNO055 with the bno055 MicroPython driver and lights an LED while it is level.',
    run: 'Press **Run** and open the **Serial monitor**. Select the BNO055 and change its **Roll (side tilt)**, **Pitch (front tilt)** or **Heading (from north)**.',
    parts: [
      { ...pico(PICO_I2C), program: BNO055_PY, programLanguage: 'python' },
      part('orientation', 'bno055', { vin: 'v33', gnd: '-', scl: 'scl', sda: 'sda' }),
      ...ledWithResistor('level', 'led', '-', 'green', 100),
    ],
  },
  {
    id: 'adxl335-tip-alarm',
    topic: 'sensors',
    title: 'ADXL335 tip-over alarm',
    summary:
      'A board reads the three voltages of an ADXL335 accelerometer with analogRead, turns them into g, and lights an LED when gravity pulls more sideways than down.',
    run: 'Press **Run** and open the **Serial monitor**. Select the ADXL335 and set its **Pull along X** to 1 and **Pull along Z** to 0: it has tipped on its side.',
    parts: [
      { ...nano({ '5V': 'v5', A0: 'x', A1: 'y', A2: 'z', D13: 'led' }), program: ADXL335_C },
      part('accel', 'adxl335', { vcc: 'v5', x: 'x', y: 'y', z: 'z', gnd: '-' }),
      ...ledWithResistor('tipped', 'led', '-', 'red', 330),
    ],
  },
  {
    id: 'paj7620-gesture-switch',
    topic: 'sensors',
    title: 'PAJ7620 gesture switch',
    summary:
      'A board reads hand gestures from a PAJ7620 with the RevEng_PAJ7620 library: sweep up to switch an LED on, down to switch it off.',
    run: 'Press **Run** and open the **Serial monitor**. Select the gesture sensor and press **Swipe up**, then **Swipe down**.',
    parts: [
      { ...nano(NANO_I2C), program: PAJ7620_C },
      part('gesture', 'paj7620', { vcc: 'v5', gnd: '-', scl: 'scl', sda: 'sda' }),
      ...ledWithResistor('lamp', 'led', '-', 'white', 330),
    ],
  },
  {
    id: 'pico-paj7620-gestures',
    topic: 'sensors',
    title: 'Pico gesture switch in Python',
    summary:
      'A Pico-style board reads gestures from a PAJ7620 with the paj7620 MicroPython driver and prints each one; up switches an LED on, down off.',
    run: 'Press **Run** and open the **Serial monitor**. Select the gesture sensor and try every gesture.',
    parts: [
      { ...pico(PICO_I2C), program: PAJ7620_PY, programLanguage: 'python' },
      part('gesture', 'paj7620', { vcc: 'v33', gnd: '-', scl: 'scl', sda: 'sda' }),
      ...ledWithResistor('lamp', 'led', '-', 'white', 100),
    ],
  },
  {
    id: 'jsn-sr04t-tank-level',
    topic: 'sensors',
    title: 'JSN-SR04T water tank level',
    summary:
      'A board times the echo from a JSN-SR04T waterproof ultrasonic sensor with pulseIn and lights an LED when the water is within 50 cm. Closer than 25 cm it can’t hear the echo apart.',
    run: 'Press **Run** and open the **Serial monitor**. Select the sensor and lower its **Obstacle distance** below 50 cm.',
    parts: [
      { ...nano({ '5V': 'v5', D9: 'trig', D10: 'echo', D13: 'led' }), program: JSN_C },
      part('tank', 'jsn-sr04t', { vcc: 'v5', trig: 'trig', echo: 'echo', gnd: '-' }),
      ...ledWithResistor('full', 'led', '-', 'blue', 330),
    ],
  },
  {
    id: 'tf-luna-lidar-stop',
    topic: 'sensors',
    title: 'TF-Luna lidar stop light',
    summary:
      'A board reads a TF-Luna lidar over I2C with the TFLI2C library: CONFIG is grounded to pick I2C, and the board pulls SDA and SCL up to 3.3 V because the lidar has no pull-ups. Closer than 30 cm the LED lights.',
    run: 'Press **Run** and open the **Serial monitor**. Select the lidar and lower its **Obstacle distance** below 30 cm.',
    parts: [
      {
        ...nano({ '5V': 'v5', '3V3': 'v33', A4: 'sda', A5: 'scl', D13: 'led' }),
        program: TFLUNA_C,
      },
      part('lidar', 'tf-luna', { vcc: 'v5', rxd: 'sda', txd: 'scl', gnd: '-', config: '-' }),
      res('pullsda', 'v33', 'sda', 4700),
      res('pullscl', 'v33', 'scl', 4700),
      ...ledWithResistor('stop', 'led', '-', 'red', 330),
    ],
  },
  {
    id: 'pico-tf-luna-uart',
    topic: 'sensors',
    title: 'Pico lidar on a serial port in Python',
    summary:
      'A TF-Luna with CONFIG left open sends its readings as 9-byte frames on TXD. A Pico-style board reads them on UART0 with machine.UART and lights an LED closer than 30 cm.',
    run: 'Press **Run** and open the **Serial monitor**. Select the lidar and change its **Obstacle distance**.',
    parts: [
      {
        ...pico({ VBUS: 'v5', GP0: 'rx', GP1: 'tx', GP15: 'led' }),
        program: TFLUNA_PY,
        programLanguage: 'python',
      },
      part('lidar', 'tf-luna', { vcc: 'v5', rxd: 'rx', txd: 'tx', gnd: '-' }),
      ...ledWithResistor('stop', 'led', '-', 'red', 100),
    ],
  },
  {
    id: 'speed-sensor-tachometer',
    topic: 'sensors',
    title: 'Encoder wheel tachometer',
    summary:
      'A slotted speed sensor sees the 20 slots of its encoder wheel go by. A board counts the pulses with an interrupt, works out the speed in rpm, and lights an LED over 300 rpm.',
    run: 'Press **Run** and open the **Serial monitor**. Select the speed sensor and raise its **Wheel speed**.',
    parts: [
      { ...nano({ '5V': 'v5', D2: 'out', D13: 'led' }), program: SPEED_C },
      part('speed', 'speed-sensor', { vcc: 'v5', gnd: '-', out: 'out' }),
      ...ledWithResistor('fast', 'led', '-', 'red', 330),
    ],
  },
  {
    id: 'ina226-power-meter',
    topic: 'sensors',
    title: 'INA226 power meter',
    summary:
      'An INA226 sits in a white LED’s supply: the LED’s current flows through its 0.1 Ω shunt, and VBUS watches the voltage. A board reads volts, milliamps and milliwatts with Rob Tillaart’s INA226 library.',
    run: 'Press **Run** and open the **Serial monitor**: the white LED takes about 16 mA, so the red one warns.',
    parts: [
      { ...nano(NANO_I2C), program: INA226_C },
      part('meter', 'ina226', {
        vcc: 'v5',
        gnd: '-',
        scl: 'scl',
        sda: 'sda',
        inp: 'v5',
        inm: 'load',
        vbus: 'load',
      }),
      ...ledWithResistor('load', 'load', '-', 'white', 150),
      ...ledWithResistor('warn', 'led', '-', 'red', 330),
    ],
  },
  {
    id: 'pico-ina226-power-meter',
    topic: 'sensors',
    title: 'Pico power meter in Python',
    summary:
      'A Pico-style board uses an INA226 to measure the current a white LED takes. It reads it with the ina226 MicroPython driver.',
    run: 'Press **Run** and open the **Serial monitor**.',
    parts: [
      { ...pico(PICO_I2C), program: INA226_PY, programLanguage: 'python' },
      part('meter', 'ina226', {
        vcc: 'v33',
        gnd: '-',
        scl: 'scl',
        sda: 'sda',
        inp: 'v33',
        inm: 'load',
        vbus: 'load',
      }),
      ...ledWithResistor('load', 'load', '-', 'white', 47),
      ...ledWithResistor('warn', 'led', '-', 'red', 100),
    ],
  },
];
