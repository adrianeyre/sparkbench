/** Backfill Missions: #298 Motors and movement (ADR-0099). */
import { button, diode, part, res, toggle } from '../../templates/specs/parts';
import {
  current,
  exists,
  fam,
  MINUS,
  noShort,
  parallel,
  pin,
  PLUS,
  sameNet,
  serialContains,
  netVoltage,
  type MissionSpec,
} from '../types';

const STEP_STICK = fam('step-stick-drivers');
const H_BRIDGE = fam('h-bridge-chips');
const DC_MOTOR = fam('dc-motors');
const SERVO = fam('servos');
const SOLENOID = fam('solenoids');
const DARLINGTON_ARRAY = fam('darlington-arrays');

const SHORT = 'The + and − sides are joined directly. Remove the Wire that joins them.';

/** A turn one way, then half a turn back, with the Stepper library. */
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

/** AccelStepper on a step-stick driver: speeds up, cruises and slows down to each target. */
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

/** A steady stream of STEP pulses: with M0 high each turn is 400 half steps. */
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
  // Channel 0: the servo goes to 0, then 180. Channel 1: the wheel turns, then stops.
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

/** A hobby servo sweeps from one end to the other and back, once a second. */
const SERVO_SWEEP_C = `#include <Servo.h>

Servo arm;

void setup() {
  Serial.begin(9600);
  arm.attach(9);
}

void loop() {
  Serial.println("To 0 degrees");
  arm.write(0);
  delay(1000);
  Serial.println("To 180 degrees");
  arm.write(180);
  delay(1000);
}
`;

