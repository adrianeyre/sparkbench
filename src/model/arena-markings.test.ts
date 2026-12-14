import { describe, expect, it } from 'vitest';

import { arenaProblem, DEFAULT_ARENA, type ArenaDescription } from './arena';
import {
  addFreehand,
  addMarking,
  markingById,
  markingCentre,
  moveMarking,
  removeMarking,
  setFloorColour,
  thinStroke,
  updateMarking,
} from './arena-marking-edit';
import {
  covers,
  lineGap,
  MARKING_LIMITS,
  REFLECTANCE,
  surfaceAt,
  type ArcMarking,
  type ArenaMarking,
} from './arena-markings';
import { arenaPreset } from './arena-presets';
import { LINE_SENSOR_MOUNT } from './definitions/ir-light-sensors';

/** Floor markings (#236, ADR-0089): their shapes, checks and the editor's edits. */

const arc = (start: number, sweep: number): ArcMarking => ({
  id: 'arc-1',
  kind: 'arc',
  colour: 'black',
  width: 0.02,
  centre: { x: 0, z: 0 },
  radius: 0.5,
  start,
  sweep,
});

describe('what a marking covers', () => {
  it('a straight line is its width wide and ends at its ends', () => {
    const line: ArenaMarking = {
      id: 'straight-1',
      kind: 'straight',
      colour: 'black',
      width: 0.02,
      from: { x: 0, z: 0 },
      to: { x: 1, z: 0 },
    };
    expect(covers(line, { x: 0.5, z: 0.009 })).toBe(true);
    expect(covers(line, { x: 0.5, z: 0.011 })).toBe(false);
    expect(covers(line, { x: 1.02, z: 0 })).toBe(false);
  });

  it('an arc turns anticlockwise from above for a positive sweep, clockwise for a negative one', () => {
    // 0° is +x; 90° is −z (away from the viewer).
    expect(covers(arc(0, 90), { x: 0, z: -0.5 })).toBe(true);
    expect(covers(arc(0, 90), { x: 0, z: 0.5 })).toBe(false);
    expect(covers(arc(0, -90), { x: 0, z: 0.5 })).toBe(true);
    expect(covers(arc(0, -90), { x: 0, z: -0.5 })).toBe(false);
    expect(covers(arc(0, 90), { x: 0, z: 0 })).toBe(false);
  });

  it('a full circle covers every angle', () => {
    for (let a = 0; a < 360; a += 30) {
      const r = (a * Math.PI) / 180;
      expect(covers(arc(45, 360), { x: 0.5 * Math.cos(r), z: -0.5 * Math.sin(r) })).toBe(true);
    }
  });

  it('a freehand line and a turned patch', () => {
    const freehand: ArenaMarking = {
      id: 'freehand-1',
      kind: 'freehand',
      colour: 'white',
      width: 0.02,
      points: [
        { x: 0, z: 0 },
        { x: 0.5, z: 0 },
        { x: 0.5, z: 0.5 },
      ],
    };
    expect(covers(freehand, { x: 0.5, z: 0.25 })).toBe(true);
    expect(covers(freehand, { x: 0.25, z: 0.25 })).toBe(false);
    const patch: ArenaMarking = {
      id: 'patch-1',
      kind: 'patch',
      colour: 'black',
      position: { x: 0, z: 0 },
      size: { x: 0.4, z: 0.1 },
      rotation: 90,
    };
    // Turned a quarter, it is long along z.
    expect(covers(patch, { x: 0, z: 0.15 })).toBe(true);
    expect(covers(patch, { x: 0.15, z: 0 })).toBe(false);
  });
});

