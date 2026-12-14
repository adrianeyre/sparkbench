import {
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  Path,
  PlaneGeometry,
  RingGeometry,
  CircleGeometry,
  Shape,
  type BufferGeometry,
  type Object3D,
} from 'three/webgpu';
import {
  STRIPBOARD_COLUMNS,
  STRIPBOARD_ROWS,
  stripboardColumnX,
  stripboardRowZ,
  type BoardDefinition,
} from '../../model';
import type { GeometryCache } from './cache';
import { canvasTexture, mesh } from './helpers';
import { Kit } from './parts';
import { cavity, metal, moulded, printed } from '../materials';

/**
 * A stripboard (#268, ADR-0097), built like the real thing: a 1.6 mm board of
 * brown SRBP (paper bonded with phenolic resin) drilled 1.0 mm at every Hole,
 * plain on top but for a faint printed grid of row letters and column numbers,
 * and, on the underside, a bright copper strip 2.0 mm wide along each row of
 * Holes (0.54 mm gaps between them), drilled through at every Hole. The
 * strips are one instanced mesh and the drilled bores another, so the board
 * stays a few draw calls. Track cuts are drawn under it by `buildTrackCuts`.
 */

/** Bright rolled copper, and the drill (mm). */
const COPPER = 0xd8895a;
const DRILL = 0.5;
/** A copper strip's width and thickness (mm). */
const STRIP_W = 2.0;
const STRIP_T = 0.035;
/** Brown SRBP laminate, and the paler paper a drill bit leaves bare. */
export const SRBP = 0x9c6634;
export const SRBP_CUT = 0xc39363;

/** The SRBP board: matte, with the paper's faint grain. */
export function srbp(hex = SRBP) {
  return moulded(hex, 0.78);
}

