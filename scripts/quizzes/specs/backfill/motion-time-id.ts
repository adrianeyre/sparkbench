/** Backfill Quizzes: motion, position, time and ID (#239, #241, ADR-0099). */
import type { QuizSpec } from '../../types';
import { part, res } from '../../../templates/specs/parts';
import { battery } from '../helpers';

const topic = 'sensors';

/** An I2C module on the supply and the shared SDA and SCL nets. */
const i2c = (id: string, def: string, power = 'vcc') =>
  part(id, def, { [power]: '+', gnd: '-', sda: 'sda', scl: 'scl' });

const I2C_PULL_UPS = [res('sda-pull-up', '+', 'sda', 4700), res('scl-pull-up', '+', 'scl', 4700)];

export const MOTION_TIME_ID: QuizSpec[] = [
  {
    id: 'find-motion-and-position-sensors',
    type: 'find-the-part',
    topic,
    title: 'Tilt, heading and distance',
    summary:
      'Two motion sensors, a compass and two distance sensors. The MPU6050 feels tilt and turning; the ADXL345 feels tilt and taps. The VL53L0X times a laser pulse; the GP2Y0A21 gives a voltage that rises as things come closer. Find each one.',
    board: {
      supply: battery(5),
      parts: [
        ...I2C_PULL_UPS,
        i2c('mpu6050', 'mpu6050-module'),
        i2c('adxl345', 'adxl345-module'),
        i2c('compass', 'compass-module'),
        i2c('laser', 'vl53l0x-module', 'vin'),
        part('ir', 'gp2y0a21', { vcc: '+', gnd: '-', vo: 'vo' }),
      ],
    },
    ask: ['laser', 'compass', 'mpu6050', 'ir', 'adxl345'],
  },
  {
    id: 'find-radar-pir-and-shake',
    type: 'find-the-part',
    topic,
    title: 'Radar, PIR or shake?',
    summary:
      'A PIR sensor sees the warmth of a body moving, so it needs a clear view. The RCWL-0516 radar sends out microwaves instead, and sees movement through wood and plastic. The SW-420 feels the board itself being shaken. Find each one.',
    board: {
      supply: battery(5),
      parts: [
        part('pir', 'pir-sensor', { vcc: '+', gnd: '-', out: 'a' }),
        part('mini', 'mini-pir-sensor', { vcc: '+', gnd: '-', out: 'b' }),
        part('radar', 'rcwl0516', { vin: '+', gnd: '-', out: 'c' }),
        part('shake', 'sw420', { vcc: '+', gnd: '-', do: 'd' }),
      ],
    },
    ask: ['radar', 'shake', 'pir', 'mini'],
  },
  {
    id: 'find-clocks-gps-and-rfid',
    type: 'find-the-part',
    topic,
    title: 'Time, place and ID',
    summary:
      'Two clocks, a GPS and a card reader on one board. The DS1307 needs 5 V and drifts a few seconds a day; the DS3231 corrects its crystal for temperature, has alarms and works on 3.3 V too. The RC522 is a 3.3 V part, so it takes the board’s 3V3 pin. Find each one.',
    board: {
      parts: [
        part('board', 'microcontroller', {
          VIN: '+',
          GND: '-',
          '5V': 'v5',
          '3V3': 'v33',
          A4: 'sda',
          A5: 'scl',
          D4: 'gpsTx',
          D3: 'gpsRx',
          D10: 'cs',
          D13: 'sck',
          D11: 'mosi',
          D12: 'miso',
          D9: 'rst',
        }),
        part('ds1307', 'ds1307-rtc', { vcc: 'v5', gnd: '-', sda: 'sda', scl: 'scl' }),
        part('ds3231', 'ds3231-rtc', { vcc: 'v5', gnd: '-', sda: 'sda', scl: 'scl' }),
        part('gps', 'gps-neo6m', { vcc: 'v5', gnd: '-', tx: 'gpsTx', rx: 'gpsRx' }),
        part('reader', 'rfid-rc522', {
          vcc: 'v33',
          gnd: '-',
          sda: 'cs',
          sck: 'sck',
          mosi: 'mosi',
          miso: 'miso',
          rst: 'rst',
        }),
      ],
    },
    ask: ['ds3231', 'reader', 'ds1307', 'gps'],
  },
];
