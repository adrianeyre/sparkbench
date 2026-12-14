import {
  BufferAttribute,
  BufferGeometry,
  Group,
  InstancedMesh,
  Mesh,
  Vector3,
  type Camera,
  type Material,
  type Object3D,
} from 'three/webgpu';

/**
 * Fewer draw calls for big Circuits (#113).
 *
 * Every Component is a clone of a cached template, so its meshes share
 * geometry and material with every other Component of the same kind. The
 * batcher draws each (geometry, material) pair that appears more than once as
 * one InstancedMesh: all resistor bodies in one draw call, all their leads in
 * another. Meshes with geometry of their own (every Wire's tube) are merged
 * per material instead. The original meshes stay in the scene for picking,
 * moved to `BATCHED_LAYER`, which the camera doesn't render.
 *
 * Batches are rebuilt whenever anything in them changes (the scene controller
 * marks them dirty), and switched off while things are moving (a drag or a
 * tween), when copies would lag behind.
 *
 * Level of detail lives here too: meshes smaller than `DETAIL_RADIUS` (legs,
 * colour bands, pins) are left out of Components farther from the camera than
 * the quality level's distance.
 */
export const BATCHED_LAYER = 1;

/** Named parts that move or change on their own during a Run: never batched. */
const DYNAMIC_PARTS = new Set([
  'motor-rotor',
  'motor-direction',
  'relay-armature',
  'servo-arm',
  'stimulus-prop',
  'knob',
  'pointer',
  'cap',
  'ldr-face',
  'thermistor-bead',
  // The OLED's pixels (#173) change texture during a Run.
  'oled-pixels',
  // Every other screen's pixels (#229–#232).
  'screen-pixels',
]);

/** Meshes with a bounding radius below this (mm) are detail, dropped in the distance. */
export const DETAIL_RADIUS = 2;

export interface BatchStats {
  /** Draw calls the batches make (one per batch). */
  readonly batches: number;
  /** Source meshes they replace. */
  readonly meshes: number;
}

function hiddenAbove(object: Object3D, root: Object3D): boolean {
  for (let o: Object3D | null = object; o; o = o.parent) {
    if (!o.visible) return true;
    if (DYNAMIC_PARTS.has(o.name)) return true;
    if (o === root) return false;
  }
  return false;
}

function batchable(mesh: Mesh): boolean {
  if (mesh instanceof InstancedMesh) return false;
  const material = mesh.material as Material | Material[];
  if (Array.isArray(material) || material.transparent || !material.visible) return false;
  if (mesh.userData.effect || mesh.userData.lens || mesh.userData.noBatch) return false;
  if (mesh.name.startsWith('light:')) return false;
  return true;
}

function radiusOf(geometry: BufferGeometry): number {
  if (!geometry.boundingSphere) geometry.computeBoundingSphere();
  return geometry.boundingSphere?.radius ?? Infinity;
}

/** Whether a mesh is small detail that level of detail may drop. */
export function isDetail(mesh: Mesh): boolean {
  return radiusOf(mesh.geometry) < DETAIL_RADIUS;
}

/**
 * Joins geometries with the same attributes into one (positions and normals
 * already in world space). three's own helper imports the WebGL build of
 * three, which would double the Bench's download, so this is a small copy.
 */
export function mergeGeometries(geometries: readonly BufferGeometry[]): BufferGeometry | null {
  const first = geometries[0];
  if (!first) return null;
  const names = Object.keys(first.attributes);
  const indexed = first.index !== null;
  let vertices = 0;
  let indices = 0;
  for (const g of geometries) {
    if ((g.index !== null) !== indexed || Object.keys(g.attributes).length !== names.length)
      return null;
    for (const name of names) {
      const a = g.getAttribute(name);
      if (!a || a.itemSize !== first.getAttribute(name).itemSize) return null;
    }
    vertices += g.getAttribute('position').count;
    indices += g.index?.count ?? 0;
  }
  const merged = new BufferGeometry();
  for (const name of names) {
    const itemSize = first.getAttribute(name).itemSize;
    const array = new Float32Array(vertices * itemSize);
    let offset = 0;
    for (const g of geometries) {
      const a = g.getAttribute(name);
      for (let i = 0; i < a.count; i += 1)
        for (let k = 0; k < itemSize; k += 1)
          array[(offset + i) * itemSize + k] = a.getComponent(i, k);
      offset += a.count;
    }
    merged.setAttribute(name, new BufferAttribute(array, itemSize));
  }
  if (indexed) {
    const array = vertices > 65535 ? new Uint32Array(indices) : new Uint16Array(indices);
    let offset = 0;
    let base = 0;
    for (const g of geometries) {
      const index = g.index!;
      for (let i = 0; i < index.count; i += 1) array[offset + i] = index.getX(i) + base;
      offset += index.count;
      base += g.getAttribute('position').count;
    }
    merged.setIndex(new BufferAttribute(array, 1));
  }
  return merged;
}

