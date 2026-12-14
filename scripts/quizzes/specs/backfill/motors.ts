/** Backfill Quizzes: #298 Motors and movement (ADR-0099). */
import type { BoardSpec, QuizSpec } from '../../types';
import { diode, ledWithResistor, part, res, toggle } from '../../../templates/specs/parts';
import { battery, through } from '../helpers';

const topic = 'motors-and-movement';

const DC_12 = { def: 'dc-supply', settings: { voltage: 12 } } as const;

/** One motor straight across a 6 V supply: it starts from rest, so it draws its stall current. */
const motorAcross = (def: string): BoardSpec => ({
  supply: battery(6),
  parts: [part('motor', def, { positive: '+', negative: '-' })],
});

/** A solenoid straight across a supply. */
const solenoidAcross = (def: string, volts: number): BoardSpec => ({
  supply: battery(volts),
  parts: [part('solenoid', def, { '1': '+', '2': '-' })],
});

/** An S8050 fires a 5 V solenoid, an LED shows it, a diode catches the kick. */
const kicker = (): BoardSpec => ({
  supply: battery(5),
  parts: [
    res('base-resistor', '+', 'base', 1000),
    part('transistor', 's8050-transistor', { base: 'base', collector: 'low', emitter: '-' }),
    part('solenoid', 'solenoid-5v', { '1': '+', '2': 'low' }),
    diode('flyback', 'low', '+'),
    ...ledWithResistor('led', '+', 'low', 'green', 470),
  ],
});

/** An SN754410 turns a motor on a held-high input. */
const bridgeMotor = (): BoardSpec => ({
  supply: battery(6),
  parts: [
    part('driver', 'sn754410-driver', {
      '16': '+',
      '8': '+',
      '4': '-',
      '1': '+',
      '2': 'fwd',
      '7': 'rev',
      '3': 'm1',
      '6': 'm2',
    }),
    toggle('forward', '+', 'fwd', true),
    res('fwd-pull-down', 'fwd', '-', 10000),
    res('rev-pull-down', 'rev', '-', 10000),
    part('motor', 'dc-motor', { positive: 'm1', negative: 'm2' }),
  ],
});

/** A TB6612FNG, awake on STBY, turns a motor. */
const tb6612Motor = (): BoardSpec => ({
  supply: battery(6),
  parts: [
    part('driver', 'tb6612fng-driver', {
      pwma: '+',
      ain1: '+',
      ain2: 'low',
      stby: '+',
      gnd3: '-',
      vm: '+',
      vcc: '+',
      gnd: '-',
      ao1: 'm1',
      ao2: 'm2',
      gnd2: '-',
    }),
    res('low-pull', 'low', '-', 10000),
    part('motor', 'dc-motor', { positive: 'm1', negative: 'm2' }),
  ],
});

/** An L298N module runs a motor from 12 V on a held-high IN1. */
const l298nMotor = (): BoardSpec => ({
  supply: DC_12,
  parts: [
    part('driver', 'l298n-driver', {
      vs: '+',
      gnd: '-',
      v5: 'logic',
      in1: 'logic',
      in2: 'low',
      out1: 'm1',
      out2: 'm2',
    }),
    res('low-pull', 'low', '-', 10000),
    part('motor', 'dc-motor', { positive: 'm1', negative: 'm2' }),
  ],
});

/** A ULN2803 sinks a green LED and a 12 V solenoid when its inputs go high. */
const uln2803Load = (): BoardSpec => ({
  supply: DC_12,
  parts: [
    res('input-1', '+', 'in1', 10000),
    res('input-2', '+', 'in2', 10000),
    part('driver', 'uln2803-driver', {
      '1': 'in1',
      '2': 'in2',
      '9': '-',
      '10': '+',
      '18': 'led-low',
      '17': 'coil-low',
    }),
    ...ledWithResistor('led', '+', 'led-low', 'green', 2200),
    part('solenoid', 'solenoid-12v', { '1': '+', '2': 'coil-low' }),
  ],
});

