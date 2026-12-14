import {
  BackSide,
  BufferAttribute,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  MeshPhysicalNodeMaterial,
  MeshStandardNodeMaterial,
  Path,
  PlaneGeometry,
  Shape,
  type BufferGeometry,
  type Object3D,
} from 'three/webgpu';
import { color, mx_noise_float, positionLocal } from 'three/tsl';
import {
  BREADBOARD_COLUMNS,
  BREADBOARD_RAIL_LENGTH,
  BREADBOARD_ROWS,
  rowZ,
  type BoardDefinition,
} from '../../model';
import type { GeometryCache } from './cache';
import { box, canvasTexture, mesh } from './helpers';
import { mergeGeometries } from './parts';
import { metal, plastic, printed } from '../materials';

/**
 * A solderless breadboard, built in code like the real moulding (the full-size
 * one, and the half-size and mini ones from starter kits, #268, which say
 * their columns and rail length in `geometry.params`):
 *
 * - a glossy off-white ABS body whose top plate is perforated, so every Hole
 *   is a real opening: a chamfered funnel down a square shaft to the dark
 *   socket, with the tin-plated contact clip glinting inside;
 * - a recessed centre channel between rows e and f;
 * - crisp printed red and blue rail lines, + and − marks, row letters and
 *   column numbers, and dovetail tabs along the far edge.
 *
 * All 830 Holes are one instanced mesh (their shading baked into vertex
 * colours), and their clips another, so the board stays a few draw calls.
 */

const RAIL_RED = 0xc8342a;
const RAIL_BLUE = 0x2456c4;
/** The top plate the Holes go through (mm). */
const PLATE = 2;
/** A Hole's opening at the top, and its square shaft below the funnel (mm). */
const MOUTH = 1.45;
const SHAFT = 0.9;
const FUNNEL = 0.45;

let abs: MeshPhysicalNodeMaterial | null = null;
/** Moulded ABS: warm off-white, a little glossy, with the faint mottle of the moulding. */
function absPlastic(): MeshPhysicalNodeMaterial {
  if (!abs) {
    abs = new MeshPhysicalNodeMaterial();
    const mottle = mx_noise_float(positionLocal.mul(0.9)).mul(0.012);
    abs.colorNode = color(0xebe8df).sub(mottle);
    abs.roughness = 0.42;
    abs.metalness = 0;
    abs.clearcoat = 0.25;
    abs.clearcoatRoughness = 0.35;
    abs.name = 'breadboard:abs';
  }
  return abs;
}

let holeShade: MeshStandardNodeMaterial | null = null;
/** The inside of a Hole: the same ABS, shaded by vertex colours from light to near black. */
function holeMaterial(): MeshStandardNodeMaterial {
  if (!holeShade) {
    holeShade = new MeshStandardNodeMaterial();
    holeShade.vertexColors = true;
    // The funnel and shaft are seen from inside.
    holeShade.side = BackSide;
    holeShade.roughness = 0.6;
    holeShade.metalness = 0;
    holeShade.name = 'breadboard:hole';
  }
  return holeShade;
}

/** Paints every vertex of a geometry one grey level (0–1), or a gradient by height. */
function shade(g: BufferGeometry, top: number, bottom = top): BufferGeometry {
  const position = g.getAttribute('position');
  g.computeBoundingBox();
  const { min, max } = g.boundingBox!;
  const span = max.y - min.y || 1;
  const colours = new Float32Array(position.count * 3);
  for (let i = 0; i < position.count; i++) {
    const t = (position.getY(i) - min.y) / span;
    const v = bottom + (top - bottom) * t;
    colours.set([v, v * 0.995, v * 0.98], i * 3);
  }
  g.setAttribute('color', new BufferAttribute(colours, 3));
  return g;
}

