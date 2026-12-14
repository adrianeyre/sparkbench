import { describe, expect, it } from 'vitest';
import { Box3, InstancedMesh, Matrix4, Mesh, Vector3, type Object3D } from 'three/webgpu';
import {
  HoleMap,
  breadboard,
  halfSizeBreadboard,
  miniBreadboard,
  stripboard,
  type Circuit,
} from '../../model';
import { buildTrackCuts } from '../cuts';
import { breadboardTemplate } from './breadboard';
import { GeometryCache } from './cache';
import { stripboardTemplate } from './stripboard';

/** The stripboard, the smaller breadboards and Track cuts in 3D (#268, ADR-0101). */

const meshCount = (o: Object3D) => {
  let n = 0;
  o.traverse((c) => {
    if (c instanceof Mesh) n += 1;
  });
  return n;
};

const byName = (o: Object3D, name: string) => o.getObjectByName(name);

describe('the stripboard model (#268)', () => {
  it('is a drilled board in a few draw calls, with a copper strip under every row', () => {
    const object = stripboardTemplate(new GeometryCache(), stripboard);
    expect(meshCount(object)).toBeLessThanOrEqual(5);
    const strips = byName(object, 'copper-strips') as InstancedMesh;
    expect(strips).toBeInstanceOf(InstancedMesh);
    expect(strips.count).toBe(24);
    // The strips lie under the board, face down at its underside.
    strips.geometry.computeBoundingBox();
    const box = strips.geometry.boundingBox!;
    expect(box.max.y).toBeLessThanOrEqual(0.001);
    expect(box.min.y).toBeLessThan(0);
    // Each strip runs the board's length, under a row of Holes.
    expect(box.max.x - box.min.x).toBeGreaterThan(36 * 2.54);
    const m = new Matrix4();
    const rowsZ = new Set<number>();
    for (let i = 0; i < strips.count; i++) {
      strips.getMatrixAt(i, m);
      rowsZ.add(Math.round(new Vector3().setFromMatrixPosition(m).z * 100));
    }
    const padRows = new Set(stripboard.layout.pads.map((p) => Math.round(p.z * 100)));
    expect(rowsZ).toEqual(padRows);
    // Every Hole is drilled.
    expect((byName(object, 'pad-holes') as InstancedMesh).count).toBe(stripboard.pads.length);
    const body = new Box3().setFromObject(byName(object, 'body')!);
    expect(body.max.y).toBeCloseTo(stripboard.layout.size.y, 3);
    expect(body.max.x - body.min.x).toBeCloseTo(stripboard.layout.size.x, 1);
  });
});

describe('the breadboard models (#268)', () => {
  it.each([
    [breadboard, 830],
    [halfSizeBreadboard, 400],
    [miniBreadboard, 170],
  ] as const)('%s builds with an instanced Hole for each of its Holes', (def, holes) => {
    const object = breadboardTemplate(new GeometryCache(), def);
    expect((byName(object, 'holes') as InstancedMesh).count).toBe(holes);
    expect((byName(object, 'hole-clips') as InstancedMesh).count).toBe(holes);
    const body = new Box3().setFromObject(byName(object, 'body')!);
    expect(body.max.x - body.min.x).toBeCloseTo(def.layout.size.x, 0);
    expect(body.max.z - body.min.z).toBeLessThanOrEqual(def.layout.size.z + 0.01);
  });

  it('only the boards with rails have rail stripes', () => {
    const cache = new GeometryCache();
    expect(byName(breadboardTemplate(cache, breadboard), 'stripe-tp')).toBeDefined();
    expect(byName(breadboardTemplate(cache, halfSizeBreadboard), 'stripe-tp')).toBeDefined();
    expect(byName(breadboardTemplate(cache, miniBreadboard), 'stripe-tp')).toBeUndefined();
  });

  it('the three boards each get their own geometry', () => {
    const cache = new GeometryCache();
    const full = byName(breadboardTemplate(cache, breadboard), 'body') as Mesh;
    const mini = byName(breadboardTemplate(cache, miniBreadboard), 'body') as Mesh;
    expect(full.geometry).not.toBe(mini.geometry);
  });
});

describe('Track cuts in 3D (#268)', () => {
  const board = { id: 'sb', kind: 'stripboard', position: { x: 10, y: 0, z: -40 }, rotation: 90 };
  const circuit: Circuit = {
    boards: [board],
    components: [],
    wires: [],
    cuts: [
      { id: 'k1', boardId: 'sb', hole: 'c4' },
      { id: 'k2', boardId: 'sb', hole: 'x37' },
      { id: 'gone', boardId: 'missing', hole: 'a1' },
    ],
  };

  it('draws one cut under the board at each cut Hole, and nothing for a missing Board', () => {
    const holes = new HoleMap(board, stripboard);
    const group = buildTrackCuts(circuit, new Map([['sb', holes]]), new GeometryCache());
    expect(group.children.map((c) => c.name)).toEqual(['track-cut:k1', 'track-cut:k2']);
    for (const [i, hole] of ['c4', 'x37'].entries()) {
      const at = holes.worldPosition(hole)!;
      const cut = group.children[i]!;
      expect(cut.position.x).toBeCloseTo(at.x, 6);
      expect(cut.position.z).toBeCloseTo(at.z, 6);
      // At the underside, and drawn just below it.
      expect(cut.position.y).toBeCloseTo(board.position.y, 6);
      cut.updateMatrixWorld(true);
      const b = new Box3().setFromObject(cut);
      expect(b.max.y).toBeLessThan(board.position.y);
      expect(b.max.x - b.min.x).toBeGreaterThan(3);
    }
  });
});
