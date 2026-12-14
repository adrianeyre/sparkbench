/**
 * Missions: Robots (#211). Each wires one more thing into the obstacle
 * avoider's robot, then Runs it in the Arena, where Step checks judge how it
 * drives: reaching a goal zone, spinning on the spot, turning round, and
 * stopping before a wall without touching it.
 */
import {
  AVOIDER_PROGRAM,
  arena,
  box,
  goal,
  robotParts,
  robotProgram,
  ROBOT_SUPPLY,
  STOP,
} from '../robots/programs';
import type { PartSpec } from '../templates/layout';
import {
  exists,
  noCollision,
  pin,
  reachGoal,
  robotMotion,
  sameNet,
  series,
  type MissionSpec,
} from './types';

const topic = 'robots';

const ARENA_TIP =
  'Choose **Arena** above the Bench, then press **Run**. A Run started on the Bench keeps the robot propped up, so it can’t drive. If that happens, press **Reset** and Run again in the Arena.';

/** Moves Pins of one part onto other nets: a wire the learner adds joins them back. */
function rewire(parts: PartSpec[], id: string, pins: Record<string, string>): PartSpec[] {
  return parts.map((p) => (p.id === id ? { ...p, pins: { ...p.pins, ...pins } } : p));
}

export const FORWARD =
  robotProgram(`  // Both wheels forwards for two seconds, looking left and right.
  drive(1, 1);
  for (int i = 0; i < 2; i++) {
    head.write(45);
    delay(500);
    head.write(135);
    delay(500);
  }
  head.write(90);
${STOP}`);

export const SPIN =
  robotProgram(`  // The left wheel backwards and the right wheel forwards: spin to the left.
  drive(-1, 1);
  delay(3000);
${STOP}`);

const SQUARE = robotProgram(`  // Four times: forwards for 1.1 s, then a quarter turn to the left.
  for (int side = 0; side < 4; side++) {
    drive(1, 1);
    delay(1100);
    drive(-1, 1);
    delay(260);
  }
${STOP}`);

