/**
 * Templates for the interface chips, motor drivers and big actuators (#278,
 * #288): the USB-serial modules and the MAX232, the DRV8833, L9110S, BTS7960
 * and TMC2208, the ESC and brushless motor (C `Servo` and MicroPython PWM),
 * the PC fan, the pump, valve and lock on a transistor, the DRV2605 (C and
 * MicroPython), the Peltier module and the heating pad. Each runs a sample
 * Program, in C or MicroPython.
 */
import type { TemplateSpec } from '../layout';
import { cap, diode, part, pot, res, button } from './parts';

/** A count printed every half second: what the Serial monitor shows through a USB-serial module. */
const COUNTER_C = `int count = 0;

void setup() {
  Serial.begin(9600);  // match the module's baud rate
}

void loop() {
  Serial.print("Count: ");
  Serial.println(count);
  count++;
  delay(500);
}
`;

/** UART(0) on the Pico's GP0 and GP1, through an FT232 module to the Serial monitor. */
const FT232_PYTHON = `from machine import UART, Pin
import time

# UART(0): TX on GP0 to the module's RXD, RX on GP1 from its TXD.
uart = UART(0, baudrate=9600, tx=Pin(0), rx=Pin(1))
led = Pin(25, Pin.OUT)

uart.write("Type 1 or 0 in the Serial monitor\\n")
while True:
    if uart.any():
        typed = uart.read(1)
        if typed == b"1":
            led.on()
            uart.write("LED on\\n")
        elif typed == b"0":
            led.off()
            uart.write("LED off\\n")
    time.sleep_ms(10)
`;

/** A board's TX through a MAX232 out to RS-232 and back, then to the Serial monitor. */
const MAX232_C = `void setup() {
  Serial.begin(9600);
}

void loop() {
  Serial.println("Hello over RS-232");
  delay(1000);
}
`;

/** Two motors on a DRV8833: forwards, a spin, then coast. */
const DRV8833_C = `// Motor A on IN1/IN2, motor B on IN3/IN4. EEP high wakes the chip.
const int IN1 = 5;
const int IN2 = 6;
const int IN3 = 9;
const int IN4 = 10;

// speed: -255 to 255. One input PWM, the other low.
void motor(int a, int b, int speed) {
  if (speed >= 0) {
    analogWrite(a, speed);
    digitalWrite(b, LOW);
  } else {
    digitalWrite(a, LOW);
    analogWrite(b, -speed);
  }
}

void setup() {
  Serial.begin(9600);
  pinMode(IN1, OUTPUT);
  pinMode(IN2, OUTPUT);
  pinMode(IN3, OUTPUT);
  pinMode(IN4, OUTPUT);
}

void loop() {
  Serial.println("Both forwards");
  motor(IN1, IN2, 200);
  motor(IN3, IN4, 200);
  delay(1500);
  Serial.println("Spin");
  motor(IN1, IN2, 200);
  motor(IN3, IN4, -200);
  delay(1000);
  Serial.println("Coast");
  motor(IN1, IN2, 0);
  motor(IN3, IN4, 0);
  delay(1000);
}
`;

/** One motor on an L9110S: speeds up one way, then runs back and stops. */
const L9110S_C = `// A-IA gets PWM for speed; A-IB picks the way.
const int AIA = 9;
const int AIB = 10;

void drive(int speed) {
  // Backwards, A-IB is high, so the motor runs while A-IA is low.
  if (speed >= 0) {
    digitalWrite(AIB, LOW);
    analogWrite(AIA, speed);
  } else {
    digitalWrite(AIB, HIGH);
    analogWrite(AIA, 255 + speed);
  }
}

void setup() {
  Serial.begin(9600);
  pinMode(AIA, OUTPUT);
  pinMode(AIB, OUTPUT);
}

void loop() {
  for (int speed = 80; speed <= 255; speed += 85) {
    Serial.print("Forwards ");
    Serial.println(speed);
    drive(speed);
    delay(600);
  }
  Serial.println("Backwards");
  drive(-200);
  delay(1000);
  Serial.println("Stop");
  drive(0);
  delay(500);
}
`;

