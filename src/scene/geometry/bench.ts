import { Group, PlaneGeometry, type Object3D } from 'three/webgpu';
import type { GeometryCache } from './cache';
import { mesh } from './helpers';
import { benchWood } from '../materials';

/** The work bench: a wooden table top with procedural grain. Single-sided so the bottom view can see up. */
export function benchTemplate(cache: GeometryCache): Object3D {
  return cache.template('bench', () => {
    const g = new Group();
    g.name = 'bench';
    const top = mesh(
      cache.part('bench:top', () => {
        const geo = new PlaneGeometry(5000, 5000, 1, 1);
        geo.rotateX(-Math.PI / 2);
        return geo;
      }),
      benchWood(),
      'bench-top',
    );
    top.castShadow = false;
    g.add(top);
    return g;
  });
}
