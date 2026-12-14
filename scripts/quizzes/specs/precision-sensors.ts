/**
 * Quizzes: light, motion and distance sensors (#282). Three find-the-part
 * Quizzes ask for each of the twelve by what makes it different from the
 * others in its family: two lux meters, a UV sensor and a spectral sensor;
 * a 9-axis IMU, a fusion IMU, an analogue accelerometer and a gesture
 * sensor; a waterproof ultrasonic sensor, a lidar, a slotted speed sensor
 * and a power monitor. They come after the motion sensor Quizzes, so no
 * other Quiz's number changes.
 */
import type { QuizSpec } from '../types';
import { part } from '../../templates/specs/parts';
import { battery } from './helpers';

const topic = 'sensors';

/** A module on the rails, with only its power wired: the Quiz is about telling them apart. */
const powered = (id: string, def: string, vcc = 'vcc', gnd = 'gnd') =>
  part(id, def, { [vcc]: '+', [gnd]: '-' });

export const PRECISION_SENSOR_QUIZZES: QuizSpec[] = [
  {
    id: 'find-the-light-meter',
    type: 'find-the-part',
    topic,
    title: 'Which light sensor is which?',
    summary:
      'Two measure light in lux: the TSL2561 has its own infrared channel, and the VEML7700 reaches from moonlight to full sun. The GUVA-S12SD feels only ultraviolet, and the AS7341 splits light into eight colours. Find each one.',
    board: {
      // 3 V: the TSL2561 is a 3.3 V part.
      supply: battery(3),
      parts: [
        powered('lux', 'tsl2561'),
        powered('wide', 'veml7700', 'vin'),
        powered('uv', 'guva-s12sd'),
        powered('spectral', 'as7341', 'vin'),
      ],
    },
    ask: ['lux', 'wide', 'uv', 'spectral'],
  },
  {
    id: 'find-the-orientation-sensor',
    type: 'find-the-part',
    topic,
    title: 'Which way up, and which gesture?',
    summary:
      'The MPU9250 gives raw readings on 9 axes, with a compass inside. The BNO055 works out its own heading, roll and pitch. The ADXL335 gives three voltages, with no bus at all, and the PAJ7620 sees the gesture your hand makes. Find each one.',
    board: {
      supply: battery(5),
      parts: [
        powered('imu', 'mpu9250'),
        powered('fusion', 'bno055', 'vin'),
        powered('accel', 'adxl335'),
        powered('gesture', 'paj7620'),
      ],
    },
    ask: ['imu', 'fusion', 'accel', 'gesture'],
  },
  {
    id: 'find-the-distance-sensor',
    type: 'find-the-part',
    topic,
    title: 'How far, how fast, how much?',
    summary:
      'The JSN-SR04T times an echo of sound from a waterproof head on a cable. The TF-Luna times light, to the centimetre. The slotted speed sensor counts the slots of a wheel, and the INA226 measures current and power. Find each one.',
    board: {
      supply: battery(5),
      parts: [
        powered('sonar', 'jsn-sr04t'),
        powered('lidar', 'tf-luna'),
        powered('speed', 'speed-sensor'),
        powered('power', 'ina226'),
      ],
    },
    ask: ['sonar', 'lidar', 'speed', 'power'],
  },
];
