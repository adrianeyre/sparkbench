import { describe, expect, it } from 'vitest';

import { arenaProblem, DEFAULT_ARENA, goalsOf, inGoal, type ArenaDescription } from './arena';
import {
  addGoal,
  addObstacle,
  dragHandle,
  handlePosition,
  handlesFor,
  moveObstacle,
  normaliseHeading,
  normaliseRotation,
  removeObstacle,
  resizeObstacle,
  rotateObstacle,
  setStart,
} from './arena-edit';
import { ARENA_PRESETS, arenaPreset } from './arena-presets';
import type { Circuit } from './circuit';
import { createHistory } from './commands/history';
import { createCircuitStore } from './store';

/** The arena editor's edits (#210): pure functions from one Arena to the next. */
const empty: ArenaDescription = DEFAULT_ARENA;

describe('arena editor edits (#210)', () => {
  it('places a new obstacle ahead of the start, never on another', () => {
    const one = addObstacle(empty, 'box');
    expect(one.id).toBe('box-1');
    const box = one.arena.obstacles[0]!;
    expect(box.position).toEqual({ x: 0, y: 0, z: -0.5 });
    const two = addObstacle(one.arena, 'box');
    expect(two.id).toBe('box-2');
    const other = two.arena.obstacles[1]!;
    expect(
      Math.abs(other.position.x - box.position.x) > 0.3 ||
        Math.abs(other.position.z - box.position.z) > 0.3,
    ).toBe(true);
    expect(addObstacle(two.arena, 'ramp').id).toBe('ramp-1');
    expect(arenaProblem(two.arena)).toBeNull();
  });

  it('moves an obstacle, keeping it on the floor', () => {
    const { arena, id } = addObstacle(empty, 'box');
    expect(moveObstacle(arena, id, 0.25, 0.1).obstacles[0]!.position).toEqual({
      x: 0.25,
      y: 0,
      z: 0.1,
    });
    expect(moveObstacle(arena, id, 9, -9).obstacles[0]!.position).toEqual({
      x: 1.5,
      y: 0,
      z: -1.5,
    });
  });

  it('resizes within limits, and a cylinder stays round', () => {
    const { arena, id } = addObstacle(empty, 'cylinder');
    const wider = resizeObstacle(arena, id, { x: 0.5, z: 0.1, y: 0.4 }).obstacles[0]!;
    expect(wider.size).toEqual({ x: 0.5, y: 0.4, z: 0.5 });
    const box = addObstacle(empty, 'box');
    expect(resizeObstacle(box.arena, box.id, { x: 0, y: 99 }).obstacles[0]!.size).toEqual({
      x: 0.02,
      y: 2,
      z: 0.3,
    });
  });

  it('turns obstacles and the start, keeping angles in range', () => {
    const { arena, id } = addObstacle(empty, 'ramp');
    expect(rotateObstacle(arena, id, -15).obstacles[0]!.rotation).toBe(345);
    expect(rotateObstacle(arena, id, 720).obstacles[0]!.rotation).toBe(0);
    expect(normaliseRotation(359.99)).toBe(0);
    expect(normaliseHeading(270)).toBe(-90);
    expect(normaliseHeading(-190)).toBe(170);
    expect(setStart(empty, { x: 0.5, heading: 200 }).start).toEqual({
      x: 0.5,
      z: 0,
      heading: -160,
    });
  });

  it('drags handles: length and width about the middle, rotate to face the pointer', () => {
    const { arena, id } = addObstacle(empty, 'box');
    const box = arena.obstacles[0]!;
    // The length handle dragged 0.4 m right of the middle: 0.8 m long.
    const longer = dragHandle(arena, id, 'length', box.position.x + 0.4, box.position.z);
    expect(longer.obstacles[0]!.size.x).toBeCloseTo(0.8, 6);
    const wider = dragHandle(arena, id, 'width', box.position.x, box.position.z + 0.25);
    expect(wider.obstacles[0]!.size.z).toBeCloseTo(0.5, 6);
    // Pointing the rotate handle to the obstacle's left (−x) is a quarter turn left.
    const turned = dragHandle(arena, id, 'rotate', box.position.x - 1, box.position.z);
    expect(turned.obstacles[0]!.rotation).toBe(90);
    // Turned, its length handle follows the turn: dragging along −z now lengthens it.
    const t = turned.obstacles[0]!;
    expect(
      dragHandle(turned, id, 'length', t.position.x, t.position.z + 0.5).obstacles[0]!.size.x,
    ).toBeCloseTo(1, 6);
    expect(handlePosition(t, 'rotate').z).toBeLessThan(-t.size.z / 2);
  });

  it('removes an obstacle', () => {
    const { arena, id } = addObstacle(empty, 'box');
    expect(removeObstacle(arena, id).obstacles).toEqual([]);
  });

  it('every preset is a valid arena', () => {
    for (const preset of ARENA_PRESETS)
      expect(arenaProblem(arenaPreset(preset)), preset).toBeNull();
    expect(arenaPreset('maze').start).not.toEqual(DEFAULT_ARENA.start);
  });
});

