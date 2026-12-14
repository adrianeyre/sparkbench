import type { BufferGeometry } from 'three/webgpu';
import {
  CatmullRomCurve3,
  Matrix4,
  Mesh,
  TubeGeometry,
  Vector3,
  type Material,
  type Object3D,
} from 'three/webgpu';
import { PITCH_MM, type ComponentDefinition } from '../../model';
import { LEAD_DEPTH, LEAD_RADIUS } from './helpers';

/**
 * A Pin's lead in a Component's 3D model, found after the model is built: the
 * mesh that goes down into the Pin's Hole. The scene hides it and draws a bent
 * (or stretched) lead instead when the Pin has been moved to another Hole.
 */
export interface PinLead {
  readonly pin: string;
  /** Where the lead leaves the body, in the model's own coordinates (mm). */
  readonly attach: readonly [number, number, number];
  readonly radius: number;
}

/** How near (mm) a lead's bottom must be to a Pin's spot to count as that Pin's lead. */
const MATCH_MM = 1.2;
/** A lead reaches at least this far into the Hole (mm below the Board top). */
const IN_HOLE = -LEAD_DEPTH + 0.8;

/**
 * Tags every mesh that is a Pin's lead with `userData.pinLead` (a `PinLead`).
 * Every builder draws each Pin's lead down into its Hole (to `-LEAD_DEPTH`), so
 * a mesh whose lowest point sits under a Pin's spot is that Pin's lead.
 */
export function tagPinLeads(root: Object3D, definition: ComponentDefinition): void {
  root.updateMatrixWorld(true);
  const toRoot = new Matrix4().copy(root.matrixWorld).invert();
  const spots = definition.pins.map((pin) => ({
    id: pin.id,
    x: pin.offset.x * PITCH_MM,
    z: pin.offset.z * PITCH_MM,
  }));
  const v = new Vector3();
  root.traverse((o) => {
    if (!(o instanceof Mesh)) return;
    const geometry = o.geometry as BufferGeometry;
    const position = geometry.getAttribute('position');
    if (!position) return;
    const matrix = new Matrix4().multiplyMatrices(toRoot, o.matrixWorld);
    const near = (x: number, z: number) =>
      spots.find((s) => Math.hypot(s.x - x, s.z - z) <= MATCH_MM);
    if (geometry instanceof TubeGeometry) {
      // A bent wire: one end of its path is down in a Hole, the other at the body (a
      // battery's lead starts at its snap, which may sit lower than the Board top).
      const path = geometry.parameters.path;
      const ends = [path.getPoint(0), path.getPoint(1)].map((p) => p.applyMatrix4(matrix));
      for (const [i, end] of ends.entries()) {
        const spot = end.y <= IN_HOLE ? near(end.x, end.z) : undefined;
        if (!spot) continue;
        const other = ends[1 - i]!;
        o.userData.pinLead = {
          pin: spot.id,
          attach: [other.x, other.y, other.z],
          radius: geometry.parameters.radius,
        } satisfies PinLead;
        return;
      }
    }
    let minY = Infinity;
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i).applyMatrix4(matrix);
      if (v.y < minY) minY = v.y;
    }
    if (minY > IN_HOLE) return;
    // The centre of the lead's bottom end.
    let sx = 0;
    let sz = 0;
    let n = 0;
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i).applyMatrix4(matrix);
      if (v.y > minY + 0.4) continue;
      sx += v.x;
      sz += v.z;
      n += 1;
    }
    const bottom = { x: sx / n, z: sz / n };
    const spot = near(bottom.x, bottom.z);
    // A straight pin is thin; a wide mesh reaching into the Board (a body) is not a lead.
    if (!spot || !thin(geometry, matrix, bottom)) return;
    o.userData.pinLead = {
      pin: spot.id,
      attach: topOf(geometry, matrix, bottom),
      radius: LEAD_RADIUS,
    } satisfies PinLead;
  });
}

/** True when every vertex is within a lead's width of the vertical line through `at`. */
function thin(geometry: BufferGeometry, matrix: Matrix4, at: { x: number; z: number }): boolean {
  const position = geometry.getAttribute('position');
  const v = new Vector3();
  for (let i = 0; i < position.count; i++) {
    v.fromBufferAttribute(position, i).applyMatrix4(matrix);
    if (Math.hypot(v.x - at.x, v.z - at.z) > MATCH_MM) return false;
  }
  return true;
}

/** A straight pin leaves the body at its top. In the model's coordinates. */
function topOf(
  geometry: BufferGeometry,
  matrix: Matrix4,
  bottom: { x: number; z: number },
): [number, number, number] {
  const position = geometry.getAttribute('position');
  const v = new Vector3();
  let top = -Infinity;
  for (let i = 0; i < position.count; i++) {
    v.fromBufferAttribute(position, i).applyMatrix4(matrix);
    top = Math.max(top, v.y);
  }
  return [bottom.x, top, bottom.z];
}

/** The leads of `pin` in a built model. */
export function pinLeadMeshes(root: Object3D, pin: string): Mesh[] {
  const out: Mesh[] = [];
  root.traverse((o) => {
    if (o instanceof Mesh && (o.userData.pinLead as PinLead | undefined)?.pin === pin) out.push(o);
  });
  return out;
}

/** The Pins in a built model that have a lead to bend. */
export function pinsWithLeads(root: Object3D): Set<string> {
  const pins = new Set<string>();
  root.traverse((o) => {
    const lead = o.userData.pinLead as PinLead | undefined;
    if (lead) pins.add(lead.pin);
  });
  return pins;
}

/**
 * A lead from where it leaves the body (`from`) over to a Hole (`to`, on the
 * Board top, y = 0 in the model's coordinates), arching up and dropping straight
 * into the Hole. With `seated` false the end hangs just above the Board, as when
 * the lead is being dragged over a spot with no free Hole.
 */
export function bentLeadGeometry(
  from: readonly [number, number, number],
  to: { readonly x: number; readonly z: number },
  radius: number,
  seated = true,
): BufferGeometry {
  const [ax, ay, az] = from;
  const span = Math.hypot(to.x - ax, to.z - az);
  const end = seated ? -LEAD_DEPTH : 1.5;
  const rise = Math.max(ay, 2.5) + Math.min(10, 1.5 + span * 0.18);
  const points =
    span < 0.5
      ? [new Vector3(ax, ay, az), new Vector3(to.x, end, to.z)]
      : [
          new Vector3(ax, ay, az),
          new Vector3(ax + (to.x - ax) * 0.15, Math.max(ay, rise * 0.85), az + (to.z - az) * 0.15),
          new Vector3(ax + (to.x - ax) * 0.6, rise, az + (to.z - az) * 0.6),
          new Vector3(to.x, Math.max(2.5, rise * 0.5), to.z),
          new Vector3(to.x, 1, to.z),
          new Vector3(to.x, end, to.z),
        ];
  const curve = new CatmullRomCurve3(points, false, 'catmullrom', 0.3);
  return new TubeGeometry(curve, Math.max(16, Math.ceil(span * 2)), radius, 8, false);
}

/** The material a lead is drawn in (its unhighlighted one, if the scene swapped it). */
export function leadMaterial(mesh: Mesh): Material {
  return (mesh.userData.baseMaterial as Material | undefined) ?? (mesh.material as Material);
}
