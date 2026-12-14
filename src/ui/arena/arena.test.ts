import { describe, expect, it } from 'vitest';
import { DEFAULT_ARENA, definitions, robotStart, type ArenaDescription } from '../../model';
import type { Circuit } from '../../model/circuit';
import type { CollisionEvent } from '../../sim/arena/types';
import type { Sample } from '../../sim/transient';
import { chaseEase } from '../../scene/arena/geometry';
import {
  ANNOUNCE_EVERY_MS,
  COLLISION_GAP_MS,
  ReadoutAnnouncer,
  arenaReadout,
  normaliseHeading,
  obstacleName,
} from './readout';
import { arenaRunSpec, robotChassisIds } from './robots';
import { measuredDistance } from './sensors';

const robot = (id: string, mass?: number): Circuit['components'][number] => ({
  id,
  definitionId: 'robot-chassis',
  placement: { type: 'bench', position: { x: 120, y: 0, z: 0 } },
  rotation: 0,
  settings: mass === undefined ? {} : { mass },
});

const circuit = (components: Circuit['components']): Circuit => ({
  boards: [{ id: 'bb', kind: 'breadboard', position: { x: 0, y: 0, z: 0 }, rotation: 0 }],
  components,
  wires: [],
});

const ARENA: ArenaDescription = {
  ...DEFAULT_ARENA,
  obstacles: [
    {
      id: 'a',
      kind: 'box',
      position: { x: 1, y: 0, z: 0 },
      size: { x: 0.2, y: 0.2, z: 0.2 },
      rotation: 0,
    },
    {
      id: 'b',
      kind: 'ramp',
      position: { x: -1, y: 0, z: 0 },
      size: { x: 0.4, y: 0.1, z: 0.6 },
      rotation: 0,
    },
    {
      id: 'c',
      kind: 'box',
      position: { x: 0, y: 0, z: 1 },
      size: { x: 0.2, y: 0.2, z: 0.2 },
      rotation: 0,
    },
  ],
};

describe('which Circuits have a robot, and their Arena Run (#208)', () => {
  it('finds each Robot chassis', () => {
    const c = circuit([robot('r1'), robot('r2')]);
    expect(robotChassisIds(c, definitions)).toEqual(['r1', 'r2']);
    expect(robotChassisIds(circuit([]), definitions)).toEqual([]);
  });

  it('is an Arena Run of every chassis with its mass and motors, or nothing without one', () => {
    const n20 = { ...robot('r3'), settings: { motors: 'n20' } };
    const spec = arenaRunSpec(circuit([robot('r1'), robot('r2', 900), n20]), definitions);
    expect(spec?.robots).toEqual([
      { componentId: 'r1', mass: 600, motors: 'tt' },
      { componentId: 'r2', mass: 900, motors: 'tt' },
      { componentId: 'r3', mass: 600, motors: 'n20' },
    ]);
    expect(spec?.arena).toEqual(DEFAULT_ARENA);
    expect(arenaRunSpec(circuit([]), definitions)).toBeNull();
  });

  it('starts robots side by side, the first at the start', () => {
    const start = { x: 0.5, z: -1, heading: 90 };
    expect(robotStart(start, 0)).toEqual(start);
    expect(robotStart(start, 2)).toEqual({ x: 1.1, z: -1, heading: 90 });
  });
});

