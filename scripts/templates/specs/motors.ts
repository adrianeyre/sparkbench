/**
 * Templates for the motors and motor drivers (#243, ADR-0095): each stepper
 * with its driver, the PCA9685 servo driver, the N20 gear motor with its
 * encoder, the continuous servo and the X27 gauge, and the TB6612FNG on the
 * Robot chassis (ADR-0072). Each runs a sample Program, in C or MicroPython.
 */
import type { TemplateSpec } from '../layout';
import { part } from './parts';

const topic = 'robots';

/** The Arduino Stepper library: a turn one way, then half a turn back. */
const GEARED_STEPPER_C = `#include <Stepper.h>

// 2048 steps a turn of the 28BYJ-48's shaft. The library steps IN1, IN3, IN2, IN4.
const int STEPS_PER_TURN = 2048;
Stepper motor(STEPS_PER_TURN, 8, 10, 9, 11);

void setup() {
  Serial.begin(9600);
  motor.setSpeed(12);  // rpm: about the fastest it can follow
}

void loop() {
  Serial.println("One turn forwards");
  motor.step(STEPS_PER_TURN);
  delay(500);
  Serial.println("Half a turn back");
  motor.step(-STEPS_PER_TURN / 2);
  delay(500);
}
`;

/** The same motor stepped from MicroPython, one phase pair at a time. */
const GEARED_STEPPER_PYTHON = `from machine import Pin
import time

# IN1 to IN4 on the ULN2003 board: two neighbouring phases on at a time.
pins = [Pin(2, Pin.OUT), Pin(3, Pin.OUT), Pin(4, Pin.OUT), Pin(5, Pin.OUT)]
SEQUENCE = [(1, 1, 0, 0), (0, 1, 1, 0), (0, 0, 1, 1), (1, 0, 0, 1)]

def step(count, ms=3):
    way = 1 if count > 0 else -1
    for i in range(abs(count)):
        pattern = SEQUENCE[(i * way) % 4]
        for p in range(4):
            pins[p].value(pattern[p])
        time.sleep_ms(ms)

while True:
    print("A quarter turn forwards")
    step(512)
    time.sleep(0.5)
    print("And back")
    step(-512)
    time.sleep(0.5)
`;

/** AccelStepper on an A4988: speeds up, cruises and slows down to each target. */
const ACCEL_STEPPER_C = `#include <AccelStepper.h>

// STEP on D3, DIR on D4. MS1 to MS3 are low: full steps, 200 a turn.
AccelStepper stepper(AccelStepper::DRIVER, 3, 4);

void setup() {
  Serial.begin(9600);
  stepper.setMaxSpeed(400);      // steps a second
  stepper.setAcceleration(800);  // steps a second, each second
  stepper.moveTo(400);           // two turns
}

void loop() {
  if (stepper.distanceToGo() == 0) {
    Serial.print("At ");
    Serial.println(stepper.currentPosition());
    delay(300);
    stepper.moveTo(-stepper.currentPosition());
  }
  stepper.run();
}
`;

/** The PCA9685 library: a standard servo sweeps while a continuous one runs and stops. */
const SERVO_DRIVER_C = `#include <Wire.h>
#include <Adafruit_PWMServoDriver.h>

Adafruit_PWMServoDriver pwm = Adafruit_PWMServoDriver(0x40);

void setup() {
  Serial.begin(9600);
  pwm.begin();
  pwm.setPWMFreq(50);  // servos want a pulse every 20 ms
}

void loop() {
  // Channel 0: the servo goes to 0°, then 180°. Channel 1: the wheel turns, then stops.
  Serial.println("Servo to 0, wheel forwards");
  pwm.writeMicroseconds(0, 600);
  pwm.writeMicroseconds(1, 2000);
  delay(1000);
  Serial.println("Servo to 180, wheel stopped");
  pwm.writeMicroseconds(0, 2400);
  pwm.writeMicroseconds(1, 1500);
  delay(1000);
}
`;

/** MicroPython's servo module on a PCA9685. */
const SERVO_DRIVER_PYTHON = `from machine import I2C
from servo import Servos
import time

# The PCA9685 on I2C(0): GP4 is SDA, GP5 is SCL.
servos = Servos(I2C(0), address=0x40)

while True:
    print("Wheel forwards")
    servos.position(0, us=2000)
    time.sleep(1)
    print("Wheel backwards")
    servos.position(0, us=1000)
    time.sleep(1)
    print("Stop")
    servos.position(0, us=1500)
    time.sleep(1)
`;

