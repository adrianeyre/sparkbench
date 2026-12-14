import {
  ROBOT_CHASSIS,
  ROBOT_SIDES,
  headDirection,
  type ArenaVec3,
  type RobotSide,
} from '../../model';
import type { ArenaPhysicsWorld, CollisionEvent, Quaternion } from './types';

/**
 * The Robot chassis' sensors in an Arena Run (#209, ADR-0076): the head's
 * ultrasonic sensor measures along a ray cast through the Arena, and the
 * front bump switches close while their levers touch an obstacle. These take
 * the place of the distance and bump Stimuli a learner sets on the Bench.
 */

const MM = 1e-3;
const { head, sonar } = ROBOT_CHASSIS;

/**
 * The distance Stimulus (cm) for "no echo": past the sensor's range, so its
 * echo times out as a real HC-SR04's does with nothing in front of it.
 */
export const NO_ECHO = sonar.range.max * 10;

/** Rotates vector `v` by unit quaternion `q`. */
export function rotate(q: Quaternion, v: ArenaVec3): ArenaVec3 {
  const { x, y, z, w } = q;
  const tx = 2 * (y * v.z - z * v.y);
  const ty = 2 * (z * v.x - x * v.z);
  const tz = 2 * (x * v.y - y * v.x);
  return {
    x: v.x + w * tx + (y * tz - z * ty),
    y: v.y + w * ty + (z * tx - x * tz),
    z: v.z + w * tz + (x * ty - y * tx),
  };
}

/**
 * Where the ultrasonic sensor's ray starts (the transducers' faces) and the
 * way it points, in the Arena, for a chassis at `position` turned by
 * `rotation` and the head's servo at `servoAngle` (90° looks straight ahead).
 * The chassis' tilt on a ramp tilts the ray with it.
 */
export function sonarRay(
  position: ArenaVec3,
  rotation: Quaternion,
  servoAngle: number,
): { origin: ArenaVec3; direction: ArenaVec3 } {
  const turn = (headDirection(servoAngle) * Math.PI) / 180;
  // Forward is −z in the chassis frame; a positive turn looks to the left (−x).
  const look = { x: -Math.sin(turn), y: 0, z: -Math.cos(turn) };
  const local = {
    x: look.x * sonar.ahead * MM,
    y: sonar.height * MM,
    z: head.z * MM + look.z * sonar.ahead * MM,
  };
  const at = rotate(rotation, local);
  return {
    origin: { x: position.x + at.x, y: position.y + at.y, z: position.z + at.z },
    direction: rotate(rotation, look),
  };
}

/**
 * What the sensor measures (cm), or null when nothing is within 400 cm. Closer
 * than 2 cm reads as 2 cm: the shortest echo a real sensor gives, and the
 * Bench Stimulus' least value.
 */
export function measureDistance(
  world: ArenaPhysicsWorld,
  ray: { origin: ArenaVec3; direction: ArenaVec3 },
): number | null {
  const hit = world.castRay(ray.origin, ray.direction, sonar.range.max / 100);
  if (!hit) return null;
  const cm = hit.distance * 100;
  if (cm > sonar.range.max) return null;
  return Math.max(cm, sonar.range.min);
}

/** The bump switch each robot part works, if any. */
const BUMP_SIDE: Readonly<Partial<Record<CollisionEvent['part'], RobotSide>>> = {
  bumpLeft: 'left',
  bumpRight: 'right',
};

/**
 * Which obstacles each robot's bump levers touch, from the physics'
 * collision events. A switch is closed while its lever touches at least one.
 */
export class BumpContacts {
  private readonly touching = new Map<string, Record<RobotSide, Set<string>>>();

  record(events: readonly CollisionEvent[]): void {
    for (const event of events) {
      const side = BUMP_SIDE[event.part];
      if (!side) continue;
      let robot = this.touching.get(event.robot);
      if (!robot) {
        robot = { left: new Set(), right: new Set() };
        this.touching.set(event.robot, robot);
      }
      if (event.started) robot[side].add(event.obstacle);
      else robot[side].delete(event.obstacle);
    }
  }

  closed(robot: string): Record<RobotSide, boolean> {
    const sets = this.touching.get(robot);
    return Object.fromEntries(
      ROBOT_SIDES.map((side) => [side, (sets?.[side].size ?? 0) > 0]),
    ) as Record<RobotSide, boolean>;
  }
}