export const MOTORS: MissionSpec[] = [
  {
    id: 'step-a-geared-stepper',
    topic: 'motors-and-movement',
    title: 'Step a geared stepper',
    summary:
      'A little 28BYJ-48 stepper needs more current than a board Pin gives. A ULN2003 driver board steps it for you.',
    complete:
      'Your stepper turns one full turn, then half a turn back. The board sends four Pins in a pattern. The ULN2003 driver boosts each one, so the motor’s coils get enough current. The four LEDs on the driver light in turn as the motor steps. Gears inside the motor turn 2048 steps into one turn of the shaft.',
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
    steps: [
      {
        id: 'add-driver',
        text: 'Add a **ULN2003 driver** board. Its IN1 to IN4 Pins go to the board’s pins 8, 9, 10 and 11. Its VCC Pin goes by the red wire and its GND Pin by the black wire.',
        add: ['driver'],
        check: [
          exists('needs-driver', 'uln2003-driver'),
          noShort(),
          sameNet('in1-not-on-pin', pin('uln2003-driver', 'in1'), pin('microcontroller', 'D8')),
          sameNet('in4-not-on-pin', pin('uln2003-driver', 'in4'), pin('microcontroller', 'D11')),
          sameNet('vcc-not-to-plus', pin('uln2003-driver', 'vcc'), PLUS),
          sameNet('gnd-not-to-minus', pin('uln2003-driver', 'gnd'), MINUS),
        ],
      },
      {
        id: 'add-motor',
        text: 'Add a **28BYJ-48 stepper**. Its four coil wires go to the driver’s four output Pins, blue, pink, yellow and orange. Its red wire goes to the + rail. Press **Run**: the motor turns one turn, then half a turn back.',
        add: ['motor'],
        check: [
          exists('needs-motor', 'stepper-28byj48'),
          sameNet('red-not-to-plus', pin('stepper-28byj48', 'red'), PLUS),
          sameNet(
            'blue-not-on-driver',
            pin('stepper-28byj48', 'blue'),
            pin('uln2003-driver', 'out4'),
          ),
          sameNet(
            'orange-not-on-driver',
            pin('stepper-28byj48', 'orange'),
            pin('uln2003-driver', 'out1'),
          ),
          serialContains('program-silent', 'One turn forwards'),
        ],
        play: [{ run: 1 }],
      },
    ],
    hints: {
      'needs-driver': 'Drag a **ULN2003 driver** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'in1-not-on-pin': 'The driver’s IN1 must share a column with the board’s pin 8.',
      'in4-not-on-pin': 'The driver’s IN4 must share a column with the board’s pin 11.',
      'vcc-not-to-plus': 'The driver’s VCC must share a column with the red wire.',
      'gnd-not-to-minus': 'The driver’s GND must share a column with the black wire.',
      'needs-motor': 'Drag a **28BYJ-48 stepper** from the **Parts** drawer.',
      'red-not-to-plus': 'The motor’s red wire must join the + rail.',
      'blue-not-on-driver': 'The motor’s blue wire must share a column with the driver’s OUT4.',
      'orange-not-on-driver': 'The motor’s orange wire must share a column with the driver’s OUT1.',
      'program-silent': 'Press **Run** and wait a moment for the board to start its Program.',
    },
    deeper: {
      'why-a-driver':
        'Each coil of this motor takes about 100 mA. A board Pin gives about 20 mA, so it cannot do the job alone. The ULN2003 holds seven Darlington transistor switches. Each one lets a tiny Pin current switch a big coil current. The small LEDs on the board show which coils are on.',
      gearing:
        'The stepper takes 32 steps to turn once. A gearbox inside slows that down 64 times. So the shaft needs 2048 steps for one turn. It turns slowly, but with good strength.',
    },
  },
  {
    id: 'step-stick-stepper',
    topic: 'motors-and-movement',
    title: 'Step a NEMA 17',
    summary:
      'A step-stick driver turns two simple signals, STEP and DIR, into the coil currents a NEMA 17 stepper needs.',
    complete:
      'Your NEMA 17 turns two turns one way, then two turns back, speeding up and slowing down. Each pulse on STEP is one step. DIR says which way. A4988 and DRV8825 drivers are called step-sticks, and they do the same job. The board never has to switch the big coil current itself.',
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
    steps: [
      {
        id: 'add-driver',
        text: 'Add a **step-stick driver**. An **A4988** is a good start; a **DRV8825** would work too. Its STEP and DIR Pins go to the board’s pins 3 and 4. Its VMOT Pin goes by the red wire and its GND Pin by the black wire. On an A4988, join RST and SLP, and put VDD by the board’s 5 V.',
        add: ['driver'],
        play: [{ set: ['driver', 'currentLimit', 1.5] }],
        check: [
          exists('needs-driver', STEP_STICK),
          noShort(),
          sameNet('step-not-on-pin', pin(STEP_STICK, 'step'), pin('microcontroller', 'D3')),
          sameNet('dir-not-on-pin', pin(STEP_STICK, 'dir'), pin('microcontroller', 'D4')),
          sameNet('vmot-not-to-plus', pin(STEP_STICK, 'vmot'), PLUS),
          sameNet('gnd-not-to-minus', pin(STEP_STICK, 'gnd'), MINUS),
        ],
      },
      {
        id: 'add-motor',
        text: 'Add a **NEMA 17 stepper**. Its four wires go to the driver’s coil Pins: 1A and 1B for the first coil, 2A and 2B for the second. Press **Run**: the motor turns two turns, then two turns back.',
        add: ['motor'],
        check: [
          exists('needs-motor', 'nema17-stepper'),
          current('motor-current', 'nema17-stepper', { min: 0.05 }, { tooLow: 'motor-still' }),
          serialContains('program-silent', 'At 400'),
        ],
        play: [{ run: 2 }],
      },
    ],
    hints: {
      'needs-driver': 'Drag a **step-stick driver**, such as an A4988, from the **Parts** drawer.',
      'short-circuit': SHORT,
      'step-not-on-pin': 'The driver’s STEP must share a column with the board’s pin 3.',
      'dir-not-on-pin': 'The driver’s DIR must share a column with the board’s pin 4.',
      'vmot-not-to-plus': 'The driver’s VMOT must share a column with the red wire.',
      'gnd-not-to-minus': 'The driver’s GND must share a column with the black wire.',
      'needs-motor': 'Drag a **NEMA 17 stepper** from the **Parts** drawer.',
      'motor-current': 'The motor isn’t getting the right current yet.',
      'motor-still':
        'No current reaches the motor’s coils. Check its wires meet 1A, 1B, 2A and 2B, and that the driver has power.',
      'program-silent':
        'The Program hasn’t finished its moves. If the motor is still, the driver may have no power on VDD, or RST and SLP may not be joined.',
    },
    deeper: {
      microsteps:
        'A NEMA 17 takes 200 full steps for one turn. The driver can also split each step into halves, quarters and smaller. The MS Pins choose this. Smaller steps make the motor smoother and quieter.',
      'current-limit':
        'A step-stick holds the coil current at the **current limit** you set, so the coils do not burn. The motor’s own supply of 12 V is far more than its coils need. The driver chops it into pulses that give just the right current.',
    },
  },
  {
    id: 'half-steps-on-a-drv8825',
    topic: 'motors-and-movement',
    title: 'Half steps on a DRV8825',
    summary:
      'A DRV8825 can take smaller steps when you tie its M0 Pin high. Join it to 5 V and count the turns.',
    complete:
      'M0 high puts the DRV8825 in half-step mode: 400 steps make one turn. The motor is smoother, and the Program counted the turns on the Serial Monitor. The DRV8825 makes its own logic supply from the motor’s 12 V, so it needs no VDD wire.',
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
          m0: 'm0',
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
    steps: [
      {
        id: 'add-driver',
        text: 'Add a **DRV8825 driver**. Its STEP and DIR Pins go to the board’s pins 3 and 4. Its VMOT Pin goes by the red wire and its GND Pin by the black wire. Its four coil Pins go to the NEMA 17.',
        add: ['driver'],
        play: [{ set: ['driver', 'currentLimit', 1.5] }],
        check: [
          exists('needs-driver', 'drv8825-driver'),
          noShort(),
          sameNet('step-not-on-pin', pin('drv8825-driver', 'step'), pin('microcontroller', 'D3')),
          sameNet('dir-not-on-pin', pin('drv8825-driver', 'dir'), pin('microcontroller', 'D4')),
          sameNet('vmot-not-to-plus', pin('drv8825-driver', 'vmot'), PLUS),
          sameNet('gnd-not-to-minus', pin('drv8825-driver', 'gnd'), MINUS),
        ],
      },
      {
        id: 'join-m0',
        text: 'Add a Wire from the driver’s **M0** Pin to the board’s **5V** Pin. Press **Run**: the Serial Monitor counts the turns, and the motor takes half steps.',
        link: [['m0', 'logic']],
        check: [
          sameNet('m0-not-high', pin('drv8825-driver', 'm0'), pin('microcontroller', '5V')),
          current('motor-current', 'nema17-stepper', { min: 0.05 }, { tooLow: 'motor-still' }),
          serialContains('no-turns', 'Turns: 1'),
        ],
        play: [{ run: 1.5 }],
      },
    ],
    hints: {
      'needs-driver': 'Drag a **DRV8825 driver** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'step-not-on-pin': 'The driver’s STEP must share a column with the board’s pin 3.',
      'dir-not-on-pin': 'The driver’s DIR must share a column with the board’s pin 4.',
      'vmot-not-to-plus': 'The driver’s VMOT must share a column with the red wire.',
      'gnd-not-to-minus': 'The driver’s GND must share a column with the black wire.',
      'm0-not-high': 'The driver’s M0 must be joined by a Wire to the board’s 5V Pin.',
      'motor-current': 'The motor isn’t getting the right current yet.',
      'motor-still': 'No current reaches the motor. Check the four coil Pins meet the NEMA 17.',
      'no-turns': 'The turn count hasn’t reached 1 yet. Run a little longer.',
    },
    deeper: {
      'm-pins':
        'The three Pins M0, M1 and M2 pick the step size. All low is full steps. M0 high is half steps. More Pins high give quarter, eighth, sixteenth and thirty-second steps. Each halving gives twice as many steps for one turn.',
    },
  },
  {
    id: 'servo-driver-board',
    topic: 'motors-and-movement',
    title: 'Servos on a driver board',
    summary:
      'A PCA9685 makes the pulses for up to 16 servos from just two I2C wires. Add one, then a continuous servo.',
    complete:
      'The board only talks to the PCA9685 over two wires. The PCA9685 then makes the servo pulses itself. A normal servo goes to the angle its pulse says. A continuous servo uses the same pulse as a speed: 1.5 ms stops it, longer goes one way, shorter goes the other.',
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
    steps: [
      {
        id: 'add-driver',
        text: 'Add a **PCA9685 driver**. Its SDA and SCL Pins go to the board’s pins A4 and A5. Its VCC goes to the board’s 5V and its GND by the black wire. Its V+ Pin goes by the red wire: the servos take their power from V+. Its PWM0 Pin goes to the servo’s signal leg.',
        add: ['pwm'],
        check: [
          exists('needs-driver', 'pca9685-driver'),
          noShort(),
          sameNet('sda-not-on-pin', pin('pca9685-driver', 'sda'), pin('microcontroller', 'A4')),
          sameNet('scl-not-on-pin', pin('pca9685-driver', 'scl'), pin('microcontroller', 'A5')),
          sameNet('vplus-not-to-plus', pin('pca9685-driver', 'vplus'), PLUS),
          sameNet('pwm0-not-on-servo', pin('pca9685-driver', 'pwm0'), pin('servo', 'signal')),
        ],
        play: [{ run: 0.5 }],
      },
      {
        id: 'add-wheel',
        text: 'Add a **continuous servo**. Its signal leg goes to the driver’s **PWM1** Pin. Its red leg goes by the red wire and its dark leg by the black wire. Press **Run**: the servo swings, and the wheel turns, then stops.',
        add: ['wheel'],
        check: [
          exists('needs-wheel', 'continuous-servo'),
          sameNet(
            'signal-not-on-pwm1',
            pin('continuous-servo', 'signal'),
            pin('pca9685-driver', 'pwm1'),
          ),
          sameNet('wheel-not-to-plus', pin('continuous-servo', 'vplus'), PLUS),
          current('wheel-current', 'continuous-servo', { min: 0.005 }, { tooLow: 'wheel-still' }),
        ],
        play: [{ run: 0.6 }],
      },
    ],
    hints: {
      'needs-driver': 'Drag a **PCA9685 driver** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'sda-not-on-pin': 'The driver’s SDA must share a column with the board’s pin A4.',
      'scl-not-on-pin': 'The driver’s SCL must share a column with the board’s pin A5.',
      'vplus-not-to-plus': 'The driver’s V+ must share a column with the red wire.',
      'pwm0-not-on-servo': 'The driver’s PWM0 must share a column with the servo’s signal leg.',
      'needs-wheel': 'Drag a **continuous servo** from the **Parts** drawer.',
      'signal-not-on-pwm1': 'The wheel’s signal leg must share a column with the driver’s PWM1.',
      'wheel-not-to-plus': 'The wheel’s power leg must share a column with the red wire.',
      'wheel-current': 'The continuous servo isn’t drawing the right current yet.',
      'wheel-still':
        'The wheel isn’t turning. Check its three legs: signal to PWM1, power to red, ground to black.',
    },
    deeper: {
      'two-wires':
        'I2C is a way for chips to talk over two wires, SDA for data and SCL for the clock. The PCA9685 listens at an address, 0x40 here. The board tells it what pulse width to make on each of its 16 channels. This frees the board’s own Pins.',
      'continuous-servo':
        'Inside a continuous servo the feedback to its position has been cut. It cannot find an angle. So the pulse sets speed: 1.5 ms is stop, 2 ms is full speed one way and 1 ms is full speed the other way.',
    },
  },
  {
    id: 'n20-motor-with-encoder',
    topic: 'motors-and-movement',
    title: 'Count a motor’s turns',
    summary:
      'A TB6612FNG runs a small N20 gear motor. Its encoder sends pulses, so the board can count turns and tell the speed.',
    complete:
      'The N20 turns and the board counts its encoder pulses. Three pulses make one turn of the motor, and 300 make one turn of the shaft, because of the 100 to 1 gearbox. The board turns the count into rpm. Counting turns is how a robot knows how far it has driven.',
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
    steps: [
      {
        id: 'add-driver',
        text: 'Add a **TB6612FNG driver**. Its AIN1, AIN2, PWMA and STBY Pins go to the board’s pins 7, 8, 5 and 9. Its VM Pin goes by the red wire, its VCC to the board’s 5V, and its GND Pins by the black wire.',
        add: ['driver'],
        check: [
          exists('needs-driver', 'tb6612fng-driver'),
          noShort(),
          sameNet('ain1-not-on-pin', pin('tb6612fng-driver', 'ain1'), pin('microcontroller', 'D7')),
          sameNet('pwma-not-on-pin', pin('tb6612fng-driver', 'pwma'), pin('microcontroller', 'D5')),
          sameNet('stby-not-on-pin', pin('tb6612fng-driver', 'stby'), pin('microcontroller', 'D9')),
          sameNet('vm-not-to-plus', pin('tb6612fng-driver', 'vm'), PLUS),
          sameNet('gnd-not-to-minus', pin('tb6612fng-driver', 'gnd'), MINUS),
        ],
      },
      {
        id: 'add-motor',
        text: 'Add an **N20 gear motor with encoder**. Its two motor Pins go to the driver’s AO1 and AO2. Its encoder Pin C1 goes to the board’s pin 2. Its GND goes by the black wire and its encoder power by the board’s 5V. Press **Run**: the motor turns and the Serial Monitor shows its rpm.',
        add: ['motor'],
        check: [
          exists('needs-motor', 'n20-encoder-motor'),
          sameNet(
            'motor-not-on-ao1',
            pin('n20-encoder-motor', 'm1'),
            pin('tb6612fng-driver', 'ao1'),
          ),
          sameNet(
            'encoder-not-on-pin',
            pin('n20-encoder-motor', 'c1'),
            pin('microcontroller', 'D2'),
          ),
          current('motor-current', 'n20-encoder-motor', { min: 0.01 }, { tooLow: 'motor-still' }),
        ],
        play: [{ run: 1 }],
      },
    ],
    hints: {
      'needs-driver': 'Drag a **TB6612FNG driver** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'ain1-not-on-pin': 'The driver’s AIN1 must share a column with the board’s pin 7.',
      'pwma-not-on-pin': 'The driver’s PWMA must share a column with the board’s pin 5.',
      'stby-not-on-pin': 'The driver’s STBY must share a column with the board’s pin 9.',
      'vm-not-to-plus': 'The driver’s VM must share a column with the red wire.',
      'gnd-not-to-minus': 'The driver’s GND must share a column with the black wire.',
      'needs-motor': 'Drag an **N20 gear motor with encoder** from the **Parts** drawer.',
      'motor-not-on-ao1': 'The motor’s M1 must share a column with the driver’s AO1.',
      'encoder-not-on-pin': 'The encoder’s C1 must share a column with the board’s pin 2.',
      'motor-current': 'The motor isn’t getting the right current yet.',
      'motor-still':
        'The motor isn’t turning. Check STBY is wired: the driver sleeps until STBY goes high.',
    },
    deeper: {
      'standby-pin':
        'The TB6612FNG has a standby Pin. Held low, it switches off both motors to save power. The Program raises STBY to wake the driver, so a missing STBY wire stops the motor.',
      'why-an-encoder':
        'A motor without an encoder runs, but nobody knows how far it turned. The encoder makes a pulse for every part of a turn. Count the pulses and you know the turns. Two encoder channels also tell you which way it turned.',
    },
  },
  {
    id: 'reverse-a-gear-motor',
    topic: 'motors-and-movement',
    title: 'Reverse a gear motor',
    summary:
      'An H-bridge chip, such as the SN754410 or L293D, lets a motor turn both ways. Two switches choose forwards or backwards.',
    complete:
      'The chip swaps the motor’s two connections for you. One switch sends current through the motor one way, and the other sends it the other way. An H-bridge chip such as the SN754410 or the L293D is how most toy cars and robots drive backwards.',
    supply: { def: 'battery-pack-4aa' },
    parts: [
      part('driver', 'sn754410-driver', {
        '16': '+',
        '8': '+',
        '4': '-',
        '1': '+',
        '2': 'fwd',
        '7': 'rev',
        '3': 'm1',
        '6': 'm2',
      }),
      toggle('forward', '+', 'fwd'),
      res('fwd-pull-down', 'fwd', '-', 10000),
      toggle('backward', '+', 'rev'),
      res('rev-pull-down', 'rev', '-', 10000),
      part('motor', 'gear-motor', { positive: 'm1', negative: 'm2' }),
    ],
    steps: [
      {
        id: 'add-driver',
        text: 'Add an **H-bridge driver chip**. An **SN754410** is a good start; an **L293D** is the same inside. Put it across the middle gap. Its Pins 1, 8 and 16 go by the red wire and its Pin 4 by the black wire. Pins 2 and 7 go to the two switches.',
        add: ['driver'],
        check: [
          exists('needs-driver', H_BRIDGE),
          noShort(),
          sameNet('enable-not-high', pin(H_BRIDGE, '1'), PLUS),
          sameNet('power-not-high', pin(H_BRIDGE, '16'), PLUS),
          sameNet('ground-not-low', pin(H_BRIDGE, '4'), MINUS),
          sameNet('input-not-on-button', pin(H_BRIDGE, '2'), pin('toggle-switch', '2')),
        ],
      },
      {
        id: 'add-motor',
        text: 'Add a **gear motor** between the chip’s Pins 3 and 6. Press **Run**, select the left switch and tick **Switch on**: the motor turns forwards.',
        add: ['motor'],
        check: [
          exists('needs-motor', DC_MOTOR),
          sameNet('motor-not-on-out1', pin(DC_MOTOR, 'positive'), pin(H_BRIDGE, '3')),
          sameNet('motor-not-on-out2', pin(DC_MOTOR, 'negative'), pin(H_BRIDGE, '6')),
          current('forward-current', DC_MOTOR, { min: 0.02 }, { tooLow: 'motor-still' }),
        ],
        play: [{ set: ['forward', 'on', true] }, { run: 0.5 }],
      },
      {
        id: 'go-backwards',
        tip: 'Switch the left switch off, then select the right switch and tick **Switch on**.',
        text: 'Switch the left switch off. Select the right switch and tick **Switch on**. The current through the motor flows the other way, so it turns backwards.',
        check: [
          netVoltage('backward-volts', pin(H_BRIDGE, '6'), { min: 3 }, { tooLow: 'wrong-way' }),
        ],
        play: [{ set: ['forward', 'on', false] }, { set: ['backward', 'on', true] }, { run: 1 }],
      },
    ],
    hints: {
      'needs-driver': 'Drag an **SN754410** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'enable-not-high': 'Pin 1 (the enable Pin) must share a column with the red wire.',
      'power-not-high': 'Pin 16 must share a column with the red wire.',
      'ground-not-low': 'Pin 4 must share a column with the black wire.',
      'input-not-on-button': 'Pin 2 must share a column with the left switch.',
      'needs-motor': 'Drag a **gear motor** from the **Parts** drawer.',
      'motor-not-on-out1': 'The motor’s + leg must share a column with the chip’s Pin 3.',
      'motor-not-on-out2': 'The motor’s − leg must share a column with the chip’s Pin 6.',
      'forward-current': 'The motor isn’t getting the right current yet.',
      'motor-still': 'The motor isn’t turning. Select the left switch and tick **Switch on**.',
      'backward-volts': 'The motor isn’t turning backwards yet.',
      'wrong-way':
        'The motor is still turning forwards. Switch the left one off and the right one on.',
    },
    deeper: {
      'the-h':
        'The chip has four switches around the motor, drawn like the letter H. Close the top left and bottom right and current goes one way through the motor. Close the other pair and it goes the other way.',
      'two-chips':
        'The L293D and the SN754410 have the same Pins. The SN754410 handles a little more current and loses a little less voltage. So you can swap one for the other.',
    },
  },
  {
    id: 'driver-chip-solenoid',
    topic: 'motors-and-movement',
    title: 'Fire a solenoid from a chip',
    summary:
      'A ULN2803 holds eight transistor switches and the diodes to protect them. One input pulls a 12 V solenoid in.',
    complete:
      'You held the button and the solenoid pulled in. The ULN2803 is an array of eight Darlington switches. Each one can pull a big load to the − rail. Its COM Pin joins built-in diodes to +, so the solenoid’s spike of voltage when it switches off is caught. You needed no extra diode.',
    supply: { def: 'dc-supply', settings: { voltage: 12 } },
    parts: [
      button('button', '+', 'press'),
      res('input-resistor', 'press', 'in', 10000),
      part('driver', 'uln2803-driver', { '1': 'in', '9': '-', '10': '+', '18': 'coil-low' }),
      part('solenoid', 'solenoid-12v', { '1': '+', '2': 'coil-low' }),
    ],
    steps: [
      {
        id: 'add-driver',
        text: 'Add a **ULN2803 driver chip**. Put it across the middle gap. Its Pin 1 goes by the 10 kΩ resistor. Its Pin 9 goes by the black wire. Its COM Pin, Pin 10, goes by the red wire.',
        add: ['driver'],
        check: [
          exists('needs-driver', DARLINGTON_ARRAY),
          noShort(),
          sameNet('input-not-on-resistor', pin(DARLINGTON_ARRAY, '1'), pin('resistor', '2')),
          sameNet('ground-not-low', pin(DARLINGTON_ARRAY, '9'), MINUS),
          sameNet('com-not-high', pin(DARLINGTON_ARRAY, '10'), PLUS),
        ],
      },
      {
        id: 'add-solenoid',
        text: 'Add a **solenoid**. A **12 V** one is right for this supply. One leg goes by the red wire. The other goes to the chip’s Pin 18. Press **Run**, select the button and use **Press and hold**: the solenoid pulls in.',
        add: ['solenoid'],
        check: [
          exists('needs-solenoid', SOLENOID),
          sameNet('solenoid-not-to-plus', pin(SOLENOID, '1'), PLUS),
          sameNet('solenoid-not-on-chip', pin(SOLENOID, '2'), pin(DARLINGTON_ARRAY, '18')),
          current('solenoid-current', SOLENOID, { min: 0.05 }, { tooLow: 'solenoid-off' }),
        ],
        play: [{ stimulus: ['button', 'pressed', true] }, { run: 0.5 }],
      },
    ],
    hints: {
      'needs-driver': 'Drag a **ULN2803 driver** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'input-not-on-resistor': 'Pin 1 must share a column with the 10 kΩ resistor.',
      'ground-not-low': 'Pin 9 must share a column with the black wire.',
      'com-not-high': 'Pin 10 (COM) must share a column with the red wire.',
      'needs-solenoid': 'Drag a **solenoid** from the **Parts** drawer.',
      'solenoid-not-to-plus': 'One solenoid leg must share a column with the red wire.',
      'solenoid-not-on-chip': 'The other solenoid leg must share a column with the chip’s Pin 18.',
      'solenoid-current': 'The solenoid isn’t getting the right current yet.',
      'solenoid-off':
        'The solenoid is still. Select the button and use **Press and hold**. Check the chip’s Pin 9 and Pin 10 are wired.',
    },
    deeper: {
      'arrays-of-switches':
        'The ULN2003 holds seven of these switches and the ULN2803 holds eight. Use one for a big load, or all of them for a row of loads: relays, lamps or the coils of a stepper. Each output can sink about 500 mA.',
    },
  },
  {
    id: 'pinball-kicker',
    topic: 'motors-and-movement',
    title: 'Pinball kicker',
    summary:
      'A button and a transistor fire a 5 V solenoid, like the kicker in a pinball machine. A diode keeps the transistor safe.',
    complete:
      'The solenoid is a coil with a metal plunger. Current through the coil pulls the plunger in with a click. When you let go, the coil kicks a spike of voltage. The diode gives that spike a way round the coil, so the transistor is not harmed.',
    supply: { def: 'battery', settings: { voltage: 5 } },
    parts: [
      button('button', '+', 'press'),
      res('base-resistor', 'press', 'base', 470),
      part('transistor', 's8050-transistor', { base: 'base', collector: 'low', emitter: '-' }),
      part('solenoid', 'solenoid-5v', { '1': '+', '2': 'low' }),
      diode('flyback', 'low', '+'),
    ],
    steps: [
      {
        id: 'add-solenoid',
        text: 'Add a **solenoid**. A **5 V** one suits this battery. One leg goes by the red wire. The other goes by the transistor’s collector (C). Press **Run**, select the button and use **Press and hold**: the solenoid pulls in.',
        add: ['solenoid'],
        check: [
          exists('needs-solenoid', SOLENOID),
          sameNet('solenoid-not-to-plus', pin(SOLENOID, '1'), PLUS),
          sameNet(
            'solenoid-not-on-collector',
            pin(SOLENOID, '2'),
            pin('s8050-transistor', 'collector'),
          ),
          current('solenoid-current', SOLENOID, { min: 0.05 }, { tooLow: 'solenoid-off' }),
        ],
        play: [{ stimulus: ['button', 'pressed', true] }, { run: 0.5 }],
      },
      {
        id: 'add-flyback',
        text: 'Add a **diode** across the solenoid, its stripe to the red wire. It catches the spike when the solenoid lets go.',
        add: ['flyback'],
        check: [
          sameNet('diode-not-on-coil', pin('diode', 'anode'), pin(SOLENOID, '2')),
          sameNet('diode-not-to-plus', pin('diode', 'cathode'), PLUS),
        ],
      },
    ],
    hints: {
      'needs-solenoid': 'Drag a **solenoid** from the **Parts** drawer.',
      'solenoid-not-to-plus': 'One solenoid leg must share a column with the red wire.',
      'solenoid-not-on-collector':
        'The other solenoid leg must share a column with the transistor’s collector (C).',
      'solenoid-current': 'The solenoid isn’t getting the right current yet.',
      'solenoid-off': 'The solenoid is still. Select the button and use **Press and hold**.',
      'diode-not-on-coil': 'The diode’s plain end must join the solenoid leg by the transistor.',
      'diode-not-to-plus': 'The diode’s striped end must reach the red wire.',
    },
    deeper: {
      'plunger-force':
        'The pull of a solenoid grows with the current and the number of turns of wire. A 5 V solenoid like this takes about 200 mA. A 12 V one has more turns of thinner wire, so it pulls harder from a higher supply.',
    },
  },
  {
    id: 'pick-a-motor',
    topic: 'motors-and-movement',
    title: 'Pick a motor',
    summary:
      'A fan, a pump, a gear motor and a vibration motor are all DC motors. Any of them runs from a switch and a battery pack.',
    complete:
      'Every DC motor runs the same way: current in turns the shaft. A fan, a pump and a gear motor spin. A vibration motor shakes, because of its off-centre weight. They differ in the current they take and the job they do, so you pick the one that suits.',
    supply: { def: 'battery-pack-4aa' },
    parts: [
      toggle('switch', '+', 'feed', true),
      part('motor', 'mini-fan', { positive: 'feed', negative: '-' }),
      part('second', 'water-pump', { positive: 'feed', negative: '-' }),
    ],
    steps: [
      {
        id: 'add-motor',
        text: 'Add a **DC motor**. A **mini fan** is a good start. A **gear motor**, a **water pump** or a **vibration motor** will do too. Its + leg goes to the switch’s free leg, and its − leg to the black wire. Press **Run**.',
        add: ['motor'],
        check: [
          exists('needs-motor', DC_MOTOR),
          noShort(),
          sameNet('motor-minus-not-to-minus', pin(DC_MOTOR, 'negative'), MINUS),
          sameNet('motor-plus-not-on-switch', pin(DC_MOTOR, 'positive'), pin('toggle-switch', '2')),
          current('motor-current', DC_MOTOR, { min: 0.02 }, { tooLow: 'motor-still' }),
        ],
        play: [{ run: 0.5 }],
      },
      {
        id: 'add-second',
        text: 'Add a **second DC motor** beside the first, with its legs in the same two columns. The two motors now share the switch. Press **Run**: both turn.',
        add: ['second'],
        check: [
          exists('needs-second', DC_MOTOR, 2),
          parallel('motors-not-parallel', [DC_MOTOR, DC_MOTOR]),
          sameNet('second-minus-not-to-minus', pin(DC_MOTOR, 'negative'), MINUS),
        ],
        play: [{ run: 0.5 }],
      },
    ],
    hints: {
      'needs-motor': 'Drag a **DC motor**, such as a mini fan, from the **Parts** drawer.',
      'short-circuit': SHORT,
      'motor-minus-not-to-minus': 'The motor’s − leg must share a column with the black wire.',
      'motor-plus-not-on-switch':
        'The motor’s + leg must share a column with the switch’s free leg.',
      'motor-current': 'The motor isn’t getting the right current yet.',
      'motor-still': 'The motor isn’t turning. Is the switch on?',
      'needs-second': 'Drag a second **DC motor** from the **Parts** drawer.',
      'motors-not-parallel': 'The two motors must share the same two columns.',
      'second-minus-not-to-minus': 'The second motor’s − leg must reach the black wire too.',
    },
    deeper: {
      'one-supply-many-loads':
        'Motors in parallel each see the full supply voltage, and the currents add up. Two motors take twice the current of one. Check the battery can give it, or it sags.',
    },
  },
  {
    id: 'sweep-a-hobby-servo',
    topic: 'motors-and-movement',
    title: 'Sweep a hobby servo',
    summary:
      'A hobby servo turns to an angle. A small MG90S or a big MG996R do the same job from one signal wire.',
    complete:
      'The servo swings to 0° and then to 180°. The board sends a pulse every 20 ms, and the pulse width sets the angle. A small servo such as the MG90S and a strong one like the MG996R use the same three wires. The big one just pulls more current.',
    supply: { def: 'battery-pack-4aa' },
    parts: [
      {
        ...part('board', 'microcontroller', { VIN: '+', GND: '-', D9: 'signal' }),
        program: SERVO_SWEEP_C,
      },
      part('servo', 'micro-servo-mg90s', { gnd: '-', vplus: '+', signal: 'signal' }),
    ],
    steps: [
      {
        id: 'add-servo',
        text: 'Add a **hobby servo**. A **micro servo MG90S** is a good start; a **servo MG996R** or a plain **servo** will do too. Its signal leg goes to the board’s pin 9. Its power leg goes by the red wire and its ground leg by the black wire.',
        add: ['servo'],
        check: [
          exists('needs-servo', SERVO),
          noShort(),
          sameNet('signal-not-on-pin', pin(SERVO, 'signal'), pin('microcontroller', 'D9')),
          sameNet('power-not-to-plus', pin(SERVO, 'vplus'), PLUS),
          sameNet('ground-not-to-minus', pin(SERVO, 'gnd'), MINUS),
        ],
      },
      {
        id: 'run-it',
        tip: 'Press **Run**. The servo swings to 0°, waits, then swings to 180°.',
        text: 'Press **Run**. The servo swings from end to end, once a second. Select it to see the current it takes.',
        check: [
          current('servo-current', SERVO, { min: 0.002 }, { tooLow: 'servo-still' }),
          serialContains('program-silent', 'To 180 degrees'),
        ],
        play: [{ run: 1.5 }],
      },
    ],
    hints: {
      'needs-servo':
        'Drag a **hobby servo**, such as the micro servo MG90S, from the **Parts** drawer.',
      'short-circuit': SHORT,
      'signal-not-on-pin': 'The servo’s signal leg must share a column with the board’s pin 9.',
      'power-not-to-plus': 'The servo’s power leg must share a column with the red wire.',
      'ground-not-to-minus': 'The servo’s ground leg must share a column with the black wire.',
      'servo-current': 'The servo isn’t drawing the right current yet.',
      'servo-still': 'The servo isn’t getting power. Check its three legs.',
      'program-silent': 'Press **Run** and wait a moment for the Program to reach the far end.',
    },
    deeper: {
      'pulse-width':
        'A hobby servo listens for a pulse every 20 ms. A pulse of 0.6 ms means 0°, 1.5 ms means the middle and 2.4 ms means 180°. Inside, a small motor turns until a sensor says it has reached that angle.',
      'big-and-small':
        'The MG90S is a small servo with plastic or metal gears. The MG996R is bigger and stronger. A big servo can take over an amp when it pushes hard, so give it its own supply and not the board’s 5 V Pin.',
    },
  },
];