const signature = (geometry: BufferGeometry) =>
  `${geometry.index ? 'i' : 'n'}|${Object.keys(geometry.attributes).sort().join(',')}`;

export class StaticBatcher {
  readonly group = new Group();
  #sources: Mesh[] = [];
  #stats: BatchStats = { batches: 0, meshes: 0 };

  constructor() {
    this.group.name = 'batches';
  }

  get stats(): BatchStats {
    return this.#stats;
  }

  /** Puts every source mesh back on the default layer and removes the batches. */
  clear(): void {
    for (const mesh of this.#sources) mesh.layers.set(0);
    this.#sources = [];
    for (const child of [...this.group.children]) {
      this.group.remove(child);
      if (child instanceof InstancedMesh) child.dispose();
      else if (child instanceof Mesh) (child.geometry as BufferGeometry).dispose();
    }
    this.#stats = { batches: 0, meshes: 0 };
  }

  /** Batches the meshes under `roots`, skipping meshes `skip` returns true for. */
  rebuild(roots: readonly Object3D[], skip: (mesh: Mesh, root: Object3D) => boolean = () => false) {
    this.clear();
    const shared = new Map<string, Mesh[]>();
    for (const root of roots) {
      root.updateWorldMatrix(true, true);
      root.traverse((o) => {
        if (!(o instanceof Mesh) || !batchable(o) || hiddenAbove(o, root) || skip(o, root)) return;
        const key = `${o.geometry.uuid}|${(o.material as Material).uuid}`;
        const list = shared.get(key);
        if (list) list.push(o);
        else shared.set(key, [o]);
      });
    }
    let batches = 0;
    const batched: Mesh[] = [];
    const unique = new Map<string, Mesh[]>();
    for (const list of shared.values()) {
      const first = list[0]!;
      if (list.length < 2) {
        const key = `${(first.material as Material).uuid}|${signature(first.geometry)}`;
        const group = unique.get(key);
        if (group) group.push(first);
        else unique.set(key, [first]);
        continue;
      }
      const instanced = new InstancedMesh(first.geometry, first.material, list.length);
      list.forEach((mesh, i) => instanced.setMatrixAt(i, mesh.matrixWorld));
      instanced.instanceMatrix.needsUpdate = true;
      instanced.castShadow = first.castShadow;
      instanced.receiveShadow = first.receiveShadow;
      instanced.frustumCulled = false;
      instanced.name = `batch:${first.name || 'mesh'}`;
      this.group.add(instanced);
      batched.push(...list);
      batches += 1;
    }
    for (const list of unique.values()) {
      if (list.length < 2) continue;
      const copies = list.map((mesh) => mesh.geometry.clone().applyMatrix4(mesh.matrixWorld));
      const merged = mergeGeometries(copies);
      for (const copy of copies) copy.dispose();
      if (!merged) continue;
      const first = list[0]!;
      const mesh = new Mesh(merged, first.material);
      mesh.castShadow = first.castShadow;
      mesh.receiveShadow = first.receiveShadow;
      mesh.name = `merged:${first.name || 'mesh'}`;
      this.group.add(mesh);
      batched.push(...list);
      batches += 1;
    }
    for (const mesh of batched) mesh.layers.set(BATCHED_LAYER);
    this.#sources = batched;
    this.#stats = { batches, meshes: batched.length };
  }
}

const position = new Vector3();
const centre = new Vector3();

/**
 * Level of detail (#113): hides the small detail meshes of Components farther
 * than `distance` (mm) from the camera, and shows them again closer. Returns
 * true if anything changed.
 */
export function applyLevelOfDetail(
  objects: Iterable<Object3D>,
  camera: Camera,
  distance: number,
): boolean {
  let changed = false;
  camera.getWorldPosition(position);
  const far2 = distance * distance;
  for (const object of objects) {
    centre.setFromMatrixPosition(object.matrixWorld);
    const far = Number.isFinite(distance) && centre.distanceToSquared(position) > far2;
    if ((object.userData.lodFar ?? false) === far) continue;
    object.userData.lodFar = far;
    object.traverse((o) => {
      if (!(o instanceof Mesh) || !isDetail(o)) return;
      if (DYNAMIC_PARTS.has(o.parent?.name ?? '') || o.userData.lens || o.userData.effect) return;
      if (far && o.visible) {
        o.visible = false;
        o.userData.lodHidden = true;
      } else if (!far && o.userData.lodHidden) {
        o.visible = true;
        o.userData.lodHidden = false;
      }
    });
    changed = true;
  }
  return changed;
}
