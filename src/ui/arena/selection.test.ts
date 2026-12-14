import { describe, expect, it } from 'vitest';
import {
  addGoal,
  addMarking,
  addObstacle,
  arenaPreset,
  DEFAULT_ARENA,
  goalsOf,
  markingCentre,
  markingsOf,
  type ArenaDescription,
} from '../../model';
import { describeSelection, keyEdit, nextSelection, stillThere } from './selection';

function withBox(): ArenaDescription {
  return addObstacle(DEFAULT_ARENA, 'box').arena;
}

describe('the arena editor keys (#210)', () => {
  it('N picks each obstacle in turn, then the start, then round again', () => {
    const arena = arenaPreset('boxes');
    const ids = arena.obstacles.map((o) => o.id);
    let selection = keyEdit(arena, null, 'n', false)!.selection;
    expect(selection).toEqual({ kind: 'obstacle', id: ids[0] });
    for (const id of ids.slice(1)) {
      selection = nextSelection(arena, selection);
      expect(selection).toEqual({ kind: 'obstacle', id });
    }
    selection = nextSelection(arena, selection);
    expect(selection).toEqual({ kind: 'start' });
    expect(nextSelection(arena, selection)).toEqual({ kind: 'obstacle', id: ids[0] });
  });

  it('arrows move an obstacle 5 cm, or 25 cm with Shift', () => {
    const arena = withBox();
    const o = arena.obstacles[0]!;
    const selection = { kind: 'obstacle' as const, id: o.id };
    const right = keyEdit(arena, selection, 'ArrowRight', false)!.arena.obstacles[0]!;
    expect(right.position.x).toBeCloseTo(o.position.x + 0.05);
    const up = keyEdit(arena, selection, 'ArrowUp', true)!.arena.obstacles[0]!;
    expect(up.position.z).toBeCloseTo(o.position.z - 0.25);
  });

  it('R turns, Shift+R turns back, Page Up and Page Down change the height', () => {
    const arena = withBox();
    const o = arena.obstacles[0]!;
    const selection = { kind: 'obstacle' as const, id: o.id };
    expect(keyEdit(arena, selection, 'r', false)!.arena.obstacles[0]!.rotation).toBe(15);
    expect(keyEdit(arena, selection, 'R', true)!.arena.obstacles[0]!.rotation).toBe(345);
    expect(keyEdit(arena, selection, 'PageUp', false)!.arena.obstacles[0]!.size.y).toBeCloseTo(
      o.size.y + 0.05,
    );
    expect(keyEdit(arena, selection, 'PageDown', false)!.arena.obstacles[0]!.size.y).toBeCloseTo(
      o.size.y - 0.05,
    );
  });

  it('Delete removes the obstacle and clears the selection', () => {
    const arena = withBox();
    const id = arena.obstacles[0]!.id;
    const edit = keyEdit(arena, { kind: 'obstacle', id }, 'Delete', false)!;
    expect(edit.arena.obstacles).toHaveLength(0);
    expect(edit.selection).toBeNull();
    expect(stillThere(edit.arena, { kind: 'obstacle', id })).toBeNull();
  });

  it('moves and turns the robot start', () => {
    const arena = DEFAULT_ARENA;
    const moved = keyEdit(arena, { kind: 'start' }, 'ArrowLeft', false)!.arena;
    expect(moved.start.x).toBeCloseTo(arena.start.x - 0.05);
    const turned = keyEdit(arena, { kind: 'start' }, 'r', false)!.arena;
    expect(turned.start.heading).toBe(arena.start.heading + 15);
    expect(keyEdit(arena, { kind: 'start' }, 'Delete', false)).toBeNull();
  });

  it('ignores other keys, and editing keys with nothing selected', () => {
    const arena = withBox();
    expect(keyEdit(arena, null, 'ArrowUp', false)).toBeNull();
    expect(keyEdit(arena, { kind: 'start' }, 'x', false)).toBeNull();
  });

  it('describes the selection in words', () => {
    const arena = withBox();
    const id = arena.obstacles[0]!.id;
    expect(describeSelection(arena, { kind: 'obstacle', id })).toContain('Box 1');
    expect(describeSelection(arena, { kind: 'start' })).toContain('Robot start');
    expect(describeSelection(arena, null)).toBe('');
  });
});

describe('goal zones in the arena editor (#211)', () => {
  const arena = addGoal(withBox()).arena;
  const goal = { kind: 'goal' as const, id: 'goal-1' };

  it('N goes through the obstacles, then the goal zones, then the start', () => {
    const first = nextSelection(arena, null);
    expect(first).toEqual({ kind: 'obstacle', id: 'box-1' });
    expect(nextSelection(arena, first)).toEqual(goal);
    expect(nextSelection(arena, goal)).toEqual({ kind: 'start' });
  });

  it('moves, turns, raises and removes a goal zone with the keyboard alone', () => {
    const g = goalsOf(arena)[0]!;
    const moved = goalsOf(keyEdit(arena, goal, 'ArrowLeft', false)!.arena)[0]!;
    expect(moved.position.x).toBeCloseTo(g.position.x - 0.05);
    expect(goalsOf(keyEdit(arena, goal, 'r', false)!.arena)[0]!.rotation).toBe(15);
    expect(goalsOf(keyEdit(arena, goal, 'PageUp', false)!.arena)[0]!.position.y).toBeCloseTo(0.05);
    // Never below the floor.
    expect(goalsOf(keyEdit(arena, goal, 'PageDown', false)!.arena)[0]!.position.y).toBe(0);
    const removed = keyEdit(arena, goal, 'Delete', false)!;
    expect(removed.selection).toBeNull();
    expect(goalsOf(removed.arena)).toEqual([]);
    expect(stillThere(removed.arena, goal)).toBeNull();
  });

  it('describes a goal zone in words, by its name', () => {
    expect(describeSelection(arena, goal)).toMatch(/^Goal 1: 40 × 40 cm, raised 0 cm, turned 0°/);
  });
});

describe('Floor markings in the arena editor (#236)', () => {
  const arena = addMarking(DEFAULT_ARENA, 'patch', 'black').arena;
  const patch = { kind: 'marking' as const, id: 'patch-1' };

  it('N reaches a Floor marking before the start', () => {
    expect(nextSelection(arena, null)).toEqual(patch);
    expect(nextSelection(arena, patch)).toEqual({ kind: 'start' });
  });

  it('moves, turns and removes a Floor marking with the keyboard alone', () => {
    const before = markingCentre(markingsOf(arena)[0]!);
    const moved = markingCentre(markingsOf(keyEdit(arena, patch, 'ArrowRight', false)!.arena)[0]!);
    expect(moved.x).toBeCloseTo(before.x + 0.05);
    const turned = markingsOf(keyEdit(arena, patch, 'r', false)!.arena)[0]!;
    expect(turned.kind === 'patch' && turned.rotation).toBe(15);
    const removed = keyEdit(arena, patch, 'Delete', false)!;
    expect(removed.selection).toBeNull();
    expect(removed.arena.markings).toBeUndefined();
  });

  it('describes a Floor marking in words, by its name', () => {
    expect(describeSelection(arena, patch)).toMatch(/^Black tape patch 1: middle at x /);
  });
});
