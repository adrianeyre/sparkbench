import { beforeAll, describe, expect, it } from 'vitest';
import {
  DC_MOTOR,
  DEFAULT_ARENA,
  ROBOT_CHASSIS,
  ROBOT_MOTORS,
  robotChassis,
  type ArenaDescription,
} from '../../model';
import { Run } from '../run';
import { V } from '../testing/elements';
import { partsNetlist } from '../testing/parts';
import { loadArenaPhysics } from './loader';
import type { ArenaWorldFactory, RobotPose } from './types';

/**
 * The Arena physics coupled to the Robot chassis motors (#207, ADR-0066):
 * real Rapier, in Node, driven by the real solver.
 */
let createWorld: ArenaWorldFactory;
beforeAll(async () => {
  createWorld = await loadArenaPhysics();
});

/** Each motor's + on its own supply (V); a negative voltage drives it backwards. */
function robotRun(
  left: number,
  right: number,
  options: { mass?: number; arena?: ArenaDescription; motors?: 'tt' | 'n20' } = {},
): Run {
  const motors = options.motors ?? 'tt';
  const netlist = partsNetlist(
    [
      {
        id: 'robot',
        definition: robotChassis,
        pins: {
          leftPlus: 'l',
          leftMinus: '0',
          rightPlus: 'r',
          rightMinus: '0',
          bumpLeftCom: '0',
          bumpLeftNo: '0',
          bumpRightCom: '0',
          bumpRightNo: '0',
          // An N20 chassis's encoders on 5 V.
          ...(motors === 'n20' && { encVcc: '5v', encGnd: '0' }),
        },
        settings: { mass: options.mass ?? 600, motors },
      },
    ],
    [
      V('VL', 'l', '0', left),
      V('VR', 'r', '0', right),
      ...(motors === 'n20' ? [V('V5', '5v', '0', 5)] : []),
    ],
  );
  return new Run(netlist, {
    arena: {
      spec: {
        arena: options.arena ?? DEFAULT_ARENA,
        robots: [{ componentId: 'robot', mass: options.mass ?? 600, motors }],
      },
      createWorld,
    },
  });
}

const poseAt = (run: Run, seconds: number): RobotPose => {
  const { samples } = run.advance(seconds, undefined, { exact: true });
  return samples.at(-1)!.robots!['robot']!;
};

const distance = (pose: RobotPose) => Math.hypot(pose.position.x, pose.position.z);

/** Where the middle of the axle is: the point a robot turning on the spot turns about. */
function axleCentre(pose: RobotPose): { x: number; z: number } {
  const h = (pose.heading * Math.PI) / 180;
  const along = ROBOT_CHASSIS.axleZ / 1000;
  // The chassis' −z (forward) is (−sin h, −cos h) in the Arena.
  return { x: pose.position.x + Math.sin(h) * along, z: pose.position.z + Math.cos(h) * along };
}

