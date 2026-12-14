/** Quizzes: data converters and memory chips (#277). */
import type { QuizSpec } from '../types';
import { part } from '../../templates/specs/parts';
import { battery } from './helpers';

const topic = 'microcontroller-boards';

/** A chip on the 5 V rails, with only its power wired: the Quiz is about telling them apart. */
const powered = (id: string, def: string, pins: Readonly<Record<string, string>>) =>
  part(id, def, pins);

export const DATA_CONVERTER_QUIZZES: QuizSpec[] = [
  {
    id: 'find-the-converter',
    type: 'find-the-part',
    topic,
    title: 'Which chip turns what into what?',
    summary:
      'Two ADCs, a DAC, a digital potentiometer and a memory chip all look like black chips with legs. Read the labels and find each one.',
    board: {
      supply: battery(5),
      parts: [
        powered('mcp3008', 'mcp3008', { '16': '+', '15': '+', '14': '-', '9': '-' }),
        powered('adc0804', 'adc0804', { '20': '+', '10': '-', '8': '-' }),
        powered('dac0808', 'dac0808', { '13': '+', '2': '-', '3': '-' }),
        powered('mcp4131', 'mcp4131', { '8': '+', '4': '-' }),
        powered('sram', 'sram-23lc1024', { '8': '+', '4': '-', '7': '+' }),
      ],
    },
    ask: ['mcp3008', 'adc0804', 'dac0808', 'mcp4131', 'sram'],
  },
];
