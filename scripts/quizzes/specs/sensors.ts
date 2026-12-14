/** Quizzes: Sensors. */
import type { BoardSpec, QuizSpec } from '../types';
import { led, ledWithResistor, npn, part, pot, res } from '../../templates/specs/parts';
import { across, battery, through } from './helpers';

const topic = 'sensors';

/** A fixed resistor above a two-leg sensor, across the supply. */
const divider = (def: string, top: number, supply = 9): BoardSpec => ({
  supply: battery(supply),
  parts: [res('top', '+', 'mid', top), part('sensor', def, { '1': 'mid', '2': '-' })],
});

/** Dry soil lets the pull-up turn the transistor on, and the buzzer sounds. */
const plantAlarm: BoardSpec = {
  parts: [
    res('pull-up', '+', 'base', 47000),
    part('probe', 'soil-moisture-sensor', { '1': 'base', '2': '-' }),
    npn('transistor', 'collector', 'base'),
    part('buzzer', 'active-buzzer', { positive: '+', negative: 'collector' }),
  ],
};

/** A flex sensor at rest lets the transistor light the LED. */
const bendDetector: BoardSpec = {
  parts: [
    part('flex', 'flex-sensor', { '1': '+', '2': 'sense' }),
    res('bottom', 'sense', '-', 4700),
    res('base-resistor', 'sense', 'base', 1000),
    npn('transistor', 'collector', 'base'),
    res('led-resistor', '+', 'la', 470),
    led('led', 'la', 'collector', 'green'),
  ],
};

/** A PTC thermistor in series with an LED: it warms up and cuts the current if it gets too big. */
const ptcLimiter: BoardSpec = {
  parts: [
    part('ptc', 'ptc-thermistor', { '1': '+', '2': 'feed' }),
    ...ledWithResistor('led', 'feed', '-', 'red', 470),
  ],
};

