/**
 * Missions: motors and drivers (#243, ADR-0095). A pick-and-place arm homes a
 * NEMA 17 on a microswitch and carries a part on an electromagnet; a gauge
 * clock steps an X27 pointer straight from board Pins.
 */
import { diode, ledWithResistor, part, res } from '../templates/specs/parts';
import { current, exists, MINUS, pin, PLUS, sameNet, type MissionSpec } from './types';

/** Homes on the microswitch, then picks a part up at 100 steps and drops it at 300. */
const PICK_AND_PLACE_C = `#include <AccelStepper.h>

// STEP on D3, DIR on D4: full steps, 200 a turn.
const int STEP = 3;
const int DIR = 4;
const int HOME = 2;    // the microswitch joins it to GND when pressed
const int MAGNET = 7;  // through a resistor to the TIP120's base
AccelStepper arm(AccelStepper::DRIVER, STEP, DIR);

void setup() {
  Serial.begin(9600);
  pinMode(HOME, INPUT_PULLUP);
  pinMode(MAGNET, OUTPUT);
  pinMode(STEP, OUTPUT);
  pinMode(DIR, OUTPUT);

  // Home: step backwards, slowly, until the arm presses the microswitch.
  Serial.println("Homing");
  digitalWrite(DIR, LOW);
  while (digitalRead(HOME) == HIGH) {
    digitalWrite(STEP, HIGH);
    delayMicroseconds(5);
    digitalWrite(STEP, LOW);
    delay(5);
  }
  arm.setCurrentPosition(0);
  Serial.println("Home");
  arm.setMaxSpeed(400);
  arm.setAcceleration(800);
}

void loop() {
  arm.runToNewPosition(100);   // over the part
  digitalWrite(MAGNET, HIGH);  // the electromagnet picks it up
  Serial.println("Picked up");
  delay(300);
  arm.runToNewPosition(300);   // over the tray
  digitalWrite(MAGNET, LOW);   // and lets it go
  Serial.println("Placed");
  delay(300);
}
`;

/** A seconds clock: the pointer steps 5° each second and the LED ticks. */
const GAUGE_CLOCK_C = `// The X27's coils draw so little that four Pins can drive it.
// 1010, 0110, 0101, 1001: the first Pin is the highest bit.
const int SEQUENCE[4] = {10, 6, 5, 9};
const int PINS[4] = {4, 5, 6, 7};
const int TICK = 8;
int place = 0;
int seconds = 0;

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
  pinMode(TICK, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  // 60 seconds round 300°: 10 half-degree steps a second.
  stepTo(seconds * 10);
  // The LED lights for the first half of each second.
  digitalWrite(TICK, HIGH);
  delay(500);
  digitalWrite(TICK, LOW);
  Serial.println(seconds);
  delay(500);
  seconds = (seconds + 1) % 60;
}
`;

