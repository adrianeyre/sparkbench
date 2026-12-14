/**
 * Quizzes: body, temperature and air sensors (#281). Between them they ask
 * about every #281 Catalogue entry, each by what makes it different: a
 * heartbeat by light or by its electrical trace, a temperature by touch-free
 * infrared, a heat picture or a platinum probe, dust by a laser or an LED,
 * CO₂ by infrared or by sound. The MQ gas sensor Family look alike, so one
 * Quiz asks for every member (the #238 ones too) by the gas it is tuned to.
 */
import type { QuizSpec } from '../types';
import { part } from '../../templates/specs/parts';
import { battery } from './helpers';

const topic = 'sensors';

/** A module on the rails, with only its power wired: the Quiz is about telling them apart. */
const powered = (id: string, def: string, vcc = 'vcc', gnd = 'gnd') =>
  part(id, def, { [vcc]: '+', [gnd]: '-' });

const MQ = [
  'mq-2',
  'mq3-sensor',
  'mq-4',
  'mq-5',
  'mq7-sensor',
  'mq-8',
  'mq-9',
  'mq135-sensor',
] as const;

/** The Quiz's id for an MQ part: `mq2`, `mq135`. */
const mqId = (def: string) => def.replace(/-sensor$/, '').replace('-', '');

export const BODY_AIR_SENSOR_QUIZZES: QuizSpec[] = [
  {
    id: 'find-the-body-sensor',
    type: 'find-the-part',
    topic,
    title: 'Which body and temperature sensor is which?',
    summary:
      'A heartbeat seen by light or by its electrical trace, a temperature taken without touching, a heat picture, and a platinum probe. Find each one.',
    board: {
      supply: battery(3),
      parts: [
        powered('pulse', 'pulse-sensor'),
        powered('ecg', 'ad8232'),
        powered('ir', 'mlx90614', 'vin'),
        powered('camera', 'amg8833', 'vin'),
        powered('rtd', 'max31865', 'vin'),
      ],
    },
    ask: ['pulse', 'ecg', 'ir', 'camera', 'rtd'],
  },
  {
    id: 'find-the-air-quality-sensor',
    type: 'find-the-part',
    topic,
    title: 'Which dust or CO₂ sensor is which?',
    summary:
      'Dust counted by a laser or seen by an LED, and carbon dioxide measured by infrared light or by sound. Find each one.',
    board: {
      supply: battery(5),
      parts: [
        powered('laser', 'pms5003'),
        part('dust', 'gp2y1010', { vcc: '+', sgnd: '-', vled: '+', ledgnd: '-' }),
        powered('ndir', 'mh-z19', 'vin'),
        powered('scd', 'scd40', 'vin'),
      ],
    },
    ask: ['laser', 'dust', 'ndir', 'scd'],
  },
  {
    id: 'find-the-gas-sensor-family',
    type: 'find-the-part',
    topic,
    title: 'The MQ gas sensor family',
    summary:
      'Eight gas sensors on the same board, each tuned to different gases: smoke (MQ-2), alcohol (MQ-3), methane (MQ-4), LPG (MQ-5), carbon monoxide (MQ-7), hydrogen (MQ-8), CO and fuel gases (MQ-9) and stale air (MQ-135). Read the labels and find each one.',
    board: {
      supply: battery(5),
      parts: MQ.map((k) => powered(mqId(k), k)),
    },
    ask: MQ.map(mqId),
  },
];
