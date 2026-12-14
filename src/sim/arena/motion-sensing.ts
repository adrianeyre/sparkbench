import { TOF_MOUNT, type MountedMotionSensor } from '../../model';
import { rotate } from './sensors';
import type { ArenaPhysicsWorld, BodyPose, Quaternion } from './types';

/**
 * Motion sensors on a Robot chassis in an Arena Run (#239, ADR-0076): what
 * an IMU, a compass and a time-of-flight sensor riding on the chassis read
 * from its pose and the world, as their Stimulus values.
 *
 * The sensor's frame is the module's: X forward (its arrow), Y left, Z up.
 * The chassis frame is forward −z, left −x, up +y, so sensor X is chassis −z,
 * Y is −x and Z is +y.
 */

const DEG = 180 / Math.PI;

/** The time-of-flight sensor's longest reach (m), and the Stimulus for "nothing in range" (mm). */
export const TOF_REACH = 2;
export const TOF_NOTHING = 2500;
/** Its Stimulus' least value (mm). */
const TOF_MIN = 10;

const conjugate = (q: Quaternion): Quaternion => ({ x: -q.x, y: -q.y, z: -q.z, w: q.w });

function multiply(a: Quaternion, b: Quaternion): Quaternion {
  return {
    w: a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
    x: a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,
    y: a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
    z: a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w,
  };
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** The 1 dp a reading is rounded to, so tiny physics jitter doesn't read as a change. */
const round1 = (v: number) => Math.round(v * 10) / 10 || 0;

/**
 * The chassis' tilt as the IMU's roll and pitch Stimuli (degrees): pitch
 * positive with the nose (X) up, roll positive with the right side down. Up
 * in the sensor's frame is what its accelerometer feels.
 */
export function tiltOfRotation(rotation: Quaternion): { roll: number; pitch: number } {
  const up = rotate(conjugate(rotation), { x: 0, y: 1, z: 0 });
  const ax = -up.z;
  const ay = -up.x;
  const az = up.y;
  return {
    roll: round1(Math.atan2(ay, az) * DEG),
    pitch: round1(Math.asin(clamp(ax, -1, 1)) * DEG),
  };
}

/**
 * The turning rate about each sensor axis (°/s) between two rotations `dt`
 * seconds apart: the body-frame angular velocity, as the gyroscope reads it
 * (right-handed: rateZ positive turning left, seen from above).
 */
export function ratesBetween(
  before: Quaternion,
  after: Quaternion,
  dt: number,
): { rateX: number; rateY: number; rateZ: number } {
  let d = multiply(conjugate(before), after);
  if (d.w < 0) d = { x: -d.x, y: -d.y, z: -d.z, w: -d.w };
  const s = Math.sqrt(d.x * d.x + d.y * d.y + d.z * d.z);
  const angle = 2 * Math.atan2(s, d.w);
  const k = s > 1e-12 ? angle / s / Math.max(dt, 1e-9) : 2 / Math.max(dt, 1e-9);
  const w = { x: d.x * k, y: d.y * k, z: d.z * k };
  const rate = (v: number) => round1(clamp(v * DEG, -500, 500));
  return { rateX: rate(-w.z), rateY: rate(-w.x), rateZ: rate(w.y) };
}

/**
 * What a flat accelerometer on the chassis reads at rest (g, #282: the
 * ADXL335): the reaction to gravity, straight up, in its axes. Level, (0, 0, 1).
 */
export function gravityOfRotation(rotation: Quaternion): {
  accelX: number;
  accelY: number;
  accelZ: number;
} {
  const up = rotate(conjugate(rotation), { x: 0, y: 1, z: 0 });
  const g = (v: number) => Math.round(v * 100) / 100 || 0;
  return { accelX: g(-up.z), accelY: g(-up.x), accelZ: g(up.y) };
}

/**
 * What a distance sensor reading in cm measures (#282: the TF-Luna, the
 * JSN-SR04T): a ray straight ahead from the plate's front, out to `range.max`;
 * nothing in range reads past it, as on the Bench.
 */
export function rangeCmDistance(
  world: ArenaPhysicsWorld,
  pose: BodyPose,
  range: { readonly min: number; readonly max: number },
): number {
  const at = rotate(pose.rotation, TOF_MOUNT);
  const origin = {
    x: pose.position.x + at.x,
    y: pose.position.y + at.y,
    z: pose.position.z + at.z,
  };
  const direction = rotate(pose.rotation, { x: 0, y: 0, z: -1 });
  const reach = range.max / 100;
  const hit = world.castRay(origin, direction, reach);
  if (!hit || hit.distance > reach) return range.max * 2;
  return clamp(Math.round(hit.distance * 1000) / 10, range.min, range.max);
}

/** The compass's heading Stimulus (0–359°, clockwise from north = −z) for a pose's heading. */
export function compassHeading(heading: number): number {
  return Math.round(((-heading % 360) + 360) % 360) % 360;
}

/** What the time-of-flight sensor measures (mm): a ray straight ahead from the plate's front. */
export function tofDistance(world: ArenaPhysicsWorld, pose: BodyPose): number {
  const at = rotate(pose.rotation, TOF_MOUNT);
  const origin = {
    x: pose.position.x + at.x,
    y: pose.position.y + at.y,
    z: pose.position.z + at.z,
  };
  const direction = rotate(pose.rotation, { x: 0, y: 0, z: -1 });
  const hit = world.castRay(origin, direction, TOF_REACH);
  if (!hit || hit.distance > TOF_REACH) return TOF_NOTHING;
  return Math.max(TOF_MIN, Math.round(hit.distance * 1000));
}

/** The Stimuli a mounted motion sensor's kind sets. */
export function motionSensorStimuli(sensor: Pick<MountedMotionSensor, 'kind'>): string[] {
  switch (sensor.kind) {
    case 'imu':
      return ['roll', 'pitch', 'rateX', 'rateY', 'rateZ'];
    case 'compass':
      return ['heading'];
    case 'tof':
      return ['distance'];
    // #282
    case 'imuCompass':
      return ['roll', 'pitch', 'rateX', 'rateY', 'rateZ', 'heading'];
    case 'gravity':
      return ['accelX', 'accelY', 'accelZ'];
    case 'rangeCm':
      return ['distance'];
  }
}

/**
 * A mounted sensor's Stimulus values now, from its chassis's pose (and, for
 * the IMU's rates, its rotation `dt` seconds earlier).
 */
export function readMotionSensor(
  world: ArenaPhysicsWorld,
  sensor: Pick<MountedMotionSensor, 'kind' | 'range'>,
  pose: BodyPose,
  before: Quaternion,
  dt: number,
): Record<string, number> {
  switch (sensor.kind) {
    case 'imu':
      return { ...tiltOfRotation(pose.rotation), ...ratesBetween(before, pose.rotation, dt) };
    case 'compass':
      return { heading: compassHeading(pose.heading) };
    case 'tof':
      return { distance: tofDistance(world, pose) };
    // #282
    case 'imuCompass':
      return {
        ...tiltOfRotation(pose.rotation),
        ...ratesBetween(before, pose.rotation, dt),
        heading: compassHeading(pose.heading),
      };
    case 'gravity':
      return gravityOfRotation(pose.rotation);
    case 'rangeCm':
      return { distance: rangeCmDistance(world, pose, sensor.range ?? { min: 2, max: 800 }) };
  }
}
