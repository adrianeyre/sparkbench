import { Group, type Object3D } from 'three/webgpu';
import type { Circuit, HoleMap } from '../model';
import type { GeometryCache } from './geometry/cache';
import { trackCutTemplate } from './geometry/stripboard';

/**
 * Track cuts on the Bench (#268, ADR-0097), built from the Circuit: under the
 * stripboard at each cut Hole, the spot-faced cone where the copper strip was
 * drilled away. Nothing shows on top, as on a real board; the bottom view (or
 * turning the board over) shows them.
 */
export function buildTrackCuts(
  circuit: Circuit,
  holeMaps: ReadonlyMap<string, HoleMap>,
  cache: GeometryCache,
): Object3D {
  const group = new Group();
  group.name = 'track-cuts';
  const template = trackCutTemplate(cache);
  for (const cut of circuit.cuts ?? []) {
    const holes = holeMaps.get(cut.boardId);
    const top = holes?.worldPosition(cut.hole);
    if (!holes || !top) continue;
    const object = template.clone();
    object.name = `track-cut:${cut.id}`;
    // The underside is the Board's own height below its top surface.
    object.position.set(top.x, top.y - holes.layout.size.y, top.z);
    object.rotation.y = (holes.board.rotation * Math.PI) / 180;
    group.add(object);
  }
  return group;
}