/** The board outline with small corner radii. */
function outline(W: number, Dp: number, r: number): Shape {
  const s = new Shape();
  const w = W / 2;
  const d = Dp / 2;
  s.moveTo(-w + r, -d);
  s.lineTo(w - r, -d);
  s.absarc(w - r, -d + r, r, -Math.PI / 2, 0, false);
  s.lineTo(w, d - r);
  s.absarc(w - r, d - r, r, 0, Math.PI / 2, false);
  s.lineTo(-w + r, d);
  s.absarc(-w + r, d - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-w, -d + r);
  s.absarc(-w + r, -d + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

/** One copper strip along x (centred on z = 0), drilled at every column, its face down at y = 0. */
function stripGeometry(length: number): BufferGeometry {
  const s = new Shape();
  s.moveTo(-length / 2, -STRIP_W / 2);
  s.lineTo(length / 2, -STRIP_W / 2);
  s.lineTo(length / 2, STRIP_W / 2);
  s.lineTo(-length / 2, STRIP_W / 2);
  s.closePath();
  for (let c = 1; c <= STRIPBOARD_COLUMNS; c++) {
    const hole = new Path();
    hole.absarc(stripboardColumnX(c), 0, DRILL, 0, Math.PI * 2, true);
    s.holes.push(hole);
  }
  const geo = new ExtrudeGeometry(s, { depth: STRIP_T, bevelEnabled: false, curveSegments: 14 });
  // Shape y → −z; the extrusion runs down from the board's underside.
  geo.rotateX(Math.PI / 2);
  return geo;
}

/** Builds a stripboard procedurally: drilled board, copper strips underneath, printed grid. */
export function stripboardTemplate(cache: GeometryCache, def: BoardDefinition): Object3D {
  return cache.template(`board:${def.id}`, () => {
    const g = new Group();
    g.name = def.id;
    const { x: W, y: H, z: Dp } = def.layout.size;
    const pads = def.layout.pads;
    const body = mesh(
      cache.part(`sb:body:${def.id}`, () => {
        const shape = outline(W, Dp, 0.6);
        for (const pad of pads) {
          // Shape y is -z once the board lies flat.
          const hole = new Path();
          hole.absarc(pad.x, -pad.z, DRILL, 0, Math.PI * 2, true);
          shape.holes.push(hole);
        }
        const geo = new ExtrudeGeometry(shape, {
          depth: H,
          bevelEnabled: false,
          curveSegments: 10,
        });
        geo.rotateX(-Math.PI / 2);
        return geo;
      }),
      srbp(),
      'body',
    );
    g.add(body);

    // The drilled bores: bare paper, seen from inside.
    const bores = new InstancedMesh(
      cache.part('sb:bore', () => {
        const geo = new CylinderGeometry(DRILL, DRILL, H + 0.02, 12, 1, true);
        // Turned inside out so the inner wall faces the eye.
        geo.scale(-1, 1, 1);
        geo.translate(0, H / 2, 0);
        return geo;
      }),
      moulded(0x5a3a1c, 0.9),
      pads.length,
    );
    bores.name = 'pad-holes';
    const m = new Matrix4();
    pads.forEach((pad, i) => {
      m.makeTranslation(pad.x, -0.01, pad.z);
      bores.setMatrixAt(i, m);
    });
    bores.instanceMatrix.needsUpdate = true;
    g.add(bores);

    // The copper strips on the underside, one per row.
    const length = (STRIPBOARD_COLUMNS + 0.6) * def.layout.pitch;
    const strips = new InstancedMesh(
      cache.part('sb:strip', () => stripGeometry(length)),
      metal(COPPER, 0.3),
      STRIPBOARD_ROWS.length,
    );
    strips.name = 'copper-strips';
    STRIPBOARD_ROWS.forEach((row, i) => {
      m.makeTranslation(0, 0, stripboardRowZ(row));
      strips.setMatrixAt(i, m);
    });
    strips.instanceMatrix.needsUpdate = true;
    strips.castShadow = false;
    g.add(strips);

    const label = printedGrid(def);
    if (label) g.add(label);
    return g;
  });
}

/** Row letters and every fifth column number, faintly printed on the plain top. */
function printedGrid(def: BoardDefinition): Object3D | null {
  const { x: W, y: H, z: Dp } = def.layout.size;
  const scale = 22;
  const tex = canvasTexture(Math.round(W * scale), Math.round(Dp * scale), (ctx) => {
    const toPx = (x: number, z: number): [number, number] => [
      (x + W / 2) * scale,
      (z + Dp / 2) * scale,
    ];
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.fillStyle = 'rgba(52, 30, 12, 0.7)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `600 ${Math.round(1.2 * scale)}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
    for (const row of STRIPBOARD_ROWS) {
      ctx.fillText(row.toUpperCase(), ...toPx(stripboardColumnX(0) + 0.9, stripboardRowZ(row)));
    }
    const first = STRIPBOARD_ROWS[0]!;
    for (let c = 1; c <= STRIPBOARD_COLUMNS; c++) {
      if (c !== 1 && c % 5 !== 0) continue;
      ctx.fillText(String(c), ...toPx(stripboardColumnX(c), stripboardRowZ(first) + 1.7));
    }
  });
  if (!tex) return null;
  const geo = new PlaneGeometry(W, Dp);
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, H + 0.01, 0);
  const label = mesh(geo, printed(tex, `print:${def.id}`), 'print');
  label.castShadow = false;
  label.renderOrder = 1;
  return label;
}

/** A Track cut's spot-face: the radius (mm) of copper a 3.5 mm drill takes off round the Hole. */
export const CUT_RADIUS = 1.75;

/**
 * One Track cut as seen from under the board, centred on its Hole with the
 * board's underside at y = 0: the shallow cone a hand drill spun in the Hole
 * leaves, bare pale paper where the strip was, the bright freshly cut copper
 * edge round it, and the dark Hole in the middle.
 */
export function trackCutTemplate(cache: GeometryCache): Object3D {
  return cache.template('track-cut', () => {
    const kit = new Kit();
    // The cone: bare paper, a touch into the board at the middle.
    const cone = new RingGeometry(DRILL, CUT_RADIUS, 40, 4);
    const position = cone.getAttribute('position');
    cone.rotateX(Math.PI / 2);
    for (let i = 0; i < position.count; i++) {
      const r = Math.hypot(position.getX(i), position.getZ(i));
      position.setY(i, -STRIP_T - 0.02 + ((CUT_RADIUS - r) / (CUT_RADIUS - DRILL)) * 0.01);
    }
    cone.computeVertexNormals();
    kit.add(srbp(SRBP_CUT), cone);
    // The cut edge of the strip: a thin bright ring of copper.
    const edge = new RingGeometry(CUT_RADIUS - 0.02, CUT_RADIUS + 0.12, 48, 1);
    edge.rotateX(Math.PI / 2);
    edge.translate(0, -STRIP_T - 0.012, 0);
    kit.add(metal(0xe8a070, 0.18), edge);
    const hole = new CircleGeometry(DRILL, 24);
    hole.rotateX(Math.PI / 2);
    hole.translate(0, -STRIP_T - 0.025, 0);
    kit.add(cavity(), hole);
    const g = new Group();
    kit.into(g, cache, 'track-cut', 'track-cut');
    for (const c of g.children) c.castShadow = false;
    return g;
  });
}