export const MOTOR_MISSIONS: MissionSpec[] = [
  {
    id: 'pick-and-place',
    topic: 'motors-and-movement',
    title: 'Pick and place',
    summary:
      'Build a pick-and-place arm: a stepper on an A4988 finds home on a microswitch, then an electromagnet carries a part across.',
    complete:
      'Your arm works like a real pick-and-place machine. A stepper has no idea where it is when it starts, so it first steps slowly back until it presses the **end stop**. From there it counts steps to every place it goes. The diode across the electromagnet keeps the transistor safe each time the magnet lets go.',
    supply: { def: 'wall-adapter-12v' },
    parts: [
      {
        ...part('board', 'microcontroller', {
          VIN: '+',
          GND: '-',
          '5V': 'logic',
          D2: 'home',
          D3: 'step',
          D4: 'dir',
          D7: 'magnet',
        }),
        program: PICK_AND_PLACE_C,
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
      part('limit', 'limit-switch', { '1': 'home', '2': '-' }),
      res('base-resistor', 'magnet', 'base', 1000),
      part('transistor', 'darlington-npn', { base: 'base', collector: 'coil-low', emitter: '-' }),
      part('magnet', 'electromagnet', { A: '+', B: 'coil-low' }),
      diode('flyback', 'coil-low', '+', 'rectifier-diode-3a'),
    ],
    steps: [
      {
        id: 'add-end-stop',
        text: 'A stepper can’t tell where it is when it starts. Add a **microswitch** from the board’s pin 2 to the − rail: the arm’s **end stop**. Press **Run**: the arm steps slowly backwards, looking for home. Select the microswitch and use **Press and hold**, as the arm would when it reaches it.',
        add: ['limit'],
        check: [
          exists('needs-microswitch', 'limit-switch'),
          sameNet('switch-not-on-pin', pin('limit-switch', '1'), pin('microcontroller', 'D2')),
          sameNet('switch-not-to-minus', pin('limit-switch', '2'), MINUS),
        ],
        play: [{ run: 0.3 }, { stimulus: ['limit', 'pressed', true] }, { run: 0.2 }],
      },
      {
        id: 'add-flyback',
        text: 'Each time the electromagnet lets go, its coil kicks back a big voltage spike. Add a **diode** across the coil, its stripe to the + rail, so the spike goes round the coil and not through the transistor. Press **Run** and press the microswitch again: the arm homes, then picks up and places a part.',
        add: ['flyback'],
        check: [
          sameNet(
            'diode-not-on-coil',
            pin('rectifier-diode-3a', 'anode'),
            pin('electromagnet', 'B'),
          ),
          sameNet('diode-not-to-plus', pin('rectifier-diode-3a', 'cathode'), PLUS),
          current('magnet-current', 'electromagnet', { min: 0.2 }, { tooLow: 'magnet-off' }),
        ],
        play: [{ stimulus: ['limit', 'pressed', true] }, { run: 1.2 }],
      },
    ],
    hints: {
      'needs-microswitch': 'Drag a microswitch from the **Parts** drawer.',
      'switch-not-on-pin': 'One leg of the microswitch must share a column with the board’s pin 2.',
      'switch-not-to-minus': 'The microswitch’s other leg must reach the − rail.',
      'diode-not-on-coil':
        'The diode’s plain end must join the electromagnet’s B terminal, where the transistor pulls it low.',
      'diode-not-to-plus': 'The diode’s striped end must reach the + rail.',
      'magnet-current': 'The electromagnet isn’t pulling hard enough yet.',
      'magnet-off':
        'The electromagnet never switched on. The arm waits at home until the microswitch is pressed: select it and use **Press and hold**.',
    },
    deeper: {
      homing:
        'A stepper counts steps but can’t feel where it is. If it misses a step, or is moved by hand while switched off, every place it goes after is wrong. That is why 3D printers and CNC machines **home** each axis at the start: they move slowly until they press an end stop, then call that place zero.',
      'why-a-tip120':
        'A board pin gives only about 20 mA, but the electromagnet takes about 600 mA from 12 V. The **TIP120** is a Darlington transistor: two transistors in one, so a tiny base current switches a big one.',
    },
  },
  {
    id: 'gauge-clock',
    topic: 'motors-and-movement',
    title: 'Gauge clock',
    summary:
      'Step an X27 gauge pointer straight from four board Pins, so it sweeps round its dial once a minute like a seconds hand.',
    complete:
      'You built a gauge clock. Each second the board steps the X27 ten half-degree steps, so the pointer goes round 300° in a minute. Car dashboards used these little steppers for their speed and fuel gauges, driven straight from a chip just like this.',
    supply: { def: 'battery-pack-4aa' },
    parts: [
      {
        ...part('board', 'microcontroller', {
          VIN: '+',
          GND: '-',
          D4: 'c1',
          D5: 'c2',
          D6: 'c3',
          D7: 'c4',
          D8: 'tick',
        }),
        program: GAUGE_CLOCK_C,
      },
      part('gauge', 'x27-gauge-stepper', { a1: 'c1', a2: 'c2', b1: 'c3', b2: 'c4' }),
      ...ledWithResistor('tick', 'tick', '-', 'red', 220),
    ],
    steps: [
      {
        id: 'add-gauge',
        text: 'Add the **X27 gauge stepper**. Its four legs go to the board’s pins 4, 5, 6 and 7: its coils take so little current that the board can drive them with no driver chip. Press **Run**: each second the pointer steps on 5°.',
        add: ['gauge'],
        check: [
          exists('needs-gauge', 'x27-gauge-stepper'),
          sameNet(
            'coil-a-not-on-pins',
            pin('x27-gauge-stepper', 'a1'),
            pin('microcontroller', 'D4'),
          ),
          sameNet(
            'coil-b-not-on-pins',
            pin('x27-gauge-stepper', 'b1'),
            pin('microcontroller', 'D6'),
          ),
          current('gauge-current', 'x27-gauge-stepper', { min: 0.005 }, { tooLow: 'gauge-still' }),
        ],
        play: [{ run: 1.2 }],
      },
      {
        id: 'add-tick',
        text: 'A clock needs a tick. Add a red **LED** and its resistor from the board’s pin 8 to the − rail. Press **Run**: the LED flashes each time the pointer steps on.',
        add: ['tick-resistor', 'tick'],
        check: [
          exists('needs-led', 'led'),
          current('tick-current', 'led', { min: 0.003 }, { tooLow: 'tick-dark' }),
        ],
        play: [{ run: 1.2 }],
      },
    ],
    hints: {
      'needs-gauge': 'Drag the X27 gauge stepper from the **Parts** drawer.',
      'coil-a-not-on-pins': 'The gauge’s first leg must share a column with the board’s pin 4.',
      'coil-b-not-on-pins': 'The gauge’s third leg must share a column with the board’s pin 6.',
      'gauge-current': 'The gauge’s coils aren’t getting current yet.',
      'gauge-still':
        'No current reaches the gauge’s coils. Check its four legs go to pins 4, 5, 6 and 7.',
      'needs-led': 'Drag an LED from the **Parts** drawer.',
      'tick-current': 'The LED isn’t lighting brightly enough yet.',
      'tick-dark':
        'The LED never lit. Its long leg goes after the resistor from pin 8, its short leg to the − rail.',
    },
    deeper: {
      'two-coils':
        'Inside the X27 are two coils and a tiny magnet rotor, geared down 180 to 1. Each pattern on the four Pins points the magnet a new way; step through 1010, 0110, 0101, 1001 and it turns. Step too fast and the gears can’t follow, so the pointer stops.',
    },
  },
];