export const SENSORS: QuizSpec[] = [
  {
    id: 'find-resistance-sensors',
    type: 'find-the-part',
    topic,
    title: 'Sensors that change resistance',
    summary: 'Light, heat, bending, pressing and water. Find the sensor for each one.',
    board: {
      parts: [
        res('r1', '+', 'a', 10000),
        part('ldr', 'ldr', { '1': 'a', '2': '-' }),
        res('r2', '+', 'b', 10000),
        part('thermistor', 'thermistor', { '1': 'b', '2': '-' }),
        res('r3', '+', 'c', 1000),
        part('ptc', 'ptc-thermistor', { '1': 'c', '2': '-' }),
        res('r4', '+', 'd', 10000),
        part('flex', 'flex-sensor', { '1': 'd', '2': '-' }),
        res('r5', '+', 'e', 10000),
        part('force', 'force-sensor', { '1': 'e', '2': '-' }),
        res('r6', '+', 'f', 10000),
        part('soil', 'soil-moisture-sensor', { '1': 'f', '2': '-' }),
      ],
    },
    ask: ['thermistor', 'flex', 'ldr', 'soil', 'ptc', 'force'],
  },
  {
    id: 'find-sensor-modules',
    type: 'find-the-part',
    topic,
    title: 'Sensor modules',
    summary: 'Small boards that sense movement, sound, magnets and distance. Find each one.',
    board: {
      supply: battery(5),
      parts: [
        part('pir', 'pir-sensor', { vcc: '+', gnd: '-', out: 'a' }),
        ...ledWithResistor('led', 'a', '-', 'white', 220),
        part('sound', 'sound-sensor', { vcc: '+', gnd: '-', out: 'b' }),
        part('ir', 'ir-obstacle-sensor', { vcc: '+', gnd: '-', out: 'b' }),
        part('hall', 'hall-sensor', { vcc: '+', gnd: '-', out: 'b' }),
        part('sonar', 'ultrasonic-sensor', { vcc: '+', gnd: '-' }),
      ],
    },
    ask: ['hall', 'sonar', 'pir', 'led', 'ir', 'sound'],
  },
  {
    id: 'find-sense-and-move',
    type: 'find-the-part',
    topic,
    title: 'Sense and move',
    summary: 'A tiny computer reads sensors and moves a servo. Find each part.',
    board: {
      supply: battery(5),
      parts: [
        part('board', 'microcontroller', {
          '5V': '+',
          GND: '-',
          A0: 'light',
          A1: 'knob',
          D9: 'servo',
          D13: 'beep',
        }),
        res('top', '+', 'light', 10000),
        part('ldr', 'ldr', { '1': 'light', '2': '-' }),
        pot('pot', '+', 'knob', '-'),
        part('servo', 'servo', { vplus: '+', gnd: '-', signal: 'servo' }),
        part('buzzer', 'active-buzzer', { positive: 'beep', negative: '-' }),
      ],
    },
    ask: ['servo', 'board', 'ldr', 'buzzer', 'pot'],
  },
  {
    id: 'thermistor-dividers',
    type: 'predict-output',
    topic,
    title: 'Thermistor dividers',
    summary: 'At 25 °C a thermistor has its rated resistance. Use it like any resistor.',
    questions: [
      {
        id: 'equal-split',
        question:
          'A 10 kΩ resistor sits above a 10 kΩ thermistor across 9 V. The room is 25 °C, so the thermistor is 10 kΩ. What is the voltage across it?',
        explain:
          'The two are equal, so they share 9 V equally. The thermistor gets 4.5 V. As it warms, its resistance falls and so does its voltage.',
        board: divider('thermistor', 10000),
        target: across('thermistor'),
        byHand: 4.5,
      },
      {
        id: 'thermistor-current',
        question: 'In the same circuit, what current flows through the thermistor at 25 °C?',
        explain: 'The total is 20 kΩ. 9 V ÷ 20 000 Ω is 0.45 mA.',
        board: divider('thermistor', 10000),
        target: through('thermistor'),
        byHand: 0.00045,
      },
      {
        id: 'five-volt-thermistor',
        question:
          'A 4.7 kΩ resistor sits above a 10 kΩ thermistor (at 25 °C) across 5 V. What is the voltage across the thermistor?',
        explain:
          'The total is 14.7 kΩ. The thermistor gets 10 ÷ 14.7 of 5 V, which is about 3.4 V.',
        board: divider('thermistor', 4700, 5),
        target: across('thermistor'),
        byHand: 3.4,
      },
      {
        id: 'ptc-divider',
        question:
          'A 1 kΩ resistor sits above a PTC thermistor across 9 V. At 25 °C the PTC is 1 kΩ. What is the voltage across the PTC?',
        explain: 'The two are equal at 25 °C, so each gets half of 9 V: 4.5 V.',
        board: divider('ptc-thermistor', 1000),
        target: across('ptc-thermistor'),
        byHand: 4.5,
      },
      {
        id: 'ptc-led',
        question:
          'A cool PTC thermistor (1 kΩ), a 470 Ω resistor and a red LED are in series across 9 V. What current flows?',
        explain:
          'The resistances add: 1000 + 470 = 1470 Ω. The LED takes 1.8 V, leaving 7.2 V. 7.2 V ÷ 1470 Ω is about 4.9 mA.',
        board: ptcLimiter,
        target: through('led'),
        byHand: 7.2 / 1470,
      },
    ],
  },
  {
    id: 'bend-soak-and-light',
    type: 'predict-output',
    topic,
    title: 'Bend, soak and light',
    summary: 'Flex, soil and light sensors at rest. Predict their voltages and currents.',
    questions: [
      {
        id: 'soil-divider',
        question:
          'A 10 kΩ resistor sits above a soil probe across 9 V. In this damp soil the probe is about 10 kΩ. What is the voltage across the probe?',
        explain:
          'The two are equal, so the probe gets half of 9 V: 4.5 V. Wetter soil means less resistance and less voltage.',
        board: divider('soil-moisture-sensor', 10000),
        target: across('soil-moisture-sensor'),
        byHand: 4.5,
      },
      {
        id: 'soil-current',
        question:
          'A 1 kΩ resistor and a soil probe (about 10 kΩ here) are in series across 9 V. What current flows through the probe?',
        explain: 'The total is 11 kΩ. 9 V ÷ 11 000 Ω is about 0.82 mA.',
        board: divider('soil-moisture-sensor', 1000),
        target: through('soil-moisture-sensor'),
        byHand: 9 / 11000,
      },
      {
        id: 'flex-at-rest',
        question:
          'A 10 kΩ resistor sits above a flex sensor across 9 V. Lying flat, the flex sensor is about 25 kΩ. What is the voltage across it?',
        explain:
          'The total is 35 kΩ. The flex sensor gets 25 ÷ 35 of 9 V, about 6.4 V. Bending it raises its resistance.',
        board: divider('flex-sensor', 10000),
        target: across('flex-sensor'),
        byHand: 6.4,
      },
      {
        id: 'flex-current',
        question: 'In the same circuit, what current flows through the flat flex sensor?',
        explain: '9 V ÷ 35 000 Ω is about 0.26 mA.',
        board: divider('flex-sensor', 10000),
        target: through('flex-sensor'),
        byHand: 9 / 35000,
      },
      {
        id: 'ldr-in-light',
        question:
          'A 10 kΩ resistor sits above an LDR across 9 V. In this room light the LDR is about 1 kΩ. What is the voltage across the LDR?',
        explain:
          'The total is about 11 kΩ. The LDR gets 1 ÷ 11 of 9 V, about 0.8 V. In the dark its resistance rises and so does its voltage.',
        board: divider('ldr', 10000),
        target: across('ldr'),
        tolerance: 0.15,
        byHand: 0.82,
      },
    ],
  },
  {
    id: 'plant-alarm-faults',
    type: 'spot-the-fault',
    topic,
    title: 'Plant alarm faults',
    summary: 'The soil is dry, so the alarm should sound. Find what keeps it quiet.',
    questions: [
      {
        id: 'pull-up-loose',
        question: 'The soil is dry, but the buzzer stays quiet. Which part is in the wrong place?',
        hint: 'The 47 kΩ resistor should feed the transistor’s base.',
        explain:
          'One leg of the 47 kΩ resistor is in a row of its own. No current reaches the base, so the transistor never turns on.',
        board: plantAlarm,
        fault: { type: 'loosePin', part: 'pull-up', pin: '1' },
      },
      {
        id: 'pull-up-huge',
        question: 'The soil is dry, but the buzzer stays quiet. Which part has the wrong value?',
        hint: 'Read the value of the resistor above the probe.',
        explain:
          'The resistor is 10 MΩ. The probe now takes nearly all the voltage, so the base never gets enough to turn on.',
        board: plantAlarm,
        fault: { type: 'setting', part: 'pull-up', setting: 'resistance', value: 10000000 },
      },
      {
        id: 'emitter-wrong-rail',
        question: 'The buzzer stays quiet. Which wire goes to the wrong rail?',
        hint: 'The transistor’s emitter must go to −.',
        explain: 'The emitter’s wire goes to the + rail, so the transistor cannot turn on.',
        board: plantAlarm,
        fault: { type: 'otherRail', wire: { part: 'transistor', pin: 'emitter' } },
      },
      {
        id: 'buzzer-unplugged',
        question: 'The buzzer stays quiet. Which wire is in the wrong place?',
        hint: 'Follow the buzzer back to the + rail.',
        explain: 'The buzzer’s wire is one column away from its leg. It has no supply.',
        board: plantAlarm,
        fault: { type: 'unplug', wire: { part: 'buzzer', pin: 'positive' } },
      },
    ],
  },
  {
    id: 'bend-detector-faults',
    type: 'spot-the-fault',
    topic,
    title: 'Bend detector faults',
    summary: 'A flex sensor turns on a transistor and its LED. Find what stops it.',
    questions: [
      {
        id: 'flex-loose',
        question: 'The LED stays dark. Which part is in the wrong place?',
        hint: 'Check both legs of the flex sensor.',
        explain:
          'One leg of the flex sensor is in a row of its own. The base gets no voltage, so the transistor stays off.',
        board: bendDetector,
        fault: { type: 'loosePin', part: 'flex', pin: '1' },
      },
      {
        id: 'bottom-shorted',
        question: 'The LED stays dark. Which wire is the problem?',
        hint: 'Is there a wire across the 4.7 kΩ resistor?',
        explain:
          'This wire joins the sensing point straight to −. The point is held at 0 V, so the transistor can never turn on.',
        board: bendDetector,
        fault: {
          type: 'extraWire',
          from: { part: 'bottom', pin: '1' },
          to: { part: 'bottom', pin: '2' },
        },
      },
      {
        id: 'detector-led-backwards',
        question: 'The transistor turns on, but the LED stays dark. What is wrong?',
        hint: 'Check which way the LED faces.',
        explain: 'The LED is the wrong way round, so it blocks the current.',
        board: bendDetector,
        fault: { type: 'reverse', part: 'led' },
      },
      {
        id: 'base-resistor-loose',
        question: 'The LED stays dark. Which part is not pushed into the right place?',
        hint: 'Follow the path from the sensor to the transistor’s base.',
        explain:
          'One leg of the 1 kΩ base resistor is in a row of its own, so the base gets no current.',
        board: bendDetector,
        fault: { type: 'loosePin', part: 'base-resistor', pin: '2' },
      },
      {
        id: 'detector-emitter-unplugged',
        question: 'The LED stays dark. Which wire is in the wrong place?',
        hint: 'Follow the transistor’s emitter to the − rail.',
        explain:
          'The emitter’s wire is one column away from its leg. Current has no way out of the transistor.',
        board: bendDetector,
        fault: { type: 'unplug', wire: { part: 'transistor', pin: 'emitter' } },
      },
    ],
  },
  {
    id: 'ptc-light-faults',
    type: 'spot-the-fault',
    topic,
    title: 'PTC light faults',
    summary: 'A PTC thermistor guards an LED. Each circuit has one mistake to find.',
    questions: [
      {
        id: 'ptc-loose',
        question: 'The LED stays dark. Which part is in the wrong place?',
        hint: 'Check both legs of the PTC thermistor.',
        explain: 'One leg of the PTC is in a row of its own, so the loop is broken.',
        board: ptcLimiter,
        fault: { type: 'loosePin', part: 'ptc', pin: '2' },
      },
      {
        id: 'ptc-led-backwards',
        question: 'The LED stays dark. What is wrong?',
        hint: 'Which way should the LED face?',
        explain: 'The LED is the wrong way round, so it blocks the current.',
        board: ptcLimiter,
        fault: { type: 'reverse', part: 'led' },
      },
      {
        id: 'ptc-big-resistor',
        question: 'The LED is far too dim to see. Which part has the wrong value?',
        hint: 'Read the value of the resistor.',
        explain: 'The resistor is 100 kΩ, far too big. About 470 Ω lets the LED light.',
        board: ptcLimiter,
        fault: { type: 'setting', part: 'led-resistor', setting: 'resistance', value: 100000 },
      },
      {
        id: 'ptc-to-minus',
        question: 'The LED stays dark. Which wire goes to the wrong rail?',
        hint: 'The PTC should get its current from the + rail.',
        explain:
          'The PTC’s wire goes to the − rail, so the whole loop sits at − and no current flows.',
        board: ptcLimiter,
        fault: { type: 'otherRail', wire: { part: 'ptc', pin: '1' } },
      },
    ],
  },
];
