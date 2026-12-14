import { beforeAll, describe, expect, it } from 'vitest';
import {
  LINE_SENSOR_MOUNT,
  REFLECTANCE,
  lineSensorArray,
  mountedLineSensors,
  robotChassis,
  tcrt5000,
  type ArenaDescription,
  type ArenaMarking,
  type MountedLineSensor,
} from '../../model';
import { builtInDefinitions } from '../../model/definitions';
import { Run } from '../run';
import { R, V } from '../testing/elements';
import { partsNetlist, type Part } from '../testing/parts';
import { channelStimuli, readChannel } from './line-sensing';
import { loadArenaPhysics } from './loader';
import type { ArenaWorldFactory } from './types';

/**
 * Line sensors in an Arena Run (#236, ADR-0090): each channel looks straight
 * down from where its sensor is mounted under the Robot chassis, and the
 * floor or Floor marking it sees sets its Stimuli. Real Rapier, in Node.
 */
let createWorld: ArenaWorldFactory;
beforeAll(async () => {
  createWorld = await loadArenaPhysics();
});

/** The mount's distance ahead of the chassis' middle (m): the chassis faces −z. */
const AHEAD = LINE_SENSOR_MOUNT.z / 1000;

/** A black line 19 mm wide running along z at `x`. */
const lineAt = (x: number, colour: 'black' | 'white' = 'black'): ArenaMarking => ({
  id: `line${x}`,
  kind: 'straight',
  colour,
  width: 0.019,
  from: { x, z: 1 },
  to: { x, z: -1 },
});

const arenaWith = (
  markings: readonly ArenaMarking[],
  floor: 'light' | 'dark' = 'light',
): ArenaDescription => ({
  floor: { grip: 'wood', size: { x: 4, z: 4 }, colour: floor },
  obstacles: [],
  start: { x: 0, z: 0, heading: 0 },
  markings,
});

const ROBOT = { id: 'robot', definitionId: 'robot-chassis', settings: {} };
const mounted = (definitionId: string, settings: Record<string, string> = {}) =>
  mountedLineSensors(
    { components: [ROBOT, { id: 'S', definitionId, settings }] },
    builtInDefinitions,
  );

/** The chassis with its motors, servo, sonar and bump switches all grounded. */
const chassis: Part = {
  id: 'robot',
  definition: robotChassis,
  pins: Object.fromEntries(robotChassis.pins.map((p) => [p.id, '0'])),
};

