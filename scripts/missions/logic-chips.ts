/** Missions: the logic chips (#275), in the Logic and digital topic. */
import {
  adder283,
  chaser4017,
  clock555,
  comparator85,
  counter161,
  counter4026,
  decoder138,
  decoder4511,
  dipSwitches,
  oscillator4060,
} from '../templates/specs/logic-chips';
import { button, ledWithResistor, part, res } from '../templates/specs/parts';
import {
  any,
  current,
  exists,
  MINUS,
  netVoltage,
  noShort,
  pin,
  PLUS,
  sameNet,
  sel,
  series,
  toggles,
  type MissionSpec,
} from './types';

const topic = 'logic-and-digital';
const FIVE_VOLTS = { def: 'battery', settings: { voltage: 5 } } as const;
const NINE_VOLTS = { def: 'battery', settings: { voltage: 9 } } as const;

const SHORT = {
  'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
};

const BLINK = { keepRunning: 'keep-running', neverOn: 'never-on', neverOff: 'never-off' };
const BLINK_HINTS = {
  'keep-running': 'Press **Run** and let it run for a few seconds.',
  'never-on': 'An LED never lit. Check each LED is the right way round, long leg by the chip.',
  'never-off': 'An LED never went out. Check the clock reaches the chip’s clock Pin.',
};

/** Every LED (or one colour of LED) goes on and off within `window` seconds. */
const ledsBlink = (window: number, colour?: string) =>
  toggles(
    BLINK,
    (band, reason, w) =>
      current(reason, colour ? sel('led', { colour: { oneOf: [colour] } }) : 'led', band, {
        window: w,
      }),
    0.0005,
    0.002,
    window,
  );

/** A chip's Pin is high (above 60% of the supply) or low (below 1 V). */
const high = (reason: string, kind: string, p: string, volts: number) =>
  netVoltage(reason, pin(kind, p), { min: 0.6 * volts });
const low = (reason: string, kind: string, p: string) =>
  netVoltage(reason, pin(kind, p), { max: 1 });

/** Either decoder of the CD4511 Family: each Step check names both. */
const DECODERS = ['cd4511-decoder', 'decoder-74hc4511'] as const;

