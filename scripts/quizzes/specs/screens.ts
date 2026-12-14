/** Quizzes: Screens and displays (#253). */
import type { QuizSpec } from '../types';
import { part } from '../../templates/specs/parts';
import { battery } from './helpers';

const topic = 'screens-and-displays';

/** A display on the 5 V rails, with only its power wired: the Quiz is about telling them apart. */
const powered = (id: string, def: string, vcc = 'vcc', gnd = 'gnd') =>
  part(id, def, { [vcc]: '+', [gnd]: '-' });

export const SCREENS: QuizSpec[] = [
  {
    id: 'find-the-display',
    type: 'find-the-part',
    topic,
    title: 'Which display is which?',
    summary:
      'Character LCD, OLED, colour TFT, LED matrix or a ring of LEDs. Find each kind of display.',
    board: {
      supply: battery(5),
      parts: [
        powered('lcd', 'lcd-1602-i2c'),
        powered('oled', 'oled-screen'),
        powered('tft', 'tft-st7735'),
        powered('matrix', 'max7219-matrix'),
        powered('ring', 'led-ring-12'),
      ],
    },
    ask: ['lcd', 'oled', 'tft', 'matrix', 'ring'],
  },
];
