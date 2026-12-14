import {
  DEFAULT_ARENA,
  type ArenaDescription,
  type ArenaObstacle,
  type ObstacleKind,
} from './arena';
import { DEFAULT_LINE_WIDTH, type ArenaMarking } from './arena-markings';
import { LINE_SENSOR_MOUNT } from './definitions/ir-light-sensors';

/**
 * Ready-made arenas for the arena editor (#210): an empty floor, scattered
 * boxes, a maze and a ramp up to a platform, and (#236) two tracks of black
 * tape to follow: an oval and a figure of eight. Plain data in metres and
 * degrees, like every Arena (ADR-0073).
 */
export const ARENA_PRESETS = ['empty', 'boxes', 'maze', 'ramp', 'oval', 'figureEight'] as const;
export type ArenaPreset = (typeof ARENA_PRESETS)[number];

const obstacle = (
  id: string,
  kind: ObstacleKind,
  x: number,
  z: number,
  size: [number, number, number],
  rotation = 0,
): ArenaObstacle => ({
  id,
  kind,
  position: { x, y: 0, z },
  size: { x: size[0], y: size[1], z: size[2] },
  rotation,
});

/** Walls are 5 cm thick and 15 cm tall: higher than the bump switches, lower than the head. */
const WALL = { thickness: 0.05, height: 0.15 };
/** A wall along x (`length` m long) or along z, centred on (x, z). */
const wallX = (id: string, x: number, z: number, length: number) =>
  obstacle(id, 'box', x, z, [length, WALL.height, WALL.thickness]);
const wallZ = (id: string, x: number, z: number, length: number) =>
  obstacle(id, 'box', x, z, [WALL.thickness, WALL.height, length]);

/** Track tape: 19 mm black electrical tape (#236). */
const tape = { colour: 'black' as const, width: DEFAULT_LINE_WIDTH };
/** How far ahead of the chassis' middle (m) its line sensors look (ADR-0090). */
const SENSOR_AHEAD = -LINE_SENSOR_MOUNT.z / 1000;
const mm = (n: number) => Math.round(n * 1000) / 1000;

/**
 * An oval of tape on a light floor: two straights `2 × half` long, `2 × radius`
 * apart, joined by half circles. The robot starts on the right straight,
 * facing along it (−z), its line sensors on the tape.
 */
export function ovalArena(radius: number, half: number): ArenaDescription {
  const markings: ArenaMarking[] = [
    {
      id: 'straight-1',
      kind: 'straight',
      ...tape,
      from: { x: radius, z: half },
      to: { x: radius, z: -half },
    },
    { id: 'arc-1', kind: 'arc', ...tape, centre: { x: 0, z: -half }, radius, start: 0, sweep: 180 },
    {
      id: 'straight-2',
      kind: 'straight',
      ...tape,
      from: { x: -radius, z: -half },
      to: { x: -radius, z: half },
    },
    {
      id: 'arc-2',
      kind: 'arc',
      ...tape,
      centre: { x: 0, z: half },
      radius,
      start: 180,
      sweep: 180,
    },
  ];
  return {
    floor: { grip: 'wood', size: { x: 3, z: 3 } },
    obstacles: [],
    start: { x: radius, z: mm(Math.min(0.2, half) + SENSOR_AHEAD), heading: 0 },
    markings,
  };
}

/**
 * A figure of eight of tape on a light floor: two loops of `radius` whose
 * middles are radius × √2 either side of the origin, so the two straights
 * joining them cross at right angles there. The robot starts on the first
 * straight facing along it (towards +x, −z: heading −45°), its line sensors
 * on the tape, a third of the way to the crossing.
 */
export function figureEightArena(radius: number): ArenaDescription {
  const apart = mm(radius * Math.SQRT2);
  const touch = mm(radius / Math.SQRT2);
  const markings: ArenaMarking[] = [
    {
      id: 'straight-1',
      kind: 'straight',
      ...tape,
      from: { x: -touch, z: touch },
      to: { x: touch, z: -touch },
    },
    // Round the right loop clockwise, through its far side.
    {
      id: 'arc-1',
      kind: 'arc',
      ...tape,
      centre: { x: apart, z: 0 },
      radius,
      start: 135,
      sweep: -270,
    },
    {
      id: 'straight-2',
      kind: 'straight',
      ...tape,
      from: { x: touch, z: touch },
      to: { x: -touch, z: -touch },
    },
    // Round the left loop anticlockwise, through its far side.
    {
      id: 'arc-2',
      kind: 'arc',
      ...tape,
      centre: { x: -apart, z: 0 },
      radius,
      start: 45,
      sweep: 270,
    },
  ];
  const sensor = { x: -touch / 3, z: touch / 3 };
  const h = (-45 * Math.PI) / 180;
  const forward = { x: -Math.sin(h), z: -Math.cos(h) };
  return {
    floor: { grip: 'wood', size: { x: 3, z: 3 } },
    obstacles: [],
    start: {
      x: mm(sensor.x - forward.x * SENSOR_AHEAD),
      z: mm(sensor.z - forward.z * SENSOR_AHEAD),
      heading: -45,
    },
    markings,
  };
}

const PRESETS: Readonly<Record<ArenaPreset, ArenaDescription>> = {
  empty: DEFAULT_ARENA,
  boxes: {
    floor: { grip: 'tile', size: { x: 3, z: 3 } },
    obstacles: [
      obstacle('box-1', 'box', 0, -0.8, [0.3, 0.2, 0.3]),
      obstacle('box-2', 'box', 0.8, 0.2, [0.25, 0.2, 0.4], 30),
      obstacle('box-3', 'box', -0.6, 0.7, [0.4, 0.15, 0.2], 300),
      obstacle('cylinder-1', 'cylinder', -0.7, -0.4, [0.25, 0.25, 0.25]),
      obstacle('cylinder-2', 'cylinder', 0.6, -0.9, [0.15, 0.3, 0.15]),
    ],
    start: { x: 0, z: 0.9, heading: 0 },
  },
  // Three corridors: up the left, across the top, down the middle, across the bottom and up the right.
  maze: {
    floor: { grip: 'wood', size: { x: 3, z: 3 } },
    obstacles: [
      wallX('wall-north', 0, -1.45, 3),
      wallX('wall-south', 0, 1.45, 3),
      wallZ('wall-west', -1.45, 0, 2.85),
      wallZ('wall-east', 1.45, 0, 2.85),
      wallZ('wall-1', -0.7, 0.45, 2),
      wallZ('wall-2', 0.05, -0.45, 2),
      wallZ('wall-3', 0.75, 0.45, 2),
    ],
    start: { x: -1.08, z: 1.1, heading: 0 },
  },
  // A ramp rising away from the robot, up to a platform at the same height.
  ramp: {
    floor: { grip: 'carpet', size: { x: 3, z: 3 } },
    obstacles: [
      obstacle('ramp-1', 'ramp', 0, -0.3, [0.5, 0.08, 0.6], 180),
      obstacle('platform-1', 'box', 0, -0.85, [0.5, 0.08, 0.5]),
    ],
    start: { x: 0, z: 0.7, heading: 0 },
  },
  // An oval of black tape on a light floor; the robot starts on the right straight, facing along it.
  oval: ovalArena(0.45, 0.6),
  // A figure of eight: the straights cross in the middle, where the robot must drive straight on.
  figureEight: figureEightArena(0.45),
};

export function arenaPreset(preset: ArenaPreset): ArenaDescription {
  return PRESETS[preset];
}
