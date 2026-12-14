import {
  BackSide,
  CapsuleGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  InstancedMesh,
  LatheGeometry,
  Matrix4,
  MeshPhysicalNodeMaterial,
  MeshStandardNodeMaterial,
  Path,
  PlaneGeometry,
  Shape,
  Vector2,
  type BufferGeometry,
  type Object3D,
} from 'three/webgpu';
import { color, mx_noise_float, positionLocal } from 'three/tsl';
import {
  PERFBOARD_COLUMNS,
  PERFBOARD_ROWS,
  perfboardColumnX,
  perfboardRowZ,
  type BoardDefinition,
} from '../../model';
import type { GeometryCache } from './cache';
import { canvasTexture, mesh } from './helpers';
import { metal, printed } from '../materials';

/**
 * A perfboard (#104), built like the real thing: a green glass-fibre board
 * drilled right through at every Pad, each hole plated with copper and
 * ringed by a bright copper Pad, with white legends. The Pads and their
 * plated barrels are one instanced mesh each.
 */

/** Bright copper for the Pads, and fresh, shiny solder. */
const COPPER = 0xd48a5c;
const SOLDER = 0xd3d7da;
/** The drilled hole and its copper Pad (radii, mm). */
const DRILL = 0.5;
const PAD = 0.86;

/** Solder, shared by joints and bridges: bright and nearly mirror-smooth while fresh. */
export function solderMaterial() {
  return metal(SOLDER, 0.14);
}

let mask: MeshPhysicalNodeMaterial | null = null;
/** Green solder mask over glass fibre: glossy, with only the finest grain. */
function boardMask(): MeshPhysicalNodeMaterial {
  if (!mask) {
    mask = new MeshPhysicalNodeMaterial();
    mask.colorNode = color(0x1d6a43).add(mx_noise_float(positionLocal.mul(4)).mul(0.008));
    mask.roughness = 0.38;
    mask.metalness = 0;
    mask.clearcoat = 0.6;
    mask.clearcoatRoughness = 0.25;
    mask.name = 'perfboard:mask';
  }
  return mask;
}

let barrel: MeshStandardNodeMaterial | null = null;
/** The copper plating inside a drilled hole, seen from inside. */
function barrelMaterial(): MeshStandardNodeMaterial {
  if (!barrel) {
    barrel = new MeshStandardNodeMaterial({ color: 0x8a5a3a, roughness: 0.45, metalness: 1 });
    barrel.side = BackSide;
    barrel.name = 'perfboard:barrel';
  }
  return barrel;
}

/** A Pad: a flat copper annulus round the hole, its edges softly rounded like plating. */
function padGeometry(): BufferGeometry {
  const profile = [
    new Vector2(DRILL, -0.01),
    new Vector2(DRILL + 0.02, 0.045),
    new Vector2(DRILL + 0.08, 0.06),
    new Vector2(PAD - 0.06, 0.06),
    new Vector2(PAD - 0.01, 0.04),
    new Vector2(PAD, -0.01),
  ];
  // Outer edge first, so the faces look up and out.
  return new LatheGeometry(profile.reverse(), 28);
}

/** The board outline with its corners chamfered. */
function outline(W: number, Dp: number, c: number): Shape {
  const shape = new Shape();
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
  return shape;
}