describe('the surface under a point', () => {
  const arena: ArenaDescription = {
    ...DEFAULT_ARENA,
    markings: [
      {
        id: 'patch-1',
        kind: 'patch',
        colour: 'white',
        position: { x: 0, z: 0 },
        size: { x: 1, z: 1 },
        rotation: 0,
      },
      {
        id: 'straight-1',
        kind: 'straight',
        colour: 'black',
        width: 0.02,
        from: { x: -1, z: 0 },
        to: { x: 1, z: 0 },
      },
    ],
  };

  it('is the last marking painted there, or the floor', () => {
    expect(surfaceAt(arena, { x: 0, z: 0 })).toEqual({
      reflectance: REFLECTANCE.marking.black,
      marking: 'straight-1',
    });
    expect(surfaceAt(arena, { x: 0.2, z: 0.2 }).marking).toBe('patch-1');
    expect(surfaceAt(arena, { x: 0.8, z: 0.8 })).toEqual({
      reflectance: REFLECTANCE.floor.light,
      marking: null,
    });
    expect(surfaceAt(setFloorColour(arena, 'dark'), { x: 0.8, z: 0.8 }).reflectance).toBe(
      REFLECTANCE.floor.dark,
    );
  });

  it('lineGap measures to lines that stand out from the floor only', () => {
    expect(lineGap(arena, { x: 0, z: 0 })).toBe(0);
    expect(lineGap(arena, { x: 0, z: 0.11 })).toBeCloseTo(0.1);
    // On a dark floor the black line doesn't stand out; there is no white line.
    expect(lineGap(setFloorColour(arena, 'dark'), { x: 0, z: 0 })).toBe(Infinity);
  });
});

describe('arenaProblem checks Floor markings', () => {
  const base = addMarking(DEFAULT_ARENA, 'straight', 'black').arena;
  const first = base.markings![0]!;
  const withMarking = (change: object): ArenaDescription => ({
    ...base,
    markings: [{ ...first, ...change } as ArenaMarking],
  });

  it('accepts every kind the editor makes', () => {
    let arena = base;
    arena = addMarking(arena, 'arc', 'white').arena;
    arena = addMarking(arena, 'patch', 'black').arena;
    arena = addFreehand(
      arena,
      [
        { x: 0, z: 0 },
        { x: 0.2, z: 0.1 },
      ],
      'black',
    )!.arena;
    expect(arenaProblem(setFloorColour(arena, 'dark'))).toBeNull();
  });

  it.each([
    ['a width out of range', { width: 0.5 }],
    ['an unknown colour', { colour: 'red' }],
    ['an end off the arena', { to: { x: 20, z: 0 } }],
    ['an id an obstacle has', { id: 'box-1' }],
  ])('refuses %s', (_, change) => {
    const arena = withMarking(change);
    const withBox = {
      ...arena,
      obstacles: [
        {
          id: 'box-1',
          kind: 'box' as const,
          position: { x: 1, y: 0, z: 1 },
          size: { x: 0.2, y: 0.2, z: 0.2 },
          rotation: 0,
        },
      ],
    };
    expect(arenaProblem(withBox)).not.toBeNull();
  });

  it('refuses an unknown floor colour and too many markings', () => {
    expect(
      arenaProblem({
        ...base,
        floor: { ...base.floor, colour: 'pink' },
      } as unknown as ArenaDescription),
    ).not.toBeNull();
    const many = Array.from({ length: MARKING_LIMITS.maxMarkings + 1 }, (_, i) => ({
      ...first,
      id: `straight-${i + 1}`,
    }));
    expect(arenaProblem({ ...base, markings: many })).toBe('too many markings');
  });
});

