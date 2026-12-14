import { describe, expect, it } from 'vitest';

import { readContent } from '../../scripts/content-files.ts';
import { parseItem } from '../../src/learning/content/schema';
import type { Template } from '../../src/learning/content/types';
import { colourValue } from '../../src/model/definitions/stimulus-colour';
import type { StimulusValue } from '../../src/model';
import { runCircuit } from '../../src/sim/testing/run-circuit';
import type { Sample } from '../../src/sim/transient';
import { resolve } from 'node:path';

/**
 * The #282 light, motion and distance sensor Templates: each sample
 * Program, in C and in Python, runs without a Fault and does what its words
 * say, visibly, on its LED.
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

type Change = readonly [part: string, stimulus: string, value: StimulusValue];

/** Runs to `first` s and checks the LED; makes the changes, runs `then` s more and checks again. */
function expectLed(
  id: string,
  led: string,
  first: [seconds: number, on: boolean],
  changes: readonly Change[],
  then: [seconds: number, on: boolean],
) {
  const run = runCircuit(template(id).circuit);
  expect(lit(run.until(first[0]), led)).toBe(first[1]);
  for (const [part, name, value] of changes) run.stimulus(part, name, value);
  expect(lit(run.until(first[0] + then[0]), led)).toBe(then[1]);
  expect(run.faults()).toEqual([]);
}

const T = 120_000;

describe('#282 sensor Templates', () => {
  it.each(['tsl2561-night-light', 'pico-tsl2561-night-light'])(
    '%s lights its night light in the dark',
    (id) => expectLed(id, 'night', [1, false], [['lux', 'light', 10]], [1, true]),
    T,
  );

  it.each(['veml7700-reading-light', 'pico-veml7700-light'])(
    '%s lights its LED over 500 lx',
    (id) => expectLed(id, 'bright', [1, false], [['lux', 'light', 2000]], [1, true]),
    T,
  );

  it(
    'guva-s12sd-uv-index warns at UV index 6 and above',
    () =>
      expectLed(
        'guva-s12sd-uv-index',
        'suncream',
        [0.6, false],
        [['uv', 'uvIndex', 8]],
        [0.6, true],
      ),
    T,
  );

  it.each(['as7341-colour-spectrum', 'pico-as7341-spectrum'])(
    '%s lights its LED for red, not blue',
    (id) =>
      expectLed(
        id,
        'red',
        [1.5, false],
        [['spectral', 'colour', colourValue(255, 0, 0, 1)]],
        [1.5, true],
      ),
    T,
  );

  it.each(['mpu9250-north-finder', 'pico-mpu9250-compass'])(
    '%s lights its LED facing north',
    (id) => expectLed(id, 'north', [1, true], [['imu', 'heading', 90]], [1, false]),
    T,
  );

  it.each(['bno055-orientation', 'pico-bno055-orientation'])(
    '%s lights its LED while level',
    (id) => expectLed(id, 'level', [2.5, true], [['orientation', 'roll', 20]], [1, false]),
    T,
  );

  it(
    'adxl335-tip-alarm lights when it is on its side',
    () =>
      expectLed(
        'adxl335-tip-alarm',
        'tipped',
        [0.6, false],
        [
          ['accel', 'accelX', 1],
          ['accel', 'accelZ', 0],
        ],
        [0.6, true],
      ),
    T,
  );

  it.each(['paj7620-gesture-switch', 'pico-paj7620-gestures'])(
    '%s switches on with a swipe up',
    (id) => expectLed(id, 'lamp', [0.8, false], [['gesture', 'swipeUp', true]], [0.6, true]),
    T,
  );

  it(
    'jsn-sr04t-tank-level lights when the water is within 50 cm',
    () =>
      expectLed(
        'jsn-sr04t-tank-level',
        'full',
        [0.8, false],
        [['tank', 'distance', 30]],
        [0.8, true],
      ),
    T,
  );

  it.each(['tf-luna-lidar-stop', 'pico-tf-luna-uart'])(
    '%s says stop closer than 30 cm',
    (id) => expectLed(id, 'stop', [0.6, false], [['lidar', 'distance', 20]], [0.6, true]),
    T,
  );

  it(
    'speed-sensor-tachometer lights over 300 rpm',
    () =>
      expectLed(
        'speed-sensor-tachometer',
        'fast',
        [1.2, false],
        [['speed', 'wheelSpeed', 450]],
        [1.2, true],
      ),
    T,
  );

  it.each(['ina226-power-meter', 'pico-ina226-power-meter'])(
    '%s sees the white LED’s current and warns',
    (id) => {
      const run = runCircuit(template(id).circuit);
      expect(lit(run.until(1), 'warn')).toBe(true);
      expect(run.faults()).toEqual([]);
    },
    T,
  );
});