/** Builds a perfboard procedurally (#104): a drilled board with one instanced copper ring per Pad. */
export function perfboardTemplate(cache: GeometryCache, def: BoardDefinition): Object3D {
  return cache.template(`board:${def.id}`, () => {
    const g = new Group();
    g.name = def.id;
    const { x: W, y: H, z: Dp } = def.layout.size;
    const pads = def.layout.pads;
    const body = mesh(
      cache.part(`pb:body:${def.id}`, () => {
        const shape = outline(W, Dp, 0.8);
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
      boardMask(),
      'body',
    );
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);

    const m = new Matrix4();
    // Copper Pads round each hole, top and bottom, and the plating down the hole between them.
    const ring = new InstancedMesh(
      cache.part('pb:pad', padGeometry),
      metal(COPPER, 0.24),
      pads.length,
    );
    ring.name = 'pads';
    const drill = new InstancedMesh(
      cache.part('pb:hole', () => {
        const geo = new CylinderGeometry(DRILL, DRILL, H + 0.04, 14, 1, true);
        geo.translate(0, H / 2, 0);
        return geo;
      }),
      barrelMaterial(),
      pads.length,
    );
    drill.name = 'pad-holes';
    pads.forEach((pad, i) => {
      m.makeTranslation(pad.x, H, pad.z);
      ring.setMatrixAt(i, m);
      m.makeTranslation(pad.x, -0.02, pad.z);
      drill.setMatrixAt(i, m);
    });
    ring.instanceMatrix.needsUpdate = true;
    drill.instanceMatrix.needsUpdate = true;
    g.add(ring, drill);

    // The Pads on the underside, seen from the bottom view.
    const under = new InstancedMesh(
      cache.part('pb:pad', padGeometry),
      metal(COPPER, 0.24),
      pads.length,
    );
    under.name = 'pads-under';
    const flip = new Matrix4().makeRotationX(Math.PI);
    pads.forEach((pad, i) => {
      m.makeTranslation(pad.x, 0, pad.z).multiply(flip);
      under.setMatrixAt(i, m);
    });
    under.instanceMatrix.needsUpdate = true;
    g.add(under);

    const label = silkscreen(def);
    if (label) g.add(label);
    return g;
  });
}

/** Row letters and every fifth column number, drawn on one canvas texture. */
function silkscreen(def: BoardDefinition): Object3D | null {
  const { x: W, y: H, z: Dp } = def.layout.size;
  const scale = 24; // texture pixels per millimetre
  const tex = canvasTexture(Math.round(W * scale), Math.round(Dp * scale), (ctx) => {
    const toPx = (x: number, z: number): [number, number] => [
      (x + W / 2) * scale,
      (z + Dp / 2) * scale,
    ];
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.fillStyle = '#eef2ec';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `600 ${Math.round(1.25 * scale)}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
    for (const row of PERFBOARD_ROWS) {
      ctx.fillText(row, ...toPx(perfboardColumnX(0) + 0.7, perfboardRowZ(row)));
    }
    const nearRow = PERFBOARD_ROWS[0]!;
    for (let c = 1; c <= PERFBOARD_COLUMNS; c++) {
      if (c !== 1 && c % 5 !== 0) continue;
      ctx.fillText(String(c), ...toPx(perfboardColumnX(c), perfboardRowZ(nearRow) + 1.9));
    }
  });
  if (!tex) return null;
  const geo = new PlaneGeometry(W, Dp);
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, H + 0.02, 0);
  const label = mesh(geo, printed(tex, `silkscreen:${def.id}`), 'silkscreen');
  label.castShadow = false;
  label.renderOrder = 1;
  return label;
}

/**
 * A Solder joint: a concave fillet that wets the whole Pad and climbs the
 * Pin, as a good joint does — wide and flat at the Pad, drawn up to a point.
 */
export function solderJointGeometry(cache: GeometryCache): BufferGeometry {
  return cache.part('solder:joint', () => {
    const profile: Vector2[] = [new Vector2(0, 0)];
    const steps = 10;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      // Concave: the radius falls quickly at first, then slowly up the Pin.
      const r = 0.34 + (PAD + 0.04 - 0.34) * Math.pow(1 - t, 2.4);
      profile.push(new Vector2(r, 0.02 + t * 0.95));
    }
    profile.push(new Vector2(0.3, 1.02), new Vector2(0, 1.05));
    return new LatheGeometry(profile, 24);
  });
}

/**
 * A Solder bridge one pitch long, lying along x from x = 0 to x = `length`, on
 * y = 0. The scene turns and places it between two Pads.
 */
export function solderBridgeGeometry(cache: GeometryCache, length: number): BufferGeometry {
  return cache.part(`solder:bridge:${length}`, () => {
    const g = new CapsuleGeometry(0.5, length, 6, 16);
    g.rotateZ(Math.PI / 2);
    g.scale(1, 0.55, 1);
    g.translate(length / 2, 0.25, 0);
    return g;
  });
}
