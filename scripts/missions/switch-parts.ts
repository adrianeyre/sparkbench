/** Missions: Switches and buttons, the switch parts (#289). */
import { ledWithResistor, part } from '../templates/specs/parts';
import { SELECTOR_MODES, THUMBWHEEL_DIGIT } from '../templates/specs/switch-parts';
import {
  current,
  exists,
  MINUS,
  netVoltage,
  noShort,
  pin,
  PLUS,
  sameNet,
  sel,
  type MissionSpec,
} from './types';

const topic = 'switches-and-buttons';

const ledOf = (colour: string) => sel('led', { colour: { oneOf: [colour] } });
const red = ledOf('red');
const yellow = ledOf('yellow');
const green = ledOf('green');
const blue = ledOf('blue');

const SHORT = 'The + and − sides are joined directly. Remove the Wire that joins them.';

export const SWITCH_PART_MISSIONS: MissionSpec[] = [
  {
    id: 'pick-a-mode',
    topic,
    title: 'Pick a mode with a rotary switch',
    summary:
      'A fan has four modes: off, low, medium and high. Give it a rotary selector switch, so one turn of a knob picks the mode.',
    complete:
      'Your knob picks the mode. The selector joins its common, C, to one way at a time. C is on GND, so the way it points at reads LOW and every other way reads HIGH through its pull-up. The board only has to find the Pin that reads LOW.',
    parts: [
      {
        ...part('board', 'microcontroller', {
          VIN: '+',
          GND: '-',
          D2: 'w1',
          D3: 'w2',
          D4: 'w3',
          D5: 'w4',
          D9: 'l1',
          D10: 'l2',
          D11: 'l3',
          D12: 'l4',
        }),
        program: SELECTOR_MODES,
      },
      part('selector', 'rotary-selector-switch', {
        com: '-',
        p1: 'w1',
        p2: 'w2',
        p3: 'w3',
        p4: 'w4',
      }),
      ...ledWithResistor('led1', 'l1', '-', 'red', 330),
      ...ledWithResistor('led2', 'l2', '-', 'yellow', 330),
      ...ledWithResistor('led3', 'l3', '-', 'green', 330),
      ...ledWithResistor('led4', 'l4', '-', 'blue', 330),
    ],
    steps: [
      {
        id: 'add-selector',
        text: 'The **rotary selector switch** stands on the Bench. Its **C** is wired to −, and ways **1** to **4** go to pins D2, D3, D4 and D5. The yellow, green and blue mode LEDs are in. Add the **red LED** for mode 1, after the resistor on D9. Press **Run**: the knob points at way 1, so the red LED lights.',
        add: ['led1'],
        check: [
          exists('needs-selector', 'rotary-selector-switch'),
          exists('needs-led', 'led', 4),
          noShort(),
          sameNet('common-not-on-minus', pin('rotary-selector-switch', 'com'), MINUS),
          sameNet(
            'way1-not-on-d2',
            pin('rotary-selector-switch', 'p1'),
            pin('microcontroller', 'D2'),
          ),
          sameNet(
            'way2-not-on-d3',
            pin('rotary-selector-switch', 'p2'),
            pin('microcontroller', 'D3'),
          ),
          sameNet(
            'way3-not-on-d4',
            pin('rotary-selector-switch', 'p3'),
            pin('microcontroller', 'D4'),
          ),
          sameNet(
            'way4-not-on-d5',
            pin('rotary-selector-switch', 'p4'),
            pin('microcontroller', 'D5'),
          ),
          current('mode1-off', red, { min: 0.003 }),
        ],
        play: [{ run: 0.2 }],
      },
      {
        id: 'turn-to-three',
        text: 'Turn the knob to way **3**: click it twice, or drag it round. The green LED lights and the red one goes out.',
        tip: 'Click the knob to step it on one way, or set its **Position** in the Settings panel.',
        check: [
          current('mode3-off', green, { min: 0.003 }),
          current('mode1-still-on', red, { max: 0.0005 }),
        ],
        play: [{ stimulus: ['selector', 'position', 3] }, { run: 0.2 }],
      },
      {
        id: 'turn-past-four',
        text: 'Turn on to way **6**. Ways 5 to 12 are not wired, so no Pin reads LOW and every LED goes out: the fan is off.',
        tip: 'Click the knob to step it on, or set its **Position** to 6 in the Settings panel.',
        check: [
          current('still-lit', red, { max: 0.0005 }),
          current('still-lit', yellow, { max: 0.0005 }),
          current('still-lit', green, { max: 0.0005 }),
          current('still-lit', blue, { max: 0.0005 }),
        ],
        play: [{ stimulus: ['selector', 'position', 6] }, { run: 0.2 }],
      },
    ],
    hints: {
      'needs-selector': 'The **rotary selector switch** is missing. Put it back on the Bench.',
      'needs-led': 'Drag an **LED** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'common-not-on-minus':
        'The selector’s **C** terminal must reach the blue − rail: it is what the ways are joined to.',
      'way1-not-on-d2': 'Way **1** must reach pin **D2**.',
      'way2-not-on-d3': 'Way **2** must reach pin **D3**.',
      'way3-not-on-d4': 'Way **3** must reach pin **D4**.',
      'way4-not-on-d5': 'Way **4** must reach pin **D5**.',
      'mode1-off':
        'The red LED is off. Press **Run**, and check the knob points at way 1 and that C is on −.',
      'mode3-off': 'The green LED is off. Turn the knob to way 3 while it runs.',
      'mode1-still-on': 'The red LED is still lit. Turn the knob on from way 1.',
      'still-lit': 'An LED is still lit. Turn the knob to way 6, past the four wired ways.',
    },
    deeper: {
      'break-before-make':
        'A selector switch is **break before make**: as the knob turns, it lets go of one way before it touches the next. For a moment no way is joined. A Program should not panic when it reads no mode for a few milliseconds.',
      'poles-and-ways':
        'This one is **1 pole, 12 way**. Bigger selectors stack wafers on one shaft, such as 2 pole, 6 way. Each pole switches its own circuit, and they all turn together.',
    },
  },
  {
    id: 'wire-an-emergency-stop',
    topic,
    title: 'Wire an emergency stop',
    summary:
      'A workshop saw needs a big red button that anyone can hit to stop it at once. Wire an emergency stop in line with its motor.',
    complete:
      'Your machine has a stop. The emergency stop is normally closed, so it is part of the circuit that runs the motor. Hit it and the circuit opens. It latches, so the motor can’t start again until someone twists the button free on purpose.',
    damage: false,
    parts: [
      part('stop', 'emergency-stop', { '11': '+', '12': 'run' }),
      ...ledWithResistor('ready', 'run', '-', 'green', 1000),
      part('motor', 'dc-motor', { positive: 'motor', negative: '-' }),
    ],
    steps: [
      {
        id: 'add-stop',
        text: 'The **emergency stop** stands on the Bench. Its terminal **11** is on the + rail, and **12** comes to the breadboard, where a green lamp shows power is getting through. The saw’s motor goes to −. Add a **Wire** from 12’s row to the motor’s + leg, so the stop is in line with the motor. Press **Run**: the button is not pressed, so the motor spins.',
        link: [['run', 'motor']],
        check: [
          exists('needs-stop', 'emergency-stop'),
          noShort(),
          sameNet('stop-not-on-plus', pin('emergency-stop', '11'), PLUS),
          sameNet('stop-not-to-motor', pin('emergency-stop', '12'), pin('dc-motor', 'positive')),
          netVoltage('motor-not-running', pin('dc-motor', 'positive'), { min: 5 }),
        ],
        play: [{ run: 0.2 }],
      },
      {
        id: 'hit-stop',
        text: 'Hit the stop: click the red button. The motor stops, and stays stopped.',
        tip: 'Click the red button on the Bench, or tick **Pressed in** in the Settings panel.',
        check: [current('motor-still-running', 'dc-motor', { max: 0.005 })],
        play: [{ stimulus: ['stop', 'stopped', true] }, { run: 0.2 }],
      },
    ],
    hints: {
      'needs-stop': 'The **emergency stop** is missing. Put it back on the Bench.',
      'short-circuit': SHORT,
      'stop-not-on-plus': 'Terminal **11** of the emergency stop must reach the red + rail.',
      'stop-not-to-motor':
        'Terminal **12** must reach the motor’s + terminal, so the stop is in line with it.',
      'motor-not-running':
        'The motor isn’t running. Is the button free (not stopped)? Are 11 and 12 on + and the motor?',
      'motor-still-running':
        'The motor still runs. Hit the button while it runs. If it still runs, check that nothing joins + to the motor around the stop.',
    },
    deeper: {
      'normally-closed':
        'Why normally closed? If a wire to the stop breaks, the machine stops too. A normally open stop with a broken wire would do nothing when you hit it, and nobody would know until it mattered.',
      contactor:
        'A real machine’s motor draws too much current for a button. The emergency stop goes in the **coil** circuit of a contactor instead. Hit it, the coil lets go, and the contactor’s big contacts cut the motor.',
    },
  },
  {
    id: 'dial-a-digit',
    topic,
    title: 'Dial the secret digit',
    summary:
      'A safe opens when its thumbwheel shows the secret digit. Wire the thumbwheel to the board, then dial 7.',
    complete:
      'The safe is open. The thumbwheel gives its digit as four bits, worth 1, 2, 4 and 8. For 7, bits 1, 2 and 4 join their Pins to C, so they read LOW. The board adds up their values: 1 + 2 + 4 = 7.',
    parts: [
      {
        ...part('board', 'microcontroller', {
          VIN: '+',
          GND: '-',
          D2: 'b1',
          D3: 'b2',
          D4: 'b4',
          D5: 'b8',
          D9: 'd9',
        }),
        program: THUMBWHEEL_DIGIT,
      },
      part('wheel', 'bcd-thumbwheel', { c: '-', b1: 'b1', b2: 'b2', b4: 'b4', b8: 'b8' }),
      ...ledWithResistor('led', 'd9', '-', 'green', 330),
    ],
    steps: [
      {
        id: 'add-wheel',
        text: 'Add the **BCD thumbwheel switch**. Wire **C** to −, and bits **1**, **2**, **4** and **8** to pins D2, D3, D4 and D5. Press **Run**: it shows 0, so the LED stays off.',
        add: ['wheel'],
        check: [
          exists('needs-wheel', 'bcd-thumbwheel'),
          noShort(),
          sameNet('common-not-on-minus', pin('bcd-thumbwheel', 'c'), MINUS),
          sameNet('bit1-not-on-d2', pin('bcd-thumbwheel', 'b1'), pin('microcontroller', 'D2')),
          sameNet('bit2-not-on-d3', pin('bcd-thumbwheel', 'b2'), pin('microcontroller', 'D3')),
          sameNet('bit4-not-on-d4', pin('bcd-thumbwheel', 'b4'), pin('microcontroller', 'D4')),
          sameNet('bit8-not-on-d5', pin('bcd-thumbwheel', 'b8'), pin('microcontroller', 'D5')),
        ],
        play: [{ run: 0.2 }],
      },
      {
        id: 'dial-seven',
        text: 'Click + on the thumbwheel until it shows **7**. The LED lights: the safe is open.',
        tip: 'Click + on the thumbwheel, or set its **Digit** in the Settings panel.',
        check: [current('safe-shut', green, { min: 0.003 })],
        play: [{ stimulus: ['wheel', 'digit', 7] }, { run: 0.2 }],
      },
    ],
    hints: {
      'needs-wheel':
        'Drag a **BCD thumbwheel switch** from the **Parts** drawer onto the breadboard.',
      'short-circuit': SHORT,
      'common-not-on-minus': 'The thumbwheel’s **C** must reach the blue − rail.',
      'bit1-not-on-d2': 'Bit **1** must reach pin **D2**.',
      'bit2-not-on-d3': 'Bit **2** must reach pin **D3**.',
      'bit4-not-on-d4': 'Bit **4** must reach pin **D4**.',
      'bit8-not-on-d5': 'Bit **8** must reach pin **D5**.',
      'safe-shut':
        'The LED is off. Dial **7** while it runs. If it still stays off, check each bit is on the right Pin.',
    },
    deeper: {
      bcd: '**BCD** means binary-coded decimal: each decimal digit gets its own four bits. Two thumbwheels side by side give 00 to 99, with four Pins each.',
    },
  },
  {
    id: 'doormat-intruder-alarm',
    topic,
    title: 'Doormat intruder alarm',
    summary:
      'Hide a pressure mat under the doormat. Anyone who steps on it sets off the buzzer, and cutting its cable can’t hide them.',
    complete:
      'The alarm works. The mat’s A1 and A2 join when someone stands on it, and the buzzer sounds. Its tamper loop, T1 to T2, is always closed, so the green LED shows the cable is whole. Cut the cable and the light goes out.',
    parts: [
      part('mat', 'pressure-mat', { a1: '+', a2: 'bell', t1: '+', t2: 'loop' }),
      part('buzzer', 'active-buzzer', { positive: 'bell', negative: '-' }),
      ...ledWithResistor('armed', 'loop', '-', 'green', 1000),
    ],
    steps: [
      {
        id: 'add-mat',
        text: 'The **pressure mat** lies on the Bench. **A1** and **T1** are on the + rail, and **T2** goes to a resistor. Add an **LED** after that resistor, and set its **Colour** to green. Press **Run**: the green LED lights, because the tamper loop is whole.',
        add: ['armed'],
        check: [
          exists('needs-mat', 'pressure-mat'),
          noShort(),
          sameNet('alarm-not-on-plus', pin('pressure-mat', 'a1'), PLUS),
          sameNet(
            'alarm-not-to-buzzer',
            pin('pressure-mat', 'a2'),
            pin('active-buzzer', 'positive'),
          ),
          sameNet('tamper-not-on-plus', pin('pressure-mat', 't1'), PLUS),
          current('loop-broken', green, { min: 0.003 }),
        ],
        play: [{ set: ['armed', 'colour', 'green'] }, { run: 0.2 }],
      },
      {
        id: 'step-on',
        text: 'Step on the mat: click and hold it. The buzzer sounds.',
        tip: 'Click and hold the mat on the Bench, or tick **Press and hold** in the Settings panel.',
        check: [netVoltage('buzzer-quiet', pin('active-buzzer', 'positive'), { min: 5 })],
        play: [{ stimulus: ['mat', 'pressed', true] }, { run: 0.2 }],
      },
    ],
    hints: {
      'needs-mat': 'The **pressure mat** is missing. Put it back on the Bench.',
      'short-circuit': SHORT,
      'alarm-not-on-plus': 'The mat’s **A1** must reach the red + rail.',
      'alarm-not-to-buzzer': 'The mat’s **A2** must reach the buzzer’s + leg.',
      'tamper-not-on-plus': 'The mat’s **T1** must reach the red + rail.',
      'loop-broken':
        'The green LED is off. Its long leg must share a column with the resistor from **T2**, and its short leg must reach the − rail.',
      'buzzer-quiet':
        'The buzzer is quiet. Hold the mat down while it runs, and check A2 reaches the buzzer.',
    },
    deeper: {
      tamper:
        'A real alarm panel watches the tamper loop all the time, even when the alarm is off. A burglar who cuts the cable opens the loop, and the panel sounds at once.',
    },
  },
  {
    id: 'foot-pedal-lights',
    topic,
    title: 'Foot pedal lights',
    summary:
      'A sewing machine runs while its pedal is down, and a green light shows when it is safe. Wire a footswitch to pick between them.',
    complete:
      'The pedal picks a light. It is a changeover switch: COM joins NC while the pedal is up, and NO while it is down. Your hands stay free to guide the cloth.',
    parts: [
      part('pedal', 'footswitch', { com: '+', no: 'down', nc: 'up' }),
      ...ledWithResistor('red', 'down', '-', 'red', 470),
      ...ledWithResistor('green', 'up', '-', 'green', 1000),
    ],
    steps: [
      {
        id: 'add-pedal',
        text: 'The **footswitch** lies on the Bench. Its **COM** is on the + rail, **NO** goes to the red LED’s resistor and **NC** to a 1 kΩ resistor. Add an **LED** after the 1 kΩ resistor, and set its **Colour** to green. Press **Run**: the pedal is up, so the green LED lights.',
        add: ['green'],
        check: [
          exists('needs-pedal', 'footswitch'),
          noShort(),
          sameNet('common-not-on-plus', pin('footswitch', 'com'), PLUS),
          current('green-off', green, { min: 0.003 }),
        ],
        play: [{ set: ['green', 'colour', 'green'] }, { run: 0.2 }],
      },
      {
        id: 'press-pedal',
        text: 'Press the pedal and hold it down. The red LED lights and the green one goes out.',
        tip: 'Click and hold the pedal on the Bench, or hold **Press and hold** in the Settings panel.',
        check: [
          current('red-off', red, { min: 0.003 }),
          current('green-still-on', green, { max: 0.0005 }),
        ],
        play: [{ stimulus: ['pedal', 'pressed', true] }, { run: 0.2 }],
      },
    ],
    hints: {
      'needs-pedal': 'The **footswitch** is missing. Put it back on the Bench.',
      'short-circuit': SHORT,
      'common-not-on-plus': 'The footswitch’s **COM** must reach the red + rail.',
      'green-off':
        'The green LED is off. Its long leg must share a column with the 1 kΩ resistor from **NC**, and its short leg must reach the − rail. **NC** is joined while the pedal is up.',
      'red-off':
        'The red LED is off. Hold the pedal down while it runs, and check **NO** reaches the red LED’s resistor.',
      'green-still-on': 'The green LED is still lit. Hold the pedal down.',
    },
    deeper: {
      changeover:
        'A changeover switch is also called **SPDT**: single pole, double throw. With both NO and NC, one pedal can start one thing and stop another at the same time.',
    },
  },
];