/** A pointer sweeping its dial: four board Pins step the X27 directly. */
const GAUGE_C = `// The X27's coils draw so little that four Pins can drive it.
// 1010, 0110, 0101, 1001: the first Pin is the highest bit.
const int SEQUENCE[4] = {10, 6, 5, 9};
const int PINS[4] = {4, 5, 6, 7};
const int FULL_SCALE = 630;  // 315° at half a degree a step
int place = 0;

void stepTo(int target) {
  while (place != target) {
    place += target > place ? 1 : -1;
    int pattern = SEQUENCE[(place % 4 + 4) % 4];
    for (int p = 0; p < 4; p++) digitalWrite(PINS[p], (pattern >> (3 - p)) & 1);
    delay(4);  // faster and the pointer cannot keep up
  }
}

void setup() {
  for (int p = 0; p < 4; p++) pinMode(PINS[p], OUTPUT);
  Serial.begin(9600);
}

void loop() {
  // Follow the knob: 0 to 1023 is 0° to 315°.
  int target = map(analogRead(A0), 0, 1023, 0, FULL_SCALE);
  stepTo(target);
  delay(20);
}
`;

/** The Robot chassis on a TB6612FNG: forwards, spin, backwards. */
const TB6612_ROBOT_C = `#include <Servo.h>

// TB6612FNG: AIN1/AIN2/PWMA drive the left motor, BIN1/BIN2/PWMB the right.
const int AIN1 = 7;
const int AIN2 = 8;
const int PWMA = 5;
const int BIN1 = 4;
const int BIN2 = 2;
const int PWMB = 6;
const int STBY = 12;

Servo head;

// way: 1 forwards, -1 backwards, 0 brake. PWM high lets the channel run at full speed.
void motor(int in1, int in2, int pwm, int way) {
  digitalWrite(in1, way > 0 ? HIGH : LOW);
  digitalWrite(in2, way < 0 ? HIGH : LOW);
  digitalWrite(pwm, way != 0 ? HIGH : LOW);
}

void drive(int left, int right) {
  motor(AIN1, AIN2, PWMA, left);
  motor(BIN1, BIN2, PWMB, right);
}

void setup() {
  int outputs[7] = {AIN1, AIN2, PWMA, BIN1, BIN2, PWMB, STBY};
  for (int i = 0; i < 7; i++) pinMode(outputs[i], OUTPUT);
  digitalWrite(STBY, HIGH);  // wake the driver
  head.attach(9);
}

void loop() {
  drive(1, 1);
  head.write(60);
  delay(1000);
  drive(-1, 1);
  head.write(120);
  delay(800);
  drive(-1, -1);
  head.write(90);
  delay(1000);
}
`;

/** The N20 on a TB6612FNG, its encoder counted with Pin.irq. */
const ENCODER_PYTHON = `from machine import Pin, PWM
import time

# The TB6612FNG's A channel: AIN1, AIN2 and PWMA; STBY high wakes it.
ain1 = Pin(10, Pin.OUT)
ain2 = Pin(11, Pin.OUT)
standby = Pin(13, Pin.OUT)
speed = PWM(Pin(12))
speed.freq(100)  # slow PWM is fine for a small gear motor

# Encoder channel A: 3 pulses a motor turn, 300 a wheel turn (100:1 gearbox).
count = 0
def pulse(pin):
    global count
    count += 1
Pin(14, Pin.IN).irq(trigger=Pin.IRQ_RISING, handler=pulse)

standby.on()
ain1.on()
ain2.off()
speed.duty_u16(40000)

while True:
    time.sleep(0.2)
    rpm = count / 300 / 0.2 * 60
    count = 0
    print("Wheel rpm:", round(rpm))
`;

/** STEP and DIR pulses from MicroPython to a DRV8825, as AccelStepper sends them from C. */
const DRV8825_PYTHON = `from machine import Pin
import time

step = Pin(2, Pin.OUT)
direction = Pin(3, Pin.OUT)

def move(steps, forwards, us=2000):
    # Each rising edge on STEP is one step, the way DIR says.
    direction.value(1 if forwards else 0)
    for i in range(steps):
        step.on()
        time.sleep_us(5)
        step.off()
        time.sleep_us(us)

while True:
    print("One turn forwards")
    move(200, True)
    time.sleep(0.3)
    print("One turn back")
    move(200, False)
    time.sleep(0.3)
`;

