/**
 * Missions: Robots that follow a line (#235, #236). The line-follower
 * Template's robot (`scripts/templates/specs/line-sensors.ts`) steers by its
 * 5-channel line sensor array, which reads the Floor markings under the front
 * of the chassis in an Arena Run (ADR-0090). Step checks judge whether it
 * stayed on the line and how long a lap took.
 */
import { figureEightArena, ovalArena } from '../../src/model/arena-presets';
import type { ArenaDescription } from '../../src/model/arena';
import { goal, ROBOT_SUPPLY } from '../robots/programs';
import type { PartSpec } from '../templates/layout';
import { lineFollowerParts } from '../templates/specs/line-sensors';
import { exists, lapTime, onLine, pin, reachGoal, sameNet, type MissionSpec } from './types';

const topic = 'robots';

const ARENA_TIP =
  'Choose **Arena** above the Bench, then press **Run**. A Run started on the Bench keeps the robot propped up, so it can’t drive. If that happens, press **Reset** and Run again in the Arena.';

/** Moves Pins of one part onto other nets: a Wire the learner adds joins them back. */
function rewire(parts: PartSpec[], id: string, pins: Record<string, string>): PartSpec[] {
  return parts.map((p) => (p.id === id ? { ...p, pins: { ...p.pins, ...pins } } : p));
}

/** A part's Settings changed. */
function reset(parts: PartSpec[], id: string, settings: PartSpec['settings']): PartSpec[] {
  return parts.map((p) => (p.id === id ? { ...p, settings: { ...p.settings, ...settings } } : p));
}

/**
 * A straight run of black tape down the middle of a light floor, with a goal
 * zone at its far end. The robot starts 2 cm to the right of it, so only the
 * sensor left of the middle sees the tape.
 */
const STRAIGHT: ArenaDescription = {
  floor: { grip: 'wood', size: { x: 3, z: 3 } },
  obstacles: [],
  start: { x: 0.02, z: 0.9, heading: 0 },
  goals: [goal('end-of-the-line', 0, -0.8, 0.4, 0.3)],
  markings: [
    {
      id: 'straight-1',
      kind: 'straight',
      colour: 'black',
      width: 0.019,
      from: { x: 0, z: 1.1 },
      to: { x: 0, z: -1.4 },
    },
  ],
};

