import type { Object3D } from 'three/webgpu';
import {
  ROBOT_CHASSIS,
  ROBOT_SIDES,
  headDirection,
  motorPrimitive,
  motorSpeed,
  wheelSpeed,
  type RobotMotorModel,
  type RobotSide,
} from '../model';
import { RELAY_PULLED_IN } from './geometry/actuators';

/**
 * How the DC motor and relay move on the Bench (#74, #76). The rotor is drawn
 * turning at a fixed fraction of the motor's real speed (thousands of rpm
 * would only flicker), so it still speeds up and slows down in proportion to
 * the model. With reduced motion it turns no faster than a slow crawl, and
 * the direction arrow, which never moves, says which way it is going.
 */
export const ROTOR_VISUAL_SCALE = 1 / 15;
/** Fastest the rotor is drawn turning with reduced motion (turns per second). */
export const REDUCED_MOTION_TURNS = 0.25;
/** Below this speed (rad/s) the motor counts as stopped: no arrow. */
export const MOTOR_STOPPED = 2;

export type MotorDirection = 'clockwise' | 'anticlockwise' | null;

/** Turns per second the rotor is drawn at for a speed in rad/s (+ is clockwise from the shaft end). */
export function rotorTurnsPerSecond(speed: number, reducedMotion: boolean): number {
  if (Math.abs(speed) < MOTOR_STOPPED) return 0;
  const turns = (speed / (2 * Math.PI)) * ROTOR_VISUAL_SCALE;
  if (!reducedMotion) return turns;
  return Math.sign(turns) * Math.min(Math.abs(turns), REDUCED_MOTION_TURNS);
}

export function motorDirection(speed: number): MotorDirection {
  if (Math.abs(speed) < MOTOR_STOPPED) return null;
  return speed > 0 ? 'clockwise' : 'anticlockwise';
}

/** The motor's speed (rad/s) from live values: its back-EMF capacitor's voltage. */
export function motorSpeedFrom(
  elements: Readonly<Record<string, { readonly voltage: number }>> | undefined,
  componentId: string,
): number {
  return motorSpeed(elements?.[`${componentId}/emf`]?.voltage ?? 0);
}

/**
 * Turns the rotor by `dt` seconds at `turnsPerSecond` and points the arrow.
 * Clockwise seen from the shaft end (+z) is a negative rotation about z.
 * Returns true if anything changed.
 */
export function applyMotor(
  object: Object3D,
  turnsPerSecond: number,
  direction: MotorDirection,
  dt: number,
): boolean {
  let changed = false;
  const rotor = object.getObjectByName('motor-rotor');
  if (rotor && turnsPerSecond !== 0) {
    rotor.rotation.z = (rotor.rotation.z - 2 * Math.PI * turnsPerSecond * dt) % (2 * Math.PI);
    rotor.userData.turnsPerSecond = turnsPerSecond;
    changed = true;
  } else if (rotor && rotor.userData.turnsPerSecond !== 0) {
    rotor.userData.turnsPerSecond = 0;
  }
  const arrow = object.getObjectByName('motor-direction');
  if (arrow) {
    const visible = direction !== null;
    const flip = direction === 'anticlockwise' ? -1 : 1;
    if (arrow.visible !== visible || arrow.scale.x !== flip) {
      arrow.visible = visible;
      arrow.scale.x = flip;
      changed = true;
    }
  }
  return changed;
}

/** Tilts the relay's armature in (energised) or out. Returns true if it moved. */
export function applyRelay(object: Object3D, energised: boolean): boolean {
  const armature = object.getObjectByName('relay-armature');
  const angle = energised ? RELAY_PULLED_IN : 0;
  if (!armature || armature.rotation.z === angle) return false;
  armature.rotation.z = angle;
  return true;
}

/** Fastest a Robot chassis wheel is drawn turning with reduced motion (turns per second). */
export const REDUCED_MOTION_WHEEL_TURNS = 0.25;

/** A Robot chassis wheel's speed (rad/s, + rolls forward) from live values: its motor's back-EMF ÷ the gear ratio. */
export function robotWheelSpeedFrom(
  elements: Readonly<Record<string, { readonly voltage: number }>> | undefined,
  componentId: string,
  side: RobotSide,
  motor?: RobotMotorModel,
): number {
  return wheelSpeed(
    elements?.[`${componentId}/${motorPrimitive(side, 'emf')}`]?.voltage ?? 0,
    motor,
  );
}

/** Turns per second a Robot chassis wheel is drawn at: its real speed, slowed with reduced motion. */
export function wheelTurnsPerSecond(speed: number, reducedMotion: boolean): number {
  if (Math.abs(speed * ROBOT_CHASSIS.gearRatio) < MOTOR_STOPPED) return 0;
  const turns = speed / (2 * Math.PI);
  if (!reducedMotion) return turns;
  return Math.sign(turns) * Math.min(Math.abs(turns), REDUCED_MOTION_WHEEL_TURNS);
}

/**
 * Turns a Robot chassis's wheels by `dt` seconds at their speeds (turns per
 * second, + rolls forward) and points its head for a servo angle (degrees).
 * Returns true if anything changed.
 */
export function applyRobot(
  object: Object3D,
  turns: Readonly<Record<RobotSide, number>>,
  servoAngle: number,
  dt: number,
): boolean {
  let changed = false;
  for (const side of ROBOT_SIDES) {
    const wheel = object.getObjectByName(`robot-wheel-${side}`);
    if (!wheel) continue;
    const t = turns[side];
    if (t !== 0) {
      // Rolling forward (−z) is a negative turn about x.
      wheel.rotation.x = (wheel.rotation.x - 2 * Math.PI * t * dt) % (2 * Math.PI);
      changed = true;
    }
    if (wheel.userData.turnsPerSecond !== t) {
      wheel.userData.turnsPerSecond = t;
      changed = true;
    }
  }
  const head = object.getObjectByName('robot-head');
  const angle = (headDirection(servoAngle) * Math.PI) / 180;
  if (head && Math.abs(head.rotation.y - angle) > 1e-4) {
    head.rotation.y = angle;
    changed = true;
  }
  return changed;
}
