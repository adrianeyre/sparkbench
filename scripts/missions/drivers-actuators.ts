/**
 * Missions: interface chips, big motor drivers and actuators (#278, #288).
 * A bare chip talks to the computer through a USB-serial module and out to
 * RS-232 through a MAX232; a BTS7960 drives a linear actuator beside an ESC's
 * brushless motor; a fan follows the heat of a Peltier module; a plant
 * waterer pumps when the soil is dry; a door lock clicks a DRV2605.
 *
 * The bare chip is an ATmega328P chip (#269) on its internal 8 MHz clock.
 */
import { button, cap, diode, part, res } from '../templates/specs/parts';
import {
  any,
  current,
  exists,
  MINUS,
  not,
  pin,
  PLUS,
  sameNet,
  serialContains,
  type MissionSpec,
} from './types';

/** The bare chip's Program: a count, sent out of its TX. */
const BARE_CHIP_C = `int count = 0;

void setup() {
  Serial.begin(9600);  // the USB-serial module must use the same baud rate
}

void loop() {
  Serial.print("Count: ");
  Serial.println(count);
  count++;
  delay(500);
}
`;

/** A linear actuator on a BTS7960, and a brushless motor on an ESC. */
const BIG_MOTOR_C = `const int RPWM = 5;  // BTS7960: RPWM pushes the rod out
const int LPWM = 6;  // and LPWM pulls it in

void setup() {
  Serial.begin(9600);
  pinMode(RPWM, OUTPUT);
  pinMode(LPWM, OUTPUT);
}

void loop() {
  Serial.println("Rod out");
  digitalWrite(LPWM, LOW);
  analogWrite(RPWM, 255);
  delay(6000);
  Serial.println("Rod in");
  digitalWrite(RPWM, LOW);
  analogWrite(LPWM, 255);
  delay(6000);
}
`;

/** An ESC armed on the stop pulse, then a brushless motor at two speeds. */
const DRONE_MOTOR_C = `#include <Servo.h>

Servo esc;  // the ESC's SIG wire on D9

void setup() {
  Serial.begin(9600);
  esc.attach(9);
  esc.writeMicroseconds(1000);  // stop: this arms the ESC
  delay(1000);
  Serial.println("Armed");
}

void loop() {
  Serial.println("Slow");
  esc.writeMicroseconds(1300);
  delay(2000);
  Serial.println("Faster");
  esc.writeMicroseconds(1500);
  delay(2000);
}
`;

/** The fan's speed from the thermistor's temperature. */
const FAN_BY_TEMPERATURE_C = `// The thermistor is the top of a divider with 10 k: warmer reads higher.
const int FAN = 9;

float temperature() {
  // About 512 at 25 C, and about 11 more for each degree warmer.
  int reading = analogRead(A0);
  return 25.0 + (reading - 512) / 11.0;
}

void setup() {
  Serial.begin(9600);
}

void loop() {
  float t = temperature();
  // 25 C or less: slow. 30 C or more: flat out.
  int duty = constrain(map(t, 25, 30, 0, 255), 0, 255);
  analogWrite(FAN, duty);
  Serial.print(t);
  Serial.print(" C  fan ");
  Serial.println(duty);
  delay(500);
}
`;

/** Pump while the soil is dry. */
const PLANT_WATERER_C = `// The probe is the bottom of a divider with 10 k: wet soil reads low.
const int PUMP = 9;

void setup() {
  Serial.begin(9600);
  pinMode(PUMP, OUTPUT);
}

void loop() {
  int reading = analogRead(A0);
  if (reading > 300) {
    Serial.println("Dry: watering");
    digitalWrite(PUMP, HIGH);
  } else {
    Serial.println("Wet: resting");
    digitalWrite(PUMP, LOW);
  }
  delay(200);
}
`;

/** A click on the DRV2605, then the lock opens for 2 seconds. */
const DOOR_LOCK_C = `#include <Wire.h>
#include <Adafruit_DRV2605.h>

const int BUTTON = 2;  // to GND, with the pull-up on
const int LOCK = 9;    // through 1 k to the TIP120's base
Adafruit_DRV2605 drv;

void setup() {
  Serial.begin(9600);
  pinMode(BUTTON, INPUT_PULLUP);
  pinMode(LOCK, OUTPUT);
  if (drv.begin()) {
    Serial.println("Ready");
  } else {
    Serial.println("No DRV2605");
  }
  drv.selectLibrary(1);
  drv.setMode(DRV2605_MODE_INTTRIG);
}

void loop() {
  if (digitalRead(BUTTON) == LOW) {
    drv.setWaveform(0, 1);  // a strong click
    drv.setWaveform(1, 0);
    drv.go();
    Serial.println("Unlocked");
    digitalWrite(LOCK, HIGH);
    delay(2000);
    digitalWrite(LOCK, LOW);
    Serial.println("Locked");
  }
}
`;

/** Two motors on a DRV8833: both forwards, then a spin. */
const TWO_MOTORS_C = `// Motor A on IN1/IN2, motor B on IN3/IN4.
const int IN1 = 9;
const int IN2 = 10;
const int IN3 = 3;
const int IN4 = 11;

// speed: -255 to 255. One input gets PWM, the other stays low.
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
}

void loop() {
  Serial.println("Both forwards");
  motor(IN1, IN2, 200);
  motor(IN3, IN4, 200);
  delay(500);
  Serial.println("Spin");
  motor(IN1, IN2, 200);
  motor(IN3, IN4, -200);
  delay(500);
}
`;

/** One motor on an L9110S: forwards, then backwards. */
const ONE_MOTOR_C = `// A-IA gets PWM for speed; A-IB picks the way.
const int AIA = 9;
const int AIB = 10;

void setup() {
  Serial.begin(9600);
  pinMode(AIB, OUTPUT);
}

void loop() {
  Serial.println("Forwards");
  digitalWrite(AIB, LOW);
  analogWrite(AIA, 200);  // high for 200 of 255: fast
  delay(500);
  Serial.println("Backwards");
  digitalWrite(AIB, HIGH);
  analogWrite(AIA, 55);  // now the motor runs while A-IA is low
  delay(500);
}
`;

