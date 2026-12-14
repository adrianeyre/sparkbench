import { Group, InstancedMesh, Matrix4, Mesh, type Object3D } from 'three/webgpu';
import type { Circuit, HoleMap, Vec3 } from '../model';
import type { GeometryCache } from './geometry/cache';
import { solderBridgeGeometry, solderJointGeometry, solderMaterial } from './geometry/perfboard';

/**
 * Solder on the Bench (#104), built procedurally from the Circuit: a shiny cone
 * on every soldered Pad and a flat blob across every Solder bridge. The shapes
 * (not only their colour) show what is soldered.
 */
export function buildSolder(
  circuit: Circuit,
  holeMaps: ReadonlyMap<string, HoleMap>,
  cache: GeometryCache,
): Object3D {
  const group = new Group();
  group.name = 'solder';
  const padPosition = (boardId: string, padId: string): Vec3 | null =>
    holeMaps.get(boardId)?.worldPosition(padId) ?? null;

  const joints: Vec3[] = [];
  for (const joint of circuit.joints ?? []) {
    const component = circuit.components.find((c) => c.id === joint.componentId);
    if (component?.placement.type !== 'board') continue;
    const seat = component.placement.pins[joint.pinId];
    if (seat?.type !== 'pad') continue;
    const at = padPosition(component.placement.boardId, seat.padId);
    if (at) joints.push(at);
  }
  if (joints.length > 0) {
    const instanced = new InstancedMesh(
      solderJointGeometry(cache),
      solderMaterial(),
      joints.length,
    );
    instanced.name = 'solder-joints';
    const m = new Matrix4();
    joints.forEach((p, i) => {
      m.makeTranslation(p.x, p.y, p.z);
      instanced.setMatrixAt(i, m);
    });
    instanced.instanceMatrix.needsUpdate = true;
    instanced.castShadow = true;
    group.add(instanced);
  }

  for (const bridge of circuit.bridges ?? []) {
    const a = padPosition(bridge.boardId, bridge.from);
    const b = padPosition(bridge.boardId, bridge.to);
    if (!a || !b) continue;
    const length = Math.round(Math.hypot(b.x - a.x, b.z - a.z) * 100) / 100;
    const blob = new Mesh(solderBridgeGeometry(cache, length), solderMaterial());
    blob.name = `solder-bridge:${bridge.id}`;
    blob.position.set(a.x, a.y, a.z);
    blob.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x);
    blob.castShadow = true;
    group.add(blob);
  }
  return group;
}
