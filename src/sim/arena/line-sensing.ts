import {
  REFLECTANCE,
  surfaceAt,
  type ArenaDescription,
  type ArenaVec3,
  type MountedLineChannel,
  type MountedLineSensor,
} from '../../model';
import { rotate } from './sensors';
import type { ArenaPhysicsWorld, BodyPose } from './types';

/**
 * Line sensors in an Arena Run (#236, ADR-0090): each channel of a sensor
 * mounted under a Robot chassis looks straight down (down in the chassis
 * frame, so a tilted chassis tilts it) by a ray cast, and what it hits sets
 * its Stimuli in place of the page's: a Floor marking or the bare floor gives
 * its reflectance (`surfaceAt`), an obstacle such as a ramp a middling one,
 * and nothing within reach (past the floor's edge) no reflection at all.
 */

/** How far down a line sensor's ray looks (m): past this nothing reflects back. */
export const LINE_SENSOR_REACH = 0.05;

/** A reflectance at or above this sends enough light back to trip a proximity-style module. */
const BRIGHT = 0.5;

const DOWN: ArenaVec3 = { x: 0, y: -1, z: 0 };

/**
 * Clamped to the Stimulus' range and rounded to `step`, so a chassis that
 * settles by a hair doesn't re-set the Stimulus (a solver breakpoint) every step.
 */
const clamp = (value: number, min: number, max: number, step = 0.1) =>
  Math.round(Math.min(max, Math.max(min, value)) / step) * step;

/** What one channel's ray finds: the surface's reflectance (0–1) and how far below it is (m). */
export interface LineReading {
  readonly reflectance: number;
  /** Null when nothing is within reach. */
  readonly gap: number | null;
}

/** Where a channel looks from, in the Arena, for a chassis posed so. */
export function channelOrigin(
  pose: Pick<BodyPose, 'position' | 'rotation'>,
  sensor: Pick<MountedLineSensor, 'height'>,
  channel: Pick<MountedLineChannel, 'x' | 'z'>,
): ArenaVec3 {
  const at = rotate(pose.rotation, { x: channel.x, y: sensor.height, z: channel.z });
  return { x: pose.position.x + at.x, y: pose.position.y + at.y, z: pose.position.z + at.z };
}

/** Casts one channel's ray and reads the surface under it. */
export function readChannel(
  world: ArenaPhysicsWorld,
  arena: ArenaDescription,
  pose: Pick<BodyPose, 'position' | 'rotation'>,
  sensor: Pick<MountedLineSensor, 'height'>,
  channel: Pick<MountedLineChannel, 'x' | 'z'>,
): LineReading {
  const origin = channelOrigin(pose, sensor, channel);
  const direction = rotate(pose.rotation, DOWN);
  const hit = world.castRay(origin, direction, LINE_SENSOR_REACH);
  if (!hit) return { reflectance: 0, gap: null };
  if (hit.obstacle !== 'floor') return { reflectance: REFLECTANCE.obstacle, gap: hit.distance };
  const point = {
    x: origin.x + direction.x * hit.distance,
    z: origin.z + direction.z * hit.distance,
  };
  return { reflectance: surfaceAt(arena, point).reflectance, gap: hit.distance };
}

/** The Stimulus values a reading gives a channel, by Stimulus id. */
export function channelStimuli(
  channel: MountedLineChannel,
  reading: LineReading,
): Record<string, number> {
  if (channel.reads === 'proximity') {
    // A module that reads "something close" (cm): a bright surface just under it, or nothing.
    const seen = reading.gap !== null && reading.reflectance >= BRIGHT;
    const value = seen ? clamp(reading.gap! * 100, channel.min, channel.max) : channel.max;
    return { [channel.stimulus]: value };
  }
  const values: Record<string, number> = {
    [channel.stimulus]: clamp(reading.reflectance * 100, channel.min, channel.max, 1),
  };
  if (channel.distance && channel.distanceRange) {
    const { min, max } = channel.distanceRange;
    values[channel.distance] =
      reading.gap === null ? max : clamp(reading.gap * 1000, min, max, 0.5);
  }
  return values;
}

/** Every Stimulus a line sensor's channels set, for `senses`. */
export function lineSensorStimuli(sensor: MountedLineSensor): string[] {
  return sensor.channels.flatMap((c) => (c.distance ? [c.stimulus, c.distance] : [c.stimulus]));
}
