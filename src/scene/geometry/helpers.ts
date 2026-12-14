import type { BufferGeometry } from 'three/webgpu';
import {
  BoxGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  CylinderGeometry,
  ExtrudeGeometry,
  Mesh,
  Shape,
  SRGBColorSpace,
  TubeGeometry,
  Vector3,
  type Material,
} from 'three/webgpu';

/** Procedural geometry helpers (PRD §1: every model is generated in code). */

export const LEAD_RADIUS = 0.3;
/** How far a lead goes below the board top, into the Hole. */
export const LEAD_DEPTH = 3;

/** A cylinder lying along the x axis, centred on the origin. */
export function cylinderX(radius: number, length: number, segments = 24): BufferGeometry {
  const g = new CylinderGeometry(radius, radius, length, segments);
  g.rotateZ(Math.PI / 2);
  return g;
}

/** A cylinder standing on y = 0. */
export function cylinderY(
  radius: number,
  height: number,
  segments = 32,
  radiusTop = radius,
): BufferGeometry {
  const g = new CylinderGeometry(radiusTop, radius, height, segments);
  g.translate(0, height / 2, 0);
  return g;
}

/** A box with chamfered vertical edges and a bevelled top, standing on y = 0. */
export function chamferedBox(
  width: number,
  height: number,
  depth: number,
  chamfer = 0.6,
): BufferGeometry {
  const c = Math.min(chamfer, width / 4, depth / 4);
  const shape = new Shape();
  const w = width / 2 - c;
  const d = depth / 2 - c;
  shape.moveTo(-w, -d - c);
  shape.lineTo(w, -d - c);
  shape.lineTo(w + c, -d);
  shape.lineTo(w + c, d);
  shape.lineTo(w, d + c);
  shape.lineTo(-w, d + c);
  shape.lineTo(-w - c, d);
  shape.lineTo(-w - c, -d);
  shape.closePath();
  const bevel = Math.min(c / 2, height / 4);
  const g = new ExtrudeGeometry(shape, {
    depth: height - 2 * bevel,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 1,
  });
  g.rotateX(-Math.PI / 2);
  g.translate(0, bevel, 0);
  g.computeVertexNormals();
  return g;
}

export function box(width: number, height: number, depth: number): BufferGeometry {
  const g = new BoxGeometry(width, height, depth);
  g.translate(0, height / 2, 0);
  return g;
}

/** A round wire following the given points with smooth bends (component legs, leads). */
export function bentLeg(
  points: readonly [number, number, number][],
  radius = LEAD_RADIUS,
): BufferGeometry {
  const curve = new CatmullRomCurve3(
    points.map(([x, y, z]) => new Vector3(x, y, z)),
    false,
    'catmullrom',
    0.05,
  );
  return new TubeGeometry(curve, Math.max(8, points.length * 8), radius, 8, false);
}

/** A thin band around an axial body (resistor colour bands). */
export function band(radius: number, width: number): BufferGeometry {
  return cylinderX(radius, width, 24);
}

export function mesh(geometry: BufferGeometry, material: Material, name?: string): Mesh {
  const m = new Mesh(geometry, material);
  m.castShadow = true;
  m.receiveShadow = true;
  if (name) m.name = name;
  return m;
}

/**
 * Silkscreen text drawn onto a canvas texture. Returns null when there is no
 * DOM (unit tests in Node), so callers simply skip the labels.
 */
export function canvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
): CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  draw(ctx);
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}
