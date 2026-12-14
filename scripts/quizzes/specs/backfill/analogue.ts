/** Backfill Quizzes: #303 Op-amps, comparators and 555 timers (ADR-0099). */
import type { BoardSpec, QuizSpec } from '../../types';
import { cap, led, ledWithResistor, part, pot, res } from '../../../templates/specs/parts';
import { at, battery, through, across } from '../helpers';

const OP_AMPS = 'op-amps-and-comparators';
const TIMERS = '555-timer';

/** A single op-amp (named Pins): a follower or a gain-of-2 amplifier on a divider. */
const single = (
  def: string,
  top: number,
  bottom: number,
  gain: 1 | 2,
  load: BoardSpec['parts'],
): BoardSpec => ({
  parts: [
    res('input-top', '+', 'in', top),
    res('input-bottom', 'in', '-', bottom),
    part('chip', def, {
      vpos: '+',
      vneg: '-',
      inp: 'in',
      inm: gain === 1 ? 'out' : 'fb',
      out: 'out',
    }),
    ...(gain === 2
      ? [res('feedback', 'out', 'fb', 10000), res('ground-leg', 'fb', '-', 10000)]
      : []),
    ...load,
  ],
});

/** One half of a dual op-amp (numbered Pins) as a follower or gain-of-2 amplifier, on 5 V. */
const dual = (
  def: string,
  top: number,
  bottom: number,
  gain: 1 | 2,
  load: BoardSpec['parts'],
): BoardSpec => ({
  supply: battery(5),
  parts: [
    res('input-top', '+', 'in', top),
    res('input-bottom', 'in', '-', bottom),
    part('chip', def, {
      '8': '+',
      '4': '-',
      '3': 'in',
      '2': gain === 1 ? 'out' : 'fb',
      '1': 'out',
    }),
    ...(gain === 2
      ? [res('feedback', 'out', 'fb', 10000), res('ground-leg', 'fb', '-', 10000)]
      : []),
    ...load,
  ],
});

/** A dual op-amp comparing a 4.1 V sensor divider with a knob at 2.5 V, on 5 V: the LED lights. */
const darkLight = (def: string): BoardSpec => ({
  supply: battery(5),
  parts: [
    part('chip', def, { '8': '+', '4': '-', '3': 'sense', '2': 'ref', '1': 'out' }),
    res('top', '+', 'sense', 10000),
    res('bottom', 'sense', '-', 47000),
    pot('knob', '+', 'ref', '-', 10000),
    ...ledWithResistor('led', 'out', '-', 'red', 330),
  ],
});

/** A quad op-amp: the first op-amp is a follower or a gain-of-2 amplifier. */
const quad = (
  def: string,
  top: number,
  bottom: number,
  gain: 1 | 2,
  load: BoardSpec['parts'],
): BoardSpec => ({
  parts: [
    res('input-top', '+', 'in', top),
    res('input-bottom', 'in', '-', bottom),
    part('chip', def, {
      '4': '+',
      '11': '-',
      '3': 'in',
      '2': gain === 1 ? 'out' : 'fb',
      '1': 'out',
    }),
    ...(gain === 2
      ? [res('feedback', 'out', 'fb', 10000), res('ground-leg', 'fb', '-', 10000)]
      : []),
    ...load,
  ],
});

/** A dual comparator: the + input is below the − input, so the output pulls low and lights the LED. */
const dualComparator = (def: string, ledResistor = 1000): BoardSpec => ({
  parts: [
    res('minus-top', '+', 'minus', 10000),
    res('minus-bottom', 'minus', '-', 10000),
    res('plus-top', '+', 'plus', 10000),
    res('plus-bottom', 'plus', '-', 4700),
    part('chip', def, { vcc: '+', gnd: '-', in1p: 'plus', in1m: 'minus', out1: 'out' }),
    res('led-resistor', '+', 'la', ledResistor),
    led('led', 'la', 'out', 'yellow'),
  ],
});

