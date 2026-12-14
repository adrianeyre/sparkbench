import { describe, expect, it } from 'vitest';

import { ROBOT_CHALLENGES } from '../../scripts/challenges/robots.ts';
import { load, play } from './robot-challenges-harness';

/**
 * #211: the Robots Challenges, judged in the Arena: there are three, and no
 * starting Circuit passes. Each reference solution is Run in its own file,
 * `robot-challenge-<id>.test.ts`, as they are slow.
 */
describe('Robots Challenges (#211)', () => {
  it('has the three Challenges, each judged in the Arena', () => {
    expect(ROBOT_CHALLENGES.map((c) => c.id)).toEqual([
      'reach-the-goal',
      'maze-escape',
      'climb-the-ramp',
    ]);
    for (const spec of ROBOT_CHALLENGES) expect(load(spec.id).circuit.arena, spec.id).toBeDefined();
  });

  // Each reference solution passes in its own file, robot-challenge-<id>.test.ts.

  for (const spec of ROBOT_CHALLENGES) {
    it(`${spec.id}: the starting Circuit does not pass`, () => {
      const item = load(spec.id);
      expect(play(item, item.circuit, spec.seconds).passed).toBe(false);
    }, 300_000);
  }
});
