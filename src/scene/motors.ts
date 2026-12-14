import type { Object3D } from 'three/webgpu';
import { REDUCED_MOTION_TURNS } from './actuators';

/**
 * How the motors from #243 move on the Bench (ADR-0095). A stepper's pointer
 * (the `shaft` group) is drawn at the rotor's angle from the Run, so each
 * step shows; when the coils are energised in the wrong order it shakes in
 * place (`jittering`), except with reduced motion, where the Inspector's
 * state says so instead. A continuous servo's horn and the N20's shaft turn at
 * their real speed (slow enough to see), no faster than a slow crawl with
 * reduced motion.
 */

/** Geometry kinds whose `shaft` is set to the rotor's reported angle. */
export const STEPPER_KINDS: ReadonlySet<string> = new Set(['stepper28byj48', 'nema17', 'x27Gauge']);
/** Geometry kinds whose `shaft` turns at the reported rpm. */
export const SPINNING_KINDS: ReadonlySet<string> = new Set([
  'continuousServo',
  'n20Motor',
  // The #288 motors: a brushless motor's bell, a PC fan's impeller, a pump's rotor.
  'brushlessMotor',
  'pcFan',
  'peristalticPump',
]);

/** Geometry kinds whose `rod` slides out by the reported `position` (mm, #288). */
export const ROD_KINDS: ReadonlySet<string> = new Set(['linearActuator']);
/** Geometry kinds whose `plunger` moves by its `travel` while the coil is `energised` (#288). */
export const PLUNGER_KINDS: ReadonlySet<string> = new Set(['solenoidValve', 'solenoidLock']);

/** How far (degrees) and how fast (Hz) a jittering rotor shakes. */
export const JITTER_DEGREES = 4;
export const JITTER_HZ = 12;

type State = Readonly<Record<string, number | boolean | string>> | undefined;

/**
 * Points a stepper's `shaft` at its angle (degrees, anticlockwise from +x
 * seen from above), shaking it a little while it jitters. True if it moved.
 */
export function applyStepper(object: Object3D, state: State, clock: number, motion: boolean) {
  const shaft = object.getObjectByName('shaft');
  if (!shaft) return false;
  let angle = Number(state?.angle ?? 0);
  if (motion && state?.jittering === true)
    angle += JITTER_DEGREES * Math.sin(clock * 2 * Math.PI * JITTER_HZ);
  const radians = (angle * Math.PI) / 180;
  if (Math.abs(shaft.rotation.y - radians) < 1e-5) return false;
  shaft.rotation.y = radians;
  return true;
}

/**
 * Turns a `shaft` by `dt` seconds at the reported rpm (+ anticlockwise seen
 * from above), capped with reduced motion. True if it moved.
 */
export function applySpin(object: Object3D, state: State, dt: number, motion: boolean) {
  const shaft = object.getObjectByName('shaft');
  if (!shaft) return false;
  const rpm = Number(state?.rpm ?? 0);
  if (!(Math.abs(rpm) > 0.5)) return false;
  let turns = rpm / 60;
  if (!motion) turns = Math.sign(turns) * Math.min(Math.abs(turns), REDUCED_MOTION_TURNS);
  shaft.rotation.y = (shaft.rotation.y + 2 * Math.PI * turns * dt) % (2 * Math.PI);
  return true;
}

/** The angle a motor's shaft is drawn at, in degrees (test hook). */
export function shaftAngle(object: Object3D): number | undefined {
  const shaft = object.getObjectByName('shaft');
  return shaft ? (shaft.rotation.y * 180) / Math.PI : undefined;
}

/**
 * Slides a linear actuator's `rod` out to the reported `position` (mm) from
 * where the model put it fully in (`userData.baseX`). True if it moved.
 */
export function applyRod(object: Object3D, state: State): boolean {
  const rod = object.getObjectByName('rod');
  if (!rod) return false;
  const base = Number(rod.userData.baseX ?? 0);
  const x = base + Number(state?.position ?? 0);
  if (Math.abs(rod.position.x - x) < 1e-4) return false;
  rod.position.x = x;
  return true;
}

/**
 * Moves a solenoid's `plunger` by its `userData.travel` (mm) while the coil
 * is `energised`, and back when it lets go. True if it moved.
 */
export function applyPlunger(object: Object3D, state: State): boolean {
  const plunger = object.getObjectByName('plunger');
  if (!plunger) return false;
  const rest = (plunger.userData.rest ??= plunger.position.clone()) as {
    x: number;
    y: number;
    z: number;
  };
  const travel = (plunger.userData.travel ?? { x: 0, y: 0, z: 0 }) as {
    x: number;
    y: number;
    z: number;
  };
  const on = state?.energised === true ? 1 : 0;
  const x = rest.x + travel.x * on;
  const y = rest.y + travel.y * on;
  const z = rest.z + travel.z * on;
  if (
    Math.abs(plunger.position.x - x) +
      Math.abs(plunger.position.y - y) +
      Math.abs(plunger.position.z - z) <
    1e-6
  )
    return false;
  plunger.position.set(x, y, z);
  return true;
}