describe('the editor’s Floor marking edits', () => {
  it('adds each kind ahead of the start with its own id, and removes it', () => {
    const a = addMarking(DEFAULT_ARENA, 'straight', 'black');
    expect(a.id).toBe('straight-1');
    const line = markingById(a.arena, a.id)!;
    // Half a metre ahead of a robot facing −z.
    expect(markingCentre(line).z).toBeCloseTo(-0.5);
    const b = addMarking(a.arena, 'straight', 'white');
    expect(b.id).toBe('straight-2');
    expect(removeMarking(removeMarking(b.arena, 'straight-1'), 'straight-2')).toEqual(
      DEFAULT_ARENA,
    );
  });

  it('thins a painted stroke: points 1 cm apart, rounded to the millimetre, capped', () => {
    const stroke = Array.from({ length: 2000 }, (_, i) => ({ x: i * 0.0004, z: 0.00012 }));
    const kept = thinStroke(DEFAULT_ARENA, stroke);
    expect(kept.length).toBeLessThanOrEqual(MARKING_LIMITS.points.max);
    for (let i = 1; i < kept.length; i += 1)
      expect(
        Math.hypot(kept[i]!.x - kept[i - 1]!.x, kept[i]!.z - kept[i - 1]!.z),
      ).toBeGreaterThanOrEqual(0.0099);
    expect(kept[0]).toEqual({ x: 0, z: 0 });
    // A tap is not a line.
    expect(
      addFreehand(
        DEFAULT_ARENA,
        [
          { x: 0, z: 0 },
          { x: 0.001, z: 0 },
        ],
        'black',
      ),
    ).toBeNull();
  });

  it('moves a marking whole, never off the floor', () => {
    const { arena, id } = addMarking(DEFAULT_ARENA, 'straight', 'black');
    const moved = moveMarking(arena, id, 0.2, 0.3);
    expect(markingCentre(markingById(moved, id)!)).toEqual({ x: 0.2, z: 0.3 });
    const far = moveMarking(arena, id, 9, 0);
    expect(arenaProblem(far)).toBeNull();
    const m = markingById(far, id)!;
    expect(m.kind === 'straight' && Math.max(m.from.x, m.to.x)).toBeCloseTo(1.5);
  });

  it('changes fields within the limits', () => {
    const { arena, id } = addMarking(DEFAULT_ARENA, 'arc', 'black');
    const changed = updateMarking(arena, id, {
      radius: 99,
      sweep: 0,
      start: -90,
      colour: 'white',
      width: 0.001,
    });
    expect(markingById(changed, id)).toMatchObject({
      radius: MARKING_LIMITS.radius.max,
      sweep: 180,
      start: 270,
      colour: 'white',
      width: MARKING_LIMITS.width.min,
    });
    expect(arenaProblem(changed)).toBeNull();
  });

  it('a light floor has no colour field', () => {
    expect(setFloorColour(setFloorColour(DEFAULT_ARENA, 'dark'), 'light')).toEqual(DEFAULT_ARENA);
  });
});

describe('the line-following presets', () => {
  it.each(['oval', 'figureEight'] as const)(
    '%s is a valid arena whose robot starts with its line sensors on the line',
    (preset) => {
      const arena = arenaPreset(preset);
      expect(arenaProblem(arena)).toBeNull();
      const h = (arena.start.heading * Math.PI) / 180;
      const ahead = -LINE_SENSOR_MOUNT.z / 1000;
      const sensor = {
        x: arena.start.x - Math.sin(h) * ahead,
        z: arena.start.z - Math.cos(h) * ahead,
      };
      expect(lineGap(arena, sensor)).toBe(0);
      // And the robot faces along the line: a little further ahead is still on it.
      expect(
        lineGap(arena, { x: sensor.x - Math.sin(h) * 0.1, z: sensor.z - Math.cos(h) * 0.1 }),
      ).toBe(0);
    },
  );

  it('the figure of eight is one closed track: every end meets another', () => {
    const arena = arenaPreset('figureEight');
    const ends = arena.markings!.flatMap((m) => {
      if (m.kind === 'straight') return [m.from, m.to];
      if (m.kind === 'arc') {
        const p = (a: number) => ({
          x: m.centre.x + m.radius * Math.cos((a * Math.PI) / 180),
          z: m.centre.z - m.radius * Math.sin((a * Math.PI) / 180),
        });
        return [p(m.start), p(m.start + m.sweep)];
      }
      return [];
    });
    for (const e of ends)
      expect(ends.filter((o) => Math.hypot(o.x - e.x, o.z - e.z) < 0.003)).toHaveLength(2);
  });
});
