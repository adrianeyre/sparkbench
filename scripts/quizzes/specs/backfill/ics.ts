/** Backfill Quizzes: #245 ICs and expanders (ADR-0099). */
import type { QuizSpec } from '../../types';
import { part } from '../../../templates/specs/parts';
import { battery } from '../helpers';

const topic = 'logic-and-digital';

/** A chip or module with only its power wired: the Quiz is about telling them apart. */
const powered = (id: string, def: string, vcc = 'vcc', gnd = 'gnd') =>
  part(id, def, { [vcc]: '+', [gnd]: '-' });

export const ICS: QuizSpec[] = [
  {
    id: 'find-shift-registers-and-multiplexers',
    type: 'find-the-part',
    topic,
    title: 'Shift registers and multiplexers',
    summary:
      'Two shift registers give a board more outputs or more inputs. Two multiplexers let one Pin read many channels. Find each one.',
    board: {
      supply: battery(5),
      parts: [
        powered('out595', 'shift-register-74hc595', '16', '8'),
        powered('in165', 'shift-register-74hc165', '16', '8'),
        powered('mux8', 'mux-cd4051', '16', '8'),
        powered('mux16', 'mux-74hc4067'),
      ],
    },
    ask: ['in165', 'mux16', 'out595', 'mux8'],
  },
  {
    id: 'find-chips-on-the-i2c-bus',
    type: 'find-the-part',
    topic,
    title: 'Chips on the I2C bus',
    summary:
      'These all share the same two I2C wires. Two chips add Pins, one keeps bytes with the power off, and one is a screen. Find each one.',
    board: {
      supply: battery(5),
      parts: [
        powered('pcf', 'pcf8574'),
        powered('mcp', 'mcp23017'),
        powered('rom', 'eeprom-24lc256'),
        powered('oled', 'oled-screen'),
      ],
    },
    ask: ['mcp', 'rom', 'oled', 'pcf'],
  },
  {
    id: 'find-converters-and-the-radio',
    type: 'find-the-part',
    topic,
    title: 'Converters, a radio and a level shifter',
    summary:
      'One module turns a voltage into a number and one turns a number into a voltage. One sends messages by radio, and one lets 3.3 V and 5 V parts talk. Find each one.',
    board: {
      supply: battery(3.3),
      parts: [
        powered('adc', 'ads1115-module'),
        powered('dac', 'mcp4725-module'),
        powered('radio', 'nrf24l01'),
        part('shifter', 'level-shifter-txs0108', { va: '+', gnd: '-' }),
      ],
    },
    ask: ['dac', 'shifter', 'radio', 'adc'],
  },
];
