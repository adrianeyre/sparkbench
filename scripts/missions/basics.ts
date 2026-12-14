/** Missions: Basics. */
import type { Endpoint } from '../../src/model/checks/types';
import { button, led, part, res, toggle } from '../templates/specs/parts';
import {
  any,
  current,
  exists,
  MINUS,
  noShort,
  pin,
  PLUS,
  sameNet,
  sel,
  series,
  type MissionSpec,
} from './types';

const WHITE = { colour: { oneOf: ['white'] } };
const GREEN = { colour: { oneOf: ['green'] } };
const RED = { colour: { oneOf: ['red'] } };

/** Either leg of a resistor shares a Net with `to`. */
const resistorTo = (reason: string, to: Endpoint) =>
  any(reason, [
    sameNet(reason, pin('resistor', '1'), to),
    sameNet(reason, pin('resistor', '2'), to),
  ]);

const SHORT = 'The + and − sides are joined directly. Remove the Wire that joins them.';

export const BASICS: MissionSpec[] = [
  {
    id: 'complete-the-loop',
    topic: 'basics',
    title: 'Complete the loop',
    summary: 'Current only flows round a closed loop. Build one, step by step.',
    complete:
      'You closed the loop. Current leaves the + side of the battery. It goes through the resistor and the LED, and back to the − side. Break the loop anywhere and it stops.',
    parts: [res('resistor', '+', 'led-a', 470), led('led', 'led-a', 'gap', 'green')],
    steps: [
      {
        id: 'add-resistor',
        text: 'The LED is on the board, but nothing feeds it. Add a **resistor** from the red wire to the LED’s long leg (the anode). Select it and set its **Resistance** to 470 Ω.',
        add: ['resistor'],
        play: [{ set: ['resistor', 'resistance', 470] }],
        check: [
          exists('needs-resistor', 'resistor'),
          noShort(),
          series('resistor-not-to-led', ['resistor'], PLUS, pin('led', 'anode')),
        ],
      },
      {
        id: 'close-the-loop',
        text: 'There is still a gap. Add a **Wire** from the LED’s short leg (the cathode) to the − rail. Then press **Run**. The LED should glow.',
        link: [['gap', '-']],
        check: [
          series('loop-not-closed', ['resistor', 'led'], PLUS, MINUS),
          current('led-current', 'led', { min: 0.005, max: 0.025 }, { tooLow: 'led-off' }),
        ],
        play: [{ run: 0.2 }],
      },
    ],
    hints: {
      'needs-resistor': 'Drag a resistor from the **Parts** drawer onto the board.',
      'short-circuit': SHORT,
      'resistor-not-to-led':
        'One leg of the resistor must share a column with the red wire, and the other with the LED’s long leg.',
      'loop-not-closed':
        'The loop is not closed yet. Join the column of the LED’s short leg to the − rail with a Wire.',
      'led-current': 'The LED current is not right yet.',
      'led-off':
        'No current is flowing. Check that the loop goes all the way round: +, resistor, LED, −.',
    },
    deeper: {
      'open-and-closed':
        'A loop with a gap is an **open circuit**: no current flows anywhere in it. A loop with no gap is a **closed circuit**. Every switch you will ever use just opens and closes a loop like this one.',
    },
  },
  {
    id: 'press-the-bell',
    topic: 'basics',
    title: 'Press the bell',
    summary: 'Build a doorbell: a buzzer that sounds only while you hold a button.',
    complete:
      'Ding! A push button is a switch that is only on while you hold it. Let go and a spring opens the loop again, so the buzzer stops.',
    parts: [
      button('button', '+', 'bell'),
      part('buzzer', 'active-buzzer', { positive: 'bell', negative: '-' }),
    ],
    steps: [
      {
        id: 'add-buzzer',
        text: 'Add an **Active buzzer**. Its − leg goes in the black wire’s column. Its + leg goes in the empty column next to it.',
        add: ['buzzer'],
        check: [
          exists('needs-buzzer', 'active-buzzer'),
          sameNet('buzzer-minus', pin('active-buzzer', 'negative'), MINUS),
        ],
      },
      {
        id: 'add-button',
        text: 'Now add a **Push button** from the red wire to the buzzer’s + leg. Press **Run**. Select the button and hold **Press and hold**. The buzzer sounds.',
        add: ['button'],
        check: [
          exists('needs-button', 'push-button'),
          noShort(),
          series('button-not-in-series', ['push-button', 'active-buzzer']),
          current('buzzer-current', 'active-buzzer', { min: 0.005 }, { tooLow: 'not-pressed' }),
        ],
        play: [{ stimulus: ['button', 'pressed', true] }, { run: 0.3 }],
      },
    ],
    hints: {
      'needs-buzzer': 'Drag an **Active buzzer** from the **Parts** drawer.',
      'buzzer-minus': 'The buzzer’s − leg must share a column with the black wire.',
      'needs-button': 'Drag a **Push button** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'button-not-in-series':
        'The button and the buzzer must make one loop: + rail, button, buzzer, − rail. Check that one side of the button shares a column with the buzzer’s + leg.',
      'buzzer-current': 'The buzzer isn’t getting the right current yet.',
      'not-pressed':
        'No current flows through the buzzer. Hold the button down with **Press and hold** while the Circuit runs.',
    },
    deeper: {
      momentary:
        'A push button is a **momentary** switch: it only stays closed while something holds it. A toggle switch is **latching**: it stays where you leave it. Doorbells, keyboards and game controllers use momentary switches.',
    },
  },
  {
    id: 'leds-in-a-row',
    topic: 'basics',
    title: 'LEDs in a row',
    summary: 'Put two LEDs one after the other on a single path.',
    complete:
      'Two LEDs share one path, so the same current flows through each. Each LED uses about 2 V. That leaves less voltage for the resistor, so the current is smaller than with one LED.',
    parts: [res('resistor', '+', 'a', 330), led('led1', 'a', 'b'), led('led2', 'b', '-')],
    steps: [
      {
        id: 'first-led',
        text: 'The resistor is joined to the + rail. Add an **LED** with its long leg (the anode) in the resistor’s free column. Its short leg goes in the empty column next to it.',
        add: ['led1'],
        check: [
          exists('needs-led', 'led'),
          series('led-not-after-resistor', ['resistor'], PLUS, pin('led', 'anode')),
        ],
      },
      {
        id: 'second-led',
        text: 'Add a second **LED**. Its long leg goes in the column of the first LED’s short leg. Its short leg goes to the black wire. Press **Run**. Both LEDs glow.',
        add: ['led2'],
        check: [
          exists('needs-two-leds', 'led', 2),
          noShort(),
          series('not-one-path', ['resistor', 'led', 'led']),
          current('led-current', 'led', { min: 0.01, max: 0.025 }, { tooLow: 'leds-dark' }),
        ],
        play: [{ run: 0.2 }],
      },
    ],
    hints: {
      'needs-led': 'Drag an **LED** from the **Parts** drawer.',
      'led-not-after-resistor':
        'The LED’s long leg must share a column with the resistor’s free leg.',
      'needs-two-leds': 'Add a second LED.',
      'short-circuit': SHORT,
      'not-one-path':
        'The LEDs must follow each other on one path: the first LED’s short leg shares a column with the second LED’s long leg. The last short leg goes to the − rail.',
      'led-current': 'The current through the LEDs isn’t right yet.',
      'leds-dark': 'The LEDs are dark. Check every LED has its long leg towards the + side.',
    },
    deeper: {
      'the-sums':
        'With two red LEDs the resistor gets about 9 − 2 × 1.8 = 5.4 V, so the current is about 5.4 / 330 ≈ 16 mA. With three LEDs it would get about 3.6 V, so about 11 mA. With five there would be no voltage left to push any current at all.',
    },
  },
  {
    id: 'side-by-side-leds',
    topic: 'basics',
    title: 'Side by side',
    summary: 'Give a second LED its own path from + to −, next to the first one.',
    complete:
      'Each LED has its own path, with its own resistor. Paths side by side like this are called parallel. Each path gets the full battery voltage, so both LEDs glow well.',
    parts: [
      res('r1', '+', 'a1', 470),
      led('red', 'a1', '-', 'red'),
      res('r2', '+', 'a2', 470),
      led('green', 'a2', '-', 'green'),
    ],
    steps: [
      {
        id: 'second-resistor',
        text: 'The red LED already has a path. Start a second one. Add a **resistor** from the second red wire to the empty column next to it. Set its **Resistance** to 470 Ω.',
        add: ['r2'],
        play: [{ set: ['r2', 'resistance', 470] }],
        check: [
          exists('needs-second-resistor', 'resistor', 2, { resistance: { min: 400, max: 560 } }),
          noShort(),
        ],
      },
      {
        id: 'second-led',
        text: 'Add an **LED** from the new resistor’s free leg to the black wire. Set its **Colour** to green. Press **Run**. Both LEDs glow.',
        add: ['green'],
        play: [{ set: ['green', 'colour', 'green'] }, { run: 0.2 }],
        check: [
          exists('needs-green-led', 'led', 1, GREEN),
          series('green-path', ['resistor', sel('led', GREEN)]),
          series('red-path', ['resistor', sel('led', RED)]),
          current(
            'green-current',
            sel('led', GREEN),
            { min: 0.008, max: 0.02 },
            { tooLow: 'green-dark' },
          ),
          current('red-current', sel('led', RED), { min: 0.008, max: 0.02 }),
        ],
      },
    ],
    hints: {
      'needs-second-resistor':
        'Add a second resistor and set its **Resistance** to 470 Ω, the same as the first one.',
      'short-circuit': SHORT,
      'needs-green-led': 'Add an LED, select it and set its **Colour** to green.',
      'green-path':
        'The green LED needs its own path: + rail, new resistor, green LED, − rail. Its long leg goes by the resistor.',
      'red-path': 'The red LED’s path is broken. Put back the parts that were there at the start.',
      'green-current': 'The green LED’s current isn’t right yet.',
      'green-dark': 'The green LED is dark. Check its long leg is on the resistor side.',
      'red-current': 'The red LED isn’t getting its usual current. Check its path is still whole.',
    },
    deeper: {
      'more-paths':
        'The battery gives each path what it needs, so the total current is the sum of the paths: about 15 mA + 14 mA. The more paths you add, the more current the battery must supply, and the sooner it runs flat.',
    },
  },
  {
    id: 'spin-a-motor',
    topic: 'motors-and-movement',
    title: 'Spin a motor',
    summary: 'Use a battery pack and a switch to run a small DC motor.',
    complete:
      'The motor spins! A motor turns electric current into movement. It needs much more current than an LED, so it runs from a pack of four AA batteries.',
    supply: { def: 'battery-pack-4aa' },
    parts: [
      toggle('switch', '+', 'feed', true),
      part('motor', 'dc-motor', { positive: 'feed', negative: '-' }),
    ],
    steps: [
      {
        id: 'add-motor',
        text: 'Add a **DC motor**. Put its − leg in the black wire’s column, and its + leg in the empty column next to it.',
        add: ['motor'],
        check: [
          exists('needs-motor', 'dc-motor'),
          sameNet('motor-minus', pin('dc-motor', 'negative'), MINUS),
        ],
      },
      {
        id: 'add-switch',
        text: 'Add a **Toggle switch** from the red wire to the motor’s + leg. Select it and tick **Switch on**. Then press **Run**.',
        add: ['switch'],
        play: [{ set: ['switch', 'on', true] }, { run: 0.5 }],
        check: [
          exists('needs-switch', 'toggle-switch'),
          noShort(),
          series('switch-not-in-series', ['toggle-switch', 'dc-motor']),
          current('motor-current', 'dc-motor', { min: 0.01 }, { tooLow: 'motor-still' }),
        ],
      },
    ],
    hints: {
      'needs-motor': 'Drag a **DC motor** from the **Parts** drawer.',
      'motor-minus': 'One leg of the motor must share a column with the black wire.',
      'needs-switch': 'Drag a **Toggle switch** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'switch-not-in-series':
        'The switch and the motor must make one loop: + rail, switch, motor, − rail.',
      'motor-current': 'The motor isn’t getting the right current yet.',
      'motor-still': 'The motor isn’t spinning. Is the switch on? Tick **Switch on**.',
    },
    deeper: {
      'swap-the-legs':
        'A DC motor turns one way when current goes in at its + leg. Swap its legs and it turns the other way. That is how a toy car drives backwards: a switch swaps the motor’s legs.',
    },
  },
  {
    id: 'usb-desk-lamp',
    topic: 'basics',
    title: 'USB desk lamp',
    summary: 'Build a white desk lamp that runs from a 5 V USB supply.',
    complete:
      'Your lamp works from USB. A white LED needs about 3 V, more than a red one. With only 5 V to start with, a small 220 Ω resistor is enough.',
    supply: { def: 'usb-supply' },
    parts: [
      res('resistor', '+', 'a', 220),
      led('lamp', 'a', 'b', 'white'),
      toggle('switch', 'b', '-', true),
    ],
    steps: [
      {
        id: 'add-led',
        text: 'Add an **LED** with its long leg in the resistor’s free column. Select it and set its **Colour** to white.',
        add: ['lamp'],
        play: [{ set: ['lamp', 'colour', 'white'] }],
        check: [
          exists('needs-white-led', 'led', 1, WHITE),
          series('led-not-after-resistor', ['resistor'], PLUS, pin('led', 'anode', WHITE)),
        ],
      },
      {
        id: 'add-switch',
        text: 'Add a **Toggle switch** from the LED’s short leg to the black wire. Tick **Switch on** and press **Run**.',
        add: ['switch'],
        play: [{ set: ['switch', 'on', true] }, { run: 0.2 }],
        check: [
          exists('needs-switch', 'toggle-switch'),
          noShort(),
          series('lamp-loop', ['resistor', 'led', 'toggle-switch']),
          current('lamp-current', 'led', { min: 0.004, max: 0.02 }, { tooLow: 'lamp-off' }),
        ],
      },
    ],
    hints: {
      'needs-white-led': 'Add an LED, select it and set its **Colour** to white.',
      'led-not-after-resistor':
        'The LED’s long leg must share a column with the resistor’s free leg.',
      'needs-switch': 'Drag a **Toggle switch** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'lamp-loop': 'The loop must go + rail, resistor, LED, switch, − rail.',
      'lamp-current': 'The lamp’s current isn’t right yet.',
      'lamp-off': 'The lamp is off. Is the switch on? Is the LED the right way round?',
    },
    deeper: {
      'usb-volts':
        'USB gives 5 V. A white LED drops about 3 V, so the resistor gets about 2 V, and 2 / 220 ≈ 9 mA. On a 9 V battery the same resistor would let about 27 mA through: too much for an LED all day.',
    },
  },
  {
    id: 'pocket-torch',
    topic: 'basics',
    title: 'Pocket torch',
    summary: 'Build a tiny torch from a coin cell, an LED and a push button.',
    complete:
      'Your torch shines while you press the button. A coin cell gives 3 V, so a small 47 Ω resistor is enough. The cell itself also holds the current back a little.',
    supply: { def: 'coin-cell' },
    parts: [button('button', '+', 'feed'), res('resistor', 'feed', 'a', 47), led('led', 'a', '-')],
    steps: [
      {
        id: 'add-resistor',
        text: 'The LED’s short leg is joined to the − rail. Add a **resistor** with one leg in the LED’s long-leg column. Set its **Resistance** to 47 Ω.',
        add: ['resistor'],
        play: [{ set: ['resistor', 'resistance', 47] }],
        check: [
          exists('needs-resistor', 'resistor'),
          resistorTo('resistor-not-to-led', pin('led', 'anode')),
        ],
      },
      {
        id: 'add-button',
        text: 'Add a **Push button** from the red wire to the resistor’s free leg. Press **Run**, then hold **Press and hold**. The torch lights.',
        add: ['button'],
        play: [{ stimulus: ['button', 'pressed', true] }, { run: 0.2 }],
        check: [
          exists('needs-button', 'push-button'),
          noShort(),
          series('torch-loop', ['push-button', 'resistor', 'led']),
          current('torch-current', 'led', { min: 0.004, max: 0.03 }, { tooLow: 'torch-off' }),
        ],
      },
    ],
    hints: {
      'needs-resistor': 'Drag a resistor from the **Parts** drawer.',
      'resistor-not-to-led': 'One leg of the resistor must share a column with the LED’s long leg.',
      'needs-button': 'Drag a **Push button** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'torch-loop': 'The loop must go + rail, button, resistor, LED, − rail.',
      'torch-current': 'The torch’s current isn’t right yet.',
      'torch-off': 'The torch is dark. Hold the button down with **Press and hold** while it runs.',
    },
    deeper: {
      'internal-resistance':
        'Every battery has a little resistance inside it. A CR2032 coin cell has quite a lot, often 10 Ω or more, so it can’t push a big current. That is why cheap key-ring torches often have no resistor at all.',
    },
  },
  {
    id: 'too-few-volts',
    topic: 'basics',
    title: 'Too few volts',
    summary: 'One AA battery runs a vibration motor. Will it light an LED too?',
    complete:
      'The motor buzzed but the LED stayed dark. A red LED needs about 1.8 V before any real current flows. One AA battery gives only 1.5 V. The motor is happy with less.',
    supply: { def: 'aa-battery' },
    parts: [
      button('button', '+', 'feed'),
      part('motor', 'vibration-motor', { positive: 'feed', negative: '-' }),
      led('led', 'feed', '-', 'red'),
    ],
    steps: [
      {
        id: 'add-motor',
        text: 'Add a **Vibration motor**. Its − leg goes in the black wire’s column. Its + leg goes in the empty column next to it.',
        add: ['motor'],
        check: [
          exists('needs-motor', 'vibration-motor'),
          sameNet('motor-minus', pin('vibration-motor', 'negative'), MINUS),
        ],
      },
      {
        id: 'add-button',
        text: 'Add a **Push button** from the red wire to the motor’s + leg. Press **Run** and hold **Press and hold**. The motor buzzes.',
        add: ['button'],
        carry: false,
        play: [{ stimulus: ['button', 'pressed', true] }, { run: 0.3 }],
        check: [
          exists('needs-button', 'push-button'),
          noShort(),
          series('button-not-in-series', ['push-button', 'vibration-motor']),
          current('motor-current', 'vibration-motor', { min: 0.005 }, { tooLow: 'motor-still' }),
        ],
      },
      {
        id: 'add-led',
        text: 'Add an **LED** next to the motor. Its long leg goes with the motor’s + leg. Its short leg goes to the − side. Press **Run** and hold the button again. Does the LED light?',
        add: ['led'],
        play: [{ run: 0.3 }],
        check: [
          exists('needs-led', 'led'),
          sameNet('led-not-across-motor', pin('led', 'anode'), pin('vibration-motor', 'positive')),
          sameNet('led-not-across-motor', pin('led', 'cathode'), MINUS),
          current('motor-current', 'vibration-motor', { min: 0.005 }, { tooLow: 'motor-still' }),
          current('led-current', 'led', { max: 0.0005 }),
        ],
      },
    ],
    hints: {
      'needs-motor': 'Drag a **Vibration motor** from the **Parts** drawer.',
      'motor-minus': 'One leg of the motor must share a column with the black wire.',
      'needs-button': 'Drag a **Push button** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'button-not-in-series':
        'The button and the motor must make one loop: + rail, button, motor, − rail.',
      'motor-current': 'The motor isn’t getting the right current yet.',
      'motor-still':
        'The motor is still. Hold the button down with **Press and hold** while it runs.',
      'needs-led': 'Drag an **LED** from the **Parts** drawer.',
      'led-not-across-motor':
        'The LED goes across the motor: its long leg in the motor’s + column, its short leg on the − side.',
      'led-current':
        'Current is flowing through the LED. Is the battery still a single AA at 1.5 V? Select it and check its **Voltage**.',
    },
    deeper: {
      'turn-on-voltage':
        'An LED is a kind of diode. Below its turn-on voltage almost no current flows: about 1.8 V for red, 2.1 V for green and 3 V for blue or white. Two AA batteries in a row (3 V) would light the red LED, but then it would need a resistor.',
    },
  },
];