/** A NEMA 17 half a turn each way on a TMC2208, with AccelStepper. */
const QUIET_STEPPER_C = `#include <AccelStepper.h>

// STEP on D3, DIR on D4. MS1 and MS2 low: 8 microsteps, 1600 a turn.
AccelStepper stepper(AccelStepper::DRIVER, 3, 4);

void setup() {
  Serial.begin(9600);
  stepper.setMaxSpeed(3200);
  stepper.setAcceleration(4000);
  stepper.moveTo(800);  // half a turn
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

export const DRIVER_MISSIONS: MissionSpec[] = [
  {
    id: 'talk-to-a-bare-chip',
    topic: 'communication-and-wireless',
    title: 'Talk to a bare chip over USB-serial',
    summary:
      'A chip on its own has no USB. Link its serial Pins to the computer with a USB-serial module, then send its words out as RS-232 with a MAX232.',
    complete:
      'You talked to a bare chip. The USB-serial module turns its 0 V and 5 V serial into USB, so the Serial monitor can show it. The MAX232 turns the same signal into the ±8 V of an old RS-232 port, upside down, so it can travel down a long cable.',
    supply: null,
    parts: [
      {
        ...part('chip', 'atmega328p-chip', {
          '7': 'usb',
          '8': '-',
          '20': 'usb',
          '22': '-',
          '1': 'reset',
          '3': 'tx',
          '2': 'rx',
        }),
        program: BARE_CHIP_C,
      },
      res('chip-pull-up', 'reset', 'usb', 10_000),
      part('usb', 'ch340-usb-serial', { gnd: '-', '5v': 'usb', rxd: 'tx', txd: 'rx' }),
      part('level', 'max232', {
        '16': 'usb',
        '15': '-',
        '1': 'c1p',
        '3': 'c1n',
        '4': 'c2p',
        '5': 'c2n',
        '2': 'vplus',
        '6': 'vminus',
        '11': 'tx',
        '14': 'line',
      }),
      cap('pump-1', 'c1p', 'c1n', 1e-6),
      cap('pump-2', 'c2p', 'c2n', 1e-6),
      cap('store-plus', 'vplus', 'usb', 1e-6),
      cap('store-minus', '-', 'vminus', 1e-6),
    ],
    steps: [
      {
        id: 'add-usb-serial',
        text: 'The chip has a program that counts, but no USB. Add a **USB-serial module**. Cross the lines: its RXD to the chip’s TXD (Pin 3), and its TXD to the chip’s RXD (Pin 2). Its GND goes to the chip’s GND (Pin 8) and its 5V powers the chip. Press **Run** and open the Serial monitor.',
        add: ['usb'],
        check: [
          any('needs-module', [
            exists('needs-module', 'ch340-usb-serial'),
            exists('needs-module', 'ft232-usb-serial'),
          ]),
          any('rxd-not-to-tx', [
            sameNet('rxd-not-to-tx', pin('ch340-usb-serial', 'rxd'), pin('atmega328p-chip', '3')),
            sameNet('rxd-not-to-tx', pin('ft232-usb-serial', 'rxd'), pin('atmega328p-chip', '3')),
          ]),
          any('txd-not-to-rx', [
            sameNet('txd-not-to-rx', pin('ch340-usb-serial', 'txd'), pin('atmega328p-chip', '2')),
            sameNet('txd-not-to-rx', pin('ft232-usb-serial', 'txd'), pin('atmega328p-chip', '2')),
          ]),
          any('module-gnd', [
            sameNet('module-gnd', pin('ch340-usb-serial', 'gnd'), pin('atmega328p-chip', '8')),
            sameNet('module-gnd', pin('ft232-usb-serial', 'gnd'), pin('atmega328p-chip', '8')),
          ]),
          serialContains('no-count', 'Count'),
        ],
        play: [{ run: 1.2 }],
      },
      {
        id: 'add-max232',
        text: 'Old machines talk **RS-232**: about −8 V and +8 V. Add a **MAX232** across the middle of the breadboard. Pin 16 goes to 5V and pin 15 to GND. Join pin 11 (T1IN) to the chip’s TXD (Pin 3). Add its four capacitors and set each to 1 µF, then press **Run**.',
        add: ['level', 'pump-1', 'pump-2', 'store-plus', 'store-minus'],
        check: [
          exists('needs-max232', 'max232'),
          sameNet('t1in-not-to-tx', pin('max232', '11'), pin('atmega328p-chip', '3')),
          sameNet('max232-gnd', pin('max232', '15'), pin('atmega328p-chip', '8')),
          exists('needs-capacitors', 'capacitor', 4),
          sameNet('pump-cap-1', pin('max232', '1'), pin('capacitor', 'positive')),
        ],
        play: [
          { set: ['pump-1', 'capacitance', 1e-6] },
          { set: ['pump-2', 'capacitance', 1e-6] },
          { set: ['store-plus', 'capacitance', 1e-6] },
          { set: ['store-minus', 'capacitance', 1e-6] },
          { run: 0.6 },
        ],
      },
    ],
    hints: {
      'needs-module': 'Drag a USB-serial module (CH340 or FT232) from the **Parts** drawer.',
      'rxd-not-to-tx':
        'The module’s RXD must join the chip’s TXD (Pin 3). TX always goes to RX: the lines cross.',
      'txd-not-to-rx': 'The module’s TXD must join the chip’s RXD (Pin 2).',
      'module-gnd': 'The module’s GND must join the chip’s GND.',
      'no-count':
        'Nothing came through. Check the lines cross, and that the module’s baud rate is 9600, as in the program.',
      'needs-max232':
        'Drag a MAX232 chip from the **Parts** drawer and put it across the middle gap.',
      't1in-not-to-tx': 'Pin 11 of the MAX232 (T1IN) must join the chip’s TXD, Pin 3.',
      'max232-gnd': 'Pin 15 of the MAX232 is its ground: join it to the chip’s GND (Pin 8).',
      'needs-capacitors': 'The MAX232 needs four 1 µF capacitors to make its ±8 V.',
      'pump-cap-1': 'One capacitor’s + leg goes on pin 1 (C1+) and its − leg on pin 3 (C1−).',
    },
    deeper: {
      'why-cross':
        'Each side sends on TX and listens on RX. So one side’s TX must go to the other side’s RX, and back the other way. Joining TX to TX is like two people talking into each other’s mouths.',
      'charge-pump':
        'The MAX232 has only 5 V, but RS-232 wants about ±8 V. Its **charge pump** uses the capacitors like buckets: it fills one from 5 V, then stacks it on top of the supply to double it, and flips another below 0 V.',
      'stand-in':
        'This ATmega328P runs on its own 8 MHz internal clock, so it needs no crystal. An Uno’s chip uses a 16 MHz crystal instead, and an FT232 can reset the chip through DTR to load new programs.',
    },
  },
  {
    id: 'big-motor-bts7960',
    topic: 'motors-and-movement',
    title: 'Big motor with a BTS7960',
    summary:
      'Drive a 12 V linear actuator with a BTS7960, a driver that can take 43 A, pushing its rod out and pulling it back in.',
    complete:
      'Your big motor works. The BTS7960 has two strong half-bridges: RPWM pushes the rod out and LPWM pulls it in, and the actuator’s end stops stop it at each end. The same board could drive a car seat or a wiper motor.',
    supply: { def: 'wall-adapter-12v' },
    parts: [
      {
        ...part('board', 'microcontroller', {
          GND: '-',
          '5V': 'logic',
          D5: 'rpwm',
          D6: 'lpwm',
        }),
        program: BIG_MOTOR_C,
      },
      part('driver', 'bts7960-driver', {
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
      part('actuator', 'linear-actuator', { positive: 'm1', negative: 'm2' }),
    ],
    steps: [
      {
        id: 'add-driver',
        text: 'A linear actuator can draw 3 A, far too much for a small driver. Add a **BTS7960**. RPWM goes to pin 5 and LPWM to pin 6. R_EN, L_EN and VCC go to the board’s 5V. B+ goes to the + rail and B− and GND to the − rail.',
        add: ['driver'],
        check: [
          exists('needs-bts7960', 'bts7960-driver'),
          not('too-small-drv8833', exists('too-small-drv8833', 'drv8833-driver')),
          not('too-small-l9110s', exists('too-small-l9110s', 'l9110s-driver')),
          not('stepper-driver', exists('stepper-driver', 'tmc2208-driver')),
          sameNet('rpwm-not-on-5', pin('bts7960-driver', 'rpwm'), pin('microcontroller', 'D5')),
          sameNet('lpwm-not-on-6', pin('bts7960-driver', 'lpwm'), pin('microcontroller', 'D6')),
          sameNet('no-logic-supply', pin('bts7960-driver', 'vcc'), pin('microcontroller', '5V')),
          sameNet('enable-not-high', pin('bts7960-driver', 'ren'), pin('microcontroller', '5V')),
          sameNet('battery-not-on-plus', pin('bts7960-driver', 'bplus'), PLUS),
          sameNet('battery-not-on-minus', pin('bts7960-driver', 'bminus'), MINUS),
        ],
        play: [{ run: 0.2 }],
      },
      {
        id: 'add-actuator',
        text: 'Add the **linear actuator**: its red wire to M+ and its black wire to M−. Press **Run**. The rod slides out for 6 seconds, then comes back in. Its end stops would stop it at each end.',
        add: ['actuator'],
        check: [
          exists('needs-actuator', 'linear-actuator'),
          sameNet(
            'actuator-red',
            pin('linear-actuator', 'positive'),
            pin('bts7960-driver', 'mplus'),
          ),
          sameNet(
            'actuator-black',
            pin('linear-actuator', 'negative'),
            pin('bts7960-driver', 'mminus'),
          ),
          current(
            'actuator-current',
            'linear-actuator',
            { min: 0.2 },
            { tooLow: 'actuator-still' },
          ),
        ],
        play: [{ run: 2.5 }],
      },
    ],
    hints: {
      'needs-bts7960': 'Drag a BTS7960 driver from the **Parts** drawer.',
      'too-small-drv8833':
        'A DRV8833 gives only about 1.5 A a motor, and 10.8 V at most. Use the BTS7960 here.',
      'too-small-l9110s': 'An L9110S gives only about 800 mA. Use the BTS7960 here.',
      'stepper-driver':
        'A TMC2208 drives stepper motors, not a DC motor like this actuator. Use the BTS7960.',
      'rpwm-not-on-5': 'RPWM must join the board’s pin 5.',
      'lpwm-not-on-6': 'LPWM must join the board’s pin 6.',
      'no-logic-supply': 'The BTS7960’s VCC must join the board’s 5V, or it does nothing.',
      'enable-not-high': 'R_EN and L_EN must join 5V, or both halves stay off.',
      'battery-not-on-plus': 'B+ must reach the + rail, the 12 V supply.',
      'battery-not-on-minus': 'B− must reach the − rail.',
      'needs-actuator': 'Drag a linear actuator from the **Parts** drawer.',
      'actuator-red': 'The actuator’s red (+) wire goes to the BTS7960’s M+.',
      'actuator-black': 'The actuator’s black (−) wire goes to M−.',
      'actuator-current': 'The actuator isn’t doing what it should yet.',
      'actuator-still':
        'The actuator doesn’t move. Check that R_EN and L_EN are on 5V and that B+ has 12 V.',
    },
    deeper: {
      'half-bridges':
        'Each BTS7960 chip is half an H-bridge: it joins its motor wire either to B+ or to B−. With one chip high and the other low, current flows one way through the motor. Swap them and it flows the other way.',
    },
  },
  {
    id: 'fan-speed-by-temperature',
    topic: 'sensors',
    title: 'Fan speed by temperature',
    summary:
      'A thermistor reads the hot face of a Peltier module, and a board speeds up a 4-pin PC fan as it gets warmer.',
    complete:
      'Your fan follows the heat. The board reads the thermistor, works out the temperature, and maps 25 °C to 30 °C onto a PWM duty for the fan’s blue wire. Computers cool their chips just like this.',
    supply: { def: 'wall-adapter-12v' },
    parts: [
      {
        ...part('board', 'microcontroller', {
          VIN: '+',
          GND: '-',
          '5V': 'logic',
          A0: 'sense',
          D9: 'pwm',
        }),
        program: FAN_BY_TEMPERATURE_C,
      },
      part('thermistor', 'thermistor', { '1': 'logic', '2': 'sense' }),
      res('sense-bottom', 'sense', '-', 10000),
      part('fan', 'pc-fan-4pin', { gnd: '-', v12: '+', pwm: 'pwm' }),
      // Wired back to front, so the face near the thermistor is the hot one.
      part('peltier', 'peltier-module', { positive: '-', negative: '+' }),
    ],
    steps: [
      {
        id: 'add-thermistor',
        text: 'The 10 kΩ resistor from pin A0 to the − rail is the bottom of a divider. Add a **thermistor** from the board’s 5V to pin A0 as its top. Press **Run**: the Serial monitor prints the temperature, about 25 °C.',
        add: ['thermistor'],
        check: [
          exists('needs-thermistor', 'thermistor'),
          any('thermistor-not-on-a0', [
            sameNet('thermistor-not-on-a0', pin('thermistor', '2'), pin('microcontroller', 'A0')),
            sameNet('thermistor-not-on-a0', pin('thermistor', '1'), pin('microcontroller', 'A0')),
          ]),
          serialContains('no-temperature', ' C  fan'),
        ],
        play: [{ run: 1 }],
      },
      {
        id: 'add-fan',
        text: 'Add the **PC fan**. Its +12V goes to the + rail, its GND to the − rail and its blue PWM wire to pin 9. Press **Run**: at room temperature it turns slowly.',
        add: ['fan'],
        check: [
          exists('needs-fan', 'pc-fan-4pin'),
          sameNet('fan-pwm', pin('pc-fan-4pin', 'pwm'), pin('microcontroller', 'D9')),
          sameNet('fan-power', pin('pc-fan-4pin', 'v12'), PLUS),
          sameNet('fan-ground', pin('pc-fan-4pin', 'gnd'), MINUS),
        ],
        play: [{ run: 1 }],
      },
      {
        id: 'add-heat',
        text: 'Now some heat. Add a **Peltier module** right beside the thermistor, its red wire to the − rail and its black wire to the + rail, so its near face gets hot. Press **Run** and watch the Serial monitor: as it warms, the fan speeds up.',
        add: ['peltier'],
        check: [
          any('needs-heat', [
            exists('needs-heat', 'peltier-module'),
            exists('needs-heat', 'usb-heating-pad'),
          ]),
          serialContains('fan-not-faster', 'fan 255'),
        ],
        play: [{ run: 20 }],
      },
    ],
    hints: {
      'needs-thermistor': 'Drag a thermistor from the **Parts** drawer.',
      'thermistor-not-on-a0':
        'One leg of the thermistor must join pin A0, the other the board’s 5V.',
      'no-temperature':
        'The board prints nothing useful yet. Check the thermistor joins the board’s 5V and pin A0.',
      'needs-fan': 'Drag a 4-pin PC fan from the **Parts** drawer.',
      'fan-pwm': 'The fan’s PWM wire must join pin 9.',
      'fan-power': 'The fan’s +12V wire must reach the + rail.',
      'fan-ground': 'The fan’s GND must reach the − rail, so it shares the board’s ground.',
      'needs-heat':
        'Drag a Peltier module from the **Parts** drawer and put it near the thermistor.',
      'fan-not-faster':
        'The fan never reached full speed. Move the Peltier module closer to the thermistor, and check its red wire is on the − rail so its near face gets hot.',
    },
    deeper: {
      'peltier-faces':
        'A Peltier module pumps heat from one face to the other. With current one way, the marked face gets cold. Swap the wires and the same face gets hot. Its hot face always needs a fan, or the heat builds up.',
      'tach-wire':
        'A PC fan’s green wire pulses twice a turn. Count the pulses and the board can check the fan really turns, not just that it asked it to.',
    },
  },
  {
    id: 'automatic-plant-waterer',
    topic: 'sensors',
    title: 'Automatic plant waterer',
    summary:
      'A soil probe tells a board when a plant is dry, and the board switches on a 12 V pump through a TIP120 until the soil is wet again.',
    complete:
      'Your plant waters itself. The probe and the 10 kΩ resistor make a divider: dry soil reads high, so the board switches the pump on. The diode across the pump catches its kick each time it stops, so the transistor lives a long life.',
    supply: { def: 'wall-adapter-12v' },
    parts: [
      {
        ...part('board', 'microcontroller', {
          VIN: '+',
          GND: '-',
          '5V': 'logic',
          A0: 'soil',
          D9: 'drive',
        }),
        program: PLANT_WATERER_C,
      },
      res('soil-top', 'logic', 'soil', 10000),
      part('probe', 'soil-moisture-sensor', { '1': 'soil', '2': '-' }),
      res('base-resistor', 'drive', 'base', 1000),
      part('switch', 'darlington-npn', { base: 'base', collector: 'low', emitter: '-' }),
      part('pump', 'peristaltic-pump', { positive: '+', negative: 'low' }),
      diode('flyback', 'low', '+', 'diode-1n4007'),
    ],
    steps: [
      {
        id: 'add-probe',
        text: 'Add the **soil moisture probe** from pin A0 to the − rail. Press **Run**: the soil is dry, so the board prints that it is watering.',
        add: ['probe'],
        check: [
          exists('needs-probe', 'soil-moisture-sensor'),
          any('probe-not-on-a0', [
            sameNet(
              'probe-not-on-a0',
              pin('soil-moisture-sensor', '1'),
              pin('microcontroller', 'A0'),
            ),
            sameNet(
              'probe-not-on-a0',
              pin('soil-moisture-sensor', '2'),
              pin('microcontroller', 'A0'),
            ),
          ]),
          serialContains('not-dry', 'Dry'),
        ],
        play: [{ run: 0.5 }],
      },
      {
        id: 'add-pump',
        text: 'A pin can’t power a pump. Add a **TIP120** with its base to the 1 kΩ resistor and its emitter to the − rail. Add the **peristaltic pump** from the + rail to the TIP120’s collector. Press **Run**: the pump runs.',
        add: ['switch', 'pump'],
        check: [
          exists('needs-transistor', 'darlington-npn'),
          any('needs-pump', [
            exists('needs-pump', 'peristaltic-pump'),
            exists('needs-pump', 'solenoid-valve'),
          ]),
          sameNet('pump-to-plus', pin('peristaltic-pump', 'positive'), PLUS),
          sameNet(
            'pump-to-collector',
            pin('peristaltic-pump', 'negative'),
            pin('darlington-npn', 'collector'),
          ),
          current('pump-current', 'peristaltic-pump', { min: 0.05 }, { tooLow: 'pump-off' }),
        ],
        play: [{ run: 0.6 }],
      },
      {
        id: 'add-flyback',
        text: 'The pump’s motor is a coil. When it stops, it kicks back a big spike. Add a **1N4007 diode** across the pump, its stripe to the + rail. Press **Run**, then select the probe and raise **Moisture** to 80 %: the pump stops.',
        add: ['flyback'],
        check: [
          sameNet(
            'diode-not-on-pump',
            pin('diode-1n4007', 'anode'),
            pin('peristaltic-pump', 'negative'),
          ),
          sameNet('diode-not-to-plus', pin('diode-1n4007', 'cathode'), PLUS),
          current('pump-still-on', 'peristaltic-pump', { max: 0.01 }),
        ],
        play: [{ run: 0.3 }, { stimulus: ['probe', 'moisture', 80] }, { run: 0.6 }],
      },
    ],
    hints: {
      'needs-probe': 'Drag a soil moisture probe from the **Parts** drawer.',
      'probe-not-on-a0': 'One leg of the probe must join pin A0, the other the − rail.',
      'not-dry':
        'The board doesn’t think the soil is dry. Check the probe goes from A0 to the − rail.',
      'needs-transistor': 'Drag a TIP120 Darlington transistor from the **Parts** drawer.',
      'needs-pump': 'Drag a peristaltic pump from the **Parts** drawer.',
      'pump-to-plus': 'The pump’s + wire must reach the + rail, the 12 V supply.',
      'pump-to-collector': 'The pump’s − wire must join the TIP120’s collector (C).',
      'pump-current': 'The pump isn’t doing what it should yet.',
      'pump-off':
        'The pump doesn’t run. Check the TIP120: base (B) to the 1 kΩ resistor, emitter (E) to the − rail.',
      'diode-not-on-pump': 'The diode’s plain end must join the pump’s − wire, at the collector.',
      'diode-not-to-plus': 'The diode’s striped end must reach the + rail.',
      'pump-still-on':
        'The pump still runs. Water the plant: select the probe and raise **Moisture** while the Circuit runs.',
    },
    deeper: {
      'flyback-diode':
        'A coil fights any change in its current. Switch it off and its voltage leaps far above the supply to keep the current going. The diode gives that current a path round the coil, so the spike never reaches the transistor.',
      'valve-or-pump':
        'A pump pushes water up from a tank. A solenoid valve instead lets water through from a tap that already has pressure. Both are coils, and both need the diode.',
    },
  },
  {
    id: 'haptic-door-lock',
    topic: 'motors-and-movement',
    title: 'Click to unlock',
    summary:
      'A button opens a 12 V solenoid lock for 2 seconds, and a DRV2605 gives a crisp haptic click so you feel it work.',
    complete:
      'Your lock clicks and opens. The DRV2605 played effect 1, a strong click, on the vibration motor, while the TIP120 pulled the lock’s bolt in. The diode across the lock catches the coil’s kick when the bolt springs back.',
    supply: { def: 'wall-adapter-12v' },
    parts: [
      {
        ...part('board', 'microcontroller', {
          VIN: '+',
          GND: '-',
          '5V': 'logic',
          A4: 'sda',
          A5: 'scl',
          D2: 'press',
          D9: 'drive',
        }),
        program: DOOR_LOCK_C,
      },
      {
        ...part('haptic', 'drv2605-haptic', {
          vin: 'logic',
          gnd: '-',
          sda: 'sda',
          scl: 'scl',
          motorPlus: 'm1',
          motorMinus: 'm2',
        }),
        rotations: [0],
      },
      part('buzz', 'vibration-motor', { positive: 'm1', negative: 'm2' }),
      button('button', 'press', '-'),
      res('base-resistor', 'drive', 'base', 1000),
      part('switch', 'darlington-npn', { base: 'base', collector: 'low', emitter: '-' }),
      { ...part('lock', 'solenoid-lock', { '1': '+', '2': 'low' }), rotations: [180] },
      diode('flyback', 'low', '+', 'diode-1n4007'),
    ],
    steps: [
      {
        id: 'add-haptic',
        text: 'Add the **DRV2605** haptic driver. VIN goes to the board’s 5V and GND to the − rail. SDA goes to A4 and SCL to A5. Put the **vibration motor** on M+ and M−. Press **Run**: the board prints Ready when it finds the chip.',
        add: ['haptic', 'buzz'],
        check: [
          exists('needs-drv2605', 'drv2605-haptic'),
          sameNet('sda-not-a4', pin('drv2605-haptic', 'sda'), pin('microcontroller', 'A4')),
          sameNet('scl-not-a5', pin('drv2605-haptic', 'scl'), pin('microcontroller', 'A5')),
          sameNet('haptic-gnd', pin('drv2605-haptic', 'gnd'), MINUS),
          serialContains('not-found', 'Ready'),
        ],
        play: [{ run: 0.3 }],
      },
      {
        id: 'add-lock',
        text: 'Add the **solenoid lock** from the + rail to the TIP120’s collector, and a **1N4007 diode** across it, its stripe to the + rail. Press **Run** and press the button: you feel a click and the bolt pulls in for 2 seconds.',
        add: ['lock', 'flyback'],
        check: [
          exists('needs-lock', 'solenoid-lock'),
          sameNet('lock-to-plus', pin('solenoid-lock', '1'), PLUS),
          sameNet(
            'lock-to-collector',
            pin('solenoid-lock', '2'),
            pin('darlington-npn', 'collector'),
          ),
          sameNet('lock-diode', pin('diode-1n4007', 'anode'), pin('solenoid-lock', '2')),
          current('lock-current', 'solenoid-lock', { min: 0.4 }, { tooLow: 'lock-off' }),
        ],
        play: [{ run: 0.3 }, { stimulus: ['button', 'pressed', true] }, { run: 0.5 }],
      },
    ],
    hints: {
      'needs-drv2605': 'Drag a DRV2605 haptic driver from the **Parts** drawer.',
      'sda-not-a4': 'The DRV2605’s SDA must join A4, the board’s I2C data Pin.',
      'scl-not-a5': 'The DRV2605’s SCL must join A5, the board’s I2C clock Pin.',
      'haptic-gnd': 'The DRV2605’s GND must reach the − rail, the board’s ground.',
      'not-found':
        'The board can’t find the DRV2605. Check SDA and SCL aren’t swapped, and that VIN has 5 V.',
      'needs-lock': 'Drag a solenoid lock from the **Parts** drawer.',
      'lock-to-plus': 'One of the lock’s wires must reach the + rail.',
      'lock-to-collector': 'The lock’s other wire must join the TIP120’s collector (C).',
      'lock-diode':
        'The diode’s plain end goes on the lock’s wire at the collector, its stripe on the + rail.',
      'lock-current': 'The lock isn’t doing what it should yet.',
      'lock-off': 'The bolt doesn’t move. Press the button while the Circuit runs.',
    },
    deeper: {
      haptics:
        'Phones use haptics so you can feel a tap without looking. The DRV2605 knows 123 effects, from sharp clicks to slow ramps, so you only pick a number and say go.',
      'short-bursts':
        'A solenoid lock draws about 0.8 A and turns it all into heat. Keep it on for a few seconds at most, and let the spring hold the bolt the rest of the time.',
    },
  },
  {
    id: 'spin-a-drone-motor',
    topic: 'motors-and-movement',
    title: 'Spin a drone motor',
    summary:
      'A brushless drone motor needs an ESC. Send it servo pulses from a board: a stop pulse arms it, then longer pulses spin the motor faster.',
    complete:
      'Your drone motor spins. The ESC turned the board’s servo pulses into the three-phase power a brushless motor needs, switching its three wires in turn as the bell goes round. Its BEC could even power the board from the same battery.',
    supply: { def: 'dc-supply', settings: { voltage: 11.1 } },
    parts: [
      {
        ...part('board', 'microcontroller', { VIN: '+', GND: '-', D9: 'signal' }),
        program: DRONE_MOTOR_C,
      },
      part('esc', 'esc-30a', {
        gnd: '-',
        signal: 'signal',
        bplus: '+',
        bminus: '-',
        a: 'pa',
        b: 'pb',
        c: 'pc',
      }),
      part('motor', 'brushless-motor', { a: 'pa', b: 'pb', c: 'pc' }),
    ],
    steps: [
      {
        id: 'add-esc',
        text: 'Add an **ESC**: BAT+ to the + rail, BAT− and GND to the − rail, and SIG to pin 9. Press **Run**: the ESC beeps three notes, then arms when it sees the stop pulse.',
        add: ['esc'],
        check: [
          exists('needs-esc', 'esc-30a'),
          sameNet('esc-signal', pin('esc-30a', 'signal'), pin('microcontroller', 'D9')),
          sameNet('esc-battery', pin('esc-30a', 'bplus'), PLUS),
          sameNet('esc-ground', pin('esc-30a', 'gnd'), MINUS),
        ],
        play: [{ run: 0.5 }],
      },
      {
        id: 'add-brushless',
        text: 'Add the **brushless motor** on the ESC’s A, B and C wires. Press **Run**: after the ESC arms, the motor spins up slowly, then faster.',
        add: ['motor'],
        check: [
          exists('needs-brushless', 'brushless-motor'),
          sameNet('motor-a', pin('brushless-motor', 'a'), pin('esc-30a', 'a')),
          current('motor-current', 'brushless-motor', { min: 0.05 }, { tooLow: 'motor-still' }),
        ],
        play: [{ run: 2 }],
      },
    ],
    hints: {
      'needs-esc': 'Drag an ESC from the **Parts** drawer.',
      'needs-brushless': 'Drag a brushless motor from the **Parts** drawer.',
      'esc-signal':
        'The ESC’s SIG wire must join the board’s pin 9, where the Servo pulses come out.',
      'esc-battery': 'The ESC’s BAT+ must reach the + rail.',
      'esc-ground': 'The ESC’s GND must reach the − rail, the board’s ground.',
      'motor-a': 'Join the motor’s A, B and C wires to the ESC’s A, B and C.',
      'motor-current': 'The brushless motor isn’t doing what it should yet.',
      'motor-still':
        'The motor doesn’t spin. The ESC only arms after it sees a stop pulse: check SIG is on pin 9.',
    },
    deeper: {
      arming:
        'An ESC won’t start until it sees the stop signal. If it ran at whatever it saw first, a propeller could start spinning at full speed the moment you plug in the battery.',
      kv: 'This motor is 1000 KV: it turns about 1,000 rpm for every volt. On an 11.1 V battery it could spin about 11,000 rpm with nothing on it. A propeller slows it down and makes it draw far more current.',
    },
  },
  {
    id: 'two-motors-drv8833',
    topic: 'motors-and-movement',
    title: 'Two motors on a DRV8833',
    summary:
      'A small robot needs two motors that each turn both ways. A DRV8833 drives two DC motors from four board Pins.',
    complete:
      'Both motors run. The DRV8833 holds two H-bridges, one for each motor. PWM on one input sets a motor’s speed, and which input gets it sets the way. Turn one motor back and a robot spins on the spot.',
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
        program: TWO_MOTORS_C,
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
    steps: [
      {
        id: 'add-drv8833',
        text: 'Add a **DRV8833** driver. IN1 goes to pin 9, IN2 to pin 10, IN3 to pin 3 and IN4 to pin 11. VCC goes to the + rail and GND to the − rail. Join EEP to the board’s 5V, or the chip sleeps. Press **Run**.',
        add: ['driver'],
        check: [
          exists('needs-drv8833', 'drv8833-driver'),
          sameNet('in1-not-on-9', pin('drv8833-driver', 'in1'), pin('microcontroller', 'D9')),
          sameNet('in2-not-on-10', pin('drv8833-driver', 'in2'), pin('microcontroller', 'D10')),
          sameNet('in3-not-on-3', pin('drv8833-driver', 'in3'), pin('microcontroller', 'D3')),
          sameNet('in4-not-on-11', pin('drv8833-driver', 'in4'), pin('microcontroller', 'D11')),
          sameNet('drv8833-asleep', pin('drv8833-driver', 'eep'), pin('microcontroller', '5V')),
          sameNet('drv8833-power', pin('drv8833-driver', 'vcc'), PLUS),
          sameNet('drv8833-ground', pin('drv8833-driver', 'gnd'), MINUS),
        ],
        play: [{ run: 0.2 }],
      },
      {
        id: 'add-motors',
        text: 'Add two **DC motors**. Put one on OUT1 and OUT2, and the other on OUT3 and OUT4. Press **Run**: both turn forwards, then one turns back, as a robot does to spin.',
        add: ['left', 'right'],
        check: [
          exists('needs-motors', 'dc-motor', 2),
          sameNet('motor-a', pin('dc-motor', 'positive'), pin('drv8833-driver', 'out1')),
          sameNet('motor-b', pin('dc-motor', 'positive'), pin('drv8833-driver', 'out3')),
          current('motor-current', 'dc-motor', { min: 0.02 }, { tooLow: 'motors-still' }),
          serialContains('no-spin', 'Spin'),
        ],
        play: [{ run: 1 }],
      },
    ],
    hints: {
      'needs-drv8833': 'Drag a DRV8833 driver from the **Parts** drawer.',
      'in1-not-on-9': 'IN1 must join the board’s pin 9.',
      'in2-not-on-10': 'IN2 must join the board’s pin 10.',
      'in3-not-on-3': 'IN3 must join the board’s pin 3.',
      'in4-not-on-11': 'IN4 must join the board’s pin 11.',
      'drv8833-asleep': 'EEP must join the board’s 5V. When EEP is low, the chip sleeps.',
      'drv8833-power': 'The DRV8833’s VCC must reach the + rail, the motors’ supply.',
      'drv8833-ground': 'The DRV8833’s GND must reach the − rail, the board’s ground.',
      'needs-motors': 'Drag two DC motors from the **Parts** drawer.',
      'motor-a': 'Put one motor’s legs on OUT1 and OUT2.',
      'motor-b': 'Put the other motor’s legs on OUT3 and OUT4.',
      'motor-current': 'The motors aren’t doing what they should yet.',
      'motors-still': 'The motors don’t turn. Check EEP is on 5V and VCC is on the + rail.',
      'no-spin': 'The board never got to the spin. Let the Circuit run for a second.',
    },
    deeper: {
      'two-bridges':
        'An H-bridge has four switches round a motor. Close one pair and current flows one way; close the other pair and it flows back. The DRV8833 has two H-bridges, so one chip can drive both wheels of a robot.',
      'small-motors':
        'The DRV8833 gives each motor up to about 1.5 A, from 2.7 V to 10.8 V. That suits small robot motors. A bigger motor needs a bigger driver, such as a BTS7960.',
    },
  },
  {
    id: 'one-motor-l9110s',
    topic: 'motors-and-movement',
    title: 'Forwards and back on an L9110S',
    summary:
      'An L9110S is a cheap little driver for small motors. Use it to run a DC motor forwards, then backwards.',
    complete:
      'Your motor runs both ways. When A-IA and A-IB are the same, the motor stops. When one is high and the other low, it turns, and swapping them swaps the way. PWM on A-IA sets how fast.',
    supply: { def: 'wall-adapter-6v' },
    parts: [
      {
        ...part('board', 'microcontroller', {
          VIN: '+',
          GND: '-',
          D9: 'aia',
          D10: 'aib',
        }),
        program: ONE_MOTOR_C,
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
    steps: [
      {
        id: 'add-l9110s',
        text: 'Add an **L9110S** driver. A-IA goes to pin 9 and A-IB to pin 10. VCC goes to the + rail and GND to the − rail. Press **Run**.',
        add: ['driver'],
        check: [
          exists('needs-l9110s', 'l9110s-driver'),
          sameNet('aia-not-on-9', pin('l9110s-driver', 'aia'), pin('microcontroller', 'D9')),
          sameNet('aib-not-on-10', pin('l9110s-driver', 'aib'), pin('microcontroller', 'D10')),
          sameNet('l9110s-power', pin('l9110s-driver', 'vcc'), PLUS),
          sameNet('l9110s-ground', pin('l9110s-driver', 'gnd'), MINUS),
        ],
        play: [{ run: 0.2 }],
      },
      {
        id: 'add-motor',
        text: 'Add a **DC motor** on the driver’s A1 and A2. Press **Run**: the motor turns forwards, then backwards.',
        add: ['motor'],
        check: [
          exists('needs-motor', 'dc-motor'),
          sameNet('motor-not-on-a1', pin('dc-motor', 'positive'), pin('l9110s-driver', 'oa1')),
          sameNet('motor-not-on-a2', pin('dc-motor', 'negative'), pin('l9110s-driver', 'oa2')),
          current('motor-current', 'dc-motor', { min: 0.02 }, { tooLow: 'motor-still' }),
          serialContains('no-backwards', 'Backwards'),
        ],
        play: [{ run: 1 }],
      },
    ],
    hints: {
      'needs-l9110s': 'Drag an L9110S driver from the **Parts** drawer.',
      'aia-not-on-9': 'A-IA must join the board’s pin 9.',
      'aib-not-on-10': 'A-IB must join the board’s pin 10.',
      'l9110s-power': 'The L9110S’s VCC must reach the + rail.',
      'l9110s-ground': 'The L9110S’s GND must reach the − rail, the board’s ground.',
      'needs-motor': 'Drag a DC motor from the **Parts** drawer.',
      'motor-not-on-a1': 'One of the motor’s legs must join the driver’s A1.',
      'motor-not-on-a2': 'The motor’s other leg must join the driver’s A2.',
      'motor-current': 'The motor isn’t doing what it should yet.',
      'motor-still': 'The motor doesn’t turn. Check VCC is on the + rail and GND on the − rail.',
      'no-backwards': 'The board never got to backwards. Let the Circuit run for a second.',
    },
    deeper: {
      'upside-down-pwm':
        'Going backwards, A-IB is high, so the motor turns while A-IA is low. That is why the program writes 55 and not 200: the motor is on for 200 parts in 255, just as before.',
      'how-big':
        'The L9110S gives each motor about 800 mA. It has a second channel, B, for a second motor. For more current, use a DRV8833 or a BTS7960.',
    },
  },
  {
    id: 'quiet-stepper-tmc2208',
    topic: 'motors-and-movement',
    title: 'Quiet stepper with a TMC2208',
    summary:
      'A 3D printer’s steppers can whine. A TMC2208 drives them almost silently. Send it STEP and DIR pulses to turn a NEMA 17 half a turn each way.',
    complete:
      'Your stepper turns, quietly. Each pulse on STEP moves the motor one microstep, and DIR picks the way. The TMC2208 shapes the current in its coils smoothly, so the motor hums far less than with an older driver.',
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
        program: QUIET_STEPPER_C,
      },
      part('driver', 'tmc2208-driver', {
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
      }),
      part('motor', 'nema17-stepper', { a1: 'a1', a2: 'a2', b1: 'b1', b2: 'b2' }),
    ],
    steps: [
      {
        id: 'add-tmc2208',
        text: 'Add a **TMC2208** driver. STEP goes to pin 3 and DIR to pin 4. VIO goes to the board’s 5V, and VM to the + rail for the motor’s 12 V. Join both GND pins and EN to the − rail: EN low turns the driver on. Press **Run**.',
        add: ['driver'],
        check: [
          exists('needs-tmc2208', 'tmc2208-driver'),
          sameNet('step-not-on-3', pin('tmc2208-driver', 'step'), pin('microcontroller', 'D3')),
          sameNet('dir-not-on-4', pin('tmc2208-driver', 'dir'), pin('microcontroller', 'D4')),
          sameNet('no-logic-supply', pin('tmc2208-driver', 'vio'), pin('microcontroller', '5V')),
          sameNet('no-motor-supply', pin('tmc2208-driver', 'vm'), PLUS),
          sameNet('tmc2208-ground', pin('tmc2208-driver', 'gnd'), MINUS),
          sameNet('not-enabled', pin('tmc2208-driver', 'en'), MINUS),
        ],
        play: [{ run: 0.2 }],
      },
      {
        id: 'add-stepper',
        text: 'Add the **NEMA 17 stepper**. Its four wires go to A1, A2, B1 and B2. Press **Run**: the motor turns half a turn, then back, and the Serial monitor prints where it stopped.',
        add: ['motor'],
        check: [
          exists('needs-stepper', 'nema17-stepper'),
          sameNet('coil-a', pin('nema17-stepper', 'a1'), pin('tmc2208-driver', 'a1')),
          sameNet('coil-b', pin('nema17-stepper', 'b1'), pin('tmc2208-driver', 'b1')),
          serialContains('never-arrived', 'At 800'),
        ],
        play: [{ run: 1 }],
      },
    ],
    hints: {
      'needs-tmc2208': 'Drag a TMC2208 driver from the **Parts** drawer.',
      'step-not-on-3': 'STEP must join the board’s pin 3.',
      'dir-not-on-4': 'DIR must join the board’s pin 4.',
      'no-logic-supply': 'VIO must join the board’s 5V. It powers the driver’s logic.',
      'no-motor-supply': 'VM must reach the + rail, the motor’s 12 V.',
      'tmc2208-ground': 'The TMC2208’s GND pins must reach the − rail.',
      'not-enabled': 'EN must reach the − rail. When EN is high, the driver is off.',
      'needs-stepper': 'Drag a NEMA 17 stepper motor from the **Parts** drawer.',
      'coil-a': 'One coil’s two wires go to A1 and A2.',
      'coil-b': 'The other coil’s two wires go to B1 and B2.',
      'never-arrived':
        'The motor never got there. Check each coil’s pair of wires sits on A1 and A2, or on B1 and B2.',
    },
    deeper: {
      microsteps:
        'A NEMA 17 takes 200 full steps a turn. With MS1 and MS2 low, the TMC2208 splits each step into 8 microsteps, so 1600 pulses make a turn and 800 make half.',
      'why-quiet':
        'An older driver such as the A4988 pushes its coil current in sharp jumps, and the motor sings. The TMC2208 smooths the current into a gentle wave. That is why quiet 3D printers use it.',
    },
  },
];
