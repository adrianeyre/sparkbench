/** Quizzes: the wireless modules (#285). */
import type { QuizSpec } from '../types';
import { part } from '../../templates/specs/parts';
import { battery } from './helpers';

const topic = 'microcontroller-boards';

/** A module on the 5 V rails, with only its power wired: the Quiz is about telling them apart. */
const powered = (id: string, def: string) => part(id, def, { vcc: '+', gnd: '-' });

export const WIRELESS_QUIZZES: QuizSpec[] = [
  {
    id: 'find-the-wireless-module',
    type: 'find-the-part',
    topic,
    title: 'Which radio is which?',
    summary:
      'Three Bluetooth modules, a 433 MHz pair and a LoRa radio. The HC-05 has six Pins with EN and STATE; the HC-06 has only four, because it can only wait to be connected; the HM-10 has STATE and BRK and speaks Bluetooth Low Energy. The 433 MHz transmitter has three Pins and a round metal can, the receiver four Pins and a tuning coil, and the LoRa radio a shield can and a coiled spring aerial.',
    board: {
      supply: battery(5),
      parts: [
        powered('hc05', 'hc05'),
        powered('hc06', 'hc06-bluetooth'),
        powered('hm10', 'hm10-ble'),
        powered('transmitter', 'ask433-transmitter'),
        powered('receiver', 'ask433-receiver'),
        // The LoRa radio takes 3.3 V only, so here it has just its ground wired.
        part('lora', 'lora-module', { gnd: '-' }),
      ],
    },
    ask: ['hc05', 'hc06', 'hm10', 'transmitter', 'receiver', 'lora'],
  },
];
