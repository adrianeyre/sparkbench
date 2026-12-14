/** New Lessons: Robots (#211). */
import { robotParts, robotProgram, ROBOT_SUPPLY } from '../robots/programs';
import type { Probe } from './probe';
import type { LessonSpec } from './types';

/** Straight, a pivot round the right wheel, a spin on the spot, then a rest: 1.5 s each. */
const DIFFERENTIAL = robotProgram(`  // Both wheels forwards: straight ahead.
  drive(1, 1);
  delay(1500);
  // Only the left wheel: pivot round the right wheel.
  drive(1, 0);
  delay(1500);
  // Equal and opposite: spin on the spot.
  drive(-1, 1);
  delay(1500);
  // Both stopped.
  drive(0, 0);
  delay(1500);`);

/** Each wheel's back-EMF: its sign is the way the wheel turns (+ forwards). */
function wheels(p: Probe): { left: number; right: number } {
  return { left: p.voltage('robot', 'leftEmf'), right: p.voltage('robot', 'rightEmf') };
}

export const ROBOTS: LessonSpec[] = [
  {
    id: 'differential-drive',
    topic: 'robots',
    supply: { def: ROBOT_SUPPLY.def, id: 'supply' },
    parts: robotParts(DIFFERENTIAL),
    related: [
      'missions/drive-forward',
      'missions/spin-on-the-spot',
      'missions/drive-a-square',
      'missions/avoid-the-wall',
    ],
    check(p) {
      p.at(1);
      let w = wheels(p);
      p.expect(w.left > 0.5 && w.right > 0.5, 'both wheels forwards first');
      p.at(2.5);
      w = wheels(p);
      p.expect(w.left > 0.5 && Math.abs(w.right) < 0.1, 'then only the left wheel');
      p.at(4);
      w = wheels(p);
      p.expect(w.left < -0.5 && w.right > 0.5, 'then the wheels turn opposite ways');
    },
    words: `
## title

Differential drive

## summary

A robot with two driven wheels steers by turning them at different speeds.

## overview

Most small robots have two driven wheels, one on each side, and a free **castor** at the back. There is no steering wheel. The robot steers by turning its two wheels at different speeds. This is called **differential drive**.

- **Both wheels forwards at the same speed**: the robot goes straight.
- **One wheel faster than the other**: it curves towards the slower side.
- **One wheel stopped**: it pivots round that wheel.
- **Equal speeds, opposite ways**: it spins on the spot, round the middle of its axle.

A microcontroller can't drive a motor from its pins. A pin gives only a few milliamps, and a motor needs hundreds. So a **motor driver** sits in between. The board tells the driver which way each motor should turn, and the driver takes the current from the battery.

## components

- **Battery pack**: 4 × AA cells, about 6 V. It powers the board, the driver and the motors.
- **Microcontroller board**: runs the Program that tells each wheel what to do.
- **Motor driver**: the L293D chip. Two inputs per motor set which way it turns.
- **Robot chassis**: two wheels, each with its own motor and gearbox, a castor, a head on a servo, and two bump switches.

## circuit

Press **Run**. On the Bench the robot is propped up, so its wheels spin in the air. Watch them: both go forwards, then only the left one, then they turn opposite ways, then both stop.

Select the board to read the Program. Each \`drive(left, right)\` sets one wheel to 1 (forwards), −1 (backwards) or 0 (stop).

To see it drive, open this Circuit in the Sandbox, choose **Arena** and press **Run**. Then try the Robots Missions.

## maths

The robot's speed is the average of its two wheel speeds:

$$ v = (v_L + v_R) / 2 $$

How fast it turns depends on the difference between them, and on the distance between the wheels, the **track width** w:

$$ ω = (v_R − v_L) / w $$

Here the wheels are 0.136 m apart. Each wheel rolls about 0.46 m each second. When they turn opposite ways, the difference is 0.92 m/s, so:

$$ ω ≈ 0.92 / 0.136 ≈ 6.8 $$

That is 6.8 radians a second: a little over one turn every second.

## deeper:odometry

Count how far each wheel has rolled, and you can work out where the robot has gone. This is called **odometry**. Each small step forwards is the average of the two wheel distances. Each small turn is their difference ÷ the track width. Add them all up and you know the robot's position and heading. Wheels slip, though, so the errors grow. Real robots correct it with other sensors, such as a gyroscope or a camera.
`,
  },
];