/** DRV8825 from C: AccelStepper at a steady speed, with M0 high for half steps. */
const DRV8825_C = `#include <AccelStepper.h>

// STEP on D3, DIR on D4. M0 is joined to 5 V: half steps, 400 a turn.
AccelStepper stepper(AccelStepper::DRIVER, 3, 4);
long turns = 0;

void setup() {
  Serial.begin(9600);
  stepper.setMaxSpeed(800);
  stepper.setSpeed(600);  // half steps a second: one and a half turns a second
}

void loop() {
  stepper.runSpeed();
  if (stepper.currentPosition() >= 400 * (turns + 1)) {
    turns++;
    Serial.print("Turns: ");
    Serial.println(turns);
  }
}
`;

/** The N20's encoder counted from C with attachInterrupt, on a TB6612FNG. */
const ENCODER_C = `// The TB6612FNG's A channel drives the N20: AIN1, AIN2, PWMA; STBY high wakes it.
const int AIN1 = 7;
const int AIN2 = 8;
const int PWMA = 5;
const int STBY = 9;

// Encoder channel A on D2: 3 pulses a motor turn, 300 a turn of the shaft (100:1).
volatile long pulses = 0;
void countPulse() { pulses++; }

void setup() {
  Serial.begin(9600);
  pinMode(AIN1, OUTPUT);
  pinMode(AIN2, OUTPUT);
  pinMode(PWMA, OUTPUT);
  pinMode(STBY, OUTPUT);
  attachInterrupt(digitalPinToInterrupt(2), countPulse, RISING);
  digitalWrite(STBY, HIGH);
  digitalWrite(AIN1, HIGH);
  digitalWrite(AIN2, LOW);
  analogWrite(PWMA, 90);  // about a third of full speed
}

void loop() {
  delay(200);
  noInterrupts();
  long n = pulses;
  pulses = 0;
  interrupts();
  // n pulses in 0.2 s: n / 300 turns of the shaft.
  Serial.print("Shaft rpm: ");
  Serial.println(n * 60 / 300 * 5);
}
`;

/** STEP and DIR pulses to an A4988 from MicroPython. */
const A4988_PYTHON = `from machine import Pin
import time

step = Pin(2, Pin.OUT)
direction = Pin(3, Pin.OUT)

def move(steps, forwards, us=2500):
    # Each rising edge on STEP is one full step (MS1 to MS3 low), the way DIR says.
    direction.value(1 if forwards else 0)
    for i in range(steps):
        step.on()
        time.sleep_us(5)
        step.off()
        time.sleep_us(us)

while True:
    print("Half a turn forwards")
    move(100, True)
    time.sleep(0.3)
    print("Half a turn back")
    move(100, False)
    time.sleep(0.3)
`;

/** The X27 gauge from MicroPython: four Pins step it to follow the knob. */
const GAUGE_PYTHON = `from machine import ADC, Pin
import time

# The X27's coils draw so little that four Pins can drive it.
pins = [Pin(2, Pin.OUT), Pin(3, Pin.OUT), Pin(4, Pin.OUT), Pin(5, Pin.OUT)]
SEQUENCE = [(1, 0, 1, 0), (0, 1, 1, 0), (0, 1, 0, 1), (1, 0, 0, 1)]
FULL_SCALE = 630  # 315 degrees at half a degree a step
knob = ADC(26)
place = 0

def step_to(target):
    global place
    while place != target:
        place += 1 if target > place else -1
        pattern = SEQUENCE[place % 4]
        for p in range(4):
            pins[p].value(pattern[p])
        time.sleep_ms(10)  # faster and the pointer cannot keep up

while True:
    # Follow the knob: 0 to 65535 is 0 to 315 degrees.
    step_to(knob.read_u16() * FULL_SCALE // 65535)
    time.sleep_ms(20)
`;

/** A continuous servo from C: the Servo library's angle sets its speed and direction. */
const CONTINUOUS_SERVO_C = `#include <Servo.h>

// On a continuous servo, write() sets speed, not angle:
// 90 stops it, 180 is full speed one way and 0 full speed the other.
Servo wheel;

void setup() {
  Serial.begin(9600);
  wheel.attach(9);
}

void loop() {
  Serial.println("Full speed forwards");
  wheel.write(180);
  delay(1500);
  Serial.println("Stop");
  wheel.write(90);
  delay(1000);
  Serial.println("Slowly backwards");
  wheel.writeMicroseconds(1300);  // 1500 stops it; further from 1500 is faster
  delay(1500);
  Serial.println("Stop");
  wheel.write(90);
  delay(1000);
}
`;

