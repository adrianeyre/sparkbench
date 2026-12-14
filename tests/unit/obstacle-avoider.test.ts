import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseItem } from '../../src/learning/content/schema';
import { ROBOT_CHASSIS } from '../../src/model';
import { builtInDefinitions } from '../../src/model/definitions';
import { buildElectricalNetlist } from '../../src/model/netlist/electrical';
import { deserialise } from '../../src/model/persistence/serialise';
import { loadArenaPhysics } from '../../src/sim/arena/loader';
import type { ArenaWorldFactory, CollisionEvent, RobotPose } from '../../src/sim/arena/types';
import { Run } from '../../src/sim/run';

/**
 * The obstacle-avoider Template (#209) in an Arena Run: its Program pings the
 * head's ultrasonic sensor and must stop and turn before the wall ahead,
 * never touching it. It drives in the Template's own Arena (#210): the robot
 * in the middle of a 4 m wooden floor, facing a wall 80 cm ahead.
 */
let createWorld: ArenaWorldFactory;
beforeAll(async () => {
  createWorld = await loadArenaPhysics();
});

/** Where the wall's near face is (m along −z from the robot's start). */
const WALL = 0.8;

function storedTemplate() {
  const file = resolve(
    import.meta.dirname,
    '../../content/templates/obstacle-avoider/obstacle-avoider.json',
  );
  return JSON.parse(readFileSync(file, 'utf8')) as { circuit: unknown };
}

function template() {
  const stored = storedTemplate();
  const loaded = deserialise(stored.circuit);
  if (!loaded.ok) throw new Error('obstacle-avoider does not load');
  return loaded.value;
}

/** How far the robot's nearest point (a bump lever's tip) is from the wall's face (m). */
function gap(pose: RobotPose): number {
  const h = (pose.heading * Math.PI) / 180;
  const tip = -(ROBOT_CHASSIS.bump.z - 12) / 1000;
  const corners = [-1, 1].map((side) => {
    const x = (side * ROBOT_CHASSIS.plate.width) / 2 / 1000;
    // Chassis forward (−z) is (−sin h, −cos h) in the Arena; its right (+x) is (cos h, −sin h).
    return pose.position.z - Math.cos(h) * tip - Math.sin(h) * x;
  });
  return Math.min(...corners) + WALL;
}

describe('the obstacle-avoider Template in the Arena (#209)', () => {
  it('[unit] carries its Arena through the content loader (#210)', () => {
    const parsed = parseItem('templates', storedTemplate());
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    const { circuit } = parsed.value as unknown as {
      circuit: { arena?: { obstacles: readonly { id: string }[] } };
    };
    expect(circuit.arena?.obstacles.map((o) => o.id)).toEqual(['wall']);
  });

  it('[unit] stops and turns before the wall ahead, never touching it', () => {
    const circuit = template();
    const arena = circuit.arena!;
    // The Template's wall: its near face is WALL ahead of the start.
    const wall = arena.obstacles.find((o) => o.id === 'wall')!;
    expect(-(wall.position.z + wall.size.z / 2)).toBeCloseTo(WALL);
    expect(arena.start).toEqual({ x: 0, z: 0, heading: 0 });
    const robot = circuit.components.find((c) => c.definitionId === 'robot-chassis')!;
    const mass = Number(robot.settings?.mass ?? ROBOT_CHASSIS.mass.default);
    const run = new Run(buildElectricalNetlist(circuit, builtInDefinitions), {
      arena: { spec: { arena, robots: [{ componentId: robot.id, mass }] }, createWorld },
      // Simulated time only: a paused test process must not use up the solver's budget.
      now: () => 0,
    });
    const poses: RobotPose[] = [];
    const collisions: CollisionEvent[] = [];
    for (let t = 0.5; t <= 6 + 1e-9; t += 0.5) {
      const { samples } = run.advance(t, undefined, { exact: true });
      poses.push(...samples.map((s) => s.robots![robot.id]!));
      collisions.push(...run.takeCollisions());
    }
    expect(run.faults).toEqual([]);

    // It drove towards the wall…
    const nearest = Math.min(...poses.map(gap));
    expect(WALL - nearest).toBeGreaterThan(0.4);
    // …but never touched it: no collision, no bump switch closed, always a gap.
    expect(collisions).toEqual([]);
    expect(poses.every((p) => !p.bumps.left && !p.bumps.right)).toBe(true);
    expect(nearest).toBeGreaterThan(0);
    // It stopped short: the sensor never read much under its 20 cm limit.
    const closest = Math.min(...poses.map((p) => p.distance ?? Infinity));
    expect(closest).toBeGreaterThan(5);
    expect(closest).toBeLessThan(25);
    // And turned away to drive on.
    const last = poses.at(-1)!;
    expect(Math.abs(last.heading)).toBeGreaterThan(45);
    expect(gap(last)).toBeGreaterThan(0);
    run.dispose();
  }, 300_000);
});
