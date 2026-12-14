import {
  headDirection,
  motorPrimitive,
  rpm,
  wheelSpeed,
  type RobotMotorModel,
  type RobotSide,
} from '../../model';
import type { Sample } from '../../sim/transient';
import { formatNumber } from '../number-format';
import { m } from '../../paraglide/messages.js';

/** Below this many rpm a wheel counts as stopped. */
const STOPPED_RPM = 1;

/**
 * A Robot chassis' wheels and head during a Run (#206), in words so motion is
 * never the only cue. On the Bench a wheel turns at its motor's speed ÷ the
 * gear ratio; in an Arena Run the physics gives the speed (ADR-0066).
 */
export interface RobotState {
  /** Wheel speeds (rad/s, + forwards). */
  readonly wheels: Readonly<Record<RobotSide, number>>;
  /** The servo's angle (degrees, 90 straight ahead), when it reports one. */
  readonly head: number | undefined;
}

export function robotState(
  componentId: string,
  sample: Sample,
  motor?: RobotMotorModel,
): RobotState | undefined {
  const angle = sample.digital?.[componentId]?.angle;
  const head = typeof angle === 'number' ? angle : undefined;
  // In an Arena Run the physics reports each wheel's speed (#207).
  const pose = sample.robots?.[componentId];
  if (pose)
    return { wheels: { left: pose.wheels.left.speed, right: pose.wheels.right.speed }, head };
  const speed = (side: RobotSide) => {
    const emf = sample.elements[`${componentId}/${motorPrimitive(side, 'emf')}`]?.voltage;
    return emf === undefined ? undefined : wheelSpeed(emf, motor);
  };
  const left = speed('left');
  const right = speed('right');
  if (left === undefined || right === undefined) return undefined;
  return { wheels: { left, right }, head };
}

export function robotReadout(state: RobotState): { left: string; right: string; head?: string } {
  const wheel = (side: RobotSide) => {
    const revs = rpm(state.wheels[side]);
    if (Math.abs(revs) < STOPPED_RPM)
      return side === 'left' ? m['robot.readout.leftStopped']() : m['robot.readout.rightStopped']();
    const words = {
      rpm: formatNumber(Math.round(Math.abs(revs))),
      direction: revs > 0 ? m['robot.direction.forwards']() : m['robot.direction.backwards'](),
    };
    return side === 'left'
      ? m['robot.readout.leftWheel'](words)
      : m['robot.readout.rightWheel'](words);
  };
  let head: string | undefined;
  if (state.head !== undefined) {
    const turn = Math.round(headDirection(state.head));
    head =
      turn === 0
        ? m['robot.readout.headAhead']()
        : turn > 0
          ? m['robot.readout.headLeft']({ angle: String(turn) })
          : m['robot.readout.headRight']({ angle: String(-turn) });
  }
  return { left: wheel('left'), right: wheel('right'), ...(head !== undefined && { head }) };
}