describe('the Arena readout (#208)', () => {
  const pose = {
    position: { x: 0.123, y: 0, z: -0.456 },
    heading: 370,
    speed: 0.21,
    headAngle: 45,
    bumps: { left: false, right: false },
  };
  const collision: CollisionEvent = {
    time: 3.42,
    robot: 'r1',
    part: 'bumpLeft',
    obstacle: 'c',
    started: true,
  };

  it('says where the robot is, where it faces, how fast it goes and where its head looks', () => {
    const lines = arenaReadout({ pose, distance: 0.42, collision: null, arena: ARENA });
    expect(lines.position).toBe('Position: x 0.12 m, z -0.46 m');
    expect(lines.heading).toBe('Heading: 10°');
    expect(lines.speed).toBe('Speed: 0.21 m/s');
    expect(lines.head).toBe('Head: turned 45° to the right');
    expect(lines.distance).toBe('Measured distance: 42 cm');
    expect(lines.bumps).toBe('Bump switches: both open');
    expect(lines.collision).toBe('Latest collision: none');
  });

  it('says which bump switches are pressed (#209)', () => {
    const say = (left: boolean, right: boolean) =>
      arenaReadout({
        pose: { ...pose, bumps: { left, right } },
        distance: null,
        collision: null,
        arena: ARENA,
      }).bumps;
    expect(say(true, false)).toBe('Bump switches: left pressed');
    expect(say(false, true)).toBe('Bump switches: right pressed');
    expect(say(true, true)).toBe('Bump switches: both pressed');
  });

  it("reads the ultrasonic distance from the robot's pose, in metres (#209)", () => {
    const sample = (distance: number | null) =>
      ({ robots: { r1: { ...pose, distance } } }) as unknown as Sample;
    expect(measuredDistance(sample(42), 'r1')).toBeCloseTo(0.42);
    expect(measuredDistance(sample(null), 'r1')).toBeNull();
    expect(measuredDistance(sample(42), 'r2')).toBeNull();
    expect(measuredDistance(null, 'r1')).toBeNull();
  });

  it('names what the robot hit, and when', () => {
    const lines = arenaReadout({ pose, distance: null, collision, arena: ARENA });
    expect(lines.collision).toBe('Latest collision: the left bump switch hit Box 2 at 3.4 s');
    expect(lines.distance).toBe('Measured distance: no reading');
  });

  it('says in words whether the robot is on a goal zone, only when the arena has one (#211)', () => {
    expect(arenaReadout({ pose, distance: null, collision: null, arena: ARENA }).goal).toBeNull();
    const goal = {
      id: 'goal-1',
      position: { x: 0.1, y: 0, z: -0.4 },
      size: { x: 0.3, z: 0.3 },
      rotation: 0,
    };
    const withGoal = { ...ARENA, goals: [goal] };
    expect(arenaReadout({ pose, distance: null, collision: null, arena: withGoal }).goal).toBe(
      'Goal zone: on Goal 1',
    );
    const away = { ...pose, position: { x: 1, y: 0, z: 1 } };
    expect(
      arenaReadout({ pose: away, distance: null, collision: null, arena: withGoal }).goal,
    ).toBe('Goal zone: not on one');
    expect(obstacleName(withGoal, 'goal-1')).toBe('Goal 1');
  });

  it('numbers obstacles by kind', () => {
    expect(obstacleName(ARENA, 'a')).toBe('Box 1');
    expect(obstacleName(ARENA, 'b')).toBe('Ramp 1');
    expect(obstacleName(ARENA, 'floor')).toBe('the floor');
  });

  it('keeps headings within a half turn either way', () => {
    expect(normaliseHeading(0)).toBe(0);
    expect(normaliseHeading(190)).toBe(-170);
    expect(normaliseHeading(-190)).toBe(170);
    expect(normaliseHeading(180)).toBe(180);
    expect(normaliseHeading(720 + 45)).toBe(45);
  });

  it('announces politely: now and then while driving, on a pause, and each collision', () => {
    const announcer = new ReadoutAnnouncer();
    const lines = arenaReadout({ pose, distance: null, collision, arena: ARENA });
    expect(announcer.next(0, lines, null, true)).toContain('Position');
    expect(announcer.next(250, lines, null, true)).toBeNull();
    expect(announcer.next(ANNOUNCE_EVERY_MS - 1, lines, null, true)).toBeNull();
    expect(announcer.next(ANNOUNCE_EVERY_MS, lines, null, true)).toContain('Heading');
    // A collision is said at once, but not twice, and not again too soon.
    expect(announcer.next(ANNOUNCE_EVERY_MS + 10, lines, collision, true)).toBe(lines.collision);
    expect(announcer.next(ANNOUNCE_EVERY_MS + 20, lines, collision, true)).toBeNull();
    const second = { ...collision, time: 4 };
    expect(announcer.next(ANNOUNCE_EVERY_MS + 30, lines, second, true)).toBeNull();
    const third = { ...collision, time: 5 };
    expect(announcer.next(ANNOUNCE_EVERY_MS + 10 + COLLISION_GAP_MS, lines, third, true)).toBe(
      lines.collision,
    );
    // Pausing says where the robot stopped.
    expect(announcer.next(ANNOUNCE_EVERY_MS + 5000, lines, third, false)).toContain('Position');
    expect(announcer.next(ANNOUNCE_EVERY_MS + 6000, lines, third, false)).toBeNull();
  });
});

describe('the chase camera (#208)', () => {
  it('eases towards the robot the same however the frames fall', () => {
    expect(chaseEase(0)).toBe(0);
    const one = chaseEase(0.1);
    const two = 1 - (1 - chaseEase(0.05)) ** 2;
    expect(one).toBeCloseTo(two, 10);
    expect(chaseEase(10)).toBeGreaterThan(0.99);
  });
});
