/** Quizzes: interface chips, motor drivers and big actuators (#278, #288). */
import type { QuizSpec } from '../types';
import { diode, part, toggle } from '../../templates/specs/parts';

/** A part with only its ground wired: the Quiz is about telling them apart. */
const grounded = (id: string, def: string, gnd = 'gnd') => part(id, def, { [gnd]: '-' });

export const DRIVERS_ACTUATORS: QuizSpec[] = [
  {
    id: 'find-the-motor-driver',
    type: 'find-the-part',
    topic: 'motors-and-movement',
    title: 'Which motor driver is which?',
    summary:
      'A small DRV8833, a cheap L9110S, a big BTS7960 and a silent TMC2208 stepper driver. Find each one.',
    board: {
      supply: { def: 'wall-adapter-12v' },
      parts: [
        grounded('drv8833', 'drv8833-driver'),
        grounded('l9110s', 'l9110s-driver'),
        grounded('bts7960', 'bts7960-driver'),
        grounded('tmc2208', 'tmc2208-driver'),
      ],
    },
    ask: ['drv8833', 'l9110s', 'bts7960', 'tmc2208'],
  },
  {
    id: 'find-the-serial-part',
    type: 'find-the-part',
    topic: 'communication-and-wireless',
    title: 'USB-serial or RS-232?',
    summary:
      'Two USB-serial modules, a CH340 and an FT232, a MAX232 chip for RS-232 and a little logic level shifter. Tell them apart.',
    board: {
      supply: { def: 'battery', settings: { voltage: 5 } },
      parts: [
        grounded('ch340', 'ch340-usb-serial'),
        grounded('ft232', 'ft232-usb-serial'),
        part('max232', 'max232', { '16': '+', '15': '-' }),
        grounded('shifter', 'level-shifter'),
      ],
    },
    ask: ['ch340', 'ft232', 'max232', 'shifter'],
  },
  {
    id: 'find-the-spinning-part',
    type: 'find-the-part',
    topic: 'motors-and-movement',
    title: 'Things that spin',
    summary:
      'A brushless drone motor, the ESC that drives it, a 4-pin PC fan and a plain DC motor. Find each one.',
    board: {
      supply: { def: 'wall-adapter-12v' },
      parts: [
        part('motor', 'brushless-motor', {}),
        grounded('esc', 'esc-30a'),
        grounded('fan', 'pc-fan-4pin'),
        part('dc', 'dc-motor', { negative: '-' }),
      ],
    },
    ask: ['motor', 'esc', 'fan', 'dc'],
  },
  {
    id: 'find-the-push-or-pump',
    type: 'find-the-part',
    topic: 'motors-and-movement',
    title: 'Push, pump or turn?',
    summary:
      'A linear actuator pushes a rod, a peristaltic pump squeezes a tube, a servo turns to an angle and a vibration motor just buzzes. Tell them apart.',
    board: {
      supply: { def: 'wall-adapter-12v' },
      parts: [
        part('actuator', 'linear-actuator', { negative: '-' }),
        part('pump', 'peristaltic-pump', { negative: '-' }),
        grounded('servo', 'servo'),
        part('buzz', 'vibration-motor', { negative: '-' }),
      ],
    },
    ask: ['actuator', 'pump', 'servo', 'buzz'],
  },
  {
    id: 'find-the-heat-part',
    type: 'find-the-part',
    topic: 'sensors',
    title: 'Hot or cold?',
    summary:
      'A Peltier module can cool or heat, a USB heating pad only heats, a thermistor measures how warm it is and a heating element glows hot. Tell them apart.',
    board: {
      supply: { def: 'wall-adapter-12v' },
      parts: [
        part('peltier', 'peltier-module', { negative: '-' }),
        part('pad', 'usb-heating-pad', { '2': '-' }),
        part('thermistor', 'thermistor', { '2': '-' }),
        part('element', 'heating-element', { neutral: '-' }),
      ],
    },
    ask: ['peltier', 'pad', 'thermistor', 'element'],
  },
  {
    id: 'find-the-coil-or-click',
    type: 'find-the-part',
    topic: 'motors-and-movement',
    title: 'Valve, lock or buzz?',
    summary:
      'A solenoid valve, a solenoid lock, a DRV2605 haptic driver and the little vibration motor it drives. The valve and the lock are both coils: find each one.',
    board: {
      supply: { def: 'wall-adapter-12v' },
      parts: [
        part('valve', 'solenoid-valve', { '2': '-' }),
        part('lock', 'solenoid-lock', { '2': '-' }),
        grounded('haptic', 'drv2605-haptic'),
        part('buzz', 'vibration-motor', { negative: '-' }),
      ],
    },
    ask: ['valve', 'lock', 'haptic', 'buzz'],
  },
  {
    id: 'coil-mistakes',
    type: 'spot-the-fault',
    topic: 'motors-and-movement',
    title: 'Coil mistakes',
    summary:
      'A pump’s motor is a coil, so it needs a diode across it, the right way round. Find the mistake.',
    questions: [
      {
        id: 'pump-diode-backwards',
        question:
          'Switch on and the supply strains, and the pump hardly turns. Which part is wrong?',
        hint: 'A flyback diode should only carry current when the coil kicks back.',
        explain:
          'The diode is the wrong way round. Its stripe must face the + rail. Turned round, it shorts the supply as soon as the switch closes.',
        board: {
          supply: { def: 'wall-adapter-12v' },
          parts: [
            part('pump', 'peristaltic-pump', { positive: '+', negative: 'low' }),
            diode('diode', 'low', '+', 'diode-1n4007'),
            toggle('switch', 'low', '-', true),
          ],
        },
        fault: { type: 'reverse', part: 'diode' },
      },
      {
        id: 'pump-switch-off',
        question:
          'The pump, its diode and the supply all look fine, but nothing turns. What is wrong?',
        hint: 'Follow the path from the pump back to the − rail.',
        explain:
          'The switch is off, so no current can flow through the pump. Turn the switch on and the pump runs.',
        board: {
          supply: { def: 'wall-adapter-12v' },
          parts: [
            part('pump', 'peristaltic-pump', { positive: '+', negative: 'low' }),
            diode('diode', 'low', '+', 'diode-1n4007'),
            toggle('switch', 'low', '-', true),
          ],
        },
        fault: { type: 'setting', part: 'switch', setting: 'on', value: false },
      },
      {
        id: 'pump-loose-lead',
        question: 'The switch is on, but the pump stays still. Which part is not plugged in?',
        hint: 'A leg in the wrong Hole joins nothing.',
        explain:
          'One of the pump’s leads is in the wrong Hole, so the circuit is open. Push it into the right Hole.',
        board: {
          supply: { def: 'wall-adapter-12v' },
          parts: [
            part('pump', 'peristaltic-pump', { positive: '+', negative: 'low' }),
            diode('diode', 'low', '+', 'diode-1n4007'),
            toggle('switch', 'low', '-', true),
          ],
        },
        fault: { type: 'loosePin', part: 'pump', pin: 'negative' },
      },
      {
        id: 'lock-diode-backwards',
        question: 'The lock never clicks, and the supply strains. Which part is wrong?',
        hint: 'The lock’s coil needs a diode across it with its stripe to +.',
        explain:
          'The diode is the wrong way round, so it shorts the supply instead of catching the coil’s kick. Turn it round.',
        board: {
          supply: { def: 'wall-adapter-12v' },
          parts: [
            part('lock', 'solenoid-lock', { '1': '+', '2': 'low' }),
            diode('diode', 'low', '+', 'diode-1n4007'),
            toggle('switch', 'low', '-', true),
          ],
        },
        fault: { type: 'reverse', part: 'diode' },
      },
    ],
  },
];