export const LINE_MISSIONS: MissionSpec[] = [
  {
    id: 'which-way-is-the-line',
    topic,
    title: 'Which way is the line?',
    summary:
      'Fit a line sensor array under the robot. It sees which side the black line is on, and the robot turns towards it.',
    complete:
      'Your robot found the line and followed it to the end. At the start, only the sensor left of the middle saw the tape. The Program stopped the left wheel, so the robot turned left onto the line.',
    supply: ROBOT_SUPPLY,
    arena: STRAIGHT,
    parts: lineFollowerParts(),
    steps: [
      {
        id: 'add-array',
        text: 'Add the **5-channel line sensor array**. Its five sensors sit in a row under the front of the robot. Each output goes HIGH over a black line. Its Wires to the board are already there.',
        add: ['array'],
        check: [
          exists('needs-array', 'line-sensor-array'),
          sameNet('array-unpowered', pin('line-sensor-array', 'vcc'), pin('microcontroller', '5V')),
          sameNet(
            'left-not-on-board',
            pin('line-sensor-array', 'd2'),
            pin('microcontroller', 'D3'),
          ),
          sameNet(
            'middle-not-on-board',
            pin('line-sensor-array', 'd3'),
            pin('microcontroller', 'D10'),
          ),
          sameNet(
            'right-not-on-board',
            pin('line-sensor-array', 'd4'),
            pin('microcontroller', 'D11'),
          ),
        ],
      },
      {
        id: 'find-the-line',
        text: 'Open the **Arena** and press **Run**. The robot starts just to the right of the line. It should turn left onto the line, then follow it to the goal zone at the end.',
        tip: ARENA_TIP,
        check: [
          reachGoal('missed-the-end', { within: 8 }),
          onLine('lost-the-line', { grace: 1.5, tolerance: 0.02 }),
        ],
        play: [{ run: 4.5 }],
      },
    ],
    hints: {
      'needs-array': 'Add the 5-channel line sensor array from the parts drawer.',
      'array-unpowered':
        'The array’s VCC must join the board’s 5V. Put the array where the Ghost hint shows.',
      'left-not-on-board':
        'The array’s D2 output must join the board’s pin 3. Put the array where the Ghost hint shows.',
      'middle-not-on-board':
        'The array’s D3 output must join the board’s pin 10. Put the array where the Ghost hint shows.',
      'right-not-on-board':
        'The array’s D4 output must join the board’s pin 11. Put the array where the Ghost hint shows.',
      'missed-the-end':
        'The robot didn’t reach the end of the line. Check that the Run is in the Arena.',
      'lost-the-line':
        'The robot drove off the line. Check the array’s Wires: the left sensor must go to pin 3 and the right one to pin 11.',
    },
    deeper: {
      'infrared-reflection':
        'Each sensor has an infrared LED and a light sensor side by side. White tape and a pale floor send most of the light back. Black tape soaks it up. A comparator on the array turns each reading into HIGH (dark) or LOW (pale). The **Sensitivity** knob sets where it switches.',
    },
  },
  {
    id: 'follow-the-oval',
    topic,
    title: 'Follow the oval',
    summary:
      'Join the array’s left and right sensors to the board, and the robot drives right round an oval of black tape.',
    complete:
      'Your robot drove a whole lap of the oval without losing the line. On the straights the middle sensor saw the tape. On the bends the tape slid under a side sensor, and the robot turned that way.',
    supply: ROBOT_SUPPLY,
    arena: ovalArena(0.3, 0.25),
    parts: rewire(lineFollowerParts(), 'array', { d2: 'array-left', d4: 'array-right' }),
    steps: [
      {
        id: 'join-sides',
        text: 'The Program can’t see the sensors either side of the middle yet. Add two Wires: one from the array’s **D2** to the board’s pin 3, and one from **D4** to pin 11.',
        link: [
          ['line-left', 'array-left'],
          ['line-right', 'array-right'],
        ],
        check: [
          sameNet('left-missing', pin('line-sensor-array', 'd2'), pin('microcontroller', 'D3')),
          sameNet('right-missing', pin('line-sensor-array', 'd4'), pin('microcontroller', 'D11')),
        ],
      },
      {
        id: 'lap',
        text: 'Open the **Arena** and press **Run**. The robot should drive right round the oval and back to where it started, with its sensors over the line all the way.',
        tip: ARENA_TIP,
        check: [onLine('lost-the-line', { tolerance: 0.02 }), lapTime('no-lap', { max: 15 })],
        play: [{ run: 10 }],
      },
    ],
    hints: {
      'left-missing': 'Join the array’s D2 to the board’s pin 3, where the Ghost hint shows.',
      'right-missing': 'Join the array’s D4 to the board’s pin 11, where the Ghost hint shows.',
      'lost-the-line':
        'The robot ran off the line at a bend. It can only turn when a side sensor tells the board where the line is. Check both Wires.',
      'no-lap':
        'The robot hasn’t come back round to its start yet. Keep it running in the Arena, and check it follows the bends.',
    },
    deeper: {
      'bang-bang':
        'This Program only ever stops a wheel or drives both. It never steers gently. This is called **bang-bang** control, like a heating system that is either on or off. It works, but the robot wiggles. Better line followers use the analog outputs to steer more when the line is further from the middle.',
    },
  },
  {
    id: 'figure-of-eight',
    topic,
    title: 'Figure of eight',
    summary:
      'Mount the line sensor array in the middle of the robot’s front, and it follows a figure of eight, straight over the crossing.',
    complete:
      'Your robot followed the figure of eight. At the crossing, the tape runs under every sensor for a moment. The Program keeps going the way it was going, so the robot drives straight over.',
    supply: ROBOT_SUPPLY,
    arena: figureEightArena(0.3),
    parts: reset(lineFollowerParts(), 'array', { mount: 'farLeft' }),
    steps: [
      {
        id: 'centre-the-array',
        text: 'The array is mounted at the far left of the robot’s front, so it looks beside the line, not over it. Select the array and set **Mounted under the robot** to **Front, middle**.',
        tip: 'Select the line sensor array on the breadboard. Its Settings show in the panel at the side.',
        check: [
          exists('array-not-centred', 'line-sensor-array', 1, { mount: { oneOf: ['centre'] } }),
        ],
        play: [{ set: ['array', 'mount', 'centre'] }],
      },
      {
        id: 'eight',
        text: 'Open the **Arena** and press **Run**. The robot should follow both loops of the eight and come back to where it started, with its sensors over the line all the way.',
        tip: ARENA_TIP,
        check: [onLine('lost-the-line', { tolerance: 0.02 }), lapTime('no-lap', { max: 20 })],
        play: [{ run: 14 }],
      },
    ],
    hints: {
      'array-not-centred':
        'Select the line sensor array, then choose Front, middle under Mounted under the robot.',
      'lost-the-line':
        'The robot ran off the line. Check that the array is mounted in the middle of the robot’s front.',
      'no-lap': 'The robot hasn’t come back round to its start yet. Keep it running in the Arena.',
    },
    deeper: {
      'sensor-placement':
        'Where a sensor sits matters as much as what it reads. Mounted far to one side, the array looks at bare floor while the robot drives along the line. Real line followers put their sensors ahead of the wheels, so they see a bend coming before the wheels reach it.',
    },
  },
];