/** A ULN2003 sinks an LED when its input goes high. */
const uln2003Led = (): BoardSpec => ({
  supply: battery(9),
  parts: [
    res('input-resistor', '+', 'in1', 10000),
    part('array', 'darlington-array', { '1': 'in1', '8': '-', '9': '+', '16': 'out1' }),
    ...ledWithResistor('led', '+', 'out1', 'red', 470),
  ],
});

export const MOTORS: QuizSpec[] = [
  {
    id: 'find-dc-motors',
    type: 'find-the-part',
    topic,
    title: 'Find the motors',
    summary: 'DC motors come in many shapes, and each does a different job. Find each one.',
    board: {
      supply: battery(6),
      parts: [
        part('motor', 'dc-motor', { positive: '+', negative: '-' }),
        part('gear', 'gear-motor', { positive: '+', negative: '-' }),
        part('fan', 'mini-fan', { positive: '+', negative: '-' }),
        part('pump', 'water-pump', { positive: '+', negative: '-' }),
        part('buzzer', 'vibration-motor-cylinder', { positive: '+', negative: '-' }),
      ],
    },
    ask: ['fan', 'pump', 'buzzer', 'gear', 'motor'],
  },
  {
    id: 'find-servos-and-solenoids',
    type: 'find-the-part',
    topic,
    title: 'Servos and solenoids',
    summary: 'Find each servo and each solenoid. A servo turns to an angle; a solenoid pulls in.',
    board: {
      supply: battery(6),
      parts: [
        part('plain', 'servo', { gnd: '-', vplus: '+', signal: 's1' }),
        res('pull-1', 's1', '-', 10000),
        part('big', 'servo-mg996r', { gnd: '-', vplus: '+', signal: 's2' }),
        res('pull-2', 's2', '-', 10000),
        part('micro', 'micro-servo-mg90s', { gnd: '-', vplus: '+', signal: 's3' }),
        res('pull-3', 's3', '-', 10000),
        part('wheel', 'continuous-servo', { gnd: '-', vplus: '+', signal: 's4' }),
        res('pull-4', 's4', '-', 10000),
        part('small-pull', 'solenoid-5v', { '1': '+', '2': '-' }),
        part('big-pull', 'solenoid-12v', { '1': '+', '2': '-' }),
      ],
    },
    ask: ['micro', 'small-pull', 'wheel', 'big', 'big-pull'],
  },
  {
    id: 'find-steppers-and-drivers',
    type: 'find-the-part',
    topic,
    title: 'Steppers and their drivers',
    summary: 'A stepper turns a step at a time, and a driver board feeds its coils. Find each one.',
    board: {
      supply: { def: 'wall-adapter-12v' },
      parts: [
        part('nema', 'nema17-stepper', { a1: 'a1', a2: 'a2', b1: 'b1', b2: 'b2' }),
        part('geared', 'stepper-28byj48', {
          blue: 'blue',
          pink: 'pink',
          yellow: 'yellow',
          orange: 'orange',
          red: '+',
        }),
        part('gauge', 'x27-gauge-stepper', { a1: 'g1', a2: 'g2', b1: 'g3', b2: 'g4' }),
        part('a4988', 'a4988-driver', {
          vmot: '+',
          gnd: '-',
          '1a': 'a1',
          '1b': 'a2',
          '2a': 'b1',
          '2b': 'b2',
          vdd: '+',
          gnd2: '-',
        }),
        part('uln2003', 'uln2003-driver', {
          gnd: '-',
          vcc: '+',
          out1: 'orange',
          out2: 'yellow',
          out3: 'pink',
          out4: 'blue',
        }),
        res('g1-pull', 'g1', '-', 10000),
        res('g2-pull', 'g2', '-', 10000),
        res('g3-pull', 'g3', '-', 10000),
        res('g4-pull', 'g4', '-', 10000),
      ],
    },
    ask: ['gauge', 'uln2003', 'nema', 'a4988', 'geared'],
  },
  {
    id: 'find-motor-driver-chips',
    type: 'find-the-part',
    topic,
    title: 'Motor driver chips',
    summary: 'Many chips and boards drive motors. Find each driver.',
    board: {
      supply: { def: 'wall-adapter-12v' },
      parts: [
        part('l298n', 'l298n-driver', { vs: '+', gnd: '-', out1: 'm1', out2: 'm2' }),
        part('tb6612', 'tb6612fng-driver', {
          vm: '+',
          vcc: '+',
          gnd: '-',
          ao1: 'm3',
          ao2: 'm4',
          gnd2: '-',
          gnd3: '-',
        }),
        part('pca', 'pca9685-driver', { gnd: '-', vcc: '+', vplus: '+', pwm0: 'p0' }),
        part('uln2803', 'uln2803-driver', { '9': '-', '10': '+', '18': 'o1' }),
        part('sn', 'sn754410-driver', {
          '16': '+',
          '8': '+',
          '4': '-',
          '1': '+',
          '3': 'm5',
          '6': 'm6',
        }),
        res('p0-pull', 'p0', '-', 10000),
        res('o1-load', '+', 'o1', 1000),
      ],
    },
    ask: ['l298n', 'tb6612', 'pca', 'uln2803', 'sn'],
  },
  {
    id: 'find-encoder-motor-and-array',
    type: 'find-the-part',
    topic,
    title: 'Encoder motor and driver array',
    summary: 'Find the small gear motor with an encoder, the driver array and the servo kinds.',
    board: {
      supply: battery(6),
      parts: [
        part('n20', 'n20-encoder-motor', { m1: 'm1', gnd: '-', c1: 'c1', vcc: '+', m2: 'm2' }),
        res('c1-pull', 'c1', '-', 10000),
        part('array', 'darlington-array', { '8': '-', '9': '+', '16': 'out1' }),
        res('out-load', '+', 'out1', 1000),
        part('wheel', 'continuous-servo', { gnd: '-', vplus: '+', signal: 's1' }),
        res('s1-pull', 's1', '-', 10000),
        part('micro', 'micro-servo-mg90s', { gnd: '-', vplus: '+', signal: 's2' }),
        res('s2-pull', 's2', '-', 10000),
        part('drv', 'drv8825-driver', {
          vmot: '+',
          gnd: '-',
          a1: 'd1',
          a2: 'd2',
          b1: 'd3',
          b2: 'd4',
          gnd2: '-',
        }),
        part('drv-motor', 'nema17-stepper', { a1: 'd1', a2: 'd2', b1: 'd3', b2: 'd4' }),
      ],
    },
    ask: ['micro', 'n20', 'array', 'wheel', 'drv'],
  },
  {
    id: 'motor-and-solenoid-currents',
    type: 'predict-output',
    topic,
    title: 'How much does a motor take?',
    summary: 'Work out how much current each motor and solenoid takes from its supply.',
    questions: [
      {
        id: 'solenoid-5v-current',
        question:
          'A 5 V solenoid has a coil of 25 Ω. It is across a 5 V battery. What current flows?',
        explain: 'The coil is a resistance. Ohm’s law gives 5 V ÷ 25 Ω = 0.2 A, or 200 mA.',
        board: solenoidAcross('solenoid-5v', 5),
        target: through('solenoid-5v'),
        byHand: 0.2,
      },
      {
        id: 'solenoid-12v-current',
        question:
          'A 12 V solenoid has a coil of 60 Ω. It is across a 12 V supply. What current flows?',
        explain:
          'A 12 V solenoid has more turns of thinner wire, so its coil is 60 Ω. 12 V ÷ 60 Ω = 0.2 A, the same current as the 5 V one.',
        board: { supply: DC_12, parts: [part('solenoid', 'solenoid-12v', { '1': '+', '2': '-' })] },
        target: through('solenoid-12v'),
        byHand: 0.2,
      },
      {
        id: 'solenoid-12v-on-5v',
        question:
          'The same 12 V solenoid (60 Ω) is put across a 5 V battery. What current flows? Will it pull in as hard?',
        explain:
          '5 V ÷ 60 Ω = 0.083 A, or 83 mA. That is under half of its normal current, so it pulls in much more weakly.',
        board: solenoidAcross('solenoid-12v', 5),
        target: through('solenoid-12v'),
        byHand: 0.0833,
      },
      {
        id: 'gear-motor-start',
        question:
          'A gear motor’s coil is 20 Ω. The moment it starts from rest on a 6 V supply, what current does it take?',
        explain:
          'A motor that is not yet turning makes no back voltage, so only its 20 Ω coil limits the current. 6 V ÷ 20 Ω = 0.3 A. It drops as it speeds up.',
        board: motorAcross('gear-motor'),
        target: through('gear-motor'),
        byHand: 0.3,
      },
      {
        id: 'water-pump-start',
        question:
          'A water pump’s coil is 25 Ω. The moment it starts from rest on a 6 V supply, what current does it take?',
        explain: 'At the start there is no back voltage. 6 V ÷ 25 Ω = 0.24 A, or 240 mA.',
        board: motorAcross('water-pump'),
        target: through('water-pump'),
        byHand: 0.24,
      },
      {
        id: 'mini-fan-start',
        question:
          'A mini fan’s coil is 50 Ω. The moment it starts from rest on a 6 V supply, what current does it take?',
        explain:
          'At the start there is no back voltage. 6 V ÷ 50 Ω = 0.12 A, or 120 mA. This fan takes less than the gear motor.',
        board: motorAcross('mini-fan'),
        target: through('mini-fan'),
        byHand: 0.12,
      },
    ],
  },
  {
    id: 'driver-and-motor-faults',
    type: 'spot-the-fault',
    topic,
    title: 'Drivers and motors gone wrong',
    summary: 'Each Circuit should work, but one thing is wrong. Find it.',
    questions: [
      {
        id: 'kicker-flyback',
        question:
          'A transistor should fire this 5 V solenoid when it switches on, but the Circuit shorts out. What is wrong?',
        hint: 'Look at the diode across the solenoid. Which way should its stripe face?',
        explain:
          'The diode is the wrong way round. Its stripe must face +, so it only conducts when the coil kicks back. Turned round, it joins + to the transistor and shorts the supply.',
        board: kicker(),
        fault: { type: 'reverse', part: 'flyback' },
      },
      {
        id: 'sn754410-enable',
        question:
          'This SN754410 should turn the motor, but the motor stays still. The switch is on. What is wrong?',
        hint: 'A bridge needs its enable Pin held high before it drives the motor.',
        explain:
          'Pin 1, the enable Pin, is not joined to +. With enable low, the chip’s outputs stay off, whatever the inputs say.',
        board: bridgeMotor(),
        fault: { type: 'loosePin', part: 'driver', pin: '1' },
      },
      {
        id: 'tb6612-standby',
        question: 'This TB6612FNG should turn the motor, but the motor stays still. What is wrong?',
        hint: 'The TB6612FNG has a Pin that switches the whole chip on or off.',
        explain:
          'STBY, the standby Pin, is not joined to +. The chip stays asleep until STBY goes high, so the motor gets nothing.',
        board: tb6612Motor(),
        fault: { type: 'loosePin', part: 'driver', pin: 'stby' },
      },
      {
        id: 'l298n-ground',
        question: 'This L298N module should turn the motor, but nothing happens. What is wrong?',
        hint: 'A driver module needs a way back to the − side of the supply.',
        explain:
          'The module’s GND Pin is not joined to the − rail. Without a ground, no current can flow through the module, so the motor does not turn.',
        board: l298nMotor(),
        fault: { type: 'loosePin', part: 'driver', pin: 'gnd' },
      },
      {
        id: 'uln2803-ground',
        question:
          'A ULN2803 should light the LED and pull in the solenoid, but both stay off. What is wrong?',
        hint: 'The chip pulls its outputs low. Where does that current go?',
        explain:
          'Pin 9, the chip’s ground, is not joined to −. Every output switch ends at that Pin, so nothing can sink current.',
        board: uln2803Load(),
        fault: { type: 'loosePin', part: 'driver', pin: '9' },
      },
      {
        id: 'uln2003-led-backwards',
        question:
          'A ULN2003 array should light this red LED, but the LED stays dark. What is wrong?',
        hint: 'Look at the LED’s legs. Which way does current flow through it?',
        explain:
          'The LED is the wrong way round. Its long leg (the anode) must face the + side and its short leg the chip’s output.',
        board: uln2003Led(),
        fault: { type: 'reverse', part: 'led' },
      },
    ],
  },
];
