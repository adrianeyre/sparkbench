import type RAPIER from '@dimforge/rapier3d-compat';
import {
  ARENA_ROBOT_SPACING,
  FLOOR_FRICTION,
  ROBOT_CHASSIS,
  ROBOT_MOTORS,
  ROBOT_SIDES,
  type ArenaObstacle,
  type ArenaVec3,
  type RobotSide,
} from '../../model';
import {
  PHYSICS_STEP,
  type ArenaPhysicsWorld,
  type ArenaRobot,
  type ArenaRunSpec,
  type CollisionEvent,
  type RayHit,
  type RobotPart,
  type BodyPose,
} from './types';
import { rotate } from './sensors';

/**
 * The Arena's physics in Rapier (ADR-0066): a flat floor with a grip, fixed
 * obstacles, and each Robot chassis as a body carrying a castor, with two
 * wheel bodies on revolute joints. Torques come in from the solver each 1 ms
 * step; wheel speeds and poses go out. Only types are imported from Rapier
 * here: the engine itself is passed in, loaded by `loader.ts` the first time
 * an Arena Run starts, so it never reaches the first-download bundle.
 */
export type Rapier = typeof RAPIER;

const MM = 1e-3;
const G = 1e-3;
const C = ROBOT_CHASSIS;
const ROBOT_SPACING = ARENA_ROBOT_SPACING;
/** The chassis box: from just above the castor to the top of the head's bracket. */
const BODY = { bottom: C.plate.underside * MM, top: 0.065 };
const BUMP = { half: 0.008, height: 0.03 };

interface RobotBodies {
  readonly chassis: RAPIER.RigidBody;
  readonly body: RAPIER.Collider;
  readonly wheels: Readonly<Record<RobotSide, RAPIER.RigidBody>>;
  readonly angles: Record<RobotSide, number>;
}

/** Rotation by `degrees` about the vertical (positive turns left, from −z towards −x). */
function yaw(degrees: number): RAPIER.Rotation {
  const half = (degrees * Math.PI) / 360;
  return { x: 0, y: Math.sin(half), z: 0, w: Math.cos(half) };
}

const dot = (a: ArenaVec3, b: ArenaVec3) => a.x * b.x + a.y * b.y + a.z * b.z;

/** A wedge: no height at −z, `size.y` at +z. */
function rampPoints(size: ArenaVec3): Float32Array {
  const x = size.x / 2;
  const z = size.z / 2;
  return new Float32Array([-x, 0, -z, x, 0, -z, -x, 0, z, x, 0, z, -x, size.y, z, x, size.y, z]);
}

