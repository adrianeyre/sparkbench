/** Missions: Logic and digital. */
import {
  astable555,
  button,
  cap,
  CD40_GATE_PINS,
  hex,
  led,
  part,
  quadGate,
  res,
  toggle,
} from '../templates/specs/parts';
import {
  current,
  exists,
  MINUS,
  not,
  noShort,
  pin,
  PLUS,
  sameNet,
  sel,
  series,
  toggles,
  type MissionSpec,
} from './types';

const FIVE_VOLTS = { def: 'battery', settings: { voltage: 5 } } as const;

const blink = { keepRunning: 'keep-running', neverOn: 'never-on', neverOff: 'never-off' };

/** An LED (optionally of one colour) that flashes on and off over `window` seconds. */
const ledBlinks = (window: number, colour?: string, reasons = blink) =>
  toggles(
    reasons,
    (band, reason, w) =>
      current(reason, colour ? sel('led', { colour: { oneOf: [colour] } }) : 'led', band, {
        window: w,
      }),
    0.0005,
    0.002,
    window,
  );

const ledOn = (reason: string, window?: number) =>
  current(reason, 'led', { min: 0.002 }, window === undefined ? {} : { window });
const ledOff = (reason: string, window?: number) =>
  current(reason, 'led', { max: 0.0005 }, window === undefined ? {} : { window });

const SHORT = {
  'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
};

