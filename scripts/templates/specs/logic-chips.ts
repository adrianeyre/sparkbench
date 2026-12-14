/**
 * Templates for the logic chips (#275): CD4000 counters, a flip-flop and
 * display decoders on 9 V, and 74HC decoders, counters, multiplexers, bus
 * chips, an adder and a comparator on 5 V. Every unused input is tied to a
 * rail, as a real CMOS chip needs.
 */
import type { PartSpec, TemplateSpec } from '../layout';
import { astable555, button, cap, led, ledWithResistor, part, res } from './parts';

const FIVE_VOLTS = { def: 'battery', settings: { voltage: 5 } } as const;
const NINE_VOLTS = { def: 'battery', settings: { voltage: 9 } } as const;
const topic = 'logic-and-digital';

/** A 555 astable clock on `out`: about 1.44 / ((1 kΩ + 2 R2) C). */
export const clock555 = (out: string, r2: number, c: number): PartSpec[] =>
  astable555('clock', out, 1000, r2, c);

/** Up to four DIP switches feeding `nets` from +, each held low by a 10 kΩ resistor. */
export const dipSwitches = (
  nets: readonly string[],
  on: readonly boolean[] = nets.map(() => false),
): PartSpec[] => [
  part(
    'switches',
    'dip-switch',
    Object.fromEntries(
      [0, 1, 2, 3].flatMap((i) => [
        // A switch not in use joins − to −, so its Pins aren't left floating.
        [String(i + 1), i < nets.length ? '+' : '-'],
        [String(8 - i), nets[i] ?? '-'],
      ]),
    ),
    Object.fromEntries(nets.map((_, i) => [`on${i + 1}`, on[i] ?? false])),
  ),
  ...nets.map((net) => res(`${net}-pull-down`, net, '-', 10000)),
];

/** A CD4017 with Q0–Q3 on four LEDs and Q4 on Reset, so it counts 0 to 3. */
export const chaser4017 = (clk: string): PartSpec[] => [
  part('counter', 'cd4017-counter', {
    '16': '+',
    '8': '-',
    '14': clk,
    '13': '-',
    '15': 'reset',
    '10': 'reset',
    '3': 'q0',
    '2': 'q1',
    '4': 'q2',
    '7': 'q3',
  }),
  // Only one output is high at a time, so the LEDs share one resistor.
  ...['q0', 'q1', 'q2', 'q3'].map((q, i) => led(`led-${i + 1}`, q, 'cathodes', 'red')),
  res('led-resistor', 'cathodes', '-', 1000),
];

/** A CD4026 driving a common-cathode display straight from its segment outputs. */
export const counter4026 = (clk: string): PartSpec[] => [
  part('counter', 'cd4026-counter', {
    '16': '+',
    '8': '-',
    '1': clk,
    '2': '-',
    '3': '+',
    '15': '-',
    '10': 'a',
    '12': 'b',
    '13': 'c',
    '9': 'd',
    '11': 'e',
    '6': 'f',
    '7': 'g',
  }),
  part('display', 'seven-segment-cc', {
    a: 'a',
    b: 'b',
    c: 'c',
    d: 'd',
    e: 'e',
    f: 'f',
    g: 'g',
    dp: '-',
    com1: '-',
  }),
];

/** A 4511 decoder (either chip) on BCD nets, with a 470 Ω resistor to each segment. */
export const decoder4511 = (def: string, bcd: readonly [string, string, string, string]) => [
  part('decoder', def, {
    '16': '+',
    '8': '-',
    '7': bcd[0],
    '1': bcd[1],
    '2': bcd[2],
    '6': bcd[3],
    '3': '+',
    '4': '+',
    '5': '-',
    '13': 'sa',
    '12': 'sb',
    '11': 'sc',
    '10': 'sd',
    '9': 'se',
    '15': 'sf',
    '14': 'sg',
  }),
  ...['a', 'b', 'c', 'd', 'e', 'f', 'g'].map((s) => res(`resistor-${s}`, `s${s}`, s, 470)),
  part('display', 'seven-segment-cc', {
    a: 'a',
    b: 'b',
    c: 'c',
    d: 'd',
    e: 'e',
    f: 'f',
    g: 'g',
    dp: '-',
    com1: '-',
  }),
];