export function createRapierWorld(R: Rapier, spec: ArenaRunSpec): ArenaPhysicsWorld {
  const world = new R.World({ x: 0, y: -9.81, z: 0 });
  world.timestep = PHYSICS_STEP;
  const events = new R.EventQueue(true);
  const obstacleOf = new Map<number, string>();
  const partOf = new Map<number, { robot: string; part: RobotPart }>();
  const robotColliders = new Set<number>();
  const robots = new Map<string, RobotBodies>();
  const collisions: CollisionEvent[] = [];
  let time = 0;

  // The floor: a thick slab whose top is y = 0.
  const { floor } = spec.arena;
  const ground = world.createRigidBody(R.RigidBodyDesc.fixed());
  const floorCollider = world.createCollider(
    R.ColliderDesc.cuboid(floor.size.x / 2, 0.05, floor.size.z / 2)
      .setTranslation(0, -0.05, 0)
      .setFriction(FLOOR_FRICTION[floor.grip])
      .setFrictionCombineRule(R.CoefficientCombineRule.Multiply),
    ground,
  );
  obstacleOf.set(floorCollider.handle, 'floor');

  for (const obstacle of spec.arena.obstacles) {
    const collider = world.createCollider(obstacleCollider(R, obstacle), ground);
    obstacleOf.set(collider.handle, obstacle.id);
  }

  spec.robots.forEach((robot, index) => {
    const start = spec.arena.start;
    const rotation = yaw(start.heading);
    const origin = { x: start.x + index * ROBOT_SPACING, y: 0, z: start.z };
    const chassis = world.createRigidBody(
      R.RigidBodyDesc.dynamic()
        .setTranslation(origin.x, origin.y, origin.z)
        .setRotation(rotation)
        .setCanSleep(false),
    );
    const bodyMass = chassisMass(robot.mass);
    const body = world.createCollider(
      R.ColliderDesc.cuboid(
        (C.plate.width / 2) * MM,
        (BODY.top - BODY.bottom) / 2,
        (C.plate.length / 2) * MM,
      )
        .setTranslation(0, (BODY.top + BODY.bottom) / 2, 0)
        .setMass(bodyMass)
        .setFriction(0.3)
        .setActiveEvents(R.ActiveEvents.COLLISION_EVENTS),
      chassis,
    );
    // The castor rolls any way, so it has no grip.
    const castor = world.createCollider(
      R.ColliderDesc.ball(C.castor.radius * MM)
        .setTranslation(0, C.castor.radius * MM, C.castor.z * MM)
        .setMass(0)
        .setFriction(0)
        .setFrictionCombineRule(R.CoefficientCombineRule.Min),
      chassis,
    );
    partOf.set(body.handle, { robot: robot.componentId, part: 'body' });
    robotColliders.add(body.handle).add(castor.handle);
    for (const [part, sign] of [
      ['bumpLeft', -1],
      ['bumpRight', 1],
    ] as const) {
      const bump = world.createCollider(
        R.ColliderDesc.cuboid(BUMP.half, BUMP.half, BUMP.half)
          .setTranslation(sign * C.bump.x * MM, BUMP.height, (C.bump.z - 4) * MM)
          .setSensor(true)
          .setMass(0)
          .setActiveEvents(R.ActiveEvents.COLLISION_EVENTS),
        chassis,
      );
      partOf.set(bump.handle, { robot: robot.componentId, part });
      robotColliders.add(bump.handle);
    }

    const wheels = {} as Record<RobotSide, RAPIER.RigidBody>;
    for (const side of ROBOT_SIDES) {
      const x = (side === 'left' ? -1 : 1) * (C.trackWidth / 2) * MM;
      const anchor = { x, y: C.wheelRadius * MM, z: C.axleZ * MM };
      const at = rotate(rotation, anchor);
      const wheel = world.createRigidBody(
        R.RigidBodyDesc.dynamic()
          .setTranslation(origin.x + at.x, origin.y + at.y, origin.z + at.z)
          .setRotation(rotation)
          .setCanSleep(false)
          .setAdditionalMassProperties(
            C.wheelMass * G,
            { x: 0, y: 0, z: 0 },
            wheelInertia(robot.motors),
            {
              x: 0,
              y: 0,
              z: 0,
              w: 1,
            },
          ),
      );
      const tyre = world.createCollider(
        R.ColliderDesc.cylinder((C.wheelWidth / 2) * MM, C.wheelRadius * MM)
          // A cylinder stands along y: lay it along the axle (x).
          .setRotation({ x: 0, y: 0, z: Math.SQRT1_2, w: Math.SQRT1_2 })
          .setMass(0)
          .setFriction(1)
          .setFrictionCombineRule(R.CoefficientCombineRule.Multiply),
        wheel,
      );
      robotColliders.add(tyre.handle);
      const joint = world.createImpulseJoint(
        R.JointData.revolute(anchor, { x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }),
        chassis,
        wheel,
        true,
      );
      joint.setContactsEnabled(false);
      wheels[side] = wheel;
    }
    robots.set(robot.componentId, { chassis, body, wheels, angles: { left: 0, right: 0 } });
  });

  // Rapier only finds colliders for ray casts once a step has run. A step of
  // no time readies them without moving anything, so the ultrasonic sensor
  // measures from t = 0 (#209); contacts it finds are drained with the first step.
  world.timestep = 0;
  world.step(events);
  world.timestep = PHYSICS_STEP;

  const robotOf = (id: string): RobotBodies => {
    const robot = robots.get(id);
    if (!robot) throw new Error(`No robot ${id} in the Arena`);
    return robot;
  };

  /** The axle in the Arena, pointing to the robot's left: forward spin is positive about it. */
  const axle = (robot: RobotBodies): ArenaVec3 =>
    rotate(robot.chassis.rotation(), { x: -1, y: 0, z: 0 });

  const wheelSpeed = (robot: RobotBodies, side: RobotSide): number => {
    const a = axle(robot);
    const w = robot.wheels[side].angvel();
    const c = robot.chassis.angvel();
    return dot({ x: w.x - c.x, y: w.y - c.y, z: w.z - c.z }, a);
  };

  return {
    step(torques) {
      for (const [id, robot] of robots) {
        const torque = torques.get(id);
        const a = axle(robot);
        robot.chassis.resetTorques(true);
        let reaction = 0;
        for (const side of ROBOT_SIDES) {
          const t = torque?.[side] ?? 0;
          const wheel = robot.wheels[side];
          wheel.resetTorques(true);
          wheel.addTorque({ x: a.x * t, y: a.y * t, z: a.z * t }, true);
          reaction -= t;
        }
        robot.chassis.addTorque({ x: a.x * reaction, y: a.y * reaction, z: a.z * reaction }, true);
      }
      world.step(events);
      time += PHYSICS_STEP;
      for (const robot of robots.values())
        for (const side of ROBOT_SIDES)
          robot.angles[side] += wheelSpeed(robot, side) * PHYSICS_STEP;
      events.drainCollisionEvents((h1, h2, started) => {
        const robot = partOf.get(h1) ?? partOf.get(h2);
        const obstacle = obstacleOf.get(h1) ?? obstacleOf.get(h2);
        // The floor is always touched; only obstacles count.
        if (!robot || obstacle === undefined || obstacle === 'floor') return;
        collisions.push({ time, robot: robot.robot, part: robot.part, obstacle, started });
      });
    },

    wheelSpeed: (id, side) => wheelSpeed(robotOf(id), side),

    pose(id): BodyPose {
      const robot = robotOf(id);
      const p = robot.chassis.translation();
      const q = robot.chassis.rotation();
      const forward = rotate(q, { x: 0, y: 0, z: -1 });
      const v = robot.chassis.linvel();
      return {
        position: { x: p.x, y: p.y, z: p.z },
        rotation: { x: q.x, y: q.y, z: q.z, w: q.w },
        heading: (Math.atan2(-forward.x, -forward.z) * 180) / Math.PI,
        speed: dot(v, forward),
        wheels: {
          left: { speed: wheelSpeed(robot, 'left'), angle: robot.angles.left },
          right: { speed: wheelSpeed(robot, 'right'), angle: robot.angles.right },
        },
      };
    },

    holdWheel(id, side, held) {
      robotOf(id).wheels[side].lockRotations(held, true);
    },

    setMass(id, mass) {
      robotOf(id).body.setMass(chassisMass(mass));
    },

    castRay(origin, direction, maxDistance): RayHit | null {
      const hit = world.castRay(
        new R.Ray(origin, direction),
        maxDistance,
        true,
        undefined,
        undefined,
        undefined,
        undefined,
        (collider) => !robotColliders.has(collider.handle) && !collider.isSensor(),
      );
      if (!hit) return null;
      return { distance: hit.timeOfImpact, obstacle: obstacleOf.get(hit.collider.handle) ?? '' };
    },

    takeCollisions() {
      return collisions.splice(0);
    },

    free() {
      events.free();
      world.free();
    },
  };
}

