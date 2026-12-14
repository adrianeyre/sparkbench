import {
  Box3,
  BoxGeometry,
  ConeGeometry,
  Group,
  Mesh,
  MeshBasicNodeMaterial,
  RingGeometry,
  Vector3,
  type Object3D,
} from 'three/webgpu';
import { color } from 'three/tsl';

/**
 * Outlines drawn over the Bench: the selection (solid), Fault highlights
 * (dashed, with a marker above, so the cue isn't colour alone) and refused
 * moves. Keyboard focus has its own shapes: see `focusPointer` and
 * `focusBrackets`.
 */
export type OutlineStyle = 'selected' | 'invalid' | 'fault' | 'focus';

const COLOURS: Readonly<Record<OutlineStyle, number>> = {
  selected: 0x2f81f7,
  invalid: 0xe5534b,
  fault: 0xf0a020,
  // Keyboard focus (#105): magenta, unlike anything else on the Bench. Not the
  // only cue: focus is drawn as corner brackets or a ring, plus a pointer (#146).
  focus: 0xd63cf0,
};

const materials = new Map<OutlineStyle, MeshBasicNodeMaterial>();

export function outlineMaterial(style: OutlineStyle): MeshBasicNodeMaterial {
  let m = materials.get(style);
  if (!m) {
    m = new MeshBasicNodeMaterial();
    m.colorNode = color(COLOURS[style]);
    m.depthTest = false;
    m.transparent = true;
    m.name = `outline:${style}`;
    materials.set(style, m);
  }
  return m;
}

const THICKNESS = 0.3;

/** A box frame (12 thin bars) round `box`, `gap` mm clear of it; dashed for Faults. */
export function frame(box: Box3, style: OutlineStyle, gap = 0.8): Group {
  const g = new Group();
  g.name = `outline:${style}`;
  const min = box.min.clone().subScalar(gap);
  const max = box.max.clone().addScalar(gap);
  const size = new Vector3().subVectors(max, min);
  const dashed = style === 'fault';
  const material = outlineMaterial(style);
  const bar = (from: Vector3, axis: 'x' | 'y' | 'z', length: number) => {
    const pieces = dashed ? Math.max(1, Math.round(length / 3)) : 1;
    const step = length / pieces;
    for (let i = 0; i < pieces; i++) {
      const len = dashed ? step * 0.55 : step;
      const dims = { x: THICKNESS, y: THICKNESS, z: THICKNESS, [axis]: len };
      const m = new Mesh(new BoxGeometry(dims.x, dims.y, dims.z), material);
      const centre = from.clone();
      centre[axis] += step * i + len / 2;
      m.position.copy(centre);
      m.renderOrder = 10;
      g.add(m);
    }
  };
  for (const y of [min.y, max.y]) {
    for (const z of [min.z, max.z]) bar(new Vector3(min.x, y, z), 'x', size.x);
    for (const x of [min.x, max.x]) bar(new Vector3(x, y, min.z), 'z', size.z);
  }
  for (const x of [min.x, max.x])
    for (const z of [min.z, max.z]) bar(new Vector3(x, min.y, z), 'y', size.y);
  return g;
}

/** A downward-pointing marker above a highlighted item: a shape cue as well as colour. */
export function marker(box: Box3): Mesh {
  const cone = new Mesh(new ConeGeometry(1.6, 3.5, 4), outlineMaterial('fault'));
  cone.rotation.x = Math.PI;
  const centre = box.getCenter(new Vector3());
  cone.position.set(centre.x, box.max.y + 5, centre.z);
  cone.renderOrder = 10;
  cone.name = 'fault-marker';
  return cone;
}

/** The pointer above a focused item: a stem and a downward cone, drawn over everything. */
function pointerAbove(g: Group, point: Vector3, material: MeshBasicNodeMaterial): void {
  const cone = new Mesh(new ConeGeometry(1.5, 4, 4), material);
  cone.rotation.x = Math.PI;
  cone.position.set(point.x, point.y + 13, point.z);
  const stem = new Mesh(new BoxGeometry(0.35, 9, 0.35), material);
  stem.position.set(point.x, point.y + 6.5, point.z);
  for (const m of [cone, stem]) {
    m.renderOrder = 11;
    g.add(m);
  }
}

