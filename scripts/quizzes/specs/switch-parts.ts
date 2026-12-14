/** Quizzes: Switches and buttons, the switch parts (#289). */
import type { QuizSpec } from '../types';
import { ledWithResistor, part } from '../../templates/specs/parts';

const topic = 'switches-and-buttons';

export const SWITCH_PARTS: QuizSpec[] = [
  {
    id: 'find-machine-switches',
    type: 'find-the-part',
    topic,
    title: 'Switches for machines and alarms',
    summary:
      'A knob, a wheel, a mat, a mushroom and a pedal. Find each kind of switch by what it is for.',
    board: {
      parts: [
        part('selector', 'rotary-selector-switch', { com: '+', p1: 'a' }),
        ...ledWithResistor('led1', 'a', '-', 'red', 1000),
        part('wheel', 'bcd-thumbwheel', { c: '+', b1: 'b' }),
        ...ledWithResistor('led2', 'b', '-', 'yellow', 1000),
        part('mat', 'pressure-mat', { a1: '+', a2: 'c', t1: '+', t2: 'd' }),
        ...ledWithResistor('led3', 'c', '-', 'green', 1000),
        ...ledWithResistor('led4', 'd', '-', 'green', 1000),
        part('stop', 'emergency-stop', { '11': '+', '12': 'e' }),
        ...ledWithResistor('led5', 'e', '-', 'blue', 1000),
        part('pedal', 'footswitch', { com: '+', no: 'f', nc: 'g' }),
        ...ledWithResistor('led6', 'f', '-', 'red', 1000),
        ...ledWithResistor('led7', 'g', '-', 'yellow', 1000),
      ],
    },
    ask: ['stop', 'selector', 'pedal', 'wheel', 'mat'],
  },
];
