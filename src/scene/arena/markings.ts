import {
  arcPoint,
  type ArenaMarking,
  type ArenaPoint,
  type LineMarking,
} from '../../model/arena-markings';

/**
 * Floor markings (#236, ADR-0089) as flat triangles on the floor, kept apart
 * from the renderer so they can be tested in Node. Every marking becomes a
 * list of triangles in (x, z); the scene merges all markings of one colour
 * into one mesh, so a whole track is two draw calls.
 */

/** The longest straight piece (m) an arc is drawn with, and the most pieces. */
const ARC_STEP = 0.02;
const ARC_MAX_PIECES = 180;

/** The points a line passes through, in order. */
export function linePath(m: LineMarking): ArenaPoint[] {
  switch (m.kind) {
    case 'straight':
      return [m.from, m.to];
    case 'freehand':
      return [...m.points];
    case 'arc': {
      const length = (Math.abs(m.sweep) * Math.PI * m.radius) / 180;
      const pieces = Math.max(4, Math.min(ARC_MAX_PIECES, Math.ceil(length / ARC_STEP)));
      return Array.from({ length: pieces + 1 }, (_, i) =>
        arcPoint(m.centre, m.radius, m.start + (m.sweep * i) / pieces),
      );
    }
  }
}

/** A round dot of `radius` at `p`: fills the gap on the outside of a sharp bend. */
function dot(out: number[], p: ArenaPoint, radius: number): void {
  const n = 8;
  for (let i = 0; i < n; i += 1) {
    const a = (i / n) * 2 * Math.PI;
    const b = ((i + 1) / n) * 2 * Math.PI;
    out.push(
      p.x,
      p.z,
      p.x + radius * Math.cos(a),
      p.z + radius * Math.sin(a),
      p.x + radius * Math.cos(b),
      p.z + radius * Math.sin(b),
    );
  }
}

/** A path `width` wide: one quad per piece, with a dot at every sharp bend. */
function strip(out: number[], path: readonly ArenaPoint[], width: number): void {
  const half = width / 2;
  for (let i = 1; i < path.length; i += 1) {
    const a = path[i - 1]!;
    const b = path[i]!;
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const length = Math.hypot(dx, dz);
    if (length < 1e-9) continue;
    const nx = (-dz / length) * half;
    const nz = (dx / length) * half;
    out.push(a.x + nx, a.z + nz, a.x - nx, a.z - nz, b.x + nx, b.z + nz);
    out.push(b.x + nx, b.z + nz, a.x - nx, a.z - nz, b.x - nx, b.z - nz);
    // A bend of more than ~20° leaves a notch on its outside: round it off.
    const c = path[i + 1];
    if (c) {
      const ex = c.x - b.x;
      const ez = c.z - b.z;
      const next = Math.hypot(ex, ez);
      if (next > 1e-9 && (dx * ex + dz * ez) / (length * next) < 0.94) dot(out, b, half);
    }
  }
}

/** A marking's triangles: flat (x, z) pairs, three points a triangle. */
export function markingTriangles(m: ArenaMarking): number[] {
  const out: number[] = [];
  if (m.kind === 'patch') {
    const r = (m.rotation * Math.PI) / 180;
    // A turn of r to the left (anticlockwise from above), as `inPatch` undoes.
    const at = (lx: number, lz: number) => ({
      x: m.position.x + lx * Math.cos(r) + lz * Math.sin(r),
      z: m.position.z - lx * Math.sin(r) + lz * Math.cos(r),
    });
    const hx = m.size.x / 2;
    const hz = m.size.z / 2;
    const [p1, p2, p3, p4] = [at(-hx, -hz), at(hx, -hz), at(hx, hz), at(-hx, hz)];
    out.push(p1.x, p1.z, p4.x, p4.z, p2.x, p2.z, p2.x, p2.z, p4.x, p4.z, p3.x, p3.z);
    return out;
  }
  strip(out, linePath(m), m.width);
  return out;
}

/** How far above the floor the first marking is drawn (m), and each later one above the last. */
export const MARKING_LIFT = { base: 0.0015, step: 0.0001 } as const;
