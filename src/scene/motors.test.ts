import { describe, expect, it } from 'vitest';
import { definitions } from '../model';
import { GeometryCache } from './geometry/cache';
import { componentTemplate } from './geometry/components';
import { JITTER_DEGREES, applySpin, applyStepper, shaftAngle } from './motors';
import { REDUCED_MOTION_TURNS } from './actuators';

/** The motors' models and how they move (#243, ADR-0095). */

const MOTORS = [
  'stepper-28byj48',
  'uln2003-driver',
  'nema17-stepper',
  'x27-gauge-stepper',
  'a4988-driver',
  'drv8825-driver',
  'tb6612fng-driver',
  'pca9685-driver',
  'n20-encoder-motor',
  'continuous-servo',
];

describe('motor models (#243)', () => {
  const cache = new GeometryCache();
  const build = (id: string) => componentTemplate(cache, definitions.requireComponent(id));

  it.each(MOTORS)('%s builds in code, with a mesh', (id) => {
    let meshes = 0;
    build(id).traverse((o) => {
      if ((o as { isMesh?: boolean }).isMesh) meshes += 1;
    });
    expect(meshes).toBeGreaterThan(3);
  });

  it('every motor that turns has a shaft, and the ULN2003 board a light per channel', () => {
    for (const id of [
      'stepper-28byj48',
      'nema17-stepper',
      'x27-gauge-stepper',
      'n20-encoder-motor',
      'continuous-servo',
    ])
      expect(build(id).getObjectByName('shaft'), id).toBeDefined();
    const board = build('uln2003-driver');
    for (const n of [1, 2, 3, 4]) expect(board.getObjectByName(`light:led${n}`)).toBeDefined();
  });

  it('a stepper points its shaft at the angle from the Run, shaking only while it jitters', () => {
    const motor = build('x27-gauge-stepper').clone();
    applyStepper(motor, { angle: 90 }, 0, true);
    expect(shaftAngle(motor)).toBeCloseTo(90, 5);
    applyStepper(motor, { angle: 90, jittering: true }, 1 / 48, true);
    expect(shaftAngle(motor)).toBeCloseTo(90 + JITTER_DEGREES, 5);
    // With reduced motion it holds still at its angle.
    applyStepper(motor, { angle: 90, jittering: true }, 1 / 48, false);
    expect(shaftAngle(motor)).toBeCloseTo(90, 5);
  });

  it('a continuous servo turns at its speed, and no faster than a crawl with reduced motion', () => {
    const servo = build('continuous-servo').clone();
    applySpin(servo, { rpm: 60 }, 0.1, true);
    expect(shaftAngle(servo)).toBeCloseTo(36, 5);
    const slow = build('continuous-servo').clone();
    applySpin(slow, { rpm: 60 }, 0.1, false);
    expect(shaftAngle(slow)).toBeCloseTo(360 * REDUCED_MOTION_TURNS * 0.1, 5);
  });
});
