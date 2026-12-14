import type { Component } from './circuit';
import { settingValue } from './definitions/params';
import {
  LINE_SENSOR_MOUNT,
  LINE_SENSOR_MOUNTS,
  type LineSensorMount,
} from './definitions/ir-light-sensors';
import type { DefinitionRegistry } from './definitions/types';

/**
 * Where each line sensor looks in an Arena Run (#236, ADR-0090): the line
 * sensors of a Circuit with a Robot chassis are mounted under its front, on
 * the mount their `mount` Setting names, and each channel looks straight down
 * from there. Plain data, posted to the solver worker with the Arena Run spec.
 */

/** One channel of a mounted line sensor, in the chassis frame (m): +x right, −z forward. */
export interface MountedLineChannel {
  readonly stimulus: string;
  readonly reads: 'proximity' | 'reflectance';
  /** With `reflectance`: the distance Stimulus (mm) set to the gap below. */
  readonly distance?: string;
  readonly x: number;
  readonly z: number;
  /** The Stimulus' range, so a reading stays within what a learner could set. */
  readonly min: number;
  readonly max: number;
  /** The distance Stimulus' range (mm). */
  readonly distanceRange?: { readonly min: number; readonly max: number };
}

export interface MountedLineSensor {
  readonly componentId: string;
  /** The Robot chassis it is mounted on. */
  readonly robot: string;
  /** How high (m) its faces are above the floor under a level chassis. */
  readonly height: number;
  readonly channels: readonly MountedLineChannel[];
}

const MM = 1e-3;

/** The mount point (m, chassis frame) of a mount Setting value. */
export function mountPoint(mount: string | undefined): { x: number; z: number } {
  const at: LineSensorMount = (LINE_SENSOR_MOUNTS as readonly string[]).includes(mount ?? '')
    ? (mount as LineSensorMount)
    : 'centre';
  return { x: LINE_SENSOR_MOUNT.across[at] * MM, z: LINE_SENSOR_MOUNT.z * MM };
}

/**
 * The Circuit's line sensors, each mounted on its first Robot chassis. None
 * when the Circuit has no chassis: then the Stimuli say what they see.
 */
export function mountedLineSensors(
  circuit: { readonly components: readonly Pick<Component, 'id' | 'definitionId' | 'settings'>[] },
  definitions: DefinitionRegistry,
): MountedLineSensor[] {
  const robot = circuit.components.find(
    (c) => definitions.component(c.definitionId)?.robot !== undefined,
  );
  if (!robot) return [];
  return circuit.components.flatMap((c) => {
    const definition = definitions.component(c.definitionId);
    const profile = definition?.lineSensor;
    if (!definition || !profile) return [];
    const mount = settingValue(definition, c.settings, 'mount');
    const at = mountPoint(typeof mount === 'string' ? mount : undefined);
    return [
      {
        componentId: c.id,
        robot: robot.id,
        height: LINE_SENSOR_MOUNT.height * MM,
        channels: profile.channels.map((channel) => {
          const schema = definition.stimuli?.[channel.stimulus];
          const range = schema?.type === 'number' ? schema : { min: 0, max: 100 };
          const gap = channel.distance ? definition.stimuli?.[channel.distance] : undefined;
          return {
            stimulus: channel.stimulus,
            reads: channel.reads,
            ...(channel.distance && { distance: channel.distance }),
            x: at.x + channel.across * MM,
            z: at.z,
            min: range.min,
            max: range.max,
            ...(gap?.type === 'number' && { distanceRange: { min: gap.min, max: gap.max } }),
          };
        }),
      },
    ];
  });
}

/**
 * The floor point under the middle of a chassis's line sensor mount, for a
 * robot at `position` facing `heading` degrees (0 faces −z, positive turns
 * left): what "stayed on the line" checks look at (ADR-0090).
 */
export function lineSensorPoint(pose: {
  readonly position: { readonly x: number; readonly z: number };
  readonly heading: number;
}): { x: number; z: number } {
  const ahead = -LINE_SENSOR_MOUNT.z * MM;
  const turn = (pose.heading * Math.PI) / 180;
  return {
    x: pose.position.x - Math.sin(turn) * ahead,
    z: pose.position.z - Math.cos(turn) * ahead,
  };
}