export const LOGIC: MissionSpec[] = [
  {
    id: 'and-gate-pair',
    topic: 'logic-and-digital',
    title: 'Both buttons',
    summary: 'Use an AND gate so an LED lights only when two buttons are held at once.',
    complete:
      'Your AND gate works. One button is not enough. Only A and B together make the output high. Some machines use this so you need both hands on the buttons.',
    supply: FIVE_VOLTS,
    parts: [
      quadGate('and', 'and-gate', [['a', 'b', 'y']]),
      button('button-a', '+', 'a'),
      res('a-pull-down', 'a', '-', 10000),
      button('button-b', '+', 'b'),
      res('b-pull-down', 'b', '-', 10000),
      res('led-resistor', 'y', 'led-a', 330),
      led('led', 'led-a', '-', 'green'),
    ],
    steps: [
      {
        id: 'add-button-a',
        text: 'The AND gate chip is ready, with an LED on its output. Add a **push button** from the + side to input A, where the first 10 kΩ resistor is. Press **Run** and hold it with **Press and hold**. The LED stays dark: one input is not enough.',
        add: ['button-a'],
        check: [
          exists('needs-button', 'push-button'),
          noShort(),
          series('button-a-not-on-input', ['push-button'], PLUS, pin('and-gate', '1')),
          ledOff('led-on-with-one', 0.5),
        ],
        play: [{ stimulus: ['button-a', 'pressed', true] }, { run: 0.6 }],
      },
      {
        id: 'add-button-b',
        text: 'Add a second **push button** from the + side to input B. Press **Run** and hold both buttons. Now the LED lights.',
        add: ['button-b'],
        check: [
          exists('needs-second-button', 'push-button', 2),
          series('button-b-not-on-input', ['push-button'], PLUS, pin('and-gate', '2')),
          ledOn('led-off-with-both', 0.3),
        ],
        play: [
          { stimulus: ['button-a', 'pressed', true] },
          { stimulus: ['button-b', 'pressed', true] },
          { run: 0.5 },
        ],
      },
    ],
    hints: {
      ...SHORT,
      'needs-button': 'Drag a push button from the **Parts** drawer.',
      'button-a-not-on-input':
        'One side of the button must join the + side. The other side must join input A (Pin 1), by the first 10 kΩ resistor.',
      'led-on-with-one':
        'The LED should stay dark with one button. Check that the button goes to input A, not to the output.',
      'needs-second-button': 'Add a second push button for input B.',
      'button-b-not-on-input':
        'The second button must join input B (Pin 2), by the second 10 kΩ resistor.',
      'led-off-with-both':
        'The LED is off. Hold both buttons at the same time, and check where the second one goes.',
    },
    deeper: {
      'truth-table':
        'A **truth table** lists every input and the output:\n\n- A low, B low: output low\n- A high, B low: output low\n- A low, B high: output low\n- A high, B high: output high\n\nThe 10 kΩ **pull-down** resistors hold each input low when its button is up. Without them, an input joined to nothing could read either way.',
    },
  },
  {
    id: 'not-gate-flip',
    topic: 'logic-and-digital',
    title: 'Upside-down logic',
    summary:
      'A NOT gate turns high into low and low into high. Use one to turn an LED off with a button.',
    complete:
      'Your NOT gate flips its input. Button up: the input is low, so the output is high and the LED is on. Button down: the input is high, so the LED goes off.',
    parts: [
      hex('not', 'cd4069-not', [['a', 'y']]),
      res('pull-down', 'a', '-', 10000),
      button('button', '+', 'a'),
      res('led-resistor', 'y', 'led-a', 1000),
      led('led', 'led-a', '-', 'red'),
    ],
    steps: [
      {
        id: 'add-led',
        text: 'This chip holds six NOT gates. The first one’s input is held low by a 10 kΩ resistor. Add an **LED** from the resistor on its output to the − side. Press **Run**. The input is low, so the LED lights.',
        add: ['led'],
        check: [
          exists('needs-led', 'led'),
          noShort(),
          series('led-not-on-output', ['resistor', 'led'], pin('cd4069-not', '2'), MINUS),
          ledOn('led-off-at-rest', 0.3),
        ],
        play: [{ run: 0.5 }],
      },
      {
        id: 'add-button',
        text: 'Add a **push button** from the + side to the gate’s input. Press **Run** and hold the button with **Press and hold**. The input goes high, so the LED goes out.',
        add: ['button'],
        check: [
          exists('needs-button', 'push-button'),
          series('button-not-on-input', ['push-button'], PLUS, pin('cd4069-not', '1')),
          ledOff('led-on-when-pressed', 0.3),
        ],
        play: [{ stimulus: ['button', 'pressed', true] }, { run: 0.5 }],
      },
    ],
    hints: {
      ...SHORT,
      'needs-led': 'Drag an LED from the **Parts** drawer.',
      'led-not-on-output':
        'The LED must make a chain with the 1 kΩ resistor, from the gate’s output (Pin 2) to −. Its long leg goes by the resistor.',
      'led-off-at-rest':
        'The LED should be on while the input is low. Check which way round the LED is.',
      'needs-button': 'Drag a push button from the **Parts** drawer.',
      'button-not-on-input':
        'The button must join the + side to the gate’s input (Pin 1), by the 10 kΩ resistor.',
      'led-on-when-pressed':
        'The LED is still on. Hold the button down, and check it joins + to the input.',
    },
    deeper: {
      cmos: 'This is a **CMOS** chip (the 4000 series). It runs on anything from 3 V to 15 V, so the 9 V battery is fine. Its inputs draw almost no current, which is why a 10 kΩ pull-down is plenty to hold one low. A NOT gate is also called an **inverter**.',
    },
  },
  {
    id: 'xor-two-switches',
    topic: 'logic-and-digital',
    title: 'Different or the same',
    summary: 'An XOR gate lights its LED when two switches are different, and not when they match.',
    complete:
      'Your XOR gate spots a difference. One switch on: the LED lights. Both on: they match, so it goes out. Two-way light switches on stairs work the same way.',
    parts: [
      quadGate('xor', 'cd4070-xor', [['a', 'b', 'y']], CD40_GATE_PINS),
      toggle('switch-a', '+', 'a', true),
      res('a-pull-down', 'a', '-', 10000),
      toggle('switch-b', '+', 'b', true),
      res('b-pull-down', 'b', '-', 10000),
      res('led-resistor', 'y', 'led-a', 1000),
      led('led', 'led-a', '-', 'green'),
    ],
    steps: [
      {
        id: 'add-switch-a',
        text: 'Add a **toggle switch** from the + side to input A of the XOR gate. Select it and tick **Switch on**. Press **Run**. The inputs differ, so the LED lights.',
        add: ['switch-a'],
        check: [
          exists('needs-switch', 'toggle-switch'),
          noShort(),
          series('switch-a-not-on-input', ['toggle-switch'], PLUS, pin('cd4070-xor', '1')),
          ledOn('led-off-when-different', 0.3),
        ],
        play: [{ set: ['switch-a', 'on', true] }, { run: 0.5 }],
      },
      {
        id: 'add-switch-b',
        text: 'Add a second **toggle switch** from the + side to input B. Tick **Switch on** for it too. Press **Run**. Now the inputs match, so the LED goes out.',
        add: ['switch-b'],
        check: [
          exists('needs-second-switch', 'toggle-switch', 2),
          series('switch-b-not-on-input', ['toggle-switch'], PLUS, pin('cd4070-xor', '2')),
          ledOff('led-on-when-same', 0.3),
        ],
        play: [{ set: ['switch-b', 'on', true] }, { run: 0.5 }],
      },
    ],
    hints: {
      ...SHORT,
      'needs-switch': 'Drag a toggle switch from the **Parts** drawer.',
      'switch-a-not-on-input':
        'The switch must join the + side to input A (Pin 1), by the first 10 kΩ resistor.',
      'led-off-when-different':
        'The LED should be on. Is the switch ticked **Switch on**? Does it go to input A?',
      'needs-second-switch': 'Add a second toggle switch for input B.',
      'switch-b-not-on-input':
        'The second switch must join the + side to input B (Pin 2), by the second 10 kΩ resistor.',
      'led-on-when-same':
        'The LED is still on. Tick **Switch on** for the second switch, so both inputs are high.',
    },
    deeper: {
      adding:
        'XOR means **exclusive OR**: A or B, but not both. It is also how a computer adds two bits. 0 + 1 = 1 and 1 + 0 = 1, but 1 + 1 = 10 in binary: the units bit is 0 again, and a carry goes on to the next column.',
    },
  },
  {
    id: 'latch-memory',
    topic: 'logic-and-digital',
    title: 'One bit of memory',
    summary: 'Two NOR gates that feed each other remember which button you pressed last.',
    complete:
      'Your latch remembers. Tap set and the LED stays on after you let go. Tap reset and it stays off. Memory chips hold billions of tiny circuits like this.',
    parts: [
      quadGate(
        'nor',
        'cd4001-nor',
        [
          ['reset', 'q-bar', 'q'],
          ['set', 'q', 'q-bar'],
        ],
        CD40_GATE_PINS,
      ),
      button('set-button', '+', 'set'),
      res('set-pull-down', 'set', '-', 10000),
      button('reset-button', '+', 'reset'),
      res('reset-pull-down', 'reset', '-', 10000),
      cap('power-on-reset', '+', 'reset', 1e-6),
      res('led-resistor', 'q', 'led-a', 1000),
      led('led', 'led-a', '-', 'red'),
    ],
    steps: [
      {
        id: 'add-set',
        text: 'Two NOR gates are joined in a loop, with an LED on one output. Add a **push button** from the + side to the **set** input. Press **Run**. Tap the button with **Press and hold**, then let go. The LED stays on.',
        add: ['set-button'],
        check: [
          exists('needs-button', 'push-button'),
          noShort(),
          series('set-not-on-input', ['push-button'], PLUS, pin('cd4001-nor', '5')),
          ledOn('led-forgot', 0.5),
        ],
        play: [
          { run: 0.3 },
          { stimulus: ['set-button', 'pressed', true] },
          { run: 0.2 },
          { stimulus: ['set-button', 'pressed', false] },
          { run: 0.7 },
        ],
      },
      {
        id: 'add-reset',
        text: 'Add a second **push button** from the + side to the **reset** input. Press **Run**. Tap set, then tap reset. The LED goes off and stays off.',
        add: ['reset-button'],
        check: [
          exists('needs-second-button', 'push-button', 2),
          series('reset-not-on-input', ['push-button'], PLUS, pin('cd4001-nor', '1')),
          not('never-set', ledOff('never-set', 1.5)),
          ledOff('led-not-reset', 0.4),
        ],
        play: [
          { run: 0.3 },
          { stimulus: ['set-button', 'pressed', true] },
          { run: 0.2 },
          { stimulus: ['set-button', 'pressed', false] },
          { run: 0.3 },
          { stimulus: ['reset-button', 'pressed', true] },
          { run: 0.2 },
          { stimulus: ['reset-button', 'pressed', false] },
          { run: 0.6 },
        ],
      },
    ],
    hints: {
      ...SHORT,
      'needs-button': 'Drag a push button from the **Parts** drawer.',
      'set-not-on-input':
        'The button must join the + side to the set input (Pin 5), by the 10 kΩ resistor with nothing else on it.',
      'led-forgot':
        'The LED isn’t staying on. Press **Run**, tap the set button and let go, then watch.',
      'needs-second-button': 'Add a second push button for reset.',
      'reset-not-on-input':
        'The second button must join the + side to the reset input (Pin 1), next to the small capacitor.',
      'never-set': 'The LED never came on. Tap the set button first.',
      'led-not-reset':
        'The LED is still on. Tap the reset button, and check that it joins + to the reset input.',
    },
    deeper: {
      feedback:
        'Each NOR gate’s output feeds the other’s input. Once the LED side is high, it holds the other gate low, which holds it high: the loop keeps itself going. This is called a **set–reset latch**. The 1 µF capacitor gives reset a short push when the power comes on, so the latch always starts off.',
    },
  },
  {
    id: 'schmitt-clock',
    topic: 'logic-and-digital',
    title: 'Make a clock',
    summary:
      'One Schmitt NOT gate, a resistor and a capacitor make a steady beat that flashes an LED.',
    complete:
      'You made a clock. The gate charges the capacitor through the resistor until it flips, then empties it until it flips back. Every digital circuit needs a beat like this.',
    supply: FIVE_VOLTS,
    parts: [
      hex('schmitt', 'schmitt-inverter', [['cap', 'out']]),
      res('feedback', 'out', 'cap', 47000),
      cap('timing-cap', 'cap', '-', 10e-6),
      res('led-resistor', 'out', 'led-a', 330),
      led('led', 'led-a', '-', 'blue'),
    ],
    steps: [
      {
        id: 'add-capacitor',
        text: 'This chip holds six Schmitt NOT gates. An LED is on the first gate’s output. Add a **capacitor** from the gate’s input to the − side, + leg on the input. Set its **Capacitance** to 10 µF.',
        add: ['timing-cap'],
        check: [
          exists('needs-capacitor', 'capacitor'),
          noShort(),
          sameNet('cap-not-on-input', pin('capacitor', 'positive'), pin('schmitt-inverter', '1')),
          sameNet('cap-minus', pin('capacitor', 'negative'), MINUS),
        ],
        play: [{ set: ['timing-cap', 'capacitance', 10e-6] }],
      },
      {
        id: 'add-feedback',
        text: 'Now add a **resistor** from the gate’s output back to its input. Set its **Resistance** to 47 kΩ. Press **Run** and watch the LED flash.',
        add: ['feedback'],
        check: [
          exists('needs-resistor', 'resistor', 2),
          series(
            'feedback-not-in-loop',
            [sel('resistor', { resistance: { min: 10000, max: 100000 } })],
            pin('schmitt-inverter', '2'),
            pin('schmitt-inverter', '1'),
          ),
          ledBlinks(1.5),
        ],
        play: [{ set: ['feedback', 'resistance', 47000] }, { run: 2.5 }],
      },
    ],
    hints: {
      ...SHORT,
      'needs-resistor': 'Drag a resistor from the **Parts** drawer.',
      'feedback-not-in-loop':
        'The resistor must go from the gate’s output (Pin 2) back to its input (Pin 1). Set it between 10 kΩ and 100 kΩ, such as 47 kΩ.',
      'needs-capacitor': 'Drag a capacitor from the **Parts** drawer.',
      'cap-not-on-input': 'The capacitor’s + leg must join the gate’s input (Pin 1).',
      'cap-minus': 'The capacitor’s − leg must join the − side.',
      'keep-running': 'Keep it running for a couple of seconds so you can see it flash.',
      'never-on': 'The LED hasn’t come on. Check which way round it is.',
      'never-off':
        'The LED stays on. Is the capacitor set to 10 µF, and the resistor to 47 kΩ? Big values take a long time.',
    },
    deeper: {
      hysteresis:
        'A Schmitt gate has two switching levels. Its output goes low when the input rises past about 3 V, but only goes high again when the input falls below about 2 V. That gap is called **hysteresis**. Without it, the gate would chatter at a single level instead of making a clean beat.',
    },
  },
  {
    id: 'flip-flop-halves',
    topic: 'logic-and-digital',
    title: 'Half speed',
    summary:
      'A D flip-flop can flip once per clock beat. That makes a light that flashes half as fast.',
    complete:
      'The green LED flashes at half the speed of the yellow clock LED. Each rising beat copies the flip-flop’s opposite output back in, so it flips every time. Chain more and you halve again and again.',
    supply: FIVE_VOLTS,
    parts: [
      ...astable555('clock', 'clk', 1000, 22000, 22e-6),
      part('flip-flop', 'd-flip-flop', {
        '14': '+',
        '7': '-',
        '1': '+',
        '4': '+',
        '3': 'clk',
        '2': 'd',
        '6': 'q-bar',
        '5': 'q',
      }),
      res('clock-led-resistor', 'clk', 'clock-a', 330),
      led('clock-led', 'clock-a', '-', 'yellow'),
      res('half-led-resistor', 'q', 'half-a', 330),
      led('half-led', 'half-a', '-', 'red'),
    ],
    steps: [
      {
        id: 'feed-back',
        text: 'A 555 clock flashes the yellow LED and drives the flip-flop’s clock input. Add a **Wire** from the flip-flop’s Q̄ output (Pin 6) to its D input (Pin 2).',
        link: [['d', 'q-bar']],
        check: [
          noShort(),
          sameNet('d-not-to-q-bar', pin('d-flip-flop', '2'), pin('d-flip-flop', '6')),
        ],
      },
      {
        id: 'add-led',
        text: 'Add an **LED** from the resistor on the Q output (Pin 5) to the − side. Press **Run**. Count the flashes: the new LED flashes once for every two yellow ones.',
        add: ['half-led'],
        check: [
          exists('needs-led', 'led', 2),
          series(
            'led-not-on-q',
            ['resistor', sel('led', { colour: { oneOf: ['red'] } })],
            pin('d-flip-flop', '5'),
            MINUS,
          ),
          ledBlinks(3, 'red'),
        ],
        play: [{ run: 4 }],
      },
    ],
    hints: {
      ...SHORT,
      'd-not-to-q-bar': 'Join the flip-flop’s Q̄ output (Pin 6) to its D input (Pin 2) with a Wire.',
      'needs-led': 'Drag an LED from the **Parts** drawer.',
      'led-not-on-q':
        'The new LED must make a chain with the resistor on the Q output (Pin 5), down to −. Its long leg goes by the resistor.',
      'keep-running': 'Keep it running for a few seconds to see both LEDs flash.',
      'never-on':
        'The new LED hasn’t come on. Check which way round it is, and the Wire from Q̄ to D.',
      'never-off': 'The new LED stays on. Check the Wire from Q̄ to D.',
    },
    deeper: {
      dividing:
        'On each rising clock edge, a D flip-flop copies D to Q. With Q̄ fed back to D, the next value is always the opposite of now, so Q flips on every beat. Two beats make one full flash: the frequency is **divided by two**. Clocks in watches start at 32 768 beats a second and divide by two fifteen times to get one beat a second.',
    },
  },
  {
    id: 'store-a-bit',
    topic: 'logic-and-digital',
    title: 'Store a bit',
    summary:
      'A D flip-flop copies its data input only when the clock button is pressed. Then it holds it.',
    complete:
      'Your flip-flop stored a bit. The data switch set what to save, and the clock button said when. The LED keeps that value until the next clock press, whatever the switch does.',
    supply: FIVE_VOLTS,
    parts: [
      part('flip-flop', 'd-flip-flop', {
        '14': '+',
        '7': '-',
        '1': '+',
        '4': '+',
        '2': 'data',
        '3': 'clock',
        '5': 'q',
      }),
      toggle('data-switch', '+', 'data', true),
      res('data-pull-down', 'data', '-', 10000),
      button('clock-button', '+', 'clock'),
      res('clock-pull-down', 'clock', '-', 10000),
      res('led-resistor', 'q', 'led-a', 330),
      led('led', 'led-a', '-', 'green'),
    ],
    steps: [
      {
        id: 'add-data-switch',
        text: 'Add a **toggle switch** from the + side to the flip-flop’s D input (Pin 2). Tick **Switch on**. Press **Run**. The LED stays dark: D is high, but nothing has told the flip-flop to copy it yet.',
        add: ['data-switch'],
        check: [
          exists('needs-switch', 'toggle-switch'),
          noShort(),
          series('switch-not-on-d', ['toggle-switch'], PLUS, pin('d-flip-flop', '2')),
          ledOff('led-on-too-soon', 0.4),
        ],
        play: [{ set: ['data-switch', 'on', true] }, { run: 0.5 }],
      },
      {
        id: 'add-clock-button',
        text: 'Add a **push button** from the + side to the clock input (Pin 3). Press **Run**. Tap the button with **Press and hold** and let go. The LED lights and stays lit.',
        add: ['clock-button'],
        check: [
          exists('needs-button', 'push-button'),
          series('button-not-on-clock', ['push-button'], PLUS, pin('d-flip-flop', '3')),
          ledOn('bit-not-stored', 0.4),
        ],
        play: [
          { run: 0.2 },
          { stimulus: ['clock-button', 'pressed', true] },
          { run: 0.2 },
          { stimulus: ['clock-button', 'pressed', false] },
          { run: 0.6 },
        ],
      },
    ],
    hints: {
      ...SHORT,
      'needs-switch': 'Drag a toggle switch from the **Parts** drawer.',
      'switch-not-on-d':
        'The switch must join the + side to the D input (Pin 2), by the first 10 kΩ resistor.',
      'led-on-too-soon':
        'The LED came on before any clock press. Check that the switch goes to D (Pin 2), not to the clock input.',
      'needs-button': 'Drag a push button from the **Parts** drawer.',
      'button-not-on-clock':
        'The button must join the + side to the clock input (Pin 3), by the second 10 kΩ resistor.',
      'bit-not-stored':
        'The LED is off. Is the data switch on? Tap the clock button once and let go.',
    },
    deeper: {
      edges:
        'The flip-flop acts only at the moment the clock goes from low to high: the **rising edge**. The rest of the time, D can change and Q ignores it. Computers use rows of flip-flops like this, called **registers**, all sharing one clock, so every bit changes at the same instant.',
    },
  },
];