/** A quad comparator: the first comparator's + input is below its − input, so its LED lights. */
const quadComparator = (def: string, ledResistor = 470): BoardSpec => ({
  parts: [
    res('minus-top', '+', 'minus', 10000),
    res('minus-bottom', 'minus', '-', 10000),
    res('plus-top', '+', 'plus', 10000),
    res('plus-bottom', 'plus', '-', 4700),
    part('chip', def, { '3': '+', '12': '-', '5': 'plus', '4': 'minus', '2': 'out' }),
    res('led-resistor', '+', 'la', ledResistor),
    led('led', 'la', 'out', 'green'),
  ],
});

/** A 555-style timer as an astable flasher: about 7 flashes a second. */
const flasher = (def: string): BoardSpec => ({
  parts: [
    part('timer', def, {
      '1': '-',
      '2': 'thr',
      '3': 'out',
      '4': '+',
      '6': 'thr',
      '7': 'dis',
      '8': '+',
    }),
    res('r1', '+', 'dis', 1000),
    res('r2', 'dis', 'thr', 10000),
    cap('cap', 'thr', '-', 10e-6),
    ...ledWithResistor('led', 'out', '-', 'red', 470),
  ],
});

/** A timer with its trigger held low, so its output stays high. */
const held = (def: string, supply: number, load: BoardSpec['parts']): BoardSpec => ({
  supply: battery(supply),
  parts: [part('timer', def, { '1': '-', '2': '-', '3': 'out', '4': '+', '8': '+' }), ...load],
});

/** A 556 with both triggers held low, so both outputs stay high. */
const heldDual = (def: string, supply: number): BoardSpec => ({
  supply: battery(supply),
  parts: [
    part('timers', def, {
      '14': '+',
      '7': '-',
      '4': '+',
      '10': '+',
      '6': '-',
      '8': '-',
      '5': 'out1',
      '9': 'out2',
    }),
    ...ledWithResistor('first', 'out1', '-', 'red', 470),
    ...ledWithResistor('second', 'out2', '-', 'green', 220),
  ],
});

/** A 556 flashing two LEDs at two speeds. */
const dualFlasher = (def: string): BoardSpec => ({
  parts: [
    part('timers', def, {
      '14': '+',
      '7': '-',
      '4': '+',
      '10': '+',
      '1': 'dis1',
      '2': 'thr1',
      '6': 'thr1',
      '5': 'out1',
      '13': 'dis2',
      '12': 'thr2',
      '8': 'thr2',
      '9': 'out2',
    }),
    res('a-r1', '+', 'dis1', 1000),
    res('a-r2', 'dis1', 'thr1', 22000),
    cap('a-cap', 'thr1', '-', 2.2e-6),
    res('b-r1', '+', 'dis2', 1000),
    res('b-r2', 'dis2', 'thr2', 47000),
    cap('b-cap', 'thr2', '-', 2.2e-6),
    ...ledWithResistor('fast', 'out1', '-', 'green', 470),
    ...ledWithResistor('slow', 'out2', '-', 'red', 470),
  ],
});

