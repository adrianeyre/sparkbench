/** Quizzes: the wired and network comms modules (#286). */
import type { QuizSpec } from '../types';
import { part } from '../../templates/specs/parts';
import { battery } from './helpers';

/** A module on the 5 V rails, with only its power wired: the Quiz is about telling them apart. */
const powered = (id: string, def: string, vcc = 'vcc', gnd = 'gnd') =>
  part(id, def, { [vcc]: '+', [gnd]: '-' });

export const WIRED_COMMS_QUIZZES: QuizSpec[] = [
  {
    id: 'find-the-network-module',
    type: 'find-the-part',
    topic: 'logic-and-digital',
    title: 'RS-485, CAN, Ethernet or GSM?',
    summary:
      'Four ways for a board to reach further than its own wires: an RS-485 module, a CAN module, an Ethernet module and a GSM modem. Find each one by its parts: screw terminals, a crystal, a network socket or a SIM card holder.',
    board: {
      supply: battery(5),
      parts: [
        powered('rs485', 'max485-module'),
        powered('can', 'mcp2515-can'),
        powered('ethernet', 'w5500-ethernet', 'v5'),
        // The SIM800L takes 3.4–4.4 V, so here it has just its ground wired.
        part('gsm', 'sim800l-gsm', { gnd: '-' }),
      ],
    },
    ask: ['rs485', 'can', 'ethernet', 'gsm'],
  },
  {
    id: 'find-the-nfc-rfid-or-radio',
    type: 'find-the-part',
    topic: 'sensors',
    title: 'NFC, 125 kHz RFID, FM radio or Bluetooth?',
    summary:
      'Four modules that use radio waves: an NFC reader for cards, a 125 kHz tag reader with a separate coil, an FM radio receiver and a Bluetooth module. Find each one.',
    board: {
      supply: battery(5),
      parts: [
        powered('nfc', 'pn532-nfc'),
        powered('rfid', 'rdm6300-rfid'),
        powered('radio', 'tea5767-radio'),
        powered('bluetooth', 'hc05'),
      ],
    },
    ask: ['nfc', 'rfid', 'radio', 'bluetooth'],
  },
];