/**
 * Keyboard focus on a Hole or Pin (#105): a ring round the Hole and a pointer
 * above it, both drawn over everything so a Component can't hide them.
 */
export function focusPointer(point: Vector3): Group {
  const g = new Group();
  g.name = 'focus-pointer';
  const material = outlineMaterial('focus');
  const ring = new Mesh(new RingGeometry(1.1, 1.7, 24), material);
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(point.x, point.y + 0.15, point.z);
  ring.renderOrder = 11;
  g.add(ring);
  pointerAbove(g, point, material);
  return g;
}

/** Length of each arm of a focus corner bracket, as a share of that side (capped). */
const BRACKET_SHARE = 0.2;
const BRACKET_MAX = 6;

/**
 * Keyboard focus on a Board (#146): corner brackets round it, not a whole box
 * frame, and the focus pointer above its middle. The selection is a solid box
 * frame, and magenta and blue are hard to tell apart with red-green colour
 * blindness, so the focus needs a shape cue of its own.
 */
export function focusBrackets(box: Box3): Group {
  const g = new Group();
  g.name = 'focus-board';
  const min = box.min.clone().subScalar(0.8);
  const max = box.max.clone().addScalar(0.8);
  const size = new Vector3().subVectors(max, min);
  const material = outlineMaterial('focus');
  const brackets = new Group();
  brackets.name = 'focus-brackets';
  const arm = (axis: 'x' | 'y' | 'z') => Math.min(size[axis] * BRACKET_SHARE, BRACKET_MAX);
  for (const x of [min.x, max.x])
    for (const y of [min.y, max.y])
      for (const z of [min.z, max.z]) {
        const corner = new Vector3(x, y, z);
        // Each arm runs from the corner inwards along one axis.
        const inward = {
          x: x === min.x ? 1 : -1,
          y: y === min.y ? 1 : -1,
          z: z === min.z ? 1 : -1,
        };
        for (const axis of ['x', 'y', 'z'] as const) {
          const len = arm(axis);
          const dims = { x: THICKNESS, y: THICKNESS, z: THICKNESS, [axis]: len };
          const m = new Mesh(new BoxGeometry(dims.x, dims.y, dims.z), material);
          m.position.copy(corner);
          m.position[axis] += (inward[axis] * len) / 2;
          m.renderOrder = 10;
          brackets.add(m);
        }
      }
  g.add(brackets);
  const pointer = new Group();
  pointer.name = 'focus-pointer';
  pointerAbove(pointer, new Vector3((min.x + max.x) / 2, max.y, (min.z + max.z) / 2), material);
  g.add(pointer);
  return g;
}

/** World-space bounding box of an object's meshes, skipping invisible pick helpers. */
export function boundsOf(object: Object3D): Box3 {
  object.updateMatrixWorld(true);
  const box = new Box3();
  object.traverse((o) => {
    if (o instanceof Mesh && o.visible && !o.userData.effect) box.expandByObject(o, false);
  });
  return box;
}

/**
 * World-space bounding box of a Component's body: its leads (straight or bent
 * to another Hole) are left out, so a frame fits the Component you see rather than
 * reaching down into the Board or along a battery's flying leads. A Component that
 * is all leads falls back to its whole bounds.
 */
export function bodyBoundsOf(object: Object3D): Box3 {
  object.updateMatrixWorld(true);
  const box = new Box3();
  object.traverse((o) => {
    if (!(o instanceof Mesh) || !o.visible || o.userData.effect) return;
    if (o.userData.pinLead || o.userData.bentLead) return;
    box.expandByObject(o, false);
  });
  return box.isEmpty() ? boundsOf(object) : box;
}

/** Frees an overlay's geometry (materials are shared). */
export function disposeOverlay(object: Object3D): void {
  object.traverse((o) => {
    if (o instanceof Mesh) o.geometry.dispose();
  });
}
