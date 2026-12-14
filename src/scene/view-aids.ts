import { Group, Mesh, SphereGeometry, type Material, type Object3D } from 'three/webgpu';
import type { BoardDefinition } from '../model';
import { box } from './geometry/helpers';
import { metal } from './materials';

/**
 * View aids on the Bench that are never part of the Circuit (#81, #83): the
 * ghost board's internal strips and Assembly's solder joints.
 */

/** How see-through a Board is in ghost board mode. */
export const GHOST_BOARD_OPACITY = 0.28;

/**
 * One metal bar per connection group (strip) of a Board, under its Holes, like
 * the spring clips inside a real breadboard. Hidden until ghost board mode.
 */
export function boardStrips(def: BoardDefinition): Group {
  const group = new Group();
  group.name = 'strips';
  const { pitch } = def.layout;
  const top = def.layout.size.y;
  const material = metal(0xd9b65a, 0.35);
  // Pads too: a Shield's rails join Pads to a header Hole (#267).
  const position = new Map([...def.layout.holes, ...def.layout.pads].map((h) => [h.id, h]));
  for (const strip of def.connectionGroups) {
    const points = strip.map((id) => position.get(id)).filter((p) => p !== undefined);
    if (points.length === 0) continue;
    const xs = points.map((p) => p.x);
    const zs = points.map((p) => p.z);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minZ = Math.min(...zs);
    const maxZ = Math.max(...zs);
    const width = maxX - minX + pitch * 0.6;
    const depth = maxZ - minZ + pitch * 0.6;
    const geo = box(width, 0.8, depth);
    geo.translate((minX + maxX) / 2, top - 1.2, (minZ + maxZ) / 2);
    const bar = new Mesh(geo, material);
    bar.name = `strip:${strip[0]}`;
    bar.renderOrder = 1;
    group.add(bar);
  }
  group.visible = false;
  return group;
}

/** Makes every mesh of a Board see-through (or solid again), keeping its own materials. */
export function setBoardGhosted(board: Object3D, ghosted: boolean): void {
  board.traverse((o) => {
    if (!(o instanceof Mesh) || o.parent?.name === 'strips') return;
    if (ghosted) {
      if (!o.userData.solidMaterial) {
        o.userData.solidMaterial = o.material;
        const clone = (o.material as Material).clone();
        clone.transparent = true;
        clone.opacity = GHOST_BOARD_OPACITY;
        clone.depthWrite = false;
        o.material = clone;
      }
    } else if (o.userData.solidMaterial) {
      (o.material as Material).dispose();
      o.material = o.userData.solidMaterial as Material;
      delete o.userData.solidMaterial;
    }
  });
  const strips = board.getObjectByName('strips');
  if (strips) strips.visible = ghosted;
}

/** Number of strip bars showing on a Board (test hook). */
export function visibleStripCount(board: Object3D): number {
  const strips = board.getObjectByName('strips');
  return strips?.visible ? strips.children.length : 0;
}

const jointGeometry = new SphereGeometry(0.9, 12, 8);
const jointMaterial = metal(0xc9ced4, 0.2);

/** A small solder blob at a Pin (#83). */
export function solderJoint(at: { x: number; y: number; z: number }): Mesh {
  const blob = new Mesh(jointGeometry, jointMaterial);
  blob.scale.set(1, 0.55, 1);
  blob.position.set(at.x, at.y + 0.35, at.z);
  blob.name = 'solder';
  return blob;
}
