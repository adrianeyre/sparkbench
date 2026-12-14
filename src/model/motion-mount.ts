import type { Component } from './circuit';
import { MOTION_SENSOR_KINDS } from './definitions/motion-sensors';
import { PRECISION_MOTION_KINDS } from './definitions/precision-sensors';
import { ROBOT_CHASSIS } from './definitions/robot';
import type { DefinitionRegistry } from './definitions/types';

/**
 * The motion sensors riding on a Robot chassis in an Arena Run (#239,
 * ADR-0076): an IMU (MPU6050, ADXL345) reads the chassis' tilt and turning,
 * the compass its heading, and the VL53L0X a ray cast straight ahead from
 * the front of its plate. Plain data, posted to the solver worker with the
 * Arena Run spec, as the mounted line sensors are (ADR-0090).
 *
 * #282 adds the MPU9250 and BNO055 (an IMU with a compass), the ADXL335
 * (gravity on each axis, in g) and the TF-Luna and JSN-SR04T (a distance in
 * cm, out to the reach their Stimulus allows).
 *
 * Each module is taken to lie flat on the plate with its X arrow pointing
 * forward, as a learner would mount it.
 */

export type MotionSensorKind = 'imu' | 'compass' | 'tof' | 'imuCompass' | 'gravity' | 'rangeCm';

export interface MountedMotionSensor {
  readonly componentId: string;
  /** The Robot chassis it rides on. */
  readonly robot: string;
  readonly kind: MotionSensorKind;
  /** #282: a `rangeCm` sensor's least and most reading (cm), from its distance Stimulus. */
  readonly range?: { readonly min: number; readonly max: number };
}

const MM = 1e-3;

/**
 * Where the time-of-flight sensor looks from (m, chassis frame: +x right,
 * +y up, −z forward): the middle of the plate's front edge, its window a
 * little above the plate.
 */
export const TOF_MOUNT = {
  x: 0,
  y: (ROBOT_CHASSIS.plate.underside + ROBOT_CHASSIS.plate.thickness + 6) * MM,
  z: -(ROBOT_CHASSIS.plate.length / 2 + 2) * MM,
} as const;

/**
 * The Circuit's IMUs, compasses and time-of-flight sensors, each mounted on
 * its first Robot chassis. None when the Circuit has no chassis: then their
 * Stimuli say what they read.
 */
export function mountedMotionSensors(
  circuit: { readonly components: readonly Pick<Component, 'id' | 'definitionId'>[] },
  definitions: DefinitionRegistry,
): MountedMotionSensor[] {
  const robot = circuit.components.find(
    (c) => definitions.component(c.definitionId)?.robot !== undefined,
  );
  if (!robot) return [];
  return circuit.components.flatMap((c) => {
    const kind: MotionSensorKind | undefined =
      MOTION_SENSOR_KINDS[c.definitionId] ?? PRECISION_MOTION_KINDS[c.definitionId];
    const definition = definitions.component(c.definitionId);
    if (!kind || !definition) return [];
    const distance = definition.stimuli?.distance;
    const range =
      kind === 'rangeCm' && distance?.type === 'number'
        ? { min: distance.min, max: distance.max }
        : undefined;
    return [{ componentId: c.id, robot: robot.id, kind, ...(range && { range }) }];
  });
}
