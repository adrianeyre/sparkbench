import { describe, expect, it } from 'vitest';

import { breadboardAt, circuit, onBench, onBoard } from '../../model/testing/builders';
import { BENCH_PINS } from '../../scene/bench-pin';
import { componentText, focusText, holeText, placementText } from './focusText';

/** Words a screen reader hears for keyboard focus on the Bench (#105). */
const cct = circuit({
  boards: [breadboardAt('bb')],
  components: [onBoard('led', 'led', { anode: 'b14', cathode: 'b15' }), onBench('bat', 'battery')],
});

describe('focus descriptions (#105)', () => {
  it('names a terminal Hole by row and column, and a rail Hole by its place on the rail', () => {
    expect(holeText(cct, 'bb', 'e12')).toBe('Hole E12');
    expect(holeText(cct, 'bb', 'tp5')).toBe('Hole 5 on the top + rail');
    expect(holeText(cct, 'bb', 'bn50')).toBe('Hole 50 on the bottom − rail');
  });

  it('names the Pin seated in a Hole with its Component', () => {
    expect(
      focusText(cct, {
        type: 'point',
        boardId: 'bb',
        holeId: 'b14',
        pin: { componentId: 'led', pinId: 'anode' },
        free: true,
      }),
    ).toBe('Hole B14: LED, Anode (long leg)');
  });

  it('says when a Hole is taken, and names a focused Board', () => {
    expect(
      focusText(cct, { type: 'point', boardId: 'bb', holeId: 'a1', pin: null, free: false }),
    ).toBe('Hole A1, taken by a wire end');
    expect(focusText(cct, { type: 'board', boardId: 'bb', index: 0, count: 2 })).toMatch(
      /^Breadboard, Board 1 of 2/,
    );
  });

  it('describes where a selected Component sits, or that it is off the Board', () => {
    expect(componentText(cct, 'led')).toBe(
      'LED: Anode (long leg) in Hole B14, Cathode (flat side) in Hole B15',
    );
    expect(componentText(cct, 'bat')).toBe('Battery is off the Board');
  });

  it('describes where a Component being placed would go', () => {
    const placement = {
      definitionId: 'resistor',
      mode: 'keyboard' as const,
      valid: true,
      pins: { 1: 'j8', 2: 'j12' },
      boardId: 'bb',
      tap: false,
      bench: null,
    };
    expect(placementText(cct, placement)).toBe('Resistor: Lead 1 in Hole J8, Lead 2 in Hole J12');
    expect(placementText(cct, { ...placement, valid: false })).toMatch(/Not free\.$/);
    expect(placementText(cct, { ...placement, pins: null, boardId: null })).toBe(
      'Resistor is off the Board',
    );
  });

  it('describes a Robot chassis being placed on the Bench, and its terminals (#206)', () => {
    const placement = {
      definitionId: 'robot-chassis',
      mode: 'keyboard' as const,
      valid: true,
      pins: null,
      boardId: null,
      tap: false,
      bench: { x: 200, y: 0, z: 0 },
    };
    expect(placementText(cct, placement)).toBe(
      'Robot chassis, on the Bench beside the Board. Enter places it.',
    );
    expect(placementText(cct, { ...placement, valid: false })).toMatch(/on top of something/);
    const withRobot = {
      ...cct,
      components: [
        ...cct.components,
        {
          id: 'robot',
          definitionId: 'robot-chassis',
          placement: { type: 'bench' as const, position: { x: 200, y: 0, z: 0 } },
          rotation: 0,
          settings: {},
        },
      ],
    };
    expect(
      focusText(withRobot, {
        type: 'point',
        boardId: BENCH_PINS,
        holeId: 'robot:leftPlus',
        pin: { componentId: 'robot', pinId: 'leftPlus' },
        free: true,
      }),
    ).toBe('Robot chassis, terminal Left motor +');
  });
});