/** A 74HC161 counting the clock on q0–q3, with every load input tied low. */
export const counter161 = (clk: string): PartSpec =>
  part('counter', 'counter-74hc161', {
    '16': '+',
    '8': '-',
    '1': '+',
    '2': clk,
    '3': '-',
    '4': '-',
    '5': '-',
    '6': '-',
    '7': '+',
    '9': '+',
    '10': '+',
    '14': 'q0',
    '13': 'q1',
    '12': 'q2',
    '11': 'q3',
  });

/** A 74HC283 adding a1 a0 + b1 b0 onto s0–s2 (A2, A3, B2, B3 and CIN tied low). */
export const adder283 = (): PartSpec =>
  part('adder', 'adder-74hc283', {
    '16': '+',
    '8': '-',
    '5': 'a0',
    '3': 'a1',
    '6': 'b0',
    '2': 'b1',
    '14': '-',
    '12': '-',
    '15': '-',
    '11': '-',
    '7': '-',
    '4': 's0',
    '1': 's1',
    '13': 's2',
  });

/** A 74HC85 comparing a1 a0 with b1 b0 (the top bits tied low, I(A=B) high). */
export const comparator85 = (): PartSpec =>
  part('comparator', 'comparator-74hc85', {
    '16': '+',
    '8': '-',
    '10': 'a0',
    '12': 'a1',
    '9': 'b0',
    '11': 'b1',
    '13': '-',
    '15': '-',
    '14': '-',
    '1': '-',
    '2': '-',
    '3': '+',
    '4': '-',
    '5': 'bigger',
    '6': 'same',
    '7': 'smaller',
  });

/** A 74HC138 decoding a0 a1 onto Ȳ0–Ȳ3 (A2 low, enabled), each lighting an LED from +. */
export const decoder138 = (): PartSpec[] => [
  part('decoder', 'decoder-74hc138', {
    '16': '+',
    '8': '-',
    '1': 'a0',
    '2': 'a1',
    '3': '-',
    '4': '-',
    '5': '-',
    '6': '+',
    '15': 'y0',
    '14': 'y1',
    '13': 'y2',
    '12': 'y3',
  }),
  // Only one output is low at a time, so the LEDs share one resistor from +.
  res('led-resistor', '+', 'anodes', 470),
  ...['y0', 'y1', 'y2', 'y3'].map((y, i) => led(`led-${i}`, 'anodes', y, 'green')),
];

/** A CD4060 ticking by itself on its resistors and capacitor (about 35 Hz). */
export const oscillator4060 = (): PartSpec[] => [
  part('counter', 'cd4060-counter', {
    '16': '+',
    '8': '-',
    '12': '-',
    '11': 'osc-in',
    '10': 'osc-r',
    '9': 'osc-c',
    '7': 'q4',
    '5': 'q5',
    '4': 'q6',
  }),
  res('timing-resistor', 'osc-r', 'osc-x', 100000),
  part(
    'timing-capacitor',
    'ceramic-capacitor',
    { '1': 'osc-c', '2': 'osc-x' },
    {
      capacitance: 100e-9,
    },
  ),
  res('input-resistor', 'osc-x', 'osc-in', 220000),
];