export const LOGIC_CHIP_MISSIONS: MissionSpec[] = [
  {
    id: 'cd4017-led-chaser',
    topic,
    title: 'LED chaser with a 555 and CD4017',
    summary:
      'A 555 ticks and a CD4017 counts the ticks. Use them to make a light run along a row of LEDs.',
    complete:
      'Your chaser runs! The 555 makes the ticks. The CD4017 moves its one high output on with each tick. Q4 joins Reset, so it counts 0, 1, 2, 3 and starts again.',
    supply: NINE_VOLTS,
    parts: [...clock555('clock-out', 47000, 10e-6), ...chaser4017('clock-out')],
    steps: [
      {
        id: 'add-counter',
        text: 'The 555 clock and three LEDs are ready. Add the **CD4017** decade counter across the middle gap, notch to the left. Its CLK Pin (14) is on the 555’s output. Press **Run**: the light steps from LED to LED.',
        add: ['counter'],
        check: [
          exists('needs-counter', 'cd4017-counter'),
          noShort(),
          sameNet('clock-not-on-clk', pin('timer-555', '3'), pin('cd4017-counter', '14')),
          ledsBlink(3),
        ],
        play: [{ run: 4 }],
      },
      {
        id: 'add-fourth-led',
        text: 'Add a fourth **LED** from Q3 (Pin 7) to the row of LED legs by the resistor. Press **Run**: now the light runs along all four.',
        add: ['led-4'],
        check: [
          exists('needs-fourth-led', 'led', 4),
          sameNet('led-not-on-q3', pin('cd4017-counter', '7'), pin('led', 'anode')),
          ledsBlink(3),
        ],
        play: [{ run: 4 }],
      },
    ],
    hints: {
      ...SHORT,
      ...BLINK_HINTS,
      'needs-counter': 'Drag a CD4017 decade counter from the **Parts** drawer.',
      'clock-not-on-clk':
        'The chip’s CLK Pin (14) must join the 555’s output (Pin 3). Put the chip where its Ghost hint shows.',
      'needs-fourth-led': 'Drag one more LED from the **Parts** drawer.',
      'led-not-on-q3':
        'The new LED goes from Q3 (Pin 7) to the shared row by the 1 kΩ resistor. Its long leg goes by the chip.',
    },
    deeper: {
      'one-at-a-time':
        'A **decade counter** has ten outputs, Q0 to Q9. Only one is high at a time, so the four LEDs share one resistor: only one LED is ever on.\n\nQ4 is joined to **Reset**. The moment the count reaches 4, the chip goes back to 0. Move that Wire to Q6 and it would count to 5 instead.',
    },
  },
  {
    id: 'cd4026-count-to-nine',
    topic,
    title: 'Count to 9 on a 7-segment display',
    summary:
      'A CD4026 counts the ticks of a 555 and lights the digit on a 7-segment display by itself.',
    complete:
      'Your counter counts! Each tick of the 555 adds one, and the CD4026 lights the right segments for each digit. After 9 it goes back to 0, and the button sends it back to 0 at any time.',
    supply: NINE_VOLTS,
    parts: [
      ...clock555('clock-out', 33000, 10e-6),
      ...counter4026('clock-out').map((p) =>
        p.id === 'counter' ? { ...p, pins: { ...p.pins, '15': 'reset' } } : p,
      ),
      button('reset-button', '+', 'reset'),
      res('reset-pull-down', 'reset', '-', 10000),
    ],
    steps: [
      {
        id: 'add-counter',
        text: 'The 555 clock and the display are ready. Add the **CD4026** counter across the middle gap, notch to the left. Its outputs a to g go straight to the display’s segments. Press **Run**: the digit counts up.',
        add: ['counter'],
        check: [
          exists('needs-counter', 'cd4026-counter'),
          noShort(),
          sameNet('clock-not-on-clk', pin('timer-555', '3'), pin('cd4026-counter', '1')),
          sameNet(
            'segment-a-not-joined',
            pin('cd4026-counter', '10'),
            pin('seven-segment-cc', 'a'),
          ),
          toggles(
            { keepRunning: 'keep-running', neverOn: 'display-dark', neverOff: 'not-counting' },
            (band, reason, w) => current(reason, 'seven-segment-cc', band, { window: w }),
            0.0005,
            0.002,
            3,
          ),
        ],
        play: [{ run: 4 }],
      },
      {
        id: 'add-reset',
        text: 'Add a **push button** from the + side to RST (Pin 15), by the 10 kΩ resistor. Press **Run** and hold the button: the display shows 0 and waits.',
        add: ['reset-button'],
        check: [
          exists('needs-button', 'push-button'),
          series('button-not-on-reset', ['push-button'], PLUS, pin('cd4026-counter', '15')),
          // A lit segment holds its output at the LED's forward voltage.
          netVoltage('not-zero', pin('cd4026-counter', '10'), { min: 1.5 }),
          low('not-zero', 'cd4026-counter', '7'),
        ],
        play: [{ stimulus: ['reset-button', 'pressed', true] }, { run: 0.5 }],
      },
    ],
    hints: {
      ...SHORT,
      'keep-running': 'Press **Run** and let it run for a few seconds.',
      'needs-counter': 'Drag a CD4026 counter from the **Parts** drawer.',
      'clock-not-on-clk':
        'The chip’s CLK Pin (1) must join the 555’s output (Pin 3). Put the chip where its Ghost hint shows.',
      'segment-a-not-joined':
        'Output a (Pin 10) must join segment a of the display. Put the chip where its Ghost hint shows.',
      'display-dark':
        'The display never lit. Check DEI (Pin 3) is on the + side and the display’s COM is on −.',
      'not-counting': 'The digit never changed. Check the clock reaches CLK (Pin 1).',
      'needs-button': 'Drag a push button from the **Parts** drawer.',
      'button-not-on-reset':
        'One side of the button must join the + side, the other RST (Pin 15), by the 10 kΩ resistor.',
      'not-zero': 'Hold the button down. While RST is high, the display shows 0.',
    },
    deeper: {
      'carry-out':
        'Pin 5 is **Carry Out**. It goes high each time the count goes from 9 back to 0. Join it to the CLK Pin of a second CD4026 and you can count to 99, one chip for each digit.\n\nThe CD4026’s outputs are weak, so the display needs no resistors. That is why it is a little dim.',
    },
  },
  {
    id: '74hc283-add-two-numbers',
    topic,
    title: 'Add two numbers in hardware',
    summary:
      'Set two numbers on switches and let a 74HC283 adder chip add them. The answer shows in binary on three LEDs.',
    complete:
      'You added numbers with a chip! Switches 1 and 2 make A, and switches 3 and 4 make B. The LEDs show the sum in binary: the first is worth 1, the second 2 and the third 4.',
    supply: FIVE_VOLTS,
    parts: [
      ...dipSwitches(['a0', 'a1', 'b0', 'b1'], [true, true, true, false]),
      adder283(),
      ...['s0', 's1', 's2'].flatMap((s) => ledWithResistor(`led-${s}`, s, '-', 'green', 470)),
    ],
    steps: [
      {
        id: 'add-adder',
        text: 'The switches are set to A = 3 and B = 1. Add the **74HC283** adder across the middle gap, notch to the left. Press **Run**: 3 + 1 = 4, which is 100 in binary, so only the third LED lights.',
        add: ['adder'],
        check: [
          exists('needs-adder', 'adder-74hc283'),
          noShort(),
          sameNet('a0-not-joined', pin('adder-74hc283', '5'), pin('dip-switch', '8')),
          low('wrong-sum', 'adder-74hc283', '4'),
          low('wrong-sum', 'adder-74hc283', '1'),
          high('wrong-sum', 'adder-74hc283', '13', 5),
        ],
        play: [{ run: 0.3 }],
      },
      {
        id: 'add-another',
        text: 'Now make B = 2. Select the DIP switch, untick **Switch 3** and tick **Switch 4**. Press **Run**: 3 + 2 = 5, which is 101, so the first and third LEDs light.',
        tip: 'Select the DIP switch. Switch 3 is worth 1 in B, and switch 4 is worth 2.',
        check: [
          exists('b-not-two', 'dip-switch', 1, { on3: { oneOf: [false] }, on4: { oneOf: [true] } }),
          high('wrong-sum', 'adder-74hc283', '4', 5),
          low('wrong-sum', 'adder-74hc283', '1'),
          high('wrong-sum', 'adder-74hc283', '13', 5),
        ],
        play: [
          { set: ['switches', 'on3', false] },
          { set: ['switches', 'on4', true] },
          { run: 0.3 },
        ],
      },
    ],
    hints: {
      ...SHORT,
      'needs-adder': 'Drag a 74HC283 adder from the **Parts** drawer.',
      'a0-not-joined':
        'The adder’s A0 (Pin 5) must join the first switch. Put the chip where its Ghost hint shows.',
      'wrong-sum':
        'The LEDs don’t show the right sum. Check the chip’s notch is on the left and every Pin is in a Hole.',
      'b-not-two': 'Untick **Switch 3** and tick **Switch 4**, so B is 2.',
    },
    deeper: {
      binary:
        'In **binary** each place is worth twice the one before: 1, 2, 4, 8. So 101 is 4 + 1 = 5.\n\nThe chip adds four bits at a time. When a sum is over 15, the carry out (Pin 9) goes high. Join it to the carry in of a second chip and you can add 8-bit numbers. Every computer adds this way.',
    },
  },
  {
    id: 'bcd-counter-display',
    topic,
    title: 'From binary to a digit',
    summary:
      'A 74HC161 counts in binary. Join it to a BCD decoder, a CD4511 or a 74HC4511, to show the count as a digit.',
    complete:
      'Your display counts! The counter gives a 4-bit number, and the decoder turns it into a digit. Above 9 the display goes blank: a BCD decoder only knows the digits 0 to 9.',
    supply: FIVE_VOLTS,
    parts: [
      ...clock555('clock-out', 33000, 10e-6),
      { ...counter161('clock-out'), pins: { ...counter161('clock-out').pins, '1': 'clear' } },
      res('clear-pull-up', '+', 'clear', 10000),
      button('clear-button', 'clear', '-'),
      ...decoder4511('decoder-74hc4511', ['q0', 'q1', 'q2', 'q3']),
    ],
    steps: [
      {
        id: 'add-counter',
        text: 'The 555 clock, the decoder chip and the display are ready. Add the **74HC161** counter across the middle gap, notch to the left. Its Q0 to Q3 go to the decoder’s A to D. Press **Run**: the digit counts up.',
        add: ['counter'],
        check: [
          exists('needs-counter', 'counter-74hc161'),
          any(
            'needs-decoder',
            DECODERS.map((d) => exists('needs-decoder', d)),
          ),
          noShort(),
          sameNet('clock-not-on-cp', pin('timer-555', '3'), pin('counter-74hc161', '2')),
          any(
            'counter-not-on-decoder',
            DECODERS.map((d) =>
              sameNet('counter-not-on-decoder', pin('counter-74hc161', '14'), pin(d, '7')),
            ),
          ),
          toggles(
            { keepRunning: 'keep-running', neverOn: 'display-dark', neverOff: 'not-counting' },
            (band, reason, w) => current(reason, 'seven-segment-cc', band, { window: w }),
            0.0005,
            0.002,
            3,
          ),
        ],
        play: [{ run: 4 }],
      },
      {
        id: 'add-clear',
        text: 'Add a **push button** from MR̄ (Pin 1) to the − side, by the 10 kΩ resistor. Press **Run** and hold it: the count goes to 0 and stays there.',
        add: ['clear-button'],
        check: [
          exists('needs-button', 'push-button'),
          series('button-not-on-clear', ['push-button'], pin('counter-74hc161', '1'), MINUS),
          low('not-cleared', 'counter-74hc161', '14'),
          low('not-cleared', 'counter-74hc161', '13'),
          low('not-cleared', 'counter-74hc161', '12'),
          low('not-cleared', 'counter-74hc161', '11'),
        ],
        play: [{ stimulus: ['clear-button', 'pressed', true] }, { run: 0.5 }],
      },
    ],
    hints: {
      ...SHORT,
      'keep-running': 'Press **Run** and let it run for a few seconds.',
      'needs-counter': 'Drag a 74HC161 counter from the **Parts** drawer.',
      'needs-decoder': 'The display needs a BCD decoder: a CD4511 or a 74HC4511.',
      'clock-not-on-cp':
        'The counter’s CP Pin (2) must join the 555’s output (Pin 3). Put the chip where its Ghost hint shows.',
      'counter-not-on-decoder':
        'Q0 (Pin 14) must join the decoder’s A (Pin 7). Put the chip where its Ghost hint shows.',
      'display-dark':
        'The display never lit. Check the decoder’s LT̄ and BĪ are on + and the display’s COM is on −.',
      'not-counting': 'The digit never changed. Check CEP, CET and PĒ are on the + side.',
      'needs-button': 'Drag a push button from the **Parts** drawer.',
      'button-not-on-clear':
        'The button joins MR̄ (Pin 1) to the − side. MR̄ clears the count when it is low.',
      'not-cleared': 'Hold the button down. While MR̄ is low, every Q is low.',
    },
    deeper: {
      'two-decoders':
        'The **CD4511** and the **74HC4511** use the same Pins and do the same job. The 74HC4511 runs from 2 to 6 V and is faster. The CD4511 runs from 3 to 15 V.\n\nLook at 6 and 9. The 74HC4511 draws them with tails. The CD4511 leaves the tails off, so its 6 looks like a small b.',
    },
  },
  {
    id: 'cd4013-divide-by-two',
    topic,
    title: 'Divide by two, then count',
    summary:
      'A CD4013 flip-flop blinks at half the speed of a 555. Then a CD4040 counts its blinks in binary.',
    complete:
      'Each stage halves the speed. The flip-flop flips once for every two ticks. The CD4040 counts its flips: Q1 blinks half as fast again, and Q2 half as fast as Q1.',
    supply: NINE_VOLTS,
    parts: [
      ...clock555('clock-out', 6800, 10e-6),
      part('flip-flop', 'cd4013-flip-flop', {
        '14': '+',
        '7': '-',
        '3': 'clock-out',
        '5': 'q-bar',
        '2': 'q-bar',
        '1': 'half',
        '4': '-',
        '6': '-',
        '8': '-',
        '9': '-',
        '10': '-',
        '11': '-',
      }),
      ...ledWithResistor('half-led', 'half', '-', 'red', 1000),
      part('counter', 'cd4040-counter', {
        '16': '+',
        '8': '-',
        '10': 'half',
        '11': '-',
        '9': 'q1',
        '7': 'q2',
      }),
      ...ledWithResistor('q1-led', 'q1', '-', 'green', 1000),
      ...ledWithResistor('q2-led', 'q2', '-', 'green', 1000),
    ],
    steps: [
      {
        id: 'add-flip-flop',
        text: 'Add the **CD4013** flip-flop across the middle gap, notch to the left. Its CLK (Pin 3) is on the 555’s output, and Q̄ (Pin 2) feeds back to D (Pin 5). Press **Run**: the red LED blinks at half the 555’s speed.',
        add: ['flip-flop'],
        check: [
          exists('needs-flip-flop', 'cd4013-flip-flop'),
          noShort(),
          sameNet('clock-not-on-clk', pin('timer-555', '3'), pin('cd4013-flip-flop', '3')),
          sameNet('no-feedback', pin('cd4013-flip-flop', '2'), pin('cd4013-flip-flop', '5')),
          ledsBlink(3, 'red'),
        ],
        play: [{ run: 3.5 }],
      },
      {
        id: 'add-counter',
        text: 'Add the **CD4040** counter, notch to the left. Its CLK (Pin 10) is on the flip-flop’s Q. Press **Run**: the green LEDs count the red LED’s blinks in binary.',
        add: ['counter'],
        check: [
          exists('needs-counter', 'cd4040-counter'),
          sameNet('counter-not-on-q', pin('cd4013-flip-flop', '1'), pin('cd4040-counter', '10')),
          ledsBlink(5, 'green'),
        ],
        play: [{ run: 6 }],
      },
    ],
    hints: {
      ...SHORT,
      ...BLINK_HINTS,
      'needs-flip-flop': 'Drag a CD4013 flip-flop from the **Parts** drawer.',
      'clock-not-on-clk':
        'CLK (Pin 3) must join the 555’s output (Pin 3). Put the chip where its Ghost hint shows.',
      'no-feedback':
        'Q̄ (Pin 2) must join D (Pin 5), so the flip-flop takes the other value each time.',
      'needs-counter': 'Drag a CD4040 counter from the **Parts** drawer.',
      'counter-not-on-q':
        'The counter’s CLK (Pin 10) must join the flip-flop’s Q (Pin 1). Put the chip where its Ghost hint shows.',
    },
    deeper: {
      toggle:
        'With Q̄ joined to D, each rising edge on CLK copies the opposite of Q into Q. So Q flips on every tick, and needs two ticks to go on and off once. That halves the speed.\n\nThe CD4040 is twelve of these stages in a chain. Its last output, Q12, is the clock divided by 4096.',
    },
  },
  {
    id: 'cd4060-slow-blinker',
    topic,
    title: 'A blinker with no 555',
    summary:
      'A CD4060 has its own oscillator. Add it to two resistors and a capacitor, and it blinks LEDs with no 555.',
    complete:
      'The CD4060 ticks by itself, about 35 times a second, then halves that again and again. Q4 is the tick divided by 16, and Q5 by 32. A bigger capacitor makes everything slower.',
    supply: NINE_VOLTS,
    parts: [
      ...oscillator4060(),
      ...ledWithResistor('led-q4', 'q4', '-', 'green', 1000),
      // The added LED and resistor keep the drawer's settings: red, 220 Ω.
      ...ledWithResistor('led-q5', 'q5', '-', 'red', 220),
    ],
    steps: [
      {
        id: 'add-chip',
        text: 'The two resistors, the capacitor and an LED are ready. Add the **CD4060** across the middle gap, notch to the left. Press **Run**: the LED on Q4 blinks about twice a second.',
        add: ['counter'],
        check: [
          exists('needs-chip', 'cd4060-counter'),
          noShort(),
          series(
            'no-timing',
            ['resistor'],
            pin('cd4060-counter', '10'),
            pin('ceramic-capacitor', '2'),
          ),
          ledsBlink(2),
        ],
        play: [{ run: 3 }],
      },
      {
        id: 'add-led',
        text: 'Add a red **LED** and a **resistor** from Q5 (Pin 5) to the − side. Press **Run**: the new LED blinks half as fast.',
        add: ['led-q5', 'led-q5-resistor'],
        check: [
          exists('needs-led', 'led', 2),
          series('led-not-on-q5', ['resistor', 'led'], pin('cd4060-counter', '5'), MINUS),
          ledsBlink(3),
        ],
        play: [{ run: 4 }],
      },
    ],
    hints: {
      ...SHORT,
      ...BLINK_HINTS,
      'needs-chip': 'Drag a CD4060 from the **Parts** drawer.',
      'no-timing':
        'The 100 kΩ resistor must go from Pin 10 to the capacitor. Put the chip where its Ghost hint shows.',
      'needs-led': 'Drag an LED from the **Parts** drawer.',
      'led-not-on-q5':
        'The LED and its resistor make a chain from Q5 (Pin 5) to the − side. The LED’s long leg goes towards the chip.',
    },
    deeper: {
      oscillator:
        'Inside, two inverters make the clock. The capacitor pushes the joining point past the switching point. Then the 100 kΩ resistor slowly pulls it back, and the chip flips again. The time is about 2.2 × R × C.\n\nPin 12 is **Reset**. A high on it stops the clock and sets every output low.',
    },
  },
  {
    id: '74hc138-one-of-four',
    topic,
    title: 'Pick one of four',
    summary:
      'Two switches make a number from 0 to 3. A 74HC138 decoder lights the LED with that number.',
    complete:
      'Your decoder picks one LED. Two switches give four numbers, and the chip pulls that one output low. Three address Pins could pick one of eight.',
    supply: FIVE_VOLTS,
    parts: [...dipSwitches(['a0', 'a1']), ...decoder138()],
    steps: [
      {
        id: 'add-decoder',
        text: 'Add the **74HC138** decoder across the middle gap, notch to the left. The LEDs go from + to its outputs. Press **Run**: both switches are off, so the number is 0 and the first LED lights.',
        add: ['decoder'],
        check: [
          exists('needs-decoder', 'decoder-74hc138'),
          noShort(),
          sameNet('address-not-joined', pin('decoder-74hc138', '1'), pin('dip-switch', '8')),
          low('wrong-output', 'decoder-74hc138', '15'),
          high('wrong-output', 'decoder-74hc138', '13', 5),
        ],
        play: [{ run: 0.3 }],
      },
      {
        id: 'pick-two',
        text: 'Select the DIP switch and tick **Switch 2**. That makes the number 2. Press **Run**: now the third LED lights.',
        tip: 'Select the DIP switch: switch 1 is worth 1 and switch 2 is worth 2.',
        check: [
          exists('not-two', 'dip-switch', 1, { on1: { oneOf: [false] }, on2: { oneOf: [true] } }),
          low('wrong-output', 'decoder-74hc138', '13'),
          high('wrong-output', 'decoder-74hc138', '15', 5),
        ],
        play: [{ set: ['switches', 'on2', true] }, { run: 0.3 }],
      },
    ],
    hints: {
      ...SHORT,
      'needs-decoder': 'Drag a 74HC138 decoder from the **Parts** drawer.',
      'address-not-joined':
        'A0 (Pin 1) must join the first switch. Put the chip where its Ghost hint shows.',
      'wrong-output':
        'The wrong LED is lit. Check the notch is on the left, and E3 (Pin 6) is on the + side.',
      'not-two': 'Tick **Switch 2** and leave switch 1 off, to make 2.',
    },
    deeper: {
      'active-low':
        'The outputs are **active low**: the one picked goes low, and the rest stay high. That is why the LEDs go from + to the outputs.\n\nOnly one is low at a time, so the LEDs share one resistor. Computers use this chip to pick which memory chip answers.',
    },
  },
  {
    id: '74hc157-pick-an-input',
    topic,
    title: 'A switch made of logic',
    summary:
      'A 74HC157 multiplexer passes one of two inputs through to an LED. A third switch picks which one.',
    complete:
      'Your multiplexer works. With select low, the LED follows input 0. With select high, it follows input 1. The chip has four of these, all picked by the same select Pin.',
    supply: FIVE_VOLTS,
    parts: [
      ...dipSwitches(['input-0', 'input-1', 'select'], [true, false, false]),
      part('mux', 'mux-74hc157', {
        '16': '+',
        '8': '-',
        '1': 'select',
        '15': '-',
        '2': 'input-0',
        '3': 'input-1',
        '4': 'out',
        '5': '-',
        '6': '-',
        '11': '-',
        '10': '-',
        '14': '-',
        '13': '-',
      }),
      ...ledWithResistor('led', 'out', '-', 'green', 470),
    ],
    steps: [
      {
        id: 'add-mux',
        text: 'Add the **74HC157** across the middle gap, notch to the left. Press **Run**: select (switch 3) is off, so the LED follows switch 1, which is on.',
        add: ['mux'],
        check: [
          exists('needs-mux', 'mux-74hc157'),
          noShort(),
          sameNet('select-not-joined', pin('mux-74hc157', '1'), pin('dip-switch', '6')),
          current('led-off', 'led', { min: 0.002 }),
        ],
        play: [{ run: 0.3 }],
      },
      {
        id: 'flip-select',
        text: 'Select the DIP switch and tick **Switch 3**. Press **Run**: now the LED follows switch 2, which is off, so it goes out.',
        tip: 'Select the DIP switch and tick Switch 3, the select input.',
        check: [
          exists('select-off', 'dip-switch', 1, { on3: { oneOf: [true] } }),
          current('led-on', 'led', { max: 0.0005 }),
        ],
        play: [{ set: ['switches', 'on3', true] }, { run: 0.3 }],
      },
    ],
    hints: {
      ...SHORT,
      'needs-mux': 'Drag a 74HC157 multiplexer from the **Parts** drawer.',
      'select-not-joined': 'S (Pin 1) must join switch 3. Put the chip where its Ghost hint shows.',
      'led-off':
        'The LED should be on. Check Ē (Pin 15) is on the − side and the LED’s long leg is by the resistor.',
      'select-off': 'Tick **Switch 3** to make select high.',
      'led-on': 'The LED is still on. Check switch 3 joins S (Pin 1).',
    },
    deeper: {
      mux: 'A **multiplexer** (or mux) is a switch you work with a logic signal. Here S picks between two inputs, I0 and I1.\n\nWith four of them on one select Pin, the chip can pick between two whole 4-bit numbers. Ē must be low, or every output stays low.',
    },
  },
  {
    id: '74hc573-hold-and-pass',
    topic,
    title: 'Hold a number and pass it on',
    summary:
      'A 74HC573 latch grabs two switches when you press its button. A 74HC245 then passes the number on to the LEDs.',
    complete:
      'The latch remembers the number after you let go, and the bus chip passes it to the LEDs. Chips in a computer share wires this way, each one taking its turn.',
    supply: FIVE_VOLTS,
    parts: [
      ...dipSwitches(['d0', 'd1'], [true, false]),
      button('button', '+', 'grab'),
      res('grab-pull-down', 'grab', '-', 10000),
      part('latch', 'latch-74hc573', {
        '20': '+',
        '10': '-',
        '1': '-',
        '11': 'grab',
        '2': 'd0',
        '3': 'd1',
        '4': '-',
        '5': '-',
        '6': '-',
        '7': '-',
        '8': '-',
        '9': '-',
        '19': 'q0',
        '18': 'q1',
      }),
      part('bus', 'transceiver-74hc245', {
        '20': '+',
        '10': '-',
        '1': '+',
        '19': '-',
        '2': 'q0',
        '3': 'q1',
        '4': '-',
        '5': '-',
        '6': '-',
        '7': '-',
        '8': '-',
        '9': '-',
        '18': 'b0',
        '17': 'b1',
      }),
      ...ledWithResistor('led-b0', 'b0', '-', 'red', 470),
      ...ledWithResistor('led-b1', 'b1', '-', 'red', 470),
    ],
    steps: [
      {
        id: 'add-bus',
        text: 'The switches, the **74HC573** latch and its button are ready. Add the **74HC245** between the latch and the LEDs, notch to the left. Press **Run** and hold the button: the first LED copies switch 1.',
        add: ['bus'],
        check: [
          exists('needs-bus', 'transceiver-74hc245'),
          exists('needs-latch', 'latch-74hc573'),
          noShort(),
          sameNet('bus-not-on-latch', pin('latch-74hc573', '19'), pin('transceiver-74hc245', '2')),
          current('led-off', 'led', { min: 0.002 }),
        ],
        play: [{ stimulus: ['button', 'pressed', true] }, { run: 0.3 }],
      },
      {
        id: 'let-go',
        text: 'Let go of the button. Then select the DIP switch and untick **Switch 1**. Press **Run**: the LED stays on. The latch still holds the old number.',
        tip: 'Let go of the button, then untick Switch 1 on the DIP switch.',
        check: [
          exists('switch-still-on', 'dip-switch', 1, { on1: { oneOf: [false] } }),
          current('not-held', 'led', { min: 0.002 }),
        ],
        play: [
          { stimulus: ['button', 'pressed', true] },
          { run: 0.2 },
          { stimulus: ['button', 'pressed', false] },
          { run: 0.1 },
          { set: ['switches', 'on1', false] },
          { run: 0.3 },
        ],
      },
    ],
    hints: {
      ...SHORT,
      'needs-bus': 'Drag a 74HC245 bus transceiver from the **Parts** drawer.',
      'needs-latch': 'The 74HC573 latch must stay in the circuit.',
      'bus-not-on-latch':
        'A0 (Pin 2) of the 74HC245 must join Q0 (Pin 19) of the latch. Put the chip where its Ghost hint shows.',
      'led-off':
        'Hold the button so the latch copies the switches. Check DIR (Pin 1) is on + and OĒ (Pin 19) on −.',
      'switch-still-on': 'Untick **Switch 1** on the DIP switch.',
      'not-held':
        'Press the button once while switch 1 is on, let go, then turn the switch off. The LED should stay lit.',
    },
    deeper: {
      bus: 'While **LE** is high, the latch copies its inputs. When LE goes low, it holds them.\n\nThe 74HC245 passes signals from A to B while DIR is high, and from B to A while it is low. With OĒ high it lets go of both sides, so another chip can use the same wires. Many chips can share one set of wires, called a **bus**.',
    },
  },
  {
    id: '74hc85-which-is-bigger',
    topic,
    title: 'Which number is bigger?',
    summary:
      'A 74HC85 compares two numbers from four switches and lights one of three LEDs: bigger, the same or smaller.',
    complete:
      'Your comparator works. It looks at the top bits first, and only checks lower bits when the top ones match. Combination locks and thermostats use the same idea.',
    supply: FIVE_VOLTS,
    parts: [
      ...dipSwitches(['a0', 'a1', 'b0', 'b1'], [false, true, true, false]),
      comparator85(),
      ...ledWithResistor('bigger-led', 'bigger', '-', 'green', 470),
      ...ledWithResistor('same-led', 'same', '-', 'yellow', 470),
      ...ledWithResistor('smaller-led', 'smaller', '-', 'red', 470),
    ],
    steps: [
      {
        id: 'add-comparator',
        text: 'The switches make A = 2 and B = 1. Add the **74HC85** across the middle gap, notch to the left. Press **Run**: A is bigger, so the green LED lights.',
        add: ['comparator'],
        check: [
          exists('needs-comparator', 'comparator-74hc85'),
          noShort(),
          sameNet('a0-not-joined', pin('comparator-74hc85', '10'), pin('dip-switch', '8')),
          current('green-off', sel('led', { colour: { oneOf: ['green'] } }), { min: 0.002 }),
        ],
        play: [{ run: 0.3 }],
      },
      {
        id: 'make-b-bigger',
        text: 'Select the DIP switch and tick **Switch 4**, so B = 1 + 2 = 3. Press **Run**: now B is bigger, so the red LED lights.',
        tip: 'Select the DIP switch and tick Switch 4, which is worth 2 in B.',
        check: [
          exists('b-not-three', 'dip-switch', 1, { on4: { oneOf: [true] } }),
          current('red-off', sel('led', { colour: { oneOf: ['red'] } }), { min: 0.002 }),
        ],
        play: [{ set: ['switches', 'on4', true] }, { run: 0.3 }],
      },
    ],
    hints: {
      ...SHORT,
      'needs-comparator': 'Drag a 74HC85 comparator from the **Parts** drawer.',
      'a0-not-joined':
        'A0 (Pin 10) must join the first switch. Put the chip where its Ghost hint shows.',
      'green-off':
        'The green LED should be lit. Check the chip’s notch is on the left and IA=B (Pin 3) is on +.',
      'b-not-three': 'Tick **Switch 4** so that B is 3.',
      'red-off': 'The red LED should be lit. Check switch 4 joins B1 (Pin 11).',
    },
    deeper: {
      cascade:
        'Pins 2, 3 and 4 are for joining chips. To compare 8-bit numbers, the outputs of the chip for the low bits go to these inputs on the chip for the high bits. When the high bits match, the low chip decides.\n\nOn a single chip, IA=B goes to + and the other two to −.',
    },
  },
];