describe('line sensors mounted on a Robot chassis (#236)', () => {
  it('lists only sensors on a Circuit with a chassis, at their mount', () => {
    expect(
      mountedLineSensors(
        { components: [{ id: 'S', definitionId: 'tcrt5000', settings: {} }] },
        builtInDefinitions,
      ),
    ).toEqual([]);
    const [left] = mounted('line-tracking-sensor', { mount: 'left' });
    expect(left).toMatchObject({ componentId: 'S', robot: 'robot' });
    expect(left!.channels).toEqual([
      expect.objectContaining({ stimulus: 'distance', reads: 'proximity', x: -0.015 }),
    ]);
    expect(left!.channels[0]!.z).toBeCloseTo(AHEAD, 6);
    const [array] = mounted('line-sensor-array');
    expect(array!.channels.map((c) => Math.round(c.x * 1000))).toEqual([-30, -15, 0, 15, 30]);
    // Not a line sensor: not mounted.
    expect(mounted('resistor')).toEqual([]);
  });

  it('a downward ray reads the marking under each channel, and the bare floor elsewhere', () => {
    const arena = arenaWith([lineAt(0)]);
    const world = createWorld({ arena, robots: [{ componentId: 'robot', mass: 600 }] });
    const pose = world.pose('robot');
    const [array] = mounted('line-sensor-array') as [MountedLineSensor];
    const readings = array.channels.map((c) => readChannel(world, arena, pose, array, c));
    expect(readings.map((r) => r.reflectance)).toEqual([
      REFLECTANCE.floor.light,
      REFLECTANCE.floor.light,
      REFLECTANCE.marking.black,
      REFLECTANCE.floor.light,
      REFLECTANCE.floor.light,
    ]);
    // The faces are 8 mm above the floor.
    expect(readings[2]!.gap!).toBeCloseTo(LINE_SENSOR_MOUNT.height / 1000, 3);
    world.free();
  });

  it('turns a reading into Stimulus values within their ranges', () => {
    const [tracker] = mounted('line-tracking-sensor') as [MountedLineSensor];
    const proximity = tracker.channels[0]!;
    // Light floor 8 mm below: close (cm). Black: nothing comes back.
    expect(channelStimuli(proximity, { reflectance: 0.8, gap: 0.008 })).toEqual({ distance: 1 });
    expect(channelStimuli(proximity, { reflectance: 0.05, gap: 0.008 })).toEqual({ distance: 20 });
    expect(channelStimuli(proximity, { reflectance: 0, gap: null })).toEqual({ distance: 20 });

    const [bare] = mounted('tcrt5000') as [MountedLineSensor];
    expect(channelStimuli(bare.channels[0]!, { reflectance: 0.9, gap: 0.008 })).toEqual({
      reflectance: 90,
      surfaceDistance: 8,
    });
    // Off the floor's edge: no reflection, as far as it can be.
    expect(channelStimuli(bare.channels[0]!, { reflectance: 0, gap: null })).toEqual({
      reflectance: 1,
      surfaceDistance: 30,
    });
  });

  it('in a Run, the array over a black line reads it on the middle channel only', () => {
    const arena = arenaWith([lineAt(0)]);
    const array: Part = {
      id: 'S',
      definition: lineSensorArray,
      pins: {
        gnd: '0',
        vcc: 'vcc',
        ...Object.fromEntries([1, 2, 3, 4, 5].map((n) => [`d${n}`, `d${n}`])),
      },
      // The page's Stimuli say white everywhere: the floor replaces them.
      stimuli: { reflectance3: 90 },
    };
    const run = new Run(partsNetlist([chassis, array], [V('Vcc', 'vcc', '0', 5)]), {
      arena: {
        spec: {
          arena,
          robots: [{ componentId: 'robot', mass: 600 }],
          lineSensors: mounted('line-sensor-array'),
        },
        createWorld,
      },
    });
    run.advance(0.05, undefined, { exact: true });
    const volts = (node: string) => run.values().nodeVoltages[node] ?? 0;
    expect(volts('d3')).toBeGreaterThan(4.5);
    for (const n of [1, 2, 4, 5]) expect(volts(`d${n}`)).toBeLessThan(0.5);
    // A learner's Stimulus doesn't reach a sensor the floor is setting.
    run.setStimulus('S', 'reflectance3', 90);
    run.advance(0.1, undefined, { exact: true });
    expect(volts('d3')).toBeGreaterThan(4.5);
    run.dispose();
  });

  it('a bare TCRT5000 mounted to the right sees a white line on a dark floor', () => {
    const tcrt: Part = {
      id: 'S',
      definition: tcrt5000,
      pins: { a: 'led', k: '0', c: 'out', e: '0' },
      settings: { mount: 'right' },
    };
    const extra = [
      V('Vcc', 'vcc', '0', 5),
      R('rl', 'vcc', 'led', 220),
      R('pull', 'vcc', 'out', 10e3),
    ];
    const out = (markings: readonly ArenaMarking[]) => {
      const run = new Run(partsNetlist([chassis, tcrt], extra), {
        arena: {
          spec: {
            arena: arenaWith(markings, 'dark'),
            robots: [{ componentId: 'robot', mass: 600 }],
            lineSensors: mounted('tcrt5000', { mount: 'right' }),
          },
          createWorld,
        },
      });
      run.advance(0.05, undefined, { exact: true });
      const v = run.values().nodeVoltages['out'] ?? 0;
      run.dispose();
      return v;
    };
    // The same line under the middle: the sensor sees the dark floor and stays high.
    const dark = out([lineAt(0, 'white')]);
    expect(dark).toBeGreaterThan(4.5);
    // Under the right-hand mount (15 mm right of the middle): pulled well down.
    // At 8 mm up, past the TCRT5000's best 2.5 mm, it passes less than its peak current.
    const white = out([lineAt(0.015, 'white')]);
    expect(white).toBeLessThan(dark - 0.8);
  });
});