describe('the setArena command (#210)', () => {
  const circuit: Circuit = { boards: [], components: [], wires: [] };

  it('is one undo step, and undo brings back the empty arena', () => {
    const store = createCircuitStore(circuit);
    const history = createHistory(store);
    const { arena } = addObstacle(empty, 'box');
    history.apply({ type: 'setArena', arena });
    expect(store.get().arena).toEqual(arena);
    history.apply({ type: 'setArena', arena: moveObstacle(arena, 'box-1', 1, 1) });
    history.undo();
    expect(store.get().arena).toEqual(arena);
    history.undo();
    expect(store.get().arena).toBeUndefined();
    history.redo();
    expect(store.get().arena).toEqual(arena);
    // Another edit elsewhere keeps the arena.
    history.apply({ type: 'setProbe', channel: 'ch1', at: null });
    expect(store.get().arena).toEqual(arena);
  });

  it('refuses an arena that breaks the limits', () => {
    const history = createHistory(createCircuitStore(circuit));
    expect(() =>
      history.apply({ type: 'setArena', arena: { ...empty, start: { x: 0, z: 0, heading: 400 } } }),
    ).toThrow(/heading/);
  });
});

describe('goal zones (#211)', () => {
  it('adds a goal zone ahead of the start, clear of obstacles, with its own id', () => {
    const boxed = addObstacle(empty, 'box').arena;
    const { arena, id } = addGoal(boxed);
    expect(id).toBe('goal-1');
    const goal = goalsOf(arena)[0]!;
    expect(goal.position.y).toBe(0);
    const box = boxed.obstacles[0]!;
    expect(
      Math.abs(goal.position.x - box.position.x) > 0.3 ||
        Math.abs(goal.position.z - box.position.z) > 0.3,
    ).toBe(true);
    expect(addGoal(arena).id).toBe('goal-2');
    expect(arenaProblem(arena)).toBeNull();
  });

  it('moves, resizes, raises, turns and removes a goal zone by id, like an obstacle', () => {
    let arena = addGoal(empty).arena;
    arena = moveObstacle(arena, 'goal-1', 0.5, -1);
    arena = resizeObstacle(arena, 'goal-1', { x: 0.6, z: 0.05, y: 0.08 });
    arena = rotateObstacle(arena, 'goal-1', -30);
    expect(goalsOf(arena)[0]).toEqual({
      id: 'goal-1',
      position: { x: 0.5, y: 0.08, z: -1 },
      // A goal zone is at least 10 cm across.
      size: { x: 0.6, z: 0.1 },
      rotation: 330,
    });
    // Dragging the rotate handle turns it; the length handle resizes it.
    const flat = rotateObstacle(arena, 'goal-1', 0);
    expect(goalsOf(dragHandle(flat, 'goal-1', 'length', 0.5 + 0.4, -1))[0]!.size.x).toBeCloseTo(
      0.8,
    );
    expect(goalsOf(dragHandle(flat, 'goal-1', 'rotate', 0.5 - 1, -1))[0]!.rotation).toBe(90);
    expect(handlesFor('goal')).toEqual(['length', 'width', 'rotate']);
    expect(handlePosition(goalsOf(arena)[0]!, 'rotate').z).toBeLessThan(0);
    // Removing the last one leaves no list, as an arena saved before goal zones.
    const removed = removeObstacle(arena, 'goal-1');
    expect(removed.goals).toBeUndefined();
    expect(removed).toEqual({ ...empty, obstacles: [] });
  });

  it('knows when a point is on a goal zone, its turn and its height included', () => {
    const goal = {
      id: 'goal-1',
      position: { x: 1, y: 0, z: 0 },
      size: { x: 0.4, z: 0.2 },
      rotation: 90,
    };
    // Turned a quarter, its 40 cm length runs along z.
    expect(inGoal(goal, { x: 1, y: 0, z: 0.15 })).toBe(true);
    expect(inGoal(goal, { x: 1.15, y: 0, z: 0 })).toBe(false);
    // On a raised goal only once the robot is up at its height.
    const raised = { ...goal, position: { x: 1, y: 0.08, z: 0 } };
    expect(inGoal(raised, { x: 1, y: 0, z: 0 })).toBe(false);
    expect(inGoal(raised, { x: 1, y: 0.081, z: 0 })).toBe(true);
  });

  it.each([
    ['a goal id shared with an obstacle', { id: 'box-1' }, /unique/],
    ['a tiny goal', { size: { x: 0.01, z: 0.5 } }, /size/],
    ['a goal off in the distance', { position: { x: 20, y: 0, z: 0 } }, /position/],
    ['a goal turned past a whole turn', { rotation: 360 }, /rotation/],
  ])('refuses %s', (_name, change, problem) => {
    const boxed = addObstacle(empty, 'box').arena;
    const { arena } = addGoal(boxed);
    const goal = { ...goalsOf(arena)[0]!, ...change };
    expect(arenaProblem({ ...arena, goals: [goal] })).toMatch(problem);
  });
});
