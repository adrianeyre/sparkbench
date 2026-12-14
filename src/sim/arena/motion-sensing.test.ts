import { beforeAll, describe, expect, it } from 'vitest';
import {
  TOF_MOUNT,
  compassModule,
  microcontroller,
  mountedMotionSensors,
  robotChassis,
  vl53l0xModule,
  type ArenaDescription,
} from '../../model';
import { builtInDefinitions } from '../../model/definitions';
import type { DigitalMessage } from '../digital';
import { Run } from '../run';
import { partsNetlist, type Part } from '../testing/parts';
import { loadArenaPhysics } from './loader';
import { compassHeading, ratesBetween, tiltOfRotation } from './motion-sensing';
import type { ArenaWorldFactory, Quaternion } from './types';

/**
 * Motion sensors on a Robot chassis in an Arena Run (#239, ADR-0076): an IMU
 * reads the chassis' tilt and turning, the compass its heading, and the
 * VL53L0X a ray cast ahead, in place of their Stimuli. Real Rapier, in Node.
 */
let createWorld: ArenaWorldFactory;
beforeAll(async () => {
  createWorld = await loadArenaPhysics();
});

/** A rotation of `degrees` about a unit axis. */
function about(axis: { x: number; y: number; z: number }, degrees: number): Quaternion {
  const half = (degrees * Math.PI) / 360;
  const s = Math.sin(half);
  return { x: axis.x * s, y: axis.y * s, z: axis.z * s, w: Math.cos(half) };
}
const LEVEL: Quaternion = { x: 0, y: 0, z: 0, w: 1 };

describe('what a motion sensor on a chassis reads (#239)', () => {
  it('lists only the IMUs, compasses and ToF sensors on a Circuit with a chassis', () => {
    const parts = ['mpu6050-module', 'adxl345-module', 'compass-module', 'vl53l0x-module'];
    const components = parts.map((definitionId, i) => ({ id: `S${i}`, definitionId }));
    expect(mountedMotionSensors({ components }, builtInDefinitions)).toEqual([]);
    const robot = { id: 'robot', definitionId: 'robot-chassis' };
    const mounted = mountedMotionSensors(
      { components: [robot, ...components, { id: 'G', definitionId: 'gp2y0a21' }] },
      builtInDefinitions,
    );
    expect(mounted.map((m) => [m.componentId, m.kind, m.robot])).toEqual([
      ['S0', 'imu', 'robot'],
      ['S1', 'imu', 'robot'],
      ['S2', 'compass', 'robot'],
      ['S3', 'tof', 'robot'],
    ]);
  });

  it('nose up is positive pitch, right side down positive roll', () => {
    expect(tiltOfRotation(LEVEL)).toEqual({ roll: 0, pitch: 0 });
    // Turning about +x (right) lifts the nose (−z).
    expect(tiltOfRotation(about({ x: 1, y: 0, z: 0 }, 20)).pitch).toBeCloseTo(20, 1);
    // Turning about −z (forward) by a positive angle drops the right side.
    const rolled = tiltOfRotation(about({ x: 0, y: 0, z: -1 }, 15));
    expect(rolled.roll).toBeCloseTo(15, 1);
    expect(rolled.pitch).toBeCloseTo(0, 1);
  });

  it('turning left reads a positive Z rate; level and still reads none', () => {
    const turned = about({ x: 0, y: 1, z: 0 }, 0.09);
    const rates = ratesBetween(LEVEL, turned, 1e-3);
    expect(rates.rateZ).toBeCloseTo(90, 0);
    expect(Math.abs(rates.rateX) + Math.abs(rates.rateY)).toBeLessThan(0.2);
    expect(ratesBetween(turned, turned, 1e-3)).toEqual({ rateX: 0, rateY: 0, rateZ: 0 });
  });

  it('the compass reads clockwise from north (−z)', () => {
    expect(compassHeading(0)).toBe(0);
    expect(compassHeading(90)).toBe(270);
    expect(compassHeading(-90)).toBe(90);
    expect(compassHeading(180)).toBe(180);
  });
});

const serialText = (messages: readonly DigitalMessage[]) =>
  messages.map((m) => (m.type === 'serial' ? m.text : '')).join('');

describe('in an Arena Run (#239)', () => {
  /** The chassis with its motors, servo, sonar and bump switches all grounded. */
  const chassis: Part = {
    id: 'robot',
    definition: robotChassis,
    pins: Object.fromEntries(robotChassis.pins.map((p) => [p.id, '0'])),
  };
  const PROGRAM = `#include <Adafruit_VL53L0X.h>
#include <QMC5883LCompass.h>
Adafruit_VL53L0X lox = Adafruit_VL53L0X();
QMC5883LCompass compass;
void setup() {
  Serial.begin(115200);
  lox.begin();
  compass.init();
}
void loop() {
  compass.read();
  int a = compass.getAzimuth();
  if (a < 0) a += 360;
  Serial.print(lox.readRange());
  Serial.print(" ");
  Serial.println(a);
  delay(50);
}
`;

  it('facing west with a wall 40 cm ahead, the ToF sensor and compass read the world', () => {
    // Heading 90 faces −x (west); the wall's near face 0.4 m from the ToF window.
    const window = -TOF_MOUNT.z;
    const arena: ArenaDescription = {
      floor: { grip: 'wood', size: { x: 4, z: 4 } },
      obstacles: [
        {
          id: 'wall',
          kind: 'box',
          position: { x: -(window + 0.4 + 0.05), y: 0, z: 0 },
          size: { x: 0.1, y: 0.3, z: 2 },
          rotation: 0,
        },
      ],
      start: { x: 0, z: 0, heading: 90 },
    };
    const board: Part = {
      id: 'M',
      definition: microcontroller,
      pins: { GND: '0', GND2: '0', '5V': '5v', A4: 'sda', A5: 'scl' },
      program: PROGRAM,
    };
    const bus = { vcc: '5v', gnd: '0', scl: 'scl', sda: 'sda' };
    const parts: Part[] = [
      board,
      chassis,
      // The page's Stimuli say 50 cm and north: the Arena replaces them.
      {
        id: 'T',
        definition: vl53l0xModule,
        pins: { ...bus, vin: '5v' },
        stimuli: { distance: 500 },
      },
      { id: 'C', definition: compassModule, pins: bus, stimuli: { heading: 0 } },
    ];
    const run = new Run(partsNetlist(parts), {
      arena: {
        spec: {
          arena,
          robots: [{ componentId: 'robot', mass: 600 }],
          motionSensors: mountedMotionSensors(
            {
              components: [
                { id: 'robot', definitionId: 'robot-chassis' },
                { id: 'T', definitionId: 'vl53l0x-module' },
                { id: 'C', definitionId: 'compass-module' },
              ],
            },
            builtInDefinitions,
          ),
        },
        createWorld,
      },
    });
    run.advance(0.6, undefined, { exact: true });
    // A learner's Stimulus doesn't reach a sensor the Arena is setting.
    run.setStimulus('T', 'distance', 100);
    run.advance(0.8, undefined, { exact: true });
    const last = serialText(run.takeMessages().messages).trim().split(/\r?\n/).at(-1)!;
    const [range, azimuth] = last.split(' ').map(Number);
    expect(Math.abs(range! - 400)).toBeLessThan(5);
    expect(Math.abs(azimuth! - 270)).toBeLessThanOrEqual(1);
    run.dispose();
  });
});