export const ANALOGUE: QuizSpec[] = [
  {
    id: 'find-single-op-amps',
    type: 'find-the-part',
    topic: OP_AMPS,
    title: 'Single op-amps',
    summary: 'Four chips each hold one op-amp. Find each one among the look-alikes.',
    board: {
      parts: [
        pot('knob', '+', 'in', '-', 100000),
        part('741', 'op-amp', { vpos: '+', vneg: '-', inp: 'in', inm: 'a', out: 'a' }),
        part('tl071', 'tl071-op-amp', { vpos: '+', vneg: '-', inp: 'in', inm: 'b', out: 'b' }),
        part('op07', 'op07-op-amp', { vpos: '+', vneg: '-', inp: 'in', inm: 'c', out: 'c' }),
        part('ca3140', 'ca3140-op-amp', { vpos: '+', vneg: '-', inp: 'in', inm: 'd', out: 'd' }),
      ],
    },
    ask: ['ca3140', 'op07', 'knob', 'tl071', '741'],
  },
  {
    id: 'find-dual-op-amps',
    type: 'find-the-part',
    topic: OP_AMPS,
    title: 'Dual op-amps',
    summary: 'Five chips each hold two op-amps. Find each one among the look-alikes.',
    board: {
      supply: battery(5),
      parts: [
        pot('knob', '+', 'in', '-', 100000),
        part('lm358', 'dual-op-amp', { '8': '+', '4': '-', '3': 'in', '2': 'a', '1': 'a' }),
        part('tl072', 'tl072-op-amp', { '8': '+', '4': '-', '3': 'in', '2': 'b', '1': 'b' }),
        part('ne5532', 'ne5532-op-amp', { '8': '+', '4': '-', '3': 'in', '2': 'c', '1': 'c' }),
        part('mcp6002', 'mcp6002-op-amp', { '8': '+', '4': '-', '3': 'in', '2': 'd', '1': 'd' }),
        part('lm2904', 'lm2904-op-amp', { '8': '+', '4': '-', '3': 'in', '2': 'e', '1': 'e' }),
      ],
    },
    ask: ['mcp6002', 'lm2904', 'lm358', 'ne5532', 'tl072'],
  },
  {
    id: 'find-quad-and-dual-comparators',
    type: 'find-the-part',
    topic: OP_AMPS,
    title: 'Quad chips and comparators',
    summary: 'Quad op-amps and comparators look alike. Find each one.',
    board: {
      parts: [
        pot('knob', '+', 'in', '-', 10000),
        part('lm324', 'quad-op-amp', { '4': '+', '11': '-', '3': 'in', '2': 'a', '1': 'a' }),
        part('tl074', 'tl074-op-amp', { '4': '+', '11': '-', '3': 'in', '2': 'b', '1': 'b' }),
        part('lm393', 'comparator', {
          vcc: '+',
          gnd: '-',
          in1p: 'in',
          in1m: 'ref',
          out1: 'c',
        }),
        part('lm2903', 'lm2903-comparator', {
          vcc: '+',
          gnd: '-',
          in1p: 'in',
          in1m: 'ref',
          out1: 'd',
        }),
        part('lm2901', 'lm2901-comparator', {
          '3': '+',
          '12': '-',
          '5': 'in',
          '4': 'ref',
          '2': 'f',
        }),
        res('ref-top', '+', 'ref', 10000),
        res('ref-bottom', 'ref', '-', 10000),
      ],
    },
    ask: ['lm2901', 'tl074', 'lm2903', 'lm324', 'lm393'],
  },
  {
    id: 'find-cmos-timers',
    type: 'find-the-part',
    topic: TIMERS,
    title: 'Timer chips',
    summary: 'Several timer chips share the same legs. Find the 555 look-alikes and the 556s.',
    board: {
      parts: [
        part('ne555', 'timer-555', { '1': '-', '2': '-', '3': 'a', '4': '+', '8': '+' }),
        part('icm7555', 'timer-icm7555', { '1': '-', '2': '-', '3': 'b', '4': '+', '8': '+' }),
        part('tlc555', 'timer-tlc555', { '1': '-', '2': '-', '3': 'c', '4': '+', '8': '+' }),
        part('lmc555', 'timer-lmc555', { '1': '-', '2': '-', '3': 'd', '4': '+', '8': '+' }),
        part('ne556', 'dual-timer-556', {
          '14': '+',
          '7': '-',
          '4': '+',
          '10': '+',
          '6': '-',
          '8': '-',
        }),
        part('icm7556', 'dual-timer-icm7556', {
          '14': '+',
          '7': '-',
          '4': '+',
          '10': '+',
          '6': '-',
          '8': '-',
        }),
      ],
    },
    ask: ['lmc555', 'icm7556', 'ne555', 'tlc555', 'icm7555', 'ne556'],
  },
  {
    id: 'single-op-amp-sums',
    type: 'predict-output',
    topic: OP_AMPS,
    title: 'Single op-amp sums',
    summary: 'The 741, TL071, OP07 and CA3140 follow the same rules. Predict their outputs.',
    questions: [
      {
        id: 'tl071-follower',
        question:
          'A TL071 is wired as a follower. Two 10 kΩ resistors set its + input on a 9 V supply. What is the voltage at its output?',
        explain:
          'A follower copies its + input to its output. The + input is at 4.5 V, so the output is about 4.5 V.',
        board: single('tl071-op-amp', 10000, 10000, 1, [res('load', 'out', '-', 22000)]),
        target: at('tl071-op-amp', 'out'),
        byHand: 4.5,
      },
      {
        id: 'op07-gain',
        question:
          'An OP07 has a gain of 2: two 10 kΩ resistors set it. Its input is 2 V, from 7 kΩ over 2 kΩ on 9 V. What is its output voltage?',
        explain: 'The output is gain × input: 2 × 2 V = 4 V.',
        board: single('op07-op-amp', 7000, 2000, 2, [res('load', 'out', '-', 22000)]),
        target: at('op07-op-amp', 'out'),
        byHand: 4,
      },
      {
        id: 'ca3140-led',
        question:
          'A CA3140 follower copies 4.5 V to its output. The output lights a red LED through 470 Ω. What current flows through the LED?',
        explain:
          'The output holds 4.5 V. The resistor gets 4.5 − 1.8 = 2.7 V, so 2.7 V ÷ 470 Ω is about 5.7 mA.',
        board: single(
          'ca3140-op-amp',
          10000,
          10000,
          1,
          ledWithResistor('led', 'out', '-', 'red', 470),
        ),
        target: through('led'),
        byHand: 2.7 / 470,
      },
      {
        id: '741-load',
        question:
          'A 741 follower copies 4.5 V to its output. What current flows through a 1 kΩ load on its output?',
        explain: 'The load carries 4.5 V ÷ 1000 Ω = 4.5 mA.',
        board: single('op-amp', 10000, 10000, 1, [res('load', 'out', '-', 1000)]),
        target: through('resistor', 1000),
        byHand: 0.0045,
      },
    ],
  },
  {
    id: 'dual-op-amp-sums',
    type: 'predict-output',
    topic: OP_AMPS,
    title: 'Dual op-amp sums',
    summary: 'The TL072, NE5532, MCP6002 and LM2904 run on 5 V here. Predict their outputs.',
    questions: [
      {
        id: 'tl072-follower',
        question:
          'A TL072 follower runs on 5 V. Two 10 kΩ resistors set its + input. What is the voltage at its output (pin 1)?',
        explain:
          'A follower copies its + input. Half of 5 V is 2.5 V, so the output is about 2.5 V.',
        board: dual('tl072-op-amp', 10000, 10000, 1, [res('load', 'out', '-', 22000)]),
        target: at('tl072-op-amp', '1'),
        byHand: 2.5,
      },
      {
        id: 'ne5532-gain',
        question:
          'An NE5532 has a gain of 2 on 5 V. Its input is 1 V, from 4 kΩ over 1 kΩ. What is its output voltage?',
        explain: 'The output is gain × input: 2 × 1 V = 2 V.',
        board: dual('ne5532-op-amp', 4000, 1000, 2, [res('load', 'out', '-', 22000)]),
        target: at('ne5532-op-amp', '1'),
        byHand: 2,
      },
      {
        id: 'mcp6002-load',
        question:
          'An MCP6002 follower on 5 V copies 2.5 V to its output. What current flows through a 1 kΩ load?',
        explain: 'The load carries 2.5 V ÷ 1000 Ω = 2.5 mA.',
        board: dual('mcp6002-op-amp', 10000, 10000, 1, [res('load', 'out', '-', 1000)]),
        target: through('resistor', 1000),
        byHand: 0.0025,
      },
      {
        id: 'lm2904-gain-load',
        question:
          'An LM2904 has a gain of 2 on 5 V. Its input is 1 V. What current flows through a 2.2 kΩ load?',
        explain: 'The output is 2 × 1 V = 2 V. The load carries 2 V ÷ 2200 Ω, about 0.9 mA.',
        board: dual('lm2904-op-amp', 4000, 1000, 2, [res('load', 'out', '-', 2200)]),
        target: through('resistor', 2200),
        byHand: 2 / 2200,
      },
    ],
  },
  {
    id: 'quad-op-amp-and-comparator-sums',
    type: 'predict-output',
    topic: OP_AMPS,
    title: 'Quad op-amp and comparator sums',
    summary: 'The TL074 follows the LM324’s rules. The LM2903 and LM2901 pull their outputs low.',
    questions: [
      {
        id: 'tl074-follower',
        question:
          'One op-amp in a TL074 is a follower. Its input comes from 10 kΩ above 20 kΩ on 9 V. What is the voltage at its output (pin 1)?',
        explain:
          'The input is two thirds of 9 V: 6 V. The follower copies it, so the output is 6 V.',
        board: quad('tl074-op-amp', 10000, 20000, 1, [res('load', 'out', '-', 22000)]),
        target: at('tl074-op-amp', '1'),
        byHand: 6,
      },
      {
        id: 'tl074-gain-load',
        question:
          'An op-amp in a TL074 has a gain of 2 and an input of 1.5 V. What current flows through a 2.2 kΩ load on its output?',
        explain: 'The output is 2 × 1.5 V = 3 V. The load carries 3 V ÷ 2200 Ω, about 1.4 mA.',
        board: quad('tl074-op-amp', 5000, 1000, 2, [res('load', 'out', '-', 2200)]),
        target: through('resistor', 2200),
        byHand: 3 / 2200,
      },
      {
        id: 'lm2903-plus',
        question:
          'An LM2903’s + input comes from 10 kΩ above 4.7 kΩ, on 9 V. What is the voltage at its + input?',
        explain: 'The 4.7 kΩ gets 4.7 ÷ 14.7 of 9 V, which is about 2.9 V.',
        board: dualComparator('lm2903-comparator'),
        target: at('lm2903-comparator', 'in1p'),
        byHand: 2.9,
      },
      {
        id: 'lm2903-led',
        question:
          'The LM2903’s + input (2.9 V) is below its − input (4.5 V), so its output pulls low. A yellow LED and 1 kΩ hang from +9 V to the output. What current flows through the LED?',
        explain:
          'A low output acts like a switch to −. The resistor gets about 9 − 1.8 = 7.2 V, so 7.2 V ÷ 1000 Ω is about 7.2 mA.',
        board: dualComparator('lm2903-comparator'),
        target: through('led'),
        byHand: 0.0072,
      },
      {
        id: 'lm2901-led',
        question:
          'An LM2901 is set up the same way, with its green LED on 470 Ω. Its output pulls low. What current flows through the LED?',
        explain: 'The resistor gets about 9 − 2 = 7 V, so 7 V ÷ 470 Ω is about 15 mA.',
        board: quadComparator('lm2901-comparator'),
        target: through('led'),
        byHand: 7 / 470,
      },
      {
        id: 'lm2901-resistor',
        question:
          'With the LM2901’s output low, what is the voltage across the LED’s 470 Ω resistor?',
        explain:
          'The green LED takes about 2 V of the 9 V, and the low output takes almost none. The resistor gets about 7 V.',
        board: quadComparator('lm2901-comparator'),
        target: across('resistor', 470),
        byHand: 7,
      },
    ],
  },
  {
    id: 'timer-chip-sums',
    type: 'predict-output',
    topic: TIMERS,
    title: 'Timer chip sums',
    summary:
      'The CMOS 555s and the ICM7556 have the same two-thirds point. Predict what they drive.',
    questions: [
      {
        id: 'icm7555-control',
        question:
          'Inside an ICM7555, three equal resistors split the supply. On 9 V, what is the voltage at pin 5 (control)?',
        explain: 'Pin 5 is two thirds of the supply: 2 ÷ 3 × 9 V = 6 V.',
        board: held('timer-icm7555', 9, ledWithResistor('led', 'out', '-', 'red', 470)),
        target: at('timer-icm7555', '5'),
        byHand: 6,
      },
      {
        id: 'tlc555-control',
        question: 'A TLC555 runs on 5 V. What is the voltage at its pin 5 (control)?',
        explain: 'Two thirds of 5 V is about 3.3 V.',
        board: held('timer-tlc555', 5, ledWithResistor('led', 'out', '-', 'green', 220)),
        target: at('timer-tlc555', '5'),
        byHand: 3.33,
      },
      {
        id: 'lmc555-led',
        question:
          'An LMC555 on 5 V has its output held high, almost at 5 V. It lights a green LED through 220 Ω. What current flows?',
        explain: 'The resistor gets about 5 − 2 = 3 V. So 3 V ÷ 220 Ω is about 14 mA.',
        board: held('timer-lmc555', 5, ledWithResistor('led', 'out', '-', 'green', 220)),
        target: through('led'),
        byHand: 3 / 220,
      },
      {
        id: 'icm7556-control',
        question:
          'An ICM7556 holds two timers. On 9 V, what is the voltage at pin 3, the first timer’s control pin?',
        explain: 'Each timer has its own two-thirds point: 2 ÷ 3 × 9 V = 6 V.',
        board: heldDual('dual-timer-icm7556', 9),
        target: at('dual-timer-icm7556', '3'),
        byHand: 6,
      },
      {
        id: 'icm7556-led',
        question:
          'On the ICM7556, both outputs are held high, almost at 9 V. The second timer lights a green LED through 220 Ω. What is the voltage across the 220 Ω resistor?',
        explain: 'The green LED takes about 2 V of the 9 V, so the resistor gets about 7 V.',
        board: heldDual('dual-timer-icm7556', 9),
        target: across('resistor', 220),
        byHand: 7,
      },
    ],
  },
  {
    id: 'op-amp-chip-faults',
    type: 'spot-the-fault',
    topic: OP_AMPS,
    title: 'Op-amp chip faults',
    summary: 'Each op-amp should light an LED. Find the one mistake in each circuit.',
    questions: [
      {
        id: 'tl072-unpowered',
        question: 'The LED stays dark. Which wire is in the wrong place?',
        hint: 'Pin 8 of the chip is its supply. Follow its wire.',
        explain:
          'The wire to pin 8 is one column away, so the TL072 has no power and its output stays at 0 V.',
        board: darkLight('tl072-op-amp'),
        fault: { type: 'unplug', wire: { part: 'chip', pin: '8' } },
      },
      {
        id: 'ne5532-led-backwards',
        question: 'The NE5532 output is high, but the LED stays dark. What is wrong?',
        hint: 'Check which way the LED faces.',
        explain: 'The LED is the wrong way round, so it blocks the current from the output.',
        board: darkLight('ne5532-op-amp'),
        fault: { type: 'reverse', part: 'led' },
      },
      {
        id: 'mcp6002-ground',
        question: 'The LED stays dark. Which wire goes to the wrong rail?',
        hint: 'Pin 4 of the chip must go to −.',
        explain:
          'The wire from pin 4 goes to the + rail. Both supply pins are at +, so the MCP6002 has no power.',
        board: darkLight('mcp6002-op-amp'),
        fault: { type: 'otherRail', wire: { part: 'chip', pin: '4' } },
      },
      {
        id: 'lm2904-reference',
        question: 'The LM2904 never lights the LED. Which part has the wrong setting?',
        hint: 'The − input must stay below the + input, which sits at about 4.1 V.',
        explain:
          'The knob is turned right up, so the − input sits near 4.75 V. That is above the + input at 4.1 V, so the output stays low.',
        board: darkLight('lm2904-op-amp'),
        fault: { type: 'setting', part: 'knob', setting: 'wiper', value: 0.05 },
      },
      {
        id: 'tl071-follower-loose',
        question: 'The TL071 follower’s LED stays dark. Which part is in the wrong place?',
        hint: 'Check that the LED resistor’s legs each share a row with something.',
        explain:
          'One leg of the LED’s resistor is in a row of its own, so the output cannot reach the LED.',
        board: single(
          'tl071-op-amp',
          10000,
          10000,
          1,
          ledWithResistor('led', 'out', '-', 'red', 470),
        ),
        fault: { type: 'loosePin', part: 'led-resistor', pin: '1' },
      },
    ],
  },
  {
    id: 'comparator-chip-faults',
    type: 'spot-the-fault',
    topic: OP_AMPS,
    title: 'Comparator chip faults',
    summary: 'Each comparator should pull its output low and light the LED. Find what stops it.',
    questions: [
      {
        id: 'lm2903-unpowered',
        question: 'The LED stays dark. Which wire is in the wrong place?',
        hint: 'A chip needs power on its supply Pin. Follow it to the + rail.',
        explain:
          'The wire to the LM2903’s supply Pin is one column away. With no power, it cannot pull its output low.',
        board: dualComparator('lm2903-comparator'),
        fault: { type: 'unplug', wire: { part: 'chip', pin: 'vcc' } },
      },
      {
        id: 'lm2903-led-backwards',
        question: 'The LM2903 pulls low, but the LED stays dark. What is wrong?',
        hint: 'Which way should the LED face, between + and the output?',
        explain: 'The LED is the wrong way round, so it blocks the current into the output.',
        board: dualComparator('lm2903-comparator'),
        fault: { type: 'reverse', part: 'led' },
      },
      {
        id: 'lm2901-reference',
        question: 'The LED stays dark. Which resistor has the wrong value?',
        hint: 'The + input must be below the − input. Which resistor sets the + input?',
        explain:
          'The bottom resistor on the + input is 47 kΩ, not 4.7 kΩ. That lifts the + input above the − input, so the LM2901’s output stays off.',
        board: quadComparator('lm2901-comparator'),
        fault: { type: 'setting', part: 'plus-bottom', setting: 'resistance', value: 47000 },
      },
      {
        id: 'lm2901-unpowered',
        question: 'The LED stays dark. Which wire is in the wrong place?',
        hint: 'Pin 3 of the chip is its supply.',
        explain: 'The wire to pin 3 is one column away, so the LM2901 has no power.',
        board: quadComparator('lm2901-comparator'),
        fault: { type: 'unplug', wire: { part: 'chip', pin: '3' } },
      },
    ],
  },
  {
    id: 'timer-chip-faults',
    type: 'spot-the-fault',
    topic: TIMERS,
    title: 'Timer chip faults',
    summary: 'Each timer chip should flash an LED. Find the mistake in each circuit.',
    questions: [
      {
        id: 'icm7555-reset',
        question: 'The LED never flashes. Which wire goes to the wrong rail?',
        hint: 'Pin 4 (reset) must be held high for the timer to run.',
        explain:
          'The wire from pin 4 goes to the − rail. A low reset stops the ICM7555, and its output stays low.',
        board: flasher('timer-icm7555'),
        fault: { type: 'otherRail', wire: { part: 'timer', pin: '4' } },
      },
      {
        id: 'tlc555-no-power',
        question: 'The LED never flashes. Which wire is in the wrong place?',
        hint: 'Pin 8 is the chip’s supply. Follow its wire.',
        explain: 'The wire to pin 8 is one column away, so the TLC555 has no power.',
        board: flasher('timer-tlc555'),
        fault: { type: 'unplug', wire: { part: 'timer', pin: '8' } },
      },
      {
        id: 'lmc555-led-backwards',
        question: 'The LMC555 runs, but the LED never lights. What is wrong?',
        hint: 'Check which way the LED faces.',
        explain: 'The LED is the wrong way round, so it blocks the current from the output.',
        board: flasher('timer-lmc555'),
        fault: { type: 'reverse', part: 'led' },
      },
      {
        id: 'icm7556-second-reset',
        question:
          'The green LED flashes, but the red one never does. Which wire goes to the wrong rail?',
        hint: 'Each timer has its own reset pin: 4 and 10.',
        explain:
          'Pin 10 is wired to −, so the ICM7556’s second timer is held in reset. The first timer still runs.',
        board: dualFlasher('dual-timer-icm7556'),
        fault: { type: 'otherRail', wire: { part: 'timers', pin: '10' } },
      },
      {
        id: 'icm7556-no-power',
        question: 'Neither LED flashes. Which wire is in the wrong place?',
        hint: 'Pin 14 is the chip’s supply.',
        explain: 'The wire to pin 14 is one column away, so neither timer has power.',
        board: dualFlasher('dual-timer-icm7556'),
        fault: { type: 'unplug', wire: { part: 'timers', pin: '14' } },
      },
    ],
  },
];