/** A square open frustum (4-sided cylinder turned 45°), `top`/`bottom` the square widths. */
function squareFrustum(top: number, bottom: number, height: number): BufferGeometry {
  const g = new CylinderGeometry(top / Math.SQRT2, bottom / Math.SQRT2, height, 4, 1, true);
  g.rotateY(Math.PI / 4);
  g.translate(0, height / 2, 0);
  return g;
}

/** Merges geometries, keeping their vertex colours (the kit's merge keeps only position, normal and uv). */
function mergeShaded(geos: readonly BufferGeometry[]): BufferGeometry {
  const out = mergeGeometries(geos);
  const parts = geos.map((g) => (g.index ? g.toNonIndexed() : g));
  const colours = new Float32Array(out.getAttribute('position').count * 3);
  let offset = 0;
  for (const g of parts) {
    const c = g.getAttribute('color');
    if (c) colours.set(c.array as Float32Array, offset * 3);
    offset += g.getAttribute('position').count;
  }
  out.setAttribute('color', new BufferAttribute(colours, 3));
  return out;
}

/** One Hole, its top at y = 0: the chamfer, the shaft and the socket floor, shaded inward. */
function holeGeometry(): BufferGeometry {
  const funnel = shade(squareFrustum(MOUTH, SHAFT, FUNNEL), 0.62, 0.22);
  funnel.translate(0, -FUNNEL, 0);
  const shaft = shade(squareFrustum(SHAFT, SHAFT, PLATE - FUNNEL), 0.12, 0.02);
  shaft.translate(0, -PLATE, 0);
  const floor = shade(box(SHAFT, 0.01, SHAFT), 0.015);
  floor.translate(0, -PLATE, 0);
  return mergeShaded([funnel, shaft, floor]);
}

/** The two tin-plated leaves of a contact clip, seen down the shaft. */
function clipGeometry(): BufferGeometry {
  const leaves = [-1, 1].map((side) => {
    const leaf = box(SHAFT * 0.7, 0.5, 0.06);
    leaf.rotateX(side * 0.3);
    leaf.translate(0, -PLATE + 0.02, side * SHAFT * 0.32);
    return leaf;
  });
  return mergeGeometries(leaves);
}

/** The outline of the board seen from above, with its corners chamfered as the core is. */
function outline(shape: Shape | Path, W: number, Dp: number, c: number): void {
  const w = W / 2 - c;
  const d = Dp / 2 - c;
  shape.moveTo(-w, -d - c);
  shape.lineTo(w, -d - c);
  shape.lineTo(w + c, -d);
  shape.lineTo(w + c, d);
  shape.lineTo(w, d + c);
  shape.lineTo(-w, d + c);
  shape.lineTo(-w - c, d);
  shape.lineTo(-w - c, -d);
  shape.closePath();
}

/** A rectangular hole in the plate (x, z centre; size), wound against the outline. */
function rectHole(x: number, z: number, w: number, d: number): Path {
  // Shape y is -z once the plate is turned to lie flat.
  const path = new Path();
  path.moveTo(x - w / 2, -z - d / 2);
  path.lineTo(x - w / 2, -z + d / 2);
  path.lineTo(x + w / 2, -z + d / 2);
  path.lineTo(x + w / 2, -z - d / 2);
  path.closePath();
  return path;
}

/** A breadboard's columns and rail length: the full-size one's unless its params say. */
function shapeOf(def: BoardDefinition): {
  columns: number;
  railLength: number;
  columnX: (column: number) => number;
} {
  const columns = Number(def.geometry.params?.columns ?? BREADBOARD_COLUMNS);
  const railLength = Number(def.geometry.params?.railLength ?? BREADBOARD_RAIL_LENGTH);
  const p = def.layout.pitch;
  return { columns, railLength, columnX: (column) => (column - (columns + 1) / 2) * p };
}

