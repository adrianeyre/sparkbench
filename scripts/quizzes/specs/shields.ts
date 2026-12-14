/** Quizzes: Shields (#280, ADR-0096). */
import type { QuizSpec } from '../types';
import { part } from '../../templates/specs/parts';

const topic = 'microcontroller-boards';

export const SHIELDS: QuizSpec[] = [
  {
    id: 'find-the-shield-parts',
    type: 'find-the-part',
    topic,
    title: 'What’s on the Shields?',
    summary:
      'Four Uno-style boards, each with a Shield stacked on it: motor, LCD keypad, sensor and prototyping. Find the chips and parts that make the first two work, and the servo that plugs into the sensor shield.',
    board: {
      parts: [
        part('motor-board', 'uno-board', {}),
        part('keypad-board', 'uno-board', {}),
        part('sensor-board', 'uno-board', {}),
        part('proto-board', 'uno-board', {}),
        // A servo waiting to plug into the sensor shield's G/V/S pins.
        part('servo', 'servo', {}),
      ],
      shields: [
        { id: 'motor', kind: 'motor-shield', on: 'motor-board' },
        { id: 'keypad', kind: 'lcd-keypad-shield', on: 'keypad-board' },
        { id: 'sensor', kind: 'sensor-shield', on: 'sensor-board' },
        { id: 'proto', kind: 'prototyping-shield', on: 'proto-board' },
      ],
    },
    ask: ['motor-latch', 'keypad-lcd', 'keypad-contrast', 'servo'],
  },
];
