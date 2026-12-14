import { describe, expect, it } from 'vitest';

import { readContent } from '../../scripts/content-files.ts';
import { parseItem } from '../../src/learning/content/schema';
import type { Template } from '../../src/learning/content/types';
import { runCircuit } from '../../src/sim/testing/run-circuit';
import type { Sample } from '../../src/sim/transient';
import { resolve } from 'node:path';

/**
 * The motion and position sensor Templates (#239): each sample Program, in C
 * and in Python, runs and does what its words say, visibly, on its LEDs.
 */

const ROOT = resolve(import.meta.dirname, '../..');
const folders = readContent(ROOT).filter((f) => f.kind === 'templates');

function template(id: string): Template {
  const parsed = parseItem('templates', folders.find((f) => f.id === id)?.json);
  if (!parsed.ok) throw new Error(`${id}: ${parsed.errors.join('; ')}`);
  return parsed.value;
}

const lit = (samples: readonly Sample[], led: string) =>
  Math.abs(samples.at(-1)!.elements[`${led}/d`]?.current ?? 0) > 0.002;

describe('motion and position sensor Templates (#239)', () => {
  it.each(['mpu6050-tilt-lights', 'pico-mpu6050-tilt'])(
    '%s lights the LED on the side it tips towards',
    (id) => {
      const run = runCircuit(template(id).circuit);
      let s = run.until(1);
      expect([lit(s, 'left'), lit(s, 'right')]).toEqual([false, false]);
      run.stimulus('imu', 'roll', 30);
      s = run.until(1.6);
      expect([lit(s, 'left'), lit(s, 'right')]).toEqual([false, true]);
      run.stimulus('imu', 'roll', -30);
      s = run.until(2.2);
      expect([lit(s, 'left'), lit(s, 'right')]).toEqual([true, false]);
      expect(run.faults()).toEqual([]);
    },
    60_000,
  );

  it('adxl345-level-light lights only while level', () => {
    const run = runCircuit(template('adxl345-level-light').circuit);
    expect(lit(run.until(0.8), 'led')).toBe(true);
    run.stimulus('accel', 'pitch', 20);
    expect(lit(run.until(1.4), 'led')).toBe(false);
    expect(run.faults()).toEqual([]);
  });

  it('pico-adxl345-tap toggles its LED on each tap', () => {
    const run = runCircuit(template('pico-adxl345-tap').circuit);
    expect(lit(run.until(0.6), 'led')).toBe(false);
    run.stimulus('accel', 'tap', true);
    run.until(0.65);
    run.stimulus('accel', 'tap', false);
    expect(lit(run.until(1), 'led')).toBe(true);
    run.stimulus('accel', 'tap', true);
    run.until(1.05);
    run.stimulus('accel', 'tap', false);
    expect(lit(run.until(1.4), 'led')).toBe(false);
    expect(run.faults()).toEqual([]);
  });

  it.each(['qmc5883l-north-finder', 'pico-qmc5883l-compass'])(
    '%s lights its LED facing north',
    (id) => {
      const run = runCircuit(template(id).circuit);
      expect(lit(run.until(0.8), 'led')).toBe(true);
      run.stimulus('compass', 'heading', 90);
      expect(lit(run.until(1.6), 'led')).toBe(false);
      run.stimulus('compass', 'heading', 350);
      expect(lit(run.until(2.4), 'led')).toBe(true);
      expect(run.faults()).toEqual([]);
    },
    60_000,
  );

  it.each(['vl53l0x-laser-ruler', 'pico-vl53l0x-ruler'])(
    '%s lights its LED closer than 20 cm',
    (id) => {
      const run = runCircuit(template(id).circuit);
      expect(lit(run.until(0.8), 'led')).toBe(false);
      run.stimulus('tof', 'distance', 150);
      expect(lit(run.until(1.4), 'led')).toBe(true);
      expect(run.faults()).toEqual([]);
    },
    60_000,
  );

  it.each(['gp2y0a21-distance', 'pico-gp2y0a21-distance'])(
    '%s lights its LED closer than about 20 cm',
    (id) => {
      const run = runCircuit(template(id).circuit);
      expect(lit(run.until(0.6), 'led')).toBe(false);
      run.stimulus('ir', 'distance', 15);
      expect(lit(run.until(1.2), 'led')).toBe(true);
      expect(run.faults()).toEqual([]);
    },
    60_000,
  );

  it.each(['rcwl0516-radar-light', 'pico-rcwl0516-radar'])(
    '%s lights while it sees movement and for 2 s after',
    (id) => {
      const run = runCircuit(template(id).circuit);
      expect(lit(run.until(0.5), 'led')).toBe(false);
      run.stimulus('radar', 'motion', true);
      expect(lit(run.until(0.8), 'led')).toBe(true);
      run.stimulus('radar', 'motion', false);
      expect(lit(run.until(2.3), 'led')).toBe(true);
      expect(lit(run.until(3.2), 'led')).toBe(false);
      expect(run.faults()).toEqual([]);
    },
    60_000,
  );

  it.each(['sw420-shake-alarm', 'pico-sw420-shake'])(
    '%s lights its LED after a shake',
    (id) => {
      const run = runCircuit(template(id).circuit);
      expect(lit(run.until(0.5), 'led')).toBe(false);
      run.stimulus('shake', 'shake', 100);
      expect(lit(run.until(0.8), 'led')).toBe(true);
      expect(run.faults()).toEqual([]);
    },
    60_000,
  );
});