/** Builds a breadboard procedurally: body, instanced Holes, rail stripes, silkscreen. */
export function breadboardTemplate(cache: GeometryCache, def: BoardDefinition): Object3D {
  return cache.template(`board:${def.id}`, () => {
    const g = new Group();
    g.name = def.id;
    const { x: W, y: H, z: Dp } = def.layout.size;
    const { columns, railLength, columnX } = shapeOf(def);
    const channel = { w: W - 6, d: 2.6 };

    // The solid core under the perforated top plate.
    const body = mesh(
      cache.part(`bb:body:${def.id}`, () => {
        const shape = new Shape();
        outline(shape, W, Dp, 1.2);
        const geo = new ExtrudeGeometry(shape, { depth: H - PLATE + 0.02, bevelEnabled: false });
        geo.rotateX(-Math.PI / 2);
        return geo;
      }),
      absPlastic(),
      'body',
    );
    g.add(body);

    // The top plate: one moulding with a square opening for every Hole and the centre channel.
    g.add(
      mesh(
        cache.part(`bb:plate:${def.id}`, () => {
          const shape = new Shape();
          outline(shape, W, Dp, 1.2);
          for (const hole of def.layout.holes)
            shape.holes.push(rectHole(hole.x, hole.z, MOUTH, MOUTH));
          shape.holes.push(rectHole(0, 0, channel.w, channel.d));
          const geo = new ExtrudeGeometry(shape, { depth: PLATE, bevelEnabled: false });
          geo.rotateX(-Math.PI / 2);
          geo.translate(0, H - PLATE, 0);
          return geo;
        }),
        absPlastic(),
        'body-top',
      ),
    );

    // The centre channel's floor, in shadow.
    g.add(
      mesh(
        cache.part(`bb:channel:${def.id}`, () => {
          const geo = box(channel.w, 0.05, channel.d);
          geo.translate(0, H - PLATE, 0);
          return geo;
        }),
        plastic(0xb9b6ad, 0.8),
        'channel',
      ),
    );

    // Holes: one instanced chamfered socket per Hole, and its contact clip.
    const holes = new InstancedMesh(
      cache.part('bb:hole', holeGeometry),
      holeMaterial(),
      def.layout.holes.length,
    );
    holes.name = 'holes';
    holes.receiveShadow = true;
    const clips = new InstancedMesh(
      cache.part('bb:clip', clipGeometry),
      metal(0x8f9398, 0.38),
      def.layout.holes.length,
    );
    clips.name = 'hole-clips';
    const m = new Matrix4();
    def.layout.holes.forEach((hole, i) => {
      m.makeTranslation(hole.x, H, hole.z);
      holes.setMatrixAt(i, m);
      clips.setMatrixAt(i, m);
    });
    holes.instanceMatrix.needsUpdate = true;
    clips.instanceMatrix.needsUpdate = true;
    g.add(holes, clips);

    // Rail stripes: red beside + rails, blue beside − rails, printed flush on the plate.
    const railStripe = (z: number, hex: number, key: string) => {
      const geo = cache.part(`bb:stripe:${def.id}:${key}`, () => {
        const s = box(columnX(columns) - columnX(1), 0.02, 0.45);
        s.translate(0, H + 0.005, z);
        return s;
      });
      const stripe = mesh(geo, plastic(hex, 0.45), `stripe-${key}`);
      stripe.castShadow = false;
      g.add(stripe);
    };
    const p = def.layout.pitch;
    const railZ = (id: string) => def.layout.holes.find((h) => h.id === `${id}1`)?.z ?? 0;
    if (railLength > 0) {
      railStripe(railZ('tp') - p * 0.75, RAIL_RED, 'tp');
      railStripe(railZ('tn') + p * 0.75, RAIL_BLUE, 'tn');
      railStripe(railZ('bn') - p * 0.75, RAIL_BLUE, 'bn');
      railStripe(railZ('bp') + p * 0.75, RAIL_RED, 'bp');
    }

    // Dovetail tabs along the far edge, for joining boards side by side.
    g.add(
      mesh(
        cache.part(`bb:dovetails:${def.id}`, () => {
          const tabs: BufferGeometry[] = [];
          const spots = W > 60 ? [-W * 0.36, -W * 0.12, W * 0.12, W * 0.36] : [-W * 0.25, W * 0.25];
          for (const x of spots) {
            const tab = new Shape();
            tab.moveTo(-1.6, 0);
            tab.lineTo(1.6, 0);
            tab.lineTo(2.4, 1.8);
            tab.lineTo(-2.4, 1.8);
            tab.closePath();
            const geo = new ExtrudeGeometry(tab, { depth: H * 0.55, bevelEnabled: false });
            // Shape y runs out from the edge (towards -z); the extrusion stands up.
            geo.rotateX(-Math.PI / 2);
            geo.translate(x, 0.4, -Dp / 2 + 0.05);
            tabs.push(geo);
          }
          return mergeGeometries(tabs);
        }),
        absPlastic(),
        'dovetails',
      ),
    );

    const label = silkscreen(def);
    if (label) g.add(label);
    return g;
  });
}

