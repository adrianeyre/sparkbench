/** Quizzes: the stripboard, the small breadboards and the connectors (#268, #290). */
import {
  halfSizeLed,
  leadsAndTerminals,
  miniLed,
  plugInPower,
  socketed555,
  stripboardDone,
} from '../../missions/circuit-builds';
import type { QuizSpec } from '../types';
import { across, through } from './helpers';

export const CONNECTORS: QuizSpec[] = [
  {
    id: 'find-plug-in-power',
    type: 'find-the-part',
    topic: 'power-supplies-and-batteries',
    title: 'Plugs, sockets and clips',
    summary: 'Power comes in from an adapter and a USB charger. Find each connector.',
    board: { parts: [], circuit: plugInPower() },
    ask: ['jack', 'usb', 'banana', 'croc'],
  },
  {
    id: 'find-socket-and-snap',
    type: 'find-the-part',
    topic: '555-timer',
    title: 'Socket, snap and terminal',
    summary: 'A 555 flasher you can take apart. Find the socket, the chip and the power parts.',
    board: { parts: [], circuit: socketed555() },
    ask: ['socket', 'timer', 'snap', 'terminal'],
  },
  {
    id: 'two-ways-or-three',
    type: 'find-the-part',
    topic: 'basics',
    title: 'Two ways or three?',
    summary:
      'Screw terminals differ only in how many wires they clamp: count the screws. Find the 2-way block, the 3-way block and the JST lead.',
    board: { parts: [], circuit: leadsAndTerminals() },
    ask: ['terminal-2', 'terminal', 'jst', 'led'],
  },
  {
    id: 'boards-and-strips',
    type: 'predict-output',
    topic: 'basics',
    title: 'Boards and strips',
    summary:
      'The same LED circuit on three kinds of board. The board joins the parts, nothing more.',
    questions: [
      {
        id: 'stripboard-current',
        question:
          'On a stripboard, a 9 V battery snap feeds a 220 Ω resistor and a red LED. The strip under the resistor is cut between its legs. What current flows?',
        explain:
          'The cut makes the current go through the resistor. The red LED takes about 1.9 V, so the resistor gets about 7.1 V. Then 7.1 V ÷ 220 Ω is about 32 mA.',
        board: { parts: [], circuit: stripboardDone() },
        target: through('led'),
        byHand: 0.032,
      },
      {
        id: 'half-size-current',
        question:
          'On a half-size breadboard, a 9 V battery feeds a 470 Ω resistor and a green LED. What current flows?',
        explain:
          'The green LED takes about 2 V, so the resistor gets about 7 V. Then 7 V ÷ 470 Ω is about 15 mA.',
        board: { parts: [], circuit: halfSizeLed() },
        target: through('led'),
        byHand: 0.015,
      },
      {
        id: 'mini-current',
        question:
          'On a mini breadboard, a 9 V battery snap feeds a 220 Ω resistor and a yellow LED. What current flows?',
        explain:
          'The yellow LED takes about 2 V, so the resistor gets about 7 V. Then 7 V ÷ 220 Ω is about 32 mA.',
        board: { parts: [], circuit: miniLed() },
        target: through('led'),
        byHand: 0.032,
      },
      {
        id: 'stripboard-resistor-voltage',
        question:
          'Back on the stripboard, with the strip cut between the resistor’s legs: what voltage is across the 220 Ω resistor?',
        explain:
          'The red LED takes about 1.9 V of the 9 V. The resistor takes nearly all the rest: about 7.1 V.',
        board: { parts: [], circuit: stripboardDone() },
        target: across('resistor'),
        byHand: 7.1,
      },
    ],
  },
];