describe('Arena physics coupled to the motors (#207)', () => {
  it('[unit] both motors driven equally drive the robot straight', () => {
    const run = robotRun(6, 6);
    const pose = poseAt(run, 2);
    expect(run.faults).toEqual([]);
    // Forward is −z: it went well forward, barely sideways, still facing the same way.
    expect(-pose.position.z).toBeGreaterThan(0.4);
    expect(Math.abs(pose.position.x)).toBeLessThan(0.01);
    expect(Math.abs(pose.heading)).toBeLessThan(1);
    expect(pose.speed).toBeGreaterThan(0.2);
    // Within 1 %: the solver's and the physics' rounding differ a little from side to side.
    expect(Math.abs(pose.wheels.left.speed - pose.wheels.right.speed)).toBeLessThan(
      0.01 * pose.wheels.right.speed,
    );
    run.dispose();
  });

  it('[unit] motors driven oppositely turn the robot on the spot', () => {
    const run = robotRun(6, -6);
    const start = poseAt(run, 0);
    const pose = poseAt(run, 2);
    // Left forward, right backward: it turns right (negative heading) about its axle.
    const a = axleCentre(start);
    const b = axleCentre(pose);
    expect(Math.hypot(b.x - a.x, b.z - a.z)).toBeLessThan(0.025);
    let turned = 0;
    let last = start.heading;
    for (const s of run.advance(3, undefined, { exact: true }).samples) {
      const h = s.robots!['robot']!.heading;
      turned += ((h - last + 540) % 360) - 180;
      last = h;
    }
    expect(turned).toBeLessThan(-90);
    run.dispose();
  });

  it('[unit] holding a wheel still makes its motor draw its stall current', () => {
    const run = robotRun(6, 0);
    run.physics!.world.holdWheel('robot', 'left', true);
    const samples = run.advance(0.5, undefined, { exact: true }).samples;
    const current = samples.at(-1)!.elements['robot/leftArmature']!.current;
    const stall = 6 / DC_MOTOR.armatureResistance;
    expect(current).toBeGreaterThan(stall * 0.95);
    expect(current).toBeLessThan(stall * 1.05);
    expect(Math.abs(samples.at(-1)!.robots!['robot']!.wheels.left.speed)).toBeLessThan(0.05);
    run.dispose();
  });

  it('[unit] a heavier mass Setting takes longer to reach full speed', () => {
    const timeToSpeed = (mass: number) => {
      const run = robotRun(6, 6, { mass });
      const samples = run.advance(3, undefined, { exact: true }).samples;
      const full = samples.at(-1)!.robots!['robot']!.speed;
      run.dispose();
      return samples.find((s) => s.robots!['robot']!.speed >= 0.9 * full)!.time;
    };
    const light = timeToSpeed(400);
    const heavy = timeToSpeed(2400);
    expect(heavy).toBeGreaterThan(light * 1.5);
  });

  it('[unit] two Runs of the same Circuit and seed give the same pose after 10 s', () => {
    const arena: ArenaDescription = {
      ...DEFAULT_ARENA,
      floor: { grip: 'carpet', size: { x: 20, z: 20 } },
    };
    const run = (n: number) => {
      const r = robotRun(6, 4.5, { arena });
      const pose = poseAt(r, 10);
      r.dispose();
      void n;
      return pose;
    };
    const first = run(1);
    const second = run(2);
    expect(second).toEqual(first);
    // It went somewhere: a curve to the right.
    expect(distance(first)).toBeGreaterThan(0.3);
  }, 60_000);

  it('a wheel in the air spins as fast as on the Bench', () => {
    // A robot on its back: no floor under it.
    const run = robotRun(6, 6, {
      arena: { ...DEFAULT_ARENA, floor: { grip: 'tile', size: { x: 0.01, z: 0.01 } } },
    });
    const samples = run.advance(0.3, undefined, { exact: true }).samples;
    const wheel = samples.at(-1)!.robots!['robot']!.wheels.left.speed;
    const k = DC_MOTOR.motorConstant;
    const rf = (k * k) / DC_MOTOR.friction;
    const free = (6 * rf) / (rf + DC_MOTOR.armatureResistance) / k / ROBOT_CHASSIS.gearRatio;
    // Falling, so no grip: within a few per cent of the free speed.
    expect(wheel).toBeGreaterThan(free * 0.9);
    expect(wheel).toBeLessThan(free * 1.05);
    run.dispose();
  });

  it('[unit] an N20 chassis drives with the N20’s constants, and its encoders count the wheel the physics turns', () => {
    const run = robotRun(2, 2, { motors: 'n20' });
    const last = run.advance(0.6, undefined, { exact: true }).samples.at(-1)!;
    const pose = last.robots!['robot']!;
    expect(run.faults).toEqual([]);
    expect(-pose.position.z).toBeGreaterThan(0.1);
    // In the air an N20 wheel would reach 2 V ÷ k ÷ 100; on the floor it gets close.
    const { motorConstant, gearRatio, pulsesPerRev } = ROBOT_MOTORS.n20;
    const free = 2 / motorConstant / gearRatio;
    expect(pose.wheels.left.speed).toBeGreaterThan(free * 0.7);
    expect(pose.wheels.left.speed).toBeLessThan(free * 1.05);
    // 4 × 3 quadrature states a motor turn, 100 motor turns a wheel turn. (The
    // chassis reports one count: the right encoder's, the later of the two.)
    const count = Number(last.digital?.['robot']?.count);
    const expected = (pose.wheels.right.angle / (2 * Math.PI)) * 4 * pulsesPerRev * gearRatio;
    expect(count).toBeGreaterThan(expected * 0.95);
    expect(count).toBeLessThan(expected * 1.05);
    run.dispose();
  });
});