export const LOGIC_CHIP_TEMPLATES: TemplateSpec[] = [
  {
    id: 'cd4017-led-chaser',
    topic,
    title: 'LED chaser (CD4017)',
    summary:
      'A 555 ticks and a CD4017 counts the ticks, lighting one LED after another along a row.',
    run: 'Press **Run**: the light steps from LED to LED, then starts again. The fifth output joins Reset, so the count goes 0, 1, 2, 3 and back to 0.',
    supply: NINE_VOLTS,
    parts: [...clock555('clock-out', 47000, 10e-6), ...chaser4017('clock-out')],
  },
  {
    id: 'cd4026-count-to-nine',
    topic,
    title: 'Count to 9 (CD4026)',
    summary:
      'A CD4026 counts the ticks of a 555 and shows the count on a 7-segment display, with no other chips.',
    run: 'Press **Run**: the display counts 0, 1, 2 … 9 and back to 0. Its outputs are weak enough to drive the segments with no resistors.',
    supply: NINE_VOLTS,
    parts: [...clock555('clock-out', 33000, 10e-6), ...counter4026('clock-out')],
  },
  {
    id: 'cd4511-bcd-display',
    topic,
    title: 'Binary to a digit (CD4511)',
    summary:
      'Four switches make a binary number, and a CD4511 shows it as a digit on a 7-segment display.',
    run: 'Press **Run**: switches 1 and 3 are on, so the number is 1 + 4 = 5. Select the DIP switch and change the switches: numbers above 9 show nothing.',
    supply: NINE_VOLTS,
    parts: [
      ...dipSwitches(['bit1', 'bit2', 'bit4', 'bit8'], [true, false, true, false]),
      ...decoder4511('cd4511-decoder', ['bit1', 'bit2', 'bit4', 'bit8']),
    ],
  },
  {
    id: '74hc161-count-on-a-display',
    topic,
    title: 'Counter and decoder (74HC161, 74HC4511)',
    summary: 'A 74HC161 counts a 555 clock in binary and a 74HC4511 shows the count as a digit.',
    run: 'Press **Run**: the digit counts up from 0 to 9. The counter goes on to 15, so the display is blank for six counts before it starts again at 0.',
    supply: FIVE_VOLTS,
    parts: [
      ...clock555('clock-out', 33000, 10e-6),
      counter161('clock-out'),
      ...decoder4511('decoder-74hc4511', ['q0', 'q1', 'q2', 'q3']),
    ],
  },
  {
    id: 'cd4040-divider',
    topic,
    title: 'Divide by 2, 4, 8 and 16 (CD4040)',
    summary: 'A CD4040 counts a 555 clock; each output blinks half as fast as the one before.',
    run: 'Press **Run** and read the LEDs as a binary number: Q1 is worth 1, Q2 2, Q3 4 and Q4 8. Q1 blinks fastest and Q4 slowest.',
    supply: NINE_VOLTS,
    parts: [
      ...clock555('clock-out', 15000, 10e-6),
      part('counter', 'cd4040-counter', {
        '16': '+',
        '8': '-',
        '10': 'clock-out',
        '11': '-',
        '9': 'q1',
        '7': 'q2',
        '6': 'q3',
        '5': 'q4',
      }),
      ...['q1', 'q2', 'q3', 'q4'].flatMap((q) =>
        ledWithResistor(`led-${q}`, q, '-', 'yellow', 1000),
      ),
    ],
  },
  {
    id: 'cd4060-slow-blinker',
    topic,
    title: 'Slow blinker (CD4060)',
    summary:
      'A CD4060 makes its own fast tick from a resistor and a capacitor, then divides it down to slow blinks.',
    run: 'Press **Run**: the chip ticks about 35 times a second. Q4 blinks about twice a second, Q5 half as fast and Q6 half as fast again.',
    supply: NINE_VOLTS,
    parts: [
      ...oscillator4060(),
      ...['q4', 'q5', 'q6'].flatMap((q) => ledWithResistor(`led-${q}`, q, '-', 'green', 1000)),
    ],
  },
  {
    id: 'cd4013-push-on-push-off',
    topic,
    title: 'Push on, push off (CD4013)',
    summary:
      'A D flip-flop with Q̄ joined to D flips each time the button is pressed: press once for on, again for off.',
    run: 'Press **Run**, then select the button and press it: the LED comes on and stays on. Press again and it goes off. The capacitor holds Reset high for a moment at switch-on, so it starts off.',
    supply: NINE_VOLTS,
    parts: [
      part('flip-flop', 'cd4013-flip-flop', {
        '14': '+',
        '7': '-',
        '3': 'press',
        '5': 'q-bar',
        '2': 'q-bar',
        '1': 'q',
        '6': '-',
        '4': 'reset',
        '8': '-',
        '9': '-',
        '10': '-',
        '11': '-',
      }),
      button('button', '+', 'press'),
      res('press-pull-down', 'press', '-', 10000),
      cap('power-on-reset', '+', 'reset', 1e-6),
      res('reset-pull-down', 'reset', '-', 100000),
      ...ledWithResistor('led', 'q', '-', 'red', 1000),
    ],
  },
  {
    id: '74hc138-one-of-four',
    topic,
    title: 'One of four (74HC138)',
    summary:
      'Two switches make a number from 0 to 3, and a 74HC138 pulls that one of its outputs low to light its LED.',
    run: 'Press **Run**: both switches are off, so output 0 is low and the first LED lights. Select the DIP switch and turn on switch 1, switch 2 or both to light LED 1, 2 or 3.',
    supply: FIVE_VOLTS,
    parts: [...dipSwitches(['a0', 'a1']), ...decoder138()],
  },
  {
    id: '74hc157-pick-an-input',
    topic,
    title: 'Pick an input (74HC157)',
    summary:
      'A 74HC157 passes one of two switches through to an LED; a third switch chooses which.',
    run: 'Press **Run**: switch 3 (select) is off, so the LED follows switch 1. Turn switch 3 on and the LED follows switch 2 instead.',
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
  },
  {
    id: '74hc245-bus-buffer',
    topic,
    title: 'Bus buffer (74HC245)',
    summary:
      'A 74HC245 passes four switches from its A side to four LEDs on its B side, driving them hard.',
    run: 'Press **Run**: each LED copies its switch. DIR is high, so signals go from A to B. Select the DIP switch and change the switches.',
    supply: FIVE_VOLTS,
    parts: [
      ...dipSwitches(['a0', 'a1', 'a2', 'a3'], [true, false, true, true]),
      part('buffer', 'transceiver-74hc245', {
        '20': '+',
        '10': '-',
        '1': '+',
        '19': '-',
        '2': 'a0',
        '3': 'a1',
        '4': 'a2',
        '5': 'a3',
        '6': '-',
        '7': '-',
        '8': '-',
        '9': '-',
        '18': 'b0',
        '17': 'b1',
        '16': 'b2',
        '15': 'b3',
      }),
      ...['b0', 'b1', 'b2', 'b3'].flatMap((b) => ledWithResistor(`led-${b}`, b, '-', 'red', 470)),
    ],
  },
  {
    id: '74hc573-hold-a-number',
    topic,
    title: 'Hold a number (74HC573)',
    summary:
      'A 74HC573 copies four switches to four LEDs while its button is held, and keeps them when you let go.',
    run: 'Press **Run**, then hold the button: the LEDs copy the switches. Let go and change the switches: the LEDs keep the old number until you press again.',
    supply: FIVE_VOLTS,
    parts: [
      ...dipSwitches(['d0', 'd1', 'd2', 'd3'], [true, true, false, true]),
      button('button', '+', 'latch'),
      res('latch-pull-down', 'latch', '-', 10000),
      part('latch', 'latch-74hc573', {
        '20': '+',
        '10': '-',
        '1': '-',
        '11': 'latch',
        '2': 'd0',
        '3': 'd1',
        '4': 'd2',
        '5': 'd3',
        '6': '-',
        '7': '-',
        '8': '-',
        '9': '-',
        '19': 'q0',
        '18': 'q1',
        '17': 'q2',
        '16': 'q3',
      }),
      ...['q0', 'q1', 'q2', 'q3'].flatMap((q) =>
        ledWithResistor(`led-${q}`, q, '-', 'yellow', 470),
      ),
    ],
  },
  {
    id: '74hc283-adder',
    topic,
    title: 'Add two numbers (74HC283)',
    summary:
      'Two switches make one 2-bit number and two more make another; a 74HC283 adds them and shows the sum on three LEDs.',
    run: 'Press **Run**: A is 1 + 2 = 3 and B is 1, so the sum is 4 and only the third LED (worth 4) lights. Change the switches to try other sums up to 3 + 3 = 6.',
    supply: FIVE_VOLTS,
    parts: [
      ...dipSwitches(['a0', 'a1', 'b0', 'b1'], [true, true, true, false]),
      adder283(),
      ...['s0', 's1', 's2'].flatMap((s) => ledWithResistor(`led-${s}`, s, '-', 'green', 470)),
    ],
  },
  {
    id: '74hc85-compare',
    topic,
    title: 'Which is bigger? (74HC85)',
    summary:
      'A 74HC85 compares two 2-bit numbers from four switches and lights one of three LEDs: bigger, the same or smaller.',
    run: 'Press **Run**: A is 2 and B is 1, so the A > B LED lights. Change the switches to make B bigger, or both the same.',
    supply: FIVE_VOLTS,
    parts: [
      ...dipSwitches(['a0', 'a1', 'b0', 'b1'], [false, true, true, false]),
      comparator85(),
      ...ledWithResistor('bigger-led', 'bigger', '-', 'green', 470),
      ...ledWithResistor('same-led', 'same', '-', 'yellow', 470),
      ...ledWithResistor('smaller-led', 'smaller', '-', 'red', 470),
    ],
  },
];