/** The chassis body's own mass (kg): the Setting less the two wheels. */
function chassisMass(grams: number): number {
  return Math.max(grams - 2 * C.wheelMass, 50) * G;
}

/**
 * A wheel's principal inertia (kg·m²) about x (the axle), y and z: a solid
 * disc, plus its motor's rotor seen through the gearbox (J·N²) about the
 * axle. The rotor's inertia is the physics' job in the Arena (ADR-0066).
 */
function wheelInertia(motors: ArenaRobot['motors']): ArenaVec3 {
  const m = C.wheelMass * G;
  const r = C.wheelRadius * MM;
  const w = C.wheelWidth * MM;
  const motor = ROBOT_MOTORS[motors ?? 'tt'];
  const spin = 0.5 * m * r * r + motor.inertia * motor.gearRatio ** 2;
  const across = (m * (3 * r * r + w * w)) / 12;
  return { x: spin, y: across, z: across };
}

function obstacleCollider(R: Rapier, obstacle: ArenaObstacle): RAPIER.ColliderDesc {
  const { position: p, size: s } = obstacle;
  const rotation = yaw(obstacle.rotation);
  let desc: RAPIER.ColliderDesc;
  switch (obstacle.kind) {
    case 'box':
      desc = R.ColliderDesc.cuboid(s.x / 2, s.y / 2, s.z / 2).setTranslation(
        p.x,
        p.y + s.y / 2,
        p.z,
      );
      break;
    case 'cylinder':
      desc = R.ColliderDesc.cylinder(s.y / 2, s.x / 2).setTranslation(p.x, p.y + s.y / 2, p.z);
      break;
    case 'ramp':
      desc = (
        R.ColliderDesc.convexHull(rampPoints(s)) ?? R.ColliderDesc.cuboid(s.x / 2, s.y / 2, s.z / 2)
      ).setTranslation(p.x, p.y, p.z);
      break;
  }
  return desc.setRotation(rotation).setFriction(0.8);
}
