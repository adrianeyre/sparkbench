/** Quizzes: audio modules (#287). */
import type { QuizSpec } from '../types';
import { part } from '../../templates/specs/parts';
import { battery } from './helpers';

const topic = 'microcontroller-boards';

export const AUDIO_MODULE_QUIZZES: QuizSpec[] = [
  {
    id: 'find-the-audio-module',
    type: 'find-the-part',
    topic,
    title: 'Which board makes which sound?',
    summary:
      'One board records sound, one turns numbers into sound and one plays music files; the speaker makes the sound you hear. Look at the microphone, chips and card slot, and find each one.',
    board: {
      supply: battery(5),
      parts: [
        part('isd1820', 'isd1820', { vcc: '+', gnd: '-' }),
        part('max98357', 'max98357', { vin: '+', gnd: '-' }),
        part('vs1053', 'vs1053', { vcc: '+', gnd: '-' }),
        part('speaker', 'mini-speaker', { positive: 'spk', negative: '-' }),
      ],
    },
    ask: ['isd1820', 'max98357', 'vs1053', 'speaker'],
  },
];
