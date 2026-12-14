import {
  BoxGeometry,
  Group,
  InstancedMesh,
  Mesh,
  MeshStandardNodeMaterial,
  PerspectiveCamera,
} from 'three/webgpu';
import { describe, expect, it } from 'vitest';
import { applyLevelOfDetail, BATCHED_LAYER, StaticBatcher } from './batching';

/** A Component-like group: a shared body, a shared small leg, and a unique part. */
function part(body: BoxGeometry, leg: BoxGeometry, material: MeshStandardNodeMaterial, x: number) {
  const g = new Group();
  g.position.x = x;
  g.add(new Mesh(body, material), new Mesh(leg, material));
  const unique = new Mesh(new BoxGeometry(5, 5, 5), material);
  unique.position.y = 10;
  g.add(unique);
  return g;
}

describe('static batching (#113)', () => {
  const body = new BoxGeometry(6, 2, 2);
  const leg = new BoxGeometry(0.5, 0.5, 0.5);
  const material = new MeshStandardNodeMaterial();

  it('draws repeated meshes as instances and merges the rest, keeping originals pickable', () => {
    const roots = [0, 20, 40].map((x) => part(body, leg, material, x));
    const batcher = new StaticBatcher();
    batcher.rebuild(roots);
    const instanced = batcher.group.children.filter((c) => c instanceof InstancedMesh);
    // Bodies and legs: one instanced draw each; the three unique meshes merge into one.
    expect(instanced).toHaveLength(2);
    expect(batcher.stats).toEqual({ batches: 3, meshes: 9 });
    for (const root of roots)
      root.traverse((o) => {
        if (o instanceof Mesh) expect(o.layers.mask).toBe(1 << BATCHED_LAYER);
      });
    batcher.clear();
    expect(batcher.group.children).toHaveLength(0);
    roots[0]!.traverse((o) => {
      if (o instanceof Mesh) expect(o.layers.mask).toBe(1);
    });
  });

  it('never batches moving parts, hidden meshes or transparent ones', () => {
    const root = part(body, leg, material, 0);
    const rotor = new Group();
    rotor.name = 'motor-rotor';
    rotor.add(new Mesh(body, material));
    root.add(rotor);
    const hidden = new Mesh(body, material);
    hidden.visible = false;
    const glass = new Mesh(
      body,
      Object.assign(new MeshStandardNodeMaterial(), { transparent: true }),
    );
    root.add(hidden, glass);
    const batcher = new StaticBatcher();
    batcher.rebuild([root, part(body, leg, material, 20)]);
    expect(rotor.children[0]!.layers.mask).toBe(1);
    expect(hidden.layers.mask).toBe(1);
    expect(glass.layers.mask).toBe(1);
  });
});

describe('level of detail (#113)', () => {
  it('hides small detail on far Components and brings it back when close', () => {
    const material = new MeshStandardNodeMaterial();
    const root = part(new BoxGeometry(6, 2, 2), new BoxGeometry(0.5, 0.5, 0.5), material, 0);
    const leg = root.children[1] as Mesh;
    const camera = new PerspectiveCamera();
    camera.position.set(0, 0, 1000);
    camera.updateMatrixWorld();
    root.updateMatrixWorld(true);

    expect(applyLevelOfDetail([root], camera, 600)).toBe(true);
    expect(leg.visible).toBe(false);
    expect(root.children[0]!.visible).toBe(true);
    // Nothing changes on the next frame at the same distance.
    expect(applyLevelOfDetail([root], camera, 600)).toBe(false);

    camera.position.set(0, 0, 200);
    camera.updateMatrixWorld();
    expect(applyLevelOfDetail([root], camera, 600)).toBe(true);
    expect(leg.visible).toBe(true);
  });

  it('leaves a mesh hidden for another reason hidden', () => {
    const root = part(
      new BoxGeometry(6, 2, 2),
      new BoxGeometry(0.5, 0.5, 0.5),
      new MeshStandardNodeMaterial(),
      0,
    );
    const leg = root.children[1] as Mesh;
    leg.visible = false;
    const camera = new PerspectiveCamera();
    camera.position.set(0, 0, 1000);
    camera.updateMatrixWorld();
    root.updateMatrixWorld(true);
    applyLevelOfDetail([root], camera, 600);
    camera.position.set(0, 0, 100);
    camera.updateMatrixWorld();
    applyLevelOfDetail([root], camera, 600);
    expect(leg.visible).toBe(false);
  });
});
