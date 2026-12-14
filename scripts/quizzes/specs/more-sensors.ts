/** Quizzes: the #283 liquid, weather, sound and other sensors. */
import type { QuizSpec } from '../types';
import { part } from '../../templates/specs/parts';
import { battery } from './helpers';

const topic = 'sensors';

export const MORE_SENSOR_QUIZZES: QuizSpec[] = [
  {
    id: 'find-the-tester-or-reader',
    type: 'find-the-part',
    topic,
    title: 'Testers and readers',
    summary:
      'Two probes for testing water, a Geiger counter and a fingerprint reader. Find each one: a glass bulb for pH, two metal pins for dissolved solids, a long glass tube that clicks, and a glass window for a finger.',
    board: {
      supply: battery(5),
      parts: [
        // Each on its own: in a real project their pins go to a board.
        part('ph', 'ph-sensor', {}),
        part('tds', 'tds-sensor', {}),
        part('geiger', 'geiger-counter', {}),
        part('reader', 'fingerprint-sensor', {}),
      ],
    },
    ask: ['ph', 'tds', 'geiger', 'reader'],
  },
  {
    id: 'find-the-outdoor-sensor',
    type: 'find-the-part',
    topic,
    title: 'Weather, pond and wildlife',
    summary:
      'Three sensors for a weather station, a camera to watch the bird table and a probe for how cloudy the pond is. Find each one: spinning cups for the wind speed, a tail fin for its direction, a funnel over a tipping bucket for the rain, a lens, and a clear tube that shines light across the water.',
    board: {
      supply: battery(5),
      parts: [
        // Two wires each, to a board's Pins in a real station: here they stand unwired.
        part('anemometer', 'anemometer', {}),
        part('vane', 'wind-vane', {}),
        part('gauge', 'rain-gauge', {}),
        // The camera takes 3.3 V only, so here it has just its ground wired.
        part('camera', 'ov7670-camera', { gnd: '-' }),
        part('turbidity', 'turbidity-sensor', {}),
      ],
    },
    ask: ['anemometer', 'vane', 'gauge', 'camera', 'turbidity'],
  },
  {
    id: 'find-the-microphone',
    type: 'find-the-part',
    topic,
    title: 'Which microphone is which?',
    summary:
      'Four microphones, each different. The MAX4466 board has a fixed gain set by a tiny knob. The MAX9814 board turns its own gain down for loud sounds. The INMP441 sends numbers over I2S, not a voltage. The bare electret capsule has no amplifier at all.',
    board: {
      supply: battery(5),
      parts: [
        part('max4466', 'max4466-mic', { vcc: '+', gnd: '-' }),
        part('max9814', 'max9814-mic', { vdd: '+', gnd: '-' }),
        // The INMP441 takes 3.3 V only, so here it has just its ground wired.
        part('inmp441', 'inmp441-mic', { gnd: '-' }),
        part('capsule', 'electret-mic', { minus: '-' }),
      ],
    },
    ask: ['max4466', 'max9814', 'inmp441', 'capsule'],
  },
];
