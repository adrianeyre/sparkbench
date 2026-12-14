import { describe, expect, it } from 'vitest';
import type { ArenaMarking } from '../../model';
import { linePath, markingTriangles } from './markings';

const arc: ArenaMarking = {
  kind: 'arc',
  id: 'arc-1',
  colour: 'black',
  width: 0.019,
  centre: { x: 0, z: 0 },
  radius: 0.5,
  start: 0,
  sweep: 180,
};

describe('Floor marking meshes (#236)', () => {
  it('splits an arc into short straight pieces that stay on the circle', () => {
    const path = linePath(arc);
    // Half a 50 cm circle is about 157 cm: pieces of 2 cm or less.
    expect(path.length).toBeGreaterThan(78);
    for (const p of path) expect(Math.hypot(p.x, p.z)).toBeCloseTo(0.5);
    expect(path[0]!.x).toBeCloseTo(0.5);
    expect(path.at(-1)!.x).toBeCloseTo(-0.5);
  });

  it('builds whole triangles for every kind', () => {
    const patch: ArenaMarking = {
      kind: 'patch',
      id: 'patch-1',
      colour: 'white',
      position: { x: 0, z: 0 },
      size: { x: 0.2, z: 0.2 },
      rotation: 0,
    };
    // Two triangles, three corners each, x and z per corner.
    expect(markingTriangles(patch)).toHaveLength(12);
    const straight: ArenaMarking = {
      kind: 'straight',
      id: 'straight-1',
      colour: 'black',
      width: 0.019,
      from: { x: 0, z: 0 },
      to: { x: 0.5, z: 0 },
    };
    for (const m of [straight, arc]) {
      const coords = markingTriangles(m);
      expect(coords.length % 6).toBe(0);
      expect(coords.every(Number.isFinite)).toBe(true);
    }
  });
});