/** A linear actuator out and in on a BTS7960. */
const BTS7960_C = `// The BTS7960: RPWM drives one way, LPWM the other. R_EN and L_EN are on 5 V.
const int RPWM = 5;
const int LPWM = 6;

void setup() {
  Serial.begin(9600);
  pinMode(RPWM, OUTPUT);
  pinMode(LPWM, OUTPUT);
}

void loop() {
  Serial.println("Rod out");
  digitalWrite(LPWM, LOW);
  analogWrite(RPWM, 255);
  delay(6000);  // its end stop stops it at the end of its stroke
  Serial.println("Rod in");
  digitalWrite(RPWM, LOW);
  analogWrite(LPWM, 255);
  delay(6000);
}
`;

/** A TMC2208 turning a NEMA 17 back and forth with AccelStepper, in 8 microsteps. */
const TMC2208_C = `#include <AccelStepper.h>

// STEP on D3, DIR on D4. MS1 and MS2 low: 8 microsteps, 1600 a turn.
AccelStepper stepper(AccelStepper::DRIVER, 3, 4);

void setup() {
  Serial.begin(9600);
  stepper.setMaxSpeed(3200);
  stepper.setAcceleration(4000);
  stepper.moveTo(1600);
}

void loop() {
  if (stepper.distanceToGo() == 0) {
    Serial.print("At ");
    Serial.println(stepper.currentPosition());
    stepper.moveTo(-stepper.currentPosition());
  }
  stepper.run();
}
`;

/** An ESC armed and run from the Servo library. */
const ESC_C = `#include <Servo.h>

// The ESC reads servo pulses: 1000 us is stop, 2000 us full speed.
Servo esc;

void setup() {
  Serial.begin(9600);
  esc.attach(9);
  Serial.println("Arming: stop for 2 seconds");
  esc.writeMicroseconds(1000);
  delay(2000);
}

void loop() {
  for (int us = 1100; us <= 1600; us += 100) {
    Serial.print("Throttle ");
    Serial.println(us);
    esc.writeMicroseconds(us);
    delay(800);
  }
  Serial.println("Stop");
  esc.writeMicroseconds(1000);
  delay(1500);
}
`;

/** The same ESC from MicroPython: a 50 Hz PWM whose pulse is set in nanoseconds. */
const ESC_PYTHON = `from machine import Pin, PWM
import time

# A servo pulse every 20 ms (50 Hz). 1 ms is stop, 2 ms full speed.
esc = PWM(Pin(15), freq=50, duty_ns=1000000)
print("Arming: stop for 2 seconds")
time.sleep(2)

while True:
    for ms in (1.2, 1.4, 1.6):
        print("Throttle", ms, "ms")
        esc.duty_ns(int(ms * 1000000))
        time.sleep(1)
    print("Stop")
    esc.duty_ns(1000000)
    time.sleep(1.5)
`;

/** A PC fan's speed from a knob, and its tach counted to give rpm. */
const FAN_C = `// PWM to the fan's blue wire; its green tach wire on D2, two pulses a turn.
volatile long pulses = 0;
void countPulse() { pulses++; }

void setup() {
  Serial.begin(9600);
  pinMode(2, INPUT_PULLUP);  // the tach is open drain
  attachInterrupt(digitalPinToInterrupt(2), countPulse, FALLING);
}

void loop() {
  int duty = analogRead(A0) / 4;  // the knob: 0 to 255
  analogWrite(9, duty);
  noInterrupts();
  pulses = 0;
  interrupts();
  delay(1000);
  noInterrupts();
  long n = pulses;
  interrupts();
  Serial.print("Duty ");
  Serial.print(duty);
  Serial.print("  rpm ");
  Serial.println(n * 30);  // n pulses a second, 2 a turn
}
`;

/** A pump on for a few seconds, then off: a transistor switches it. */
const PUMP_C = `// D9 drives the TIP120's base through 1 k. The diode catches the motor's kick.
const int PUMP = 9;

void setup() {
  Serial.begin(9600);
  pinMode(PUMP, OUTPUT);
}

void loop() {
  Serial.println("Pump on");
  digitalWrite(PUMP, HIGH);
  delay(3000);
  Serial.println("Pump off");
  digitalWrite(PUMP, LOW);
  delay(3000);
}
`;

/** A valve opened by a button, for as long as it's held. */
const VALVE_C = `// The button on D2 (to GND, with the pull-up on). D9 switches the valve.
const int VALVE = 9;

void setup() {
  Serial.begin(9600);
  pinMode(2, INPUT_PULLUP);
  pinMode(VALVE, OUTPUT);
}

void loop() {
  bool pressed = digitalRead(2) == LOW;
  digitalWrite(VALVE, pressed ? HIGH : LOW);
  Serial.println(pressed ? "Water on" : "Water off");
  delay(200);
}
`;

