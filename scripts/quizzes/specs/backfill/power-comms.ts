/**
 * Backfill Quizzes: sound and comms modules and the SD card (#247, #248,
 * ADR-0099). The power control and power module parts (#244, #246) are main's,
 * with their own Quizzes.
 */
import type { BoardSpec, QuizSpec } from '../../types';
import { part } from '../../../templates/specs/parts';

const USB: BoardSpec['supply'] = { def: 'usb-supply' };

export const POWER_COMMS: QuizSpec[] = [
  {
    id: 'find-the-power-and-comms-modules',
    type: 'find-the-part',
    topic: 'communication-and-wireless',
    title: 'Module line-up: sound and data',
    summary: 'An MP3 player, a Bluetooth module, a radio and a card reader. Find each one.',
    board: {
      supply: USB,
      parts: [
        part('player', 'dfplayer-mini', { vcc: '+', gnd: '-' }),
        part('bluetooth', 'hc05', { vcc: '+', gnd: '-' }),
        part('radio', 'nrf24l01', { vcc: '+', gnd: '-' }),
        part('card', 'microsd-module', { vcc: '+', gnd: '-' }),
      ],
    },
    ask: ['bluetooth', 'card', 'player', 'radio'],
  },
];
