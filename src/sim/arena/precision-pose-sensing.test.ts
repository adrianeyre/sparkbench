import { describe, expect, it } from 'vitest';
import { builtInDefinitions } from '../../model/definitions';
import { mountedMotionSensors } from '../../model';
import { motionSensorStimuli, readMotionSensor } from './motion-sensing';
import type { ArenaPhysicsWorld, BodyPose, Quaternion } from './types';

/**
 * The #282 IMUs, accelerometer and distance sensors on a Robot chassis
 * (ADR-0076, ADR-0108): they ride on it like #239's and read its pose and
 * ray casts through the same helpers (`motion-mount.ts`, `motion-sensing.ts`).
 */

const LEVEL: Quaternion = { x: 0, y: 0, z: 0, w: 1 };
const near = (actual: number, expected: number, within = 0.01) =>
  expect(Math.abs(actual - expected)).toBeLessThan(within);
const world = (hit: number | null) =>
  ({
    castRay: () => (hit === null ? null : { distance: hit }),
  }) as unknown as ArenaPhysicsWorld;
const pose = (rotation: Quaternion): BodyPose =>
  ({ position: { x: 0, y: 0, z: 0 }, rotation, heading: 0 }) as unknown as BodyPose;

describe('#282 sensors on a Robot chassis', () => {
  const circuit = {
    components: [
      { id: 'bot', definitionId: 'robot-chassis' },
      { id: 'imu', definitionId: 'mpu9250' },
      { id: 'fusion', definitionId: 'bno055' },
      { id: 'accel', definitionId: 'adxl335' },
      { id: 'sonar', definitionId: 'jsn-sr04t' },
      { id: 'lidar', definitionId: 'tf-luna' },
      { id: 'lux', definitionId: 'tsl2561' },
    ],
  };
  const mounted = mountedMotionSensors(circuit, builtInDefinitions);
  const of = (id: string) => mounted.find((m) => m.componentId === id)!;

  it('mounts the IMUs, the accelerometer and both distance sensors, and nothing else', () => {
    expect(mounted.map((m) => m.componentId)).toEqual(['imu', 'fusion', 'accel', 'sonar', 'lidar']);
    expect(of('imu').kind).toBe('imuCompass');
    expect(of('fusion').kind).toBe('imuCompass');
    expect(of('accel').kind).toBe('gravity');
    expect(of('sonar').range).toMatchObject({ min: 25 });
    expect(of('lidar').range).toMatchObject({ min: 20 });
  });

  it('the IMUs set tilt, rates and heading; the ADXL335 its three pulls', () => {
    expect(motionSensorStimuli(of('imu'))).toEqual([
      'roll',
      'pitch',
      'rateX',
      'rateY',
      'rateZ',
      'heading',
    ]);
    expect(motionSensorStimuli(of('accel'))).toEqual(['accelX', 'accelY', 'accelZ']);
  });

  it('a level chassis pulls 1 g along Z; tipped onto its side, along Y', () => {
    const level = readMotionSensor(world(null), of('accel'), pose(LEVEL), LEVEL, 0.001);
    near(level.accelX!, 0);
    near(level.accelY!, 0);
    near(level.accelZ!, 1);
    // 90° about the forward axis (−z).
    const s = Math.SQRT1_2;
    const tipped: Quaternion = { x: 0, y: 0, z: -s, w: s };
    const side = readMotionSensor(world(null), of('accel'), pose(tipped), tipped, 0.001);
    near(Math.abs(side.accelY!), 1);
    near(side.accelZ!, 0);
  });

  it('the lidar reads a wall 1.5 m ahead as 150 cm, and nothing as past its range', () => {
    near(readMotionSensor(world(1.5), of('lidar'), pose(LEVEL), LEVEL, 0.001).distance!, 150);
    const max = of('lidar').range!.max;
    expect(readMotionSensor(world(null), of('lidar'), pose(LEVEL), LEVEL, 0.001).distance).toBe(
      max * 2,
    );
  });
});