/** The Robot chassis on N20 gear motors: drives, and counts each wheel's encoder pulses. */
const N20_ROBOT_C = `// TB6612FNG: AIN1/AIN2/PWMA drive the left motor, BIN1/BIN2/PWMB the right.
const int AIN1 = 7;
const int AIN2 = 8;
const int PWMA = 9;
const int BIN1 = 11;
const int BIN2 = 12;
const int PWMB = 10;
const int STBY = 4;

// Each N20's encoder A channel: 3 pulses a motor turn, 300 a wheel turn (100:1).
volatile long left = 0;
volatile long right = 0;
void leftPulse() { left++; }
void rightPulse() { right++; }

// way: 1 forwards, -1 backwards; speed 0 to 255.
void motor(int in1, int in2, int pwm, int way, int speed) {
  digitalWrite(in1, way > 0 ? HIGH : LOW);
  digitalWrite(in2, way < 0 ? HIGH : LOW);
  analogWrite(pwm, speed);
}

void setup() {
  Serial.begin(9600);
  int outputs[7] = {AIN1, AIN2, PWMA, BIN1, BIN2, PWMB, STBY};
  for (int i = 0; i < 7; i++) pinMode(outputs[i], OUTPUT);
  attachInterrupt(digitalPinToInterrupt(2), leftPulse, RISING);
  attachInterrupt(digitalPinToInterrupt(3), rightPulse, RISING);
  digitalWrite(STBY, HIGH);
}

void loop() {
  // Forwards for half a wheel turn, counted by the left encoder, then turn a little.
  // Slowly: every encoder edge is work for the simulator.
  left = 0;
  right = 0;
  motor(AIN1, AIN2, PWMA, 1, 60);
  motor(BIN1, BIN2, PWMB, 1, 60);
  while (left < 150) delay(5);
  Serial.print("Half a wheel turn. Right wheel: ");
  Serial.print(right);
  Serial.println(" pulses");
  motor(BIN1, BIN2, PWMB, -1, 60);
  delay(300);
}
`;

