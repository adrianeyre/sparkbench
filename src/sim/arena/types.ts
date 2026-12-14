import type {
  ArenaDescription,
  ArenaVec3,
  MountedLineSensor,
  MountedMotionSensor,
  RobotMotorKind,
  RobotSide,
} from '../../model';

/**
 * What an Arena Run reports and takes (ADR-0066, ADR-0073). Plain data, posted
 * from the solver worker with each snapshot, so the page only draws poses
 * sampled from the Run and never runs physics itself. SI units: metres,
 * radians per second; angles in degrees.
 */

/** The fixed simulated physics step (s): the solver lands on every boundary. */
export const PHYSICS_STEP = 1e-3;

/** A Robot chassis taking part in an Arena Run. */
export interface ArenaRobot {
  readonly componentId: string;
  /** The chassis' mass Setting (g): everything on the robot. */
  readonly mass: number;
  /** Its `motors` Setting (ADR-0095 amendment): TT gear motors when left out. */
  readonly motors?: RobotMotorKind;
}

/** What turns a Run into an Arena Run: the Arena and the robots in it. */
export interface ArenaRunSpec {
  readonly arena: ArenaDescription;
  readonly robots: readonly ArenaRobot[];
  /** The line sensors mounted under the robots, which read the floor (#236, ADR-0090). */
  readonly lineSensors?: readonly MountedLineSensor[];
  /** The IMUs, compasses and time-of-flight sensors riding on the robots (#239, ADR-0076). */
  readonly motionSensors?: readonly MountedMotionSensor[];
}

export interface Quaternion {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly w: number;
}

/** One wheel: how fast it spins relative to the chassis, and how far it has turned. */
export interface WheelState {
  /** rad/s; positive rolls the robot forward. */
  readonly speed: number;
  /** Total turn since the Run started (rad), for drawing the wheel. */
  readonly angle: number;
}

/**
 * Where a Robot chassis is and what it is doing, at one sample time. The
 * position is the middle of the chassis on the floor (the chassis frame's
 * origin in `ROBOT_CHASSIS`); the rotation turns the chassis frame (forward
 * −z, left −x, up +y) into the Arena.
 */
export interface RobotPose {
  readonly position: ArenaVec3;
  readonly rotation: Quaternion;
  /** Degrees about the vertical: 0 faces −z, positive turns left. */
  readonly heading: number;
  /** Forward speed (m/s), negative when reversing. */
  readonly speed: number;
  readonly wheels: Readonly<Record<RobotSide, WheelState>>;
  /** The head's servo angle (degrees, 90 straight ahead), when the servo reports one. */
  readonly headAngle?: number;
  /**
   * What the head's ultrasonic sensor measures (cm, 2 to 400) along the ray
   * from its transducers the way the head points (#209), or null when nothing
   * is in range: the echo times out, as a real HC-SR04's does.
   */
  readonly distance: number | null;
  /** Each front bump switch: true (closed) while it touches an obstacle (#209). */
  readonly bumps: Readonly<Record<RobotSide, boolean>>;
}

/** A pose as the physics world knows it: before the sensors are read. */
export type BodyPose = Omit<RobotPose, 'distance' | 'bumps' | 'headAngle'>;

/** The poses of every robot at one sample time, by Component id. */
export type RobotPoses = Readonly<Record<string, RobotPose>>;

/** Which part of the robot touched an obstacle. */
export type RobotPart = 'body' | 'bumpLeft' | 'bumpRight';

/** A robot touching (or leaving) an obstacle. */
export interface CollisionEvent {
  /** Simulated time (s) of the physics step it happened in. */
  readonly time: number;
  readonly robot: string;
  readonly part: RobotPart;
  /** The obstacle's id, or 'floorEdge' for nothing in particular. */
  readonly obstacle: string;
  /** True when contact starts, false when it ends. */
  readonly started: boolean;
}

/** A ray's first hit, for the ultrasonic sensor's ray cast (#209). */
export interface RayHit {
  /** Distance along the ray (m). */
  readonly distance: number;
  /** The obstacle's id, or 'floor'. */
  readonly obstacle: string;
}

/**
 * The physics world, independent of the engine behind it so the coupling can
 * be tested and a different engine swapped in. One `step` is PHYSICS_STEP.
 */
export interface ArenaPhysicsWorld {
  /** Advances one fixed step with these torques (N·m, + forward) on each robot's wheels. */
  step(torques: ReadonlyMap<string, Readonly<Record<RobotSide, number>>>): void;
  /** A wheel's spin relative to its chassis (rad/s, + rolls forward). */
  wheelSpeed(robot: string, side: RobotSide): number;
  pose(robot: string): BodyPose;
  /** Holds a wheel so it can't turn (a test, or a finger on the tyre). */
  holdWheel(robot: string, side: RobotSide, held: boolean): void;
  /** Changes a robot's mass (g) mid-Run, when its Setting changes. */
  setMass(robot: string, mass: number): void;
  /**
   * The first thing a ray from `origin` along unit vector `direction` hits
   * within `maxDistance` (m), ignoring every robot. For the head's ultrasonic
   * sensor (#209).
   */
  castRay(origin: ArenaVec3, direction: ArenaVec3, maxDistance: number): RayHit | null;
  /** Contacts that started or ended since the last take. */
  takeCollisions(): CollisionEvent[];
  /** Frees the engine's memory. The world can't be used after. */
  free(): void;
}

/** Builds a physics world for an Arena and its robots. */
export type ArenaWorldFactory = (spec: ArenaRunSpec) => ArenaPhysicsWorld;