export const ROBOT_MISSIONS: MissionSpec[] = [
  {
    id: 'drive-forward',
    topic,
    title: 'Drive forward',
    summary: 'Add the motor driver to a robot, then watch it drive to a goal zone in the Arena.',
    complete:
      'Your robot drove forwards onto the goal zone. Both wheels turned forwards at the same speed, so it went in a straight line. Its head looked left and right on the way.',
    supply: ROBOT_SUPPLY,
    arena: arena(3, { x: 0, z: 0.9 }, [], [goal('goal-1', 0, -0.05, 0.6, 0.4)]),
    parts: robotParts(FORWARD),
    steps: [
      {
        id: 'add-driver',
        text: 'The robot needs a **motor driver** between the board and its motors. A board pin can’t give a motor enough current, but the driver can. Add the motor driver chip across the middle of the breadboard. Its Wires are already there.',
        add: ['driver'],
        check: [
          exists('needs-driver', 'motor-driver'),
          sameNet(
            'left-motor-not-on-driver',
            pin('motor-driver', '3'),
            pin('robot-chassis', 'leftPlus'),
          ),
          sameNet(
            'right-motor-not-on-driver',
            pin('motor-driver', '11'),
            pin('robot-chassis', 'rightPlus'),
          ),
          sameNet('driver-not-on-board', pin('motor-driver', '2'), pin('microcontroller', 'D4')),
        ],
      },
      {
        id: 'drive',
        text: 'Open the **Arena** and press **Run**. The robot drives forwards for two seconds. It should stop on the green goal zone, and look left and right on the way.',
        tip: ARENA_TIP,
        check: [
          reachGoal('missed-goal', { within: 5 }),
          robotMotion('head-still', 'headSweep', { min: 60 }, { within: 5 }),
        ],
        play: [{ run: 3 }],
      },
    ],
    hints: {
      'needs-driver': 'Add the motor driver chip from the parts drawer.',
      'left-motor-not-on-driver':
        'The left motor’s Wire must reach the driver’s pin 3. Put the chip where the Ghost hint shows.',
      'right-motor-not-on-driver':
        'The right motor’s Wire must reach the driver’s pin 11. Put the chip where the Ghost hint shows.',
      'driver-not-on-board':
        'The driver’s pin 2 must join the board’s pin 4. Put the chip where the Ghost hint shows.',
      'missed-goal':
        'The robot didn’t reach the goal zone. Check that the Run started in the Arena, and that both wheels turn forwards.',
      'head-still': 'The head didn’t turn. Check the Wire from the board’s pin 9 to the servo.',
    },
    deeper: {
      'h-bridge':
        'Inside the motor driver are two **H-bridges**, one for each motor. An H-bridge has four switches around the motor. Close one pair and current flows one way, so the motor turns forwards. Close the other pair and it flows the other way, so the motor turns backwards. The board only sets which pair is closed. The battery gives the current.',
    },
  },
  {
    id: 'spin-on-the-spot',
    topic,
    title: 'Spin on the spot',
    summary:
      'Turn one wheel forwards and the other backwards, and the robot spins round where it stands.',
    complete:
      'Your robot spun round on the spot. Its wheels turned at the same speed but in opposite ways, so its middle stayed still. This is how a robot with two driven wheels turns without moving away.',
    supply: ROBOT_SUPPLY,
    arena: arena(3, { x: 0, z: 0 }),
    parts: rewire(robotParts(SPIN), 'driver', { '1': 'en-left', '9': 'en-right' }),
    steps: [
      {
        id: 'join-enables',
        text: 'The motor driver works only when its **enable** pins are HIGH. The board sets its pins 5 and 6 HIGH. Add two Wires: one from the board’s pin 5 to the driver’s pin 1, and one from pin 6 to the driver’s pin 9.',
        link: [
          ['enable-left', 'en-left'],
          ['enable-right', 'en-right'],
        ],
        check: [
          sameNet('left-enable-missing', pin('microcontroller', 'D5'), pin('motor-driver', '1')),
          sameNet('right-enable-missing', pin('microcontroller', 'D6'), pin('motor-driver', '9')),
        ],
      },
      {
        id: 'spin',
        text: 'Open the **Arena** and press **Run**. The left wheel turns backwards and the right wheel forwards. Watch the robot spin round at least once, without wandering off.',
        tip: ARENA_TIP,
        check: [
          robotMotion('not-spinning', 'turn', { min: 360 }, { within: 4 }),
          robotMotion('wandered-off', 'drift', { max: 0.15 }),
        ],
        play: [{ run: 3 }],
      },
    ],
    hints: {
      'left-enable-missing':
        'Join the board’s pin 5 to the driver’s pin 1, where the Ghost hint shows.',
      'right-enable-missing':
        'Join the board’s pin 6 to the driver’s pin 9, where the Ghost hint shows.',
      'not-spinning':
        'The robot hasn’t spun round once yet. Check that the Run is in the Arena, and that both enable Wires are in.',
      'wandered-off':
        'The robot moved away instead of turning where it stands. Both wheels must turn at the same speed, in opposite ways.',
    },
    deeper: {
      'turn-radius':
        'When both wheels go the same way at different speeds, the robot drives round a curve. The bigger the difference, the tighter the curve. When the speeds are equal and opposite, the curve shrinks to a point: the middle of the axle. That is a spin on the spot.',
    },
  },
  {
    id: 'drive-a-square',
    topic,
    title: 'Drive a square',
    summary:
      'Drive forwards, turn a quarter of the way round, and do it four times: the robot draws a square.',
    complete:
      'Your robot drove a square and ended up near where it started. Each side was a straight drive. Each corner was a quarter turn on the spot. The Program sets how long each one lasts.',
    supply: ROBOT_SUPPLY,
    arena: arena(3, { x: 0.25, z: 0.25 }, [], [goal('corner', -0.22, -0.27, 0.3, 0.3)]),
    parts: rewire(robotParts(SQUARE), 'driver', { '10': 'in-3', '15': 'in-4' }),
    steps: [
      {
        id: 'join-right-motor',
        text: 'The right motor can’t be told which way to turn yet. Add two Wires: one from the board’s pin 8 to the driver’s pin 10, and one from pin 2 to the driver’s pin 15.',
        link: [
          ['right-a', 'in-3'],
          ['right-b', 'in-4'],
        ],
        check: [
          sameNet('right-input-a-missing', pin('microcontroller', 'D8'), pin('motor-driver', '10')),
          sameNet('right-input-b-missing', pin('microcontroller', 'D2'), pin('motor-driver', '15')),
        ],
      },
      {
        id: 'square',
        text: 'Open the **Arena** and press **Run**. The robot drives forwards, then turns left on the spot, four times over. It should pass over the goal zone in the far corner and turn right round.',
        tip: ARENA_TIP,
        check: [
          reachGoal('missed-corner', { within: 8 }),
          robotMotion('not-turned-round', 'turn', { min: 300 }, { within: 8 }),
        ],
        play: [{ run: 6 }],
      },
    ],
    hints: {
      'right-input-a-missing':
        'Join the board’s pin 8 to the driver’s pin 10, where the Ghost hint shows.',
      'right-input-b-missing':
        'Join the board’s pin 2 to the driver’s pin 15, where the Ghost hint shows.',
      'missed-corner':
        'The robot didn’t reach the far corner. Check that both wheels turn forwards on the straight parts.',
      'not-turned-round':
        'The robot hasn’t turned all the way round. Check that the right wheel turns forwards while the left turns backwards at each corner.',
    },
    deeper: {
      'dead-reckoning':
        'The robot doesn’t know where it is. It just drives for a time and turns for a time. This is called **dead reckoning**. Small errors add up at every corner, so after many squares it drifts away. Real robots check with sensors, such as wheel counters or a compass, to stay on track.',
    },
  },
  {
    id: 'avoid-the-wall',
    topic,
    title: 'Obstacle avoider',
    summary:
      'Join the robot’s ultrasonic sensor to the board, so its Program can stop it before it hits a wall.',
    complete:
      'Your robot stopped before the wall without touching it. The Program pings the sensor about fifty times a second. When the echo says something is closer than 20 cm, it stops and turns away.',
    supply: ROBOT_SUPPLY,
    arena: arena(
      3,
      { x: 0, z: 0.6 },
      [box('wall', 0, -1.05, 2, 0.3, 0.1)],
      [goal('stop-zone', 0, -0.75, 0.8, 0.3)],
    ),
    parts: [
      ...rewire(robotParts(AVOIDER_PROGRAM), 'robot', { sonarEcho: 'echo-sensor' }),
      { id: 'echo-resistor', def: 'resistor', pins: { '1': 'echo-sensor', '2': 'echo' } },
    ],
    steps: [
      {
        id: 'add-echo-resistor',
        text: 'The sensor’s **Echo** Wire must reach the board’s pin 11 through a **resistor**. The resistor keeps the pin safe if something goes wrong. Add the resistor where the Ghost hint shows.',
        add: ['echo-resistor'],
        check: [
          exists('needs-resistor', 'resistor'),
          series(
            'echo-not-joined',
            ['resistor'],
            pin('robot-chassis', 'sonarEcho'),
            pin('microcontroller', 'D11'),
          ),
        ],
      },
      {
        id: 'stop-in-time',
        text: 'Open the **Arena** and press **Run**. The robot drives at the wall. It should stop on the goal zone, about 20 cm from the wall, and never touch it. Then it turns away.',
        tip: ARENA_TIP,
        check: [reachGoal('missed-stop-zone', { within: 6 }), noCollision('hit-the-wall', 4.5)],
        play: [{ run: 5 }],
      },
    ],
    hints: {
      'needs-resistor': 'Add a resistor from the parts drawer.',
      'echo-not-joined':
        'The resistor must join the sensor’s Echo Wire to the board’s pin 11. Put it where the Ghost hint shows.',
      'missed-stop-zone':
        'The robot didn’t stop on the goal zone. Check that the Run is in the Arena.',
      'hit-the-wall':
        'The robot touched the wall. Without an echo the Program can’t tell how far away the wall is. Check the resistor joins the Echo Wire to pin 11.',
    },
    deeper: {
      'speed-of-sound':
        'Sound travels about 343 metres a second, or 0.0343 cm a microsecond. The ping goes to the wall and back, so the distance is the echo time × 0.0343 ÷ 2. That is the same as the echo time ÷ 58, as the Program works it out.',
    },
  },
];