/** Row letters, column numbers, rail signs and the rail grooves, drawn on one canvas texture. */
function silkscreen(def: BoardDefinition): Object3D | null {
  const { x: W, y: H, z: Dp } = def.layout.size;
  const { columns, railLength, columnX } = shapeOf(def);
  const scale = 22; // texture pixels per millimetre
  const tex = canvasTexture(Math.round(W * scale), Math.round(Dp * scale), (ctx) => {
    const toPx = (x: number, z: number): [number, number] => [
      (x + W / 2) * scale,
      (z + Dp / 2) * scale,
    ];
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    const railZ = (id: string) => def.layout.holes.find((h) => h.id === `${id}1`)?.z ?? 0;
    const p = def.layout.pitch;
    // The faint moulded seams that set each pair of rails off from the terminal strips.
    ctx.fillStyle = 'rgba(120, 112, 98, 0.22)';
    for (const z of railLength > 0 ? [railZ('tn') + p * 1.5, railZ('bn') - p * 1.5] : []) {
      const [x0, y] = toPx(-W / 2 + 1.5, z);
      ctx.fillRect(x0, y - 0.15 * scale, (W - 3) * scale, 0.3 * scale);
    }
    ctx.fillStyle = '#4a4a4a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const font = (mm: number, weight = 500) =>
      `${weight} ${Math.round(mm * scale)}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
    ctx.font = font(1.7);
    for (const row of BREADBOARD_ROWS) {
      for (const x of [columnX(0) + 0.3, columnX(columns + 1) - 0.3]) {
        ctx.fillText(row, ...toPx(x, rowZ(row)));
      }
    }
    ctx.font = font(1.35);
    for (let c = 1; c <= columns; c++) {
      const last = c === columns && columns < BREADBOARD_COLUMNS;
      if (c !== 1 && c % 5 !== 0 && !last) continue;
      ctx.fillText(String(c), ...toPx(columnX(c), rowZ('a') + p * 1.0));
      ctx.fillText(String(c), ...toPx(columnX(c), rowZ('j') - p * 1.0));
    }
    ctx.font = font(2.1, 700);
    if (railLength === 0) return;
    for (const [id, sign, colour] of [
      ['tp', '+', '#c8342a'],
      ['tn', '−', '#2456c4'],
      ['bn', '−', '#2456c4'],
      ['bp', '+', '#c8342a'],
    ] as const) {
      ctx.fillStyle = colour;
      for (const x of [columnX(0), columnX(columns + 1)]) ctx.fillText(sign, ...toPx(x, railZ(id)));
    }
  });
  if (!tex) return null;
  const geo = new PlaneGeometry(W, Dp);
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, H + 0.01, 0);
  const label = mesh(geo, printed(tex, `silkscreen:${def.id}`), 'silkscreen');
  label.castShadow = false;
  label.receiveShadow = false;
  label.renderOrder = 1;
  return label;
}