/** A lock opened for two seconds when the button is pressed. */
const LOCK_C = `// The button on D2 (to GND, with the pull-up on). D9 switches the lock.
const int LOCK = 9;

void setup() {
  Serial.begin(9600);
  pinMode(2, INPUT_PULLUP);
  pinMode(LOCK, OUTPUT);
  Serial.println("Locked");
}

void loop() {
  if (digitalRead(2) == LOW) {
    Serial.println("Unlocked for 2 seconds");
    digitalWrite(LOCK, HIGH);
    delay(2000);  // not much longer: the coil gets hot
    digitalWrite(LOCK, LOW);
    Serial.println("Locked");
  }
}
`;

/** Adafruit_DRV2605: three effects in a sequence, again and again. */
const DRV2605_C = `#include <Wire.h>
#include <Adafruit_DRV2605.h>

Adafruit_DRV2605 drv;

void setup() {
  Serial.begin(9600);
  if (!drv.begin()) {
    Serial.println("No DRV2605: check SDA, SCL and GND");
    while (true) {}
  }
  drv.selectLibrary(1);
  drv.setMode(DRV2605_MODE_INTTRIG);  // play when told to GO
}

void loop() {
  Serial.println("Click, click, buzz");
  drv.setWaveform(0, 1);   // strong click
  drv.setWaveform(1, 1);
  drv.setWaveform(2, 47);  // buzz
  drv.setWaveform(3, 0);   // end of the sequence
  drv.go();
  delay(1500);
}
`;

/** adafruit_drv2605 on a Pico: effects in turn, with a pause between. */
const DRV2605_PYTHON = `from machine import I2C, Pin
import time
import adafruit_drv2605

# I2C(0): GP4 is SDA, GP5 is SCL. The DRV2605 is at 0x5A.
i2c = I2C(0, sda=Pin(4), scl=Pin(5))
drv = adafruit_drv2605.DRV2605(i2c)

effect = 1
while True:
    print("Effect", effect)
    drv.sequence[0] = adafruit_drv2605.Effect(effect)
    drv.sequence[1] = adafruit_drv2605.Pause(0.2)
    drv.sequence[2] = adafruit_drv2605.Effect(effect)
    drv.play()
    time.sleep(1.5)
    effect = effect + 1 if effect < 20 else 1
`;

/** A thermistor's reading, printed while a heat part warms or cools it. */
const TEMPERATURE_C = `// The thermistor is the top of a divider with 10 k: warmer reads higher.
void setup() {
  Serial.begin(9600);
}

void loop() {
  int reading = analogRead(A0);
  // About 512 at 25 C, and about 11 more for each degree warmer.
  float t = 25.0 + (reading - 512) / 11.0;
  Serial.print("Temperature: ");
  Serial.println(t);
  delay(500);
}
`;

/** A heating pad held near 30 °C: on below it, off above it. */
const HEATER_C = `// The thermistor is the top of a divider with 10 k: warmer reads higher.
// D9 switches the pad through a TIP120.
const int PAD = 9;
const float TARGET = 30.0;

float temperature() {
  // About 512 at 25 C, and about 11 more for each degree warmer.
  int reading = analogRead(A0);
  return 25.0 + (reading - 512) / 11.0;
}

void setup() {
  Serial.begin(9600);
  pinMode(PAD, OUTPUT);
}

void loop() {
  float t = temperature();
  digitalWrite(PAD, t < TARGET ? HIGH : LOW);
  Serial.print(t);
  Serial.println(t < TARGET ? " C  heating" : " C  warm enough");
  delay(500);
}
`;