export const MOTORS: TemplateSpec[] = [
  {
    id: 'geared-stepper-uln2003',
    topic: 'motors-and-movement',
    title: 'Geared stepper on a ULN2003 board',
    summary:
      'The Stepper library turns a 28BYJ-48 geared stepper one turn forwards and half a turn back through a ULN2003 driver board.',
    run: "Press **Run**: the four LEDs on the driver board light in turn as the motor steps, and the pointer on its shaft turns one way, then back. Select the motor to see its steps and angle. Swap two of the IN wires and it only jitters; change `setSpeed(12)` to 30 and it can't keep up.",
    supply: { def: 'battery-pack-4aa' },
    parts: [
      {
        ...part('board', 'microcontroller', {
          VIN: '+',
          GND: '-',
          D8: 'in1',
          D9: 'in2',
          D10: 'in3',
          D11: 'in4',
        }),
        program: GEARED_STEPPER_C,
      },
      part('driver', 'uln2003-driver', {
        in1: 'in1',
        in2: 'in2',
        in3: 'in3',
        in4: 'in4',
        gnd: '-',
        vcc: '+',
        out1: 'orange',
        out2: 'yellow',
        out3: 'pink',
        out4: 'blue',
      }),
      part('motor', 'stepper-28byj48', {
        blue: 'blue',
        pink: 'pink',
        yellow: 'yellow',
        orange: 'orange',
        red: '+',
      }),
    ],
  },
  {
    id: 'pico-geared-stepper',
    topic: 'motors-and-movement',
    title: 'Stepping a motor in MicroPython',
    summary:
      'A Pico-style board steps a 28BYJ-48 through a ULN2003 board in MicroPython, switching two neighbouring phases on at a time.',
    run: 'Press **Run**: the driver board’s LEDs show the phases switching in order, and the motor turns a quarter turn one way and back. Select the board to read the Python Program: change `ms=3` to `ms=1` and the motor skips steps.',
    parts: [
      {
        ...part('pico', 'pico-board', {
          GND: '-',
          VBUS: 'vbus',
          GP2: 'in1',
          GP3: 'in2',
          GP4: 'in3',
          GP5: 'in4',
        }),
        program: GEARED_STEPPER_PYTHON,
        programLanguage: 'python',
      },
      part('driver', 'uln2003-driver', {
        in1: 'in1',
        in2: 'in2',
        in3: 'in3',
        in4: 'in4',
        gnd: '-',
        vcc: 'vbus',
        out1: 'orange',
        out2: 'yellow',
        out3: 'pink',
        out4: 'blue',
      }),
      part('motor', 'stepper-28byj48', {
        blue: 'blue',
        pink: 'pink',
        yellow: 'yellow',
        orange: 'orange',
        red: 'vbus',
      }),
    ],
  },
  {
    id: 'stepper-a4988',
    topic: 'motors-and-movement',
    title: 'Stepper motor on an A4988',
    summary:
      'AccelStepper sends STEP and DIR pulses to an A4988 driver, which turns a NEMA 17 stepper two turns each way, speeding up and slowing down.',
    run: 'Press **Run**: the motor’s flag turns two turns one way and two turns back, and the Serial Monitor prints where it stopped. Select the driver to see its microstep setting and current limit. Join MS1 to 5 V and each STEP pulse is only half a step.',
    supply: { def: 'wall-adapter-12v' },
    parts: [
      {
        ...part('board', 'microcontroller', {
          VIN: '+',
          GND: '-',
          '5V': 'logic',
          D3: 'step',
          D4: 'dir',
        }),
        program: ACCEL_STEPPER_C,
      },
      part(
        'driver',
        'a4988-driver',
        {
          step: 'step',
          dir: 'dir',
          rst: 'sleep',
          slp: 'sleep',
          vmot: '+',
          gnd: '-',
          '1a': 'a1',
          '1b': 'a2',
          '2a': 'b1',
          '2b': 'b2',
          vdd: 'logic',
          gnd2: '-',
        },
        { currentLimit: 1.5 },
      ),
      part('motor', 'nema17-stepper', { a1: 'a1', a2: 'a2', b1: 'b1', b2: 'b2' }),
    ],
  },
  {
    id: 'stepper-drv8825',
    topic: 'motors-and-movement',
    title: 'Stepper motor on a DRV8825',
    summary:
      'A Pico-style board sends STEP and DIR pulses from MicroPython to a DRV8825, which turns a NEMA 17 one turn each way. The driver makes its own logic supply from the 12 V.',
    run: 'Press **Run**: the motor’s flag turns one turn one way and one turn back. Select the board to read the Python Program; make `us=2000` smaller and the motor starts to skip steps.',
    supply: { def: 'wall-adapter-12v' },
    parts: [
      {
        ...part('pico', 'pico-board', { GND: '-', GP2: 'step', GP3: 'dir' }),
        program: DRV8825_PYTHON,
        programLanguage: 'python',
      },
      // The current limit set to the motor's rating: less current, less torque, and it skips sooner.
      part(
        'driver',
        'drv8825-driver',
        {
          step: 'step',
          dir: 'dir',
          vmot: '+',
          gnd: '-',
          a1: 'a1',
          a2: 'a2',
          b1: 'b1',
          b2: 'b2',
          gnd2: '-',
        },
        { currentLimit: 1.5 },
      ),
      part('motor', 'nema17-stepper', { a1: 'a1', a2: 'a2', b1: 'b1', b2: 'b2' }),
    ],
  },
  {
    id: 'servo-driver-pca9685',
    topic: 'motors-and-movement',
    title: 'Servos on a PCA9685',
    summary:
      'A PCA9685 board makes servo pulses from I2C: a servo swings from end to end while a continuous servo turns and stops.',
    run: 'Press **Run**: the servo on channel 0 swings between 0° and 180° and the continuous servo on channel 1 turns, then stops, each second. Select the PCA9685 to see its frequency. The servos take their power from V+, not from the board.',
    supply: { def: 'battery-pack-4aa' },
    parts: [
      {
        ...part('board', 'microcontroller', {
          VIN: '+',
          GND: '-',
          '5V': 'logic',
          A4: 'sda',
          A5: 'scl',
        }),
        program: SERVO_DRIVER_C,
      },
      part('pwm', 'pca9685-driver', {
        gnd: '-',
        vcc: 'logic',
        sda: 'sda',
        scl: 'scl',
        vplus: '+',
        pwm0: 'servo',
        pwm1: 'wheel',
      }),
      part('servo', 'servo', { gnd: '-', vplus: '+', signal: 'servo' }),
      part('wheel', 'continuous-servo', { gnd: '-', vplus: '+', signal: 'wheel' }),
    ],
  },
  {
    id: 'pico-servo-driver',
    topic: 'motors-and-movement',
    title: 'Continuous servo in MicroPython',
    summary:
      'MicroPython’s servo module sets the pulse width on a PCA9685: 2 ms turns a continuous servo forwards, 1 ms backwards and 1.5 ms stops it.',
    run: 'Press **Run**: the servo’s horn turns one way for a second, the other way for a second, then stops. Select the board to read the Python Program, and the servo to see its speed.',
    supply: { def: 'battery-pack-4aa' },
    parts: [
      {
        ...part('pico', 'pico-board', { GND: '-', '3V3': 'logic', GP4: 'sda', GP5: 'scl' }),
        program: SERVO_DRIVER_PYTHON,
        programLanguage: 'python',
      },
      part('pwm', 'pca9685-driver', {
        gnd: '-',
        vcc: 'logic',
        sda: 'sda',
        scl: 'scl',
        vplus: '+',
        pwm0: 'wheel',
      }),
      part('wheel', 'continuous-servo', { gnd: '-', vplus: '+', signal: 'wheel' }),
    ],
  },
  {
    id: 'gauge-stepper-x27',
    topic: 'motors-and-movement',
    title: 'Gauge stepper',
    summary:
      'Four board Pins step an X27 gauge motor directly, so its pointer follows a knob across the dial.',
    run: 'Press **Run** and turn the knob: the pointer steps round the dial to follow it, half a degree a step, up to 315°. Select the gauge to see its steps.',
    supply: { def: 'battery-pack-4aa' },
    parts: [
      {
        ...part('board', 'microcontroller', {
          VIN: '+',
          GND: '-',
          '5V': 'logic',
          A0: 'knob',
          D4: 'c1',
          D5: 'c2',
          D6: 'c3',
          D7: 'c4',
        }),
        program: GAUGE_C,
      },
      part('knob', 'potentiometer', { '1': '-', wiper: 'knob', '2': 'logic' }),
      part('gauge', 'x27-gauge-stepper', { a1: 'c1', a2: 'c2', b1: 'c3', b2: 'c4' }),
    ],
  },
  {
    id: 'robot-chassis-tb6612',
    topic,
    title: 'Robot chassis on a TB6612FNG',
    summary:
      'A TB6612FNG drives the Robot chassis’s two motors from PWM and direction Pins, losing far less voltage than an L293D.',
    run: 'Press **Run**: the robot drives forwards, spins on the spot and backs up, its head looking each way. Select the driver to see that its outputs give the motors nearly all of the 6 V.',
    supply: { def: 'battery-pack-4aa' },
    parts: [
      {
        ...part('board', 'microcontroller', {
          VIN: '+',
          GND: '-',
          '5V': 'logic',
          D2: 'bin2',
          D4: 'bin1',
          D5: 'pwma',
          D6: 'pwmb',
          D7: 'ain1',
          D8: 'ain2',
          D9: 'head',
          D12: 'stby',
        }),
        program: TB6612_ROBOT_C,
      },
      part('driver', 'tb6612fng-driver', {
        pwma: 'pwma',
        ain2: 'ain2',
        ain1: 'ain1',
        stby: 'stby',
        bin1: 'bin1',
        bin2: 'bin2',
        pwmb: 'pwmb',
        gnd3: '-',
        vm: '+',
        vcc: 'logic',
        gnd: '-',
        ao1: 'left-plus',
        ao2: 'left-minus',
        bo2: 'right-minus',
        bo1: 'right-plus',
        gnd2: '-',
      }),
      part('robot', 'robot-chassis', {
        leftPlus: 'left-plus',
        leftMinus: 'left-minus',
        rightPlus: 'right-plus',
        rightMinus: 'right-minus',
        servoSignal: 'head',
        servoPower: '+',
        servoGround: '-',
      }),
    ],
  },
  {
    id: 'n20-encoder-tb6612',
    topic,
    title: 'Gear motor with encoder',
    summary:
      'A Pico-style board runs an N20 gear motor through a TB6612FNG and counts its encoder pulses with an interrupt to measure the wheel’s speed.',
    run: 'Press **Run**: the motor turns and the Serial Monitor prints the wheel’s rpm five times a second. Change `duty_u16(40000)` to run it faster or slower, and watch the count follow.',
    supply: { def: 'battery-pack-2aa' },
    parts: [
      {
        ...part('pico', 'pico-board', {
          GND: '-',
          '3V3': 'logic',
          GP10: 'ain1',
          GP11: 'ain2',
          GP12: 'pwma',
          GP13: 'stby',
          GP14: 'enc-a',
          GP15: 'enc-b',
        }),
        program: ENCODER_PYTHON,
        programLanguage: 'python',
        // Turned round, so the TB6612 board's 0.8 in square leaves its strips room for Wires.
        rotations: [180],
      },
      part('driver', 'tb6612fng-driver', {
        pwma: 'pwma',
        ain2: 'ain2',
        ain1: 'ain1',
        stby: 'stby',
        gnd3: '-',
        vm: '+',
        vcc: 'logic',
        gnd: '-',
        ao1: 'm1',
        ao2: 'm2',
        gnd2: '-',
      }),
      part('motor', 'n20-encoder-motor', {
        m1: 'm1',
        gnd: '-',
        c1: 'enc-a',
        c2: 'enc-b',
        vcc: 'logic',
        m2: 'm2',
      }),
    ],
  },
  {
    id: 'stepper-drv8825-c',
    topic: 'motors-and-movement',
    title: 'DRV8825 half steps from C',
    summary:
      'AccelStepper sends a steady stream of STEP pulses to a DRV8825 with M0 joined to 5 V, so the NEMA 17 takes half steps: 400 for each turn.',
    run: 'Press **Run**: the motor’s flag turns steadily and the Serial Monitor counts the turns. Select the driver to see it reading half steps; take the wire off M0 and each turn takes only 200 pulses, so the motor goes twice as fast.',
    supply: { def: 'wall-adapter-12v' },
    parts: [
      {
        ...part('board', 'microcontroller', {
          VIN: '+',
          GND: '-',
          '5V': 'logic',
          D3: 'step',
          D4: 'dir',
        }),
        program: DRV8825_C,
      },
      part(
        'driver',
        'drv8825-driver',
        {
          m0: 'logic',
          step: 'step',
          dir: 'dir',
          vmot: '+',
          gnd: '-',
          a1: 'a1',
          a2: 'a2',
          b1: 'b1',
          b2: 'b2',
          gnd2: '-',
        },
        { currentLimit: 1.5 },
      ),
      part('motor', 'nema17-stepper', { a1: 'a1', a2: 'a2', b1: 'b1', b2: 'b2' }),
    ],
  },
  {
    id: 'n20-encoder-c',
    topic,
    title: 'Counting encoder pulses in C',
    summary:
      'A Nano-style board runs an N20 gear motor through a TB6612FNG and counts its encoder’s pulses with attachInterrupt to work out the shaft’s speed.',
    run: 'Press **Run**: the motor turns and the Serial Monitor prints the shaft’s rpm five times a second. Change `analogWrite(PWMA, 90)` to run it faster or slower, and watch the rpm follow.',
    supply: { def: 'battery-pack-4aa' },
    parts: [
      {
        ...part('board', 'microcontroller', {
          VIN: '+',
          GND: '-',
          '5V': 'logic',
          D2: 'enc-a',
          D5: 'pwma',
          D7: 'ain1',
          D8: 'ain2',
          D9: 'stby',
        }),
        program: ENCODER_C,
      },
      part('driver', 'tb6612fng-driver', {
        pwma: 'pwma',
        ain2: 'ain2',
        ain1: 'ain1',
        stby: 'stby',
        gnd3: '-',
        vm: '+',
        vcc: 'logic',
        gnd: '-',
        ao1: 'm1',
        ao2: 'm2',
        gnd2: '-',
      }),
      part('motor', 'n20-encoder-motor', {
        m1: 'm1',
        gnd: '-',
        c1: 'enc-a',
        c2: 'enc-b',
        vcc: 'logic',
        m2: 'm2',
      }),
    ],
  },
  {
    id: 'pico-stepper-a4988',
    topic: 'motors-and-movement',
    title: 'A4988 from MicroPython',
    summary:
      'A Pico-style board sends STEP and DIR pulses from MicroPython to an A4988, which turns a NEMA 17 half a turn each way. The A4988’s logic runs from the board’s 3.3 V.',
    run: 'Press **Run**: the motor’s flag turns half a turn one way and half a turn back. Select the board to read the Python Program; take the wire off VDD and the driver reports that its logic has no power.',
    supply: { def: 'wall-adapter-12v' },
    parts: [
      {
        ...part('pico', 'pico-board', { GND: '-', '3V3': 'logic', GP2: 'step', GP3: 'dir' }),
        program: A4988_PYTHON,
        programLanguage: 'python',
      },
      part(
        'driver',
        'a4988-driver',
        {
          step: 'step',
          dir: 'dir',
          rst: 'sleep',
          slp: 'sleep',
          vmot: '+',
          gnd: '-',
          '1a': 'a1',
          '1b': 'a2',
          '2a': 'b1',
          '2b': 'b2',
          vdd: 'logic',
          gnd2: '-',
        },
        { currentLimit: 1.5 },
      ),
      part('motor', 'nema17-stepper', { a1: 'a1', a2: 'a2', b1: 'b1', b2: 'b2' }),
    ],
  },
  {
    id: 'pico-gauge-stepper',
    topic: 'motors-and-movement',
    title: 'Gauge stepper in MicroPython',
    summary:
      'Four Pins of a Pico-style board step an X27 gauge motor from MicroPython, so its pointer follows a knob read by the ADC.',
    run: 'Press **Run** and turn the knob: the pointer steps round the dial to follow it, half a degree a step. Select the board to read the Python Program; change `sleep_ms(10)` to `sleep_ms(2)` and the pointer can’t keep up.',
    parts: [
      {
        ...part('pico', 'pico-board', {
          GND: '-',
          '3V3': 'logic',
          GP26: 'knob',
          GP2: 'c1',
          GP3: 'c2',
          GP4: 'c3',
          GP5: 'c4',
        }),
        program: GAUGE_PYTHON,
        programLanguage: 'python',
      },
      part('knob', 'potentiometer', { '1': '-', wiper: 'knob', '2': 'logic' }),
      part('gauge', 'x27-gauge-stepper', { a1: 'c1', a2: 'c2', b1: 'c3', b2: 'c4' }),
    ],
  },
  {
    id: 'continuous-servo-c',
    topic: 'motors-and-movement',
    title: 'Continuous servo from C',
    summary:
      'The Servo library drives a continuous-rotation servo: the angle it writes sets the speed and direction, 90 stops it, and writeMicroseconds sets it finely.',
    run: 'Press **Run**: the servo’s horn turns fast one way, stops, turns slowly the other way, then stops. Select the servo to see its speed, and the board to read the Program.',
    supply: { def: 'battery-pack-4aa' },
    parts: [
      {
        ...part('board', 'microcontroller', { VIN: '+', GND: '-', D9: 'signal' }),
        program: CONTINUOUS_SERVO_C,
      },
      part('wheel', 'continuous-servo', { gnd: '-', vplus: '+', signal: 'signal' }),
    ],
  },
  {
    id: 'robot-chassis-n20-encoders',
    topic,
    title: 'Robot chassis with wheel encoders',
    summary:
      'The Robot chassis fitted with N20 gear motors drives from a TB6612FNG while a Nano-style board counts each wheel’s encoder pulses with interrupts: 300 make one wheel turn.',
    run: 'Press **Run**: the wheels drive forwards for half a turn, 150 pulses of the left encoder, then the right wheel backs up briefly to turn the robot, and the Serial Monitor prints how many pulses the right wheel counted. Select the chassis: its **Motors** Setting is N20, which puts encoder terminals on the strip.',
    supply: { def: 'battery-pack-4aa' },
    parts: [
      {
        ...part('board', 'microcontroller', {
          VIN: '+',
          GND: '-',
          '5V': 'logic',
          D2: 'enc-left',
          D3: 'enc-right',
          D4: 'stby',
          D7: 'ain1',
          D8: 'ain2',
          D9: 'pwma',
          D10: 'pwmb',
          D11: 'bin1',
          D12: 'bin2',
        }),
        program: N20_ROBOT_C,
      },
      part('driver', 'tb6612fng-driver', {
        pwma: 'pwma',
        ain2: 'ain2',
        ain1: 'ain1',
        stby: 'stby',
        bin1: 'bin1',
        bin2: 'bin2',
        pwmb: 'pwmb',
        gnd3: '-',
        vm: '+',
        vcc: 'logic',
        gnd: '-',
        ao1: 'left-plus',
        ao2: 'left-minus',
        bo2: 'right-minus',
        bo1: 'right-plus',
        gnd2: '-',
      }),
      part(
        'robot',
        'robot-chassis',
        {
          leftPlus: 'left-plus',
          leftMinus: 'left-minus',
          rightPlus: 'right-plus',
          rightMinus: 'right-minus',
          encVcc: 'logic',
          encGnd: '-',
          leftEncA: 'enc-left',
          rightEncA: 'enc-right',
        },
        { motors: 'n20' },
      ),
    ],
  },
];
