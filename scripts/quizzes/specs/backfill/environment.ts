/** Backfill Quizzes: #238 environment and gas sensors (ADR-0099). */
import type { BoardSpec, QuizSpec } from '../../types';
import { part, res } from '../../../templates/specs/parts';
import { at, battery, through } from '../helpers';

const topic = 'sensors';

const I2C_PULL_UPS = [res('sda-pull-up', '+', 'sda', 4700), res('scl-pull-up', '+', 'scl', 4700)];

/** An MQ gas sensor module alone on a 5 V supply. */
const mqAlone = (def: string): BoardSpec => ({
  supply: battery(5),
  parts: [part('sensor', def, { vcc: '+', gnd: '-', do: 'do', ao: 'ao' })],
});

export const ENVIRONMENT: QuizSpec[] = [
  {
    id: 'find-weather-and-air-chips',
    type: 'find-the-part',
    topic,
    title: 'Weather and air chips',
    summary:
      'Five small I2C boards share one bus. Two measure air pressure, three measure humidity, and one smells the air. Find each one.',
    board: {
      supply: battery(3.3),
      parts: [
        part('bmp280', 'bmp280', { vcc: '+', gnd: '-', scl: 'scl', sda: 'sda' }),
        part('bme280', 'bme280', { vcc: '+', gnd: '-', scl: 'scl', sda: 'sda' }),
        part('sht31', 'sht31', { vin: '+', gnd: '-', scl: 'scl', sda: 'sda' }),
        part('aht20', 'aht20', { vin: '+', gnd: '-', scl: 'scl', sda: 'sda' }),
        part('sgp30', 'sgp30', { vin: '+', gnd: '-', scl: 'scl', sda: 'sda' }),
        ...I2C_PULL_UPS,
      ],
    },
    ask: ['sht31', 'sgp30', 'bme280', 'aht20', 'bmp280'],
  },
  {
    id: 'find-thermometers-and-gas-sensors',
    type: 'find-the-part',
    topic,
    title: 'Thermometers and gas sensors',
    summary:
      'Three thermometers work in very different ways, and four gas sensors each smell a different gas. Find each one.',
    board: {
      supply: battery(5),
      parts: [
        part('probe', 'ds18b20-probe', { gnd: '-', dq: 'dq', vdd: '+' }),
        res('pullup', '+', 'dq', 4700),
        part('lm35', 'lm35', { vs: '+', out: 'temp', gnd: '-' }),
        part('thermocouple', 'max6675-module', {
          gnd: '-',
          vcc: '+',
          sck: 'sck',
          cs: 'cs',
          so: 'so',
        }),
        part('mq7', 'mq7-sensor', { vcc: '+', gnd: '-', do: 'do7', ao: 'ao7' }),
        part('mq135', 'mq135-sensor', { vcc: '+', gnd: '-', do: 'do135', ao: 'ao135' }),
        part('mq3', 'mq3-sensor', { vcc: '+', gnd: '-', do: 'do3', ao: 'ao3' }),
        part('mq2', 'gas-sensor', { vcc: '+', gnd: '-', out: 'out2' }),
      ],
    },
    ask: ['mq3', 'thermocouple', 'mq135', 'probe', 'mq7', 'lm35', 'mq2'],
  },
  {
    id: 'thermometer-and-gas-sensor-readings',
    type: 'predict-output',
    topic,
    title: 'Thermometer and gas sensor numbers',
    summary:
      'An LM35 puts out a voltage you can work out in your head. Each MQ gas sensor has a heater that takes a steady current. Predict each one.',
    questions: [
      {
        id: 'lm35-at-room-temperature',
        question:
          'An LM35 on a 5 V supply puts out 10 mV for each degree Celsius. The room is 25 °C. What is the voltage on its VOUT pin?',
        explain:
          'Each degree adds 10 mV. 25 × 10 mV is 250 mV, which is 0.25 V. It doesn’t matter whether the supply is 5 V or 12 V.',
        board: {
          supply: battery(5),
          parts: [
            part('lm35', 'lm35', { vs: '+', out: 'temp', gnd: '-' }),
            res('load', 'temp', '-', 100000),
          ],
        },
        target: at('lm35', 'out'),
        byHand: 0.25,
      },
      {
        id: 'mq7-heater-current',
        question:
          'An MQ-7 carbon monoxide sensor has a 33 Ω heater across its 5 V supply. What current does the heater take?',
        explain:
          '5 V ÷ 33 Ω is about 0.15 A, or 150 mA. That is far more than the sensor chips on I2C, so an MQ-7 needs a good 5 V supply, not a coin cell.',
        board: mqAlone('mq7-sensor'),
        target: through('mq7-sensor'),
        byHand: 5 / 33,
      },
      {
        id: 'mq135-heater-current',
        question:
          'An MQ-135 smells the air in a stuffy room. Its heater is 33 Ω, like the MQ-7’s, across 5 V. What current does the heater take?',
        explain:
          '5 V ÷ 33 Ω is about 150 mA, the same as the MQ-7. What makes the MQ-135 different is the bead inside: it reacts to the gases that build up as people breathe, not to carbon monoxide.',
        board: mqAlone('mq135-sensor'),
        target: through('mq135-sensor'),
        byHand: 5 / 33,
      },
      {
        id: 'mq3-heater-current',
        question:
          'An MQ-3 alcohol sensor has a slightly smaller heater, 31 Ω, across 5 V. What current does the heater take?',
        explain:
          '5 V ÷ 31 Ω is about 0.16 A, or 160 mA, a little more than the MQ-7. The MQ-3 is different in another way too: its bead has a very high resistance, so its module uses a 200 kΩ load resistor instead of 10 kΩ.',
        board: mqAlone('mq3-sensor'),
        target: through('mq3-sensor'),
        byHand: 5 / 31,
      },
    ],
  },
];