export const DRIVERS_ACTUATORS: readonly TemplateSpec[] = [
  {
    id: 'usb-serial-ch340',
    topic: 'communication-and-wireless',
    title: 'Serial monitor through a CH340',
    summary:
      'A CH340 USB-serial module joins a board’s TX and RX to the computer, so the Serial monitor shows what it prints. Its USB 5 V powers the board too.',
    run: 'Press **Run** and open the Serial monitor: pick the CH340 and the count goes up twice a second. The lines cross: the board’s TX goes to the module’s RXD. Change the module’s baud rate and the text turns to junk.',
    supply: null,
    parts: [
      {
        ...part('board', 'microcontroller', { GND: '-', '5V': 'usb', D1: 'tx', D0: 'rx' }),
        program: COUNTER_C,
      },
      part('usb', 'ch340-usb-serial', { gnd: '-', '5v': 'usb', rxd: 'tx', txd: 'rx' }),
    ],
  },
  {
    id: 'usb-serial-ft232-pico',
    topic: 'communication-and-wireless',
    title: 'Pico UART through an FT232',
    summary:
      'A Pico-style board’s UART(0) talks through an FT232 module at 3.3 V: type 1 or 0 in the Serial monitor to switch its LED.',
    run: 'Press **Run**, open the Serial monitor and pick the FT232. Type `1` and send it: the board’s LED lights and it answers. Type `0` to turn it off. The module is set to 3.3 V to suit the Pico.',
    supply: null,
    parts: [
      {
        ...part('pico', 'pico-board', { GND: '-', GP0: 'tx', GP1: 'rx' }),
        program: FT232_PYTHON,
        programLanguage: 'python',
      },
      part('usb', 'ft232-usb-serial', { gnd: '-', rxd: 'tx', txd: 'rx' }, { voltage: '3.3V' }),
    ],
  },
  {
    id: 'rs232-max232',
    topic: 'communication-and-wireless',
    title: 'RS-232 with a MAX232',
    summary:
      'A MAX232 turns a board’s 5 V serial into ±8 V RS-232 and back again, with four capacitors for its charge pump. A CH340 shows what arrives.',
    run: 'Press **Run** and open the Serial monitor on the CH340: the message comes through. Select the MAX232 and look at T1OUT: about −8 V at rest, swinging to +8 V for each 0 bit.',
    parts: [
      {
        ...part('board', 'microcontroller', { VIN: '+', GND: '-', '5V': 'logic', D1: 'tx' }),
        program: MAX232_C,
      },
      part('chip', 'max232', {
        '16': 'logic',
        '15': '-',
        '1': 'c1p',
        '3': 'c1n',
        '4': 'c2p',
        '5': 'c2n',
        '2': 'vplus',
        '6': 'vminus',
        '11': 'tx',
        '14': 'line',
        '13': 'line',
        '12': 'back',
      }),
      cap('pump-1', 'c1p', 'c1n', 1e-6),
      cap('pump-2', 'c2p', 'c2n', 1e-6),
      cap('store-plus', 'vplus', 'logic', 1e-6),
      cap('store-minus', '-', 'vminus', 1e-6),
      part('usb', 'ch340-usb-serial', { gnd: '-', rxd: 'back' }),
    ],
  },
  {
    id: 'drv8833-two-motors',
    topic: 'motors-and-movement',
    title: 'Two motors on a DRV8833',
    summary:
      'A DRV8833 drives two DC motors from PWM on its inputs: both forwards, a spin, then coast.',
    run: 'Press **Run**: both motors turn forwards, then one turns back so a robot would spin, then both coast. Select the driver to see each output. EEP must be high, or the chip sleeps.',
    supply: { def: 'wall-adapter-6v' },
    parts: [
      {
        ...part('board', 'microcontroller', {
          VIN: '+',
          GND: '-',
          '5V': 'logic',
          D9: 'in1',
          D10: 'in2',
          D3: 'in3',
          D11: 'in4',
        }),
        program: DRV8833_C,
      },
      part('driver', 'drv8833-driver', {
        in1: 'in1',
        in2: 'in2',
        in3: 'in3',
        in4: 'in4',
        eep: 'logic',
        vcc: '+',
        gnd: '-',
        out1: 'a1',
        out2: 'a2',
        out3: 'b1',
        out4: 'b2',
      }),
      part('left', 'dc-motor', { positive: 'a1', negative: 'a2' }),
      part('right', 'dc-motor', { positive: 'b1', negative: 'b2' }),
    ],
  },
  {
    id: 'l9110s-motor',
    topic: 'motors-and-movement',
    title: 'Motor speed on an L9110S',
    summary:
      'A board runs a DC motor through an L9110S: PWM on one input sets the speed and the other sets the way.',
    run: 'Press **Run**: the motor speeds up in three steps, runs backwards, then stops. Select the driver to see its outputs. When both inputs are the same, the motor stops.',
    supply: { def: 'wall-adapter-6v' },
    parts: [
      {
        ...part('board', 'microcontroller', {
          VIN: '+',
          GND: '-',
          '5V': 'logic',
          D9: 'aia',
          D10: 'aib',
        }),
        program: L9110S_C,
      },
      part('driver', 'l9110s-driver', {
        aia: 'aia',
        aib: 'aib',
        vcc: '+',
        gnd: '-',
        oa1: 'm1',
        oa2: 'm2',
      }),
      part('motor', 'dc-motor', { positive: 'm1', negative: 'm2' }),
    ],
  },
  {
    id: 'bts7960-linear-actuator',
    topic: 'motors-and-movement',
    title: 'Linear actuator on a BTS7960',
    summary:
      'A BTS7960 H-bridge pushes a 12 V linear actuator’s rod out and pulls it back in. The actuator’s own end stops stop it at each end.',
    run: 'Press **Run**: the rod slides out for 6 seconds and stops at the end of its 50 mm stroke, then comes back in. Select the actuator to see where the rod is.',
    supply: { def: 'wall-adapter-12v' },
    parts: [
      {
        ...part('board', 'microcontroller', {
          GND: '-',
          '5V': 'logic',
          D5: 'rpwm',
          D6: 'lpwm',
        }),
        program: BTS7960_C,
      },
      {
        ...part('driver', 'bts7960-driver', {
          rpwm: 'rpwm',
          lpwm: 'lpwm',
          ren: 'logic',
          len: 'logic',
          vcc: 'logic',
          gnd: '-',
          bplus: '+',
          bminus: '-',
          mplus: 'm1',
          mminus: 'm2',
        }),
      },
      part('actuator', 'linear-actuator', { positive: 'm1', negative: 'm2' }, { stroke: '50' }),
    ],
  },
  {
    id: 'stepper-tmc2208',
    topic: 'motors-and-movement',
    title: 'Silent stepper on a TMC2208',
    summary:
      'AccelStepper sends STEP and DIR pulses to a TMC2208, which turns a NEMA 17 a turn each way in 8 microsteps a step.',
    run: 'Press **Run**: the motor’s flag turns one turn one way and one turn back, and the Serial monitor prints where it stopped. Join MS1 to VIO and it takes 2 microsteps a step instead of 8.',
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
        program: TMC2208_C,
      },
      part(
        'driver',
        'tmc2208-driver',
        {
          en: '-',
          step: 'step',
          dir: 'dir',
          vm: '+',
          gnd: '-',
          a1: 'a1',
          a2: 'a2',
          b1: 'b1',
          b2: 'b2',
          vio: 'logic',
          gnd2: '-',
        },
        { currentLimit: 1.2 },
      ),
      part('motor', 'nema17-stepper', { a1: 'a1', a2: 'a2', b1: 'b1', b2: 'b2' }),
    ],
  },
  {
    id: 'esc-brushless',
    topic: 'motors-and-movement',
    title: 'Brushless motor on an ESC',
    summary:
      'An ESC drives a drone motor from a 3-cell battery. The board sends servo pulses with the Servo library, and the ESC’s BEC powers the board.',
    run: 'Press **Run**: the ESC plays its three power-up notes, arms on the stop pulse, then the motor speeds up in steps and stops. Select the motor to see its rpm, and the ESC to see its throttle.',
    supply: { def: 'dc-supply', settings: { voltage: 11.1 } },
    parts: [
      {
        ...part('board', 'microcontroller', { GND: '-', '5V': 'bec', D9: 'signal' }),
        program: ESC_C,
      },
      part('esc', 'esc-30a', {
        gnd: '-',
        bec: 'bec',
        signal: 'signal',
        bplus: '+',
        bminus: '-',
        a: 'pa',
        b: 'pb',
        c: 'pc',
      }),
      part('motor', 'brushless-motor', { a: 'pa', b: 'pb', c: 'pc' }),
    ],
  },
  {
    id: 'esc-brushless-pico',
    topic: 'motors-and-movement',
    title: 'Brushless motor from MicroPython',
    summary:
      'A Pico-style board makes 50 Hz servo pulses with PWM and `duty_ns` to arm an ESC and set its speed. The ESC’s BEC powers the board.',
    run: 'Press **Run**: after its notes the ESC arms, and the motor runs at three speeds, then stops. Select the board to read the Python Program.',
    supply: { def: 'dc-supply', settings: { voltage: 11.1 } },
    parts: [
      {
        ...part('pico', 'pico-board', { GND: '-', GP15: 'signal' }),
        program: ESC_PYTHON,
        programLanguage: 'python',
      },
      part('esc', 'esc-30a', {
        gnd: '-',
        bec: 'bec',
        signal: 'signal',
        bplus: '+',
        bminus: '-',
        a: 'pa',
        b: 'pb',
        c: 'pc',
      }),
      part('motor', 'brushless-motor', { a: 'pa', b: 'pb', c: 'pc' }),
    ],
  },
  {
    id: 'pc-fan-pwm',
    topic: 'motors-and-movement',
    title: 'PC fan speed and tach',
    summary:
      'A knob sets a 4-pin PC fan’s PWM duty, and the board counts its tach pulses to print the real rpm.',
    run: 'Press **Run** and turn the knob: the fan speeds up and slows down, and the Serial monitor prints the duty and the rpm. Even at 0 it keeps turning slowly, as real PC fans do.',
    supply: { def: 'wall-adapter-12v' },
    parts: [
      {
        ...part('board', 'microcontroller', {
          VIN: '+',
          GND: '-',
          '5V': 'logic',
          A0: 'knob',
          D9: 'pwm',
          D2: 'tach',
        }),
        program: FAN_C,
      },
      pot('knob', '-', 'knob', 'logic'),
      part('fan', 'pc-fan-4pin', { gnd: '-', v12: '+', sense: 'tach', pwm: 'pwm' }),
    ],
  },
  {
    id: 'peristaltic-pump-transistor',
    topic: 'motors-and-movement',
    title: 'Pump on a transistor',
    summary:
      'A TIP120 lets a board switch a 12 V peristaltic pump on and off, with a diode across the pump to catch its kick.',
    run: 'Press **Run**: the pump runs for 3 seconds, then rests for 3. Select it to see its flow in mL a minute. Take the diode out and Check: the Diagnosis explains why it matters.',
    supply: { def: 'wall-adapter-12v' },
    parts: [
      {
        ...part('board', 'microcontroller', { VIN: '+', GND: '-', D9: 'drive' }),
        program: PUMP_C,
      },
      res('base-resistor', 'drive', 'base', 1000),
      part('switch', 'darlington-npn', { base: 'base', collector: 'low', emitter: '-' }),
      part('pump', 'peristaltic-pump', { positive: '+', negative: 'low' }),
      diode('flyback', 'low', '+', 'diode-1n4007'),
    ],
  },
  {
    id: 'solenoid-valve-button',
    topic: 'motors-and-movement',
    title: 'Solenoid water valve',
    summary:
      'Hold a button and a board opens a 12 V solenoid valve through a TIP120. A diode across the coil keeps the transistor safe.',
    run: 'Press **Run** and hold the button: the valve’s plunger lifts and the water runs. Let go and it closes. Select the valve to see its coil current, about 0.5 A.',
    supply: { def: 'wall-adapter-12v' },
    parts: [
      {
        ...part('board', 'microcontroller', { VIN: '+', GND: '-', D2: 'press', D9: 'drive' }),
        program: VALVE_C,
      },
      button('button', 'press', '-'),
      res('base-resistor', 'drive', 'base', 1000),
      part('switch', 'darlington-npn', { base: 'base', collector: 'low', emitter: '-' }),
      part('valve', 'solenoid-valve', { '1': '+', '2': 'low' }),
      diode('flyback', 'low', '+', 'diode-1n4007'),
    ],
  },
  {
    id: 'solenoid-lock-button',
    topic: 'motors-and-movement',
    title: 'Solenoid door lock',
    summary:
      'Press a button and a board pulls a 12 V solenoid lock’s bolt in for 2 seconds, through a TIP120 with a diode across the coil.',
    run: 'Press **Run** and press the button: the bolt pulls in, then springs back out after 2 seconds. Select the lock to see its current, about 0.8 A.',
    supply: { def: 'wall-adapter-12v' },
    parts: [
      {
        ...part('board', 'microcontroller', { VIN: '+', GND: '-', D2: 'press', D9: 'drive' }),
        program: LOCK_C,
      },
      button('button', 'press', '-'),
      res('base-resistor', 'drive', 'base', 1000),
      part('switch', 'darlington-npn', { base: 'base', collector: 'low', emitter: '-' }),
      part('lock', 'solenoid-lock', { '1': '+', '2': 'low' }),
      diode('flyback', 'low', '+', 'diode-1n4007'),
    ],
  },
  {
    id: 'haptic-drv2605',
    topic: 'motors-and-movement',
    title: 'Haptic buzz with a DRV2605',
    summary:
      'The Adafruit_DRV2605 library loads three effects into a DRV2605’s sequence over I2C, and it plays them on a vibration motor.',
    run: 'Press **Run**: the motor clicks twice and buzzes, every 1.5 seconds. Select the DRV2605 to see which effect is playing. Swap SDA and SCL and the board prints that it can’t find the chip.',
    parts: [
      {
        ...part('board', 'microcontroller', {
          VIN: '+',
          GND: '-',
          '5V': 'logic',
          A4: 'sda',
          A5: 'scl',
        }),
        program: DRV2605_C,
      },
      part('haptic', 'drv2605-haptic', {
        vin: 'logic',
        gnd: '-',
        scl: 'scl',
        sda: 'sda',
        motorPlus: 'm1',
        motorMinus: 'm2',
      }),
      part('motor', 'vibration-motor', { positive: 'm1', negative: 'm2' }),
    ],
  },
  {
    id: 'haptic-drv2605-pico',
    topic: 'motors-and-movement',
    title: 'Haptic effects in MicroPython',
    summary:
      'MicroPython’s adafruit_drv2605 module plays the DRV2605’s effects one after another on a vibration motor.',
    run: 'Press **Run**: each effect plays twice with a short pause, and the Serial monitor prints its number. Select the board to read the Python Program.',
    supply: null,
    parts: [
      {
        ...part('pico', 'pico-board', {
          GND: '-',
          '3V3': 'logic',
          GP4: 'sda',
          GP5: 'scl',
        }),
        program: DRV2605_PYTHON,
        programLanguage: 'python',
      },
      part('haptic', 'drv2605-haptic', {
        vin: 'logic',
        gnd: '-',
        scl: 'scl',
        sda: 'sda',
        motorPlus: 'm1',
        motorMinus: 'm2',
      }),
      part('motor', 'vibration-motor', { positive: 'm1', negative: 'm2' }),
    ],
  },
  {
    id: 'peltier-cooler',
    topic: 'sensors',
    title: 'Peltier cooler',
    summary:
      'A Peltier module on 12 V cools its marked face, and a thermistor next to it shows the temperature falling.',
    run: 'Press **Run** and watch the Serial monitor: the temperature drops as the module pumps heat away. Swap the module’s wires and that face warms up instead. Move the thermistor further away and it changes less.',
    supply: { def: 'dc-supply', settings: { voltage: 12 } },
    parts: [
      {
        ...part('board', 'microcontroller', { VIN: '+', GND: '-', '5V': 'logic', A0: 'sense' }),
        program: TEMPERATURE_C,
      },
      part('cooler', 'peltier-module', { positive: '+', negative: '-' }),
      part('thermistor', 'thermistor', { '1': 'logic', '2': 'sense' }),
      res('sense-bottom', 'sense', '-', 10000),
    ],
  },
  {
    id: 'heating-pad-thermostat',
    topic: 'sensors',
    title: 'Heating pad thermostat',
    summary:
      'A board keeps a USB heating pad near 30 °C: a thermistor beside the pad reads the warmth, and a TIP120 switches the pad on below it.',
    run: 'Press **Run**: the pad heats until the thermistor reads 30 °C, then switches off and on to hold it. Select the thermistor to see its temperature.',
    supply: { def: 'usb-supply' },
    parts: [
      {
        ...part('board', 'microcontroller', { GND: '-', '5V': 'logic', A0: 'sense', D9: 'drive' }),
        program: HEATER_C,
      },
      part('pad', 'usb-heating-pad', { '1': '+', '2': 'low' }),
      part('thermistor', 'thermistor', { '1': 'logic', '2': 'sense' }),
      res('sense-bottom', 'sense', '-', 10000),
      res('base-resistor', 'drive', 'base', 1000),
      part('switch', 'darlington-npn', { base: 'base', collector: 'low', emitter: '-' }),
    ],
  },
];
