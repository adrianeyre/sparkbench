import {
  ExtrudeGeometry,
  Group,
  LatheGeometry,
  MeshPhysicalNodeMaterial,
  MeshStandardNodeMaterial,
  PlaneGeometry,
  Shape,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  type BufferGeometry,
  type Material,
  type Object3D,
} from 'three/webgpu';
import { atan, color, float, mix, positionLocal } from 'three/tsl';
import { PITCH_MM as P, type ComponentDefinition, type Settings } from '../../model';
import {
  brushed,
  cavity,
  ceramic,
  epoxy,
  fibreglass,
  goldPlate,
  metal,
  moulded,
  nickel,
  plastic,
  printed,
  solderMask,
  tin,
  translucent,
} from '../materials';
import type { GeometryCache } from './cache';
import { LEAD_DEPTH, bentLeg, box, canvasTexture, cylinderX, cylinderY, mesh } from './helpers';
import {
  cellCoat,
  chip,
  copperArt,
  dippedBead,
  gl55,
  gullPackage,
  Kit,
  lotCode,
  maleHeader,
  mergeGeometries,
  modulePcb,
  mountingHole,
  packageMarking,
  pcbPrint,
  reedCapsule,
  roundedBox,
  silkText,
  solderJoint,
  sot23,
  traceColour,
} from './parts';
import { slideSwitchModel } from './switches';
import { SOT223, TO126, TO220, sot223Package, to126Body, to220Body } from './parts';

/**
 * 3D models for the extra Components: inductors (drum, toroid, axial, ferrite
 * bead, solenoid), fuses (glass, resettable, blade), the TO-220 package,
 * slide, toggle and lever switches, flat resistive sensors, 3-pin sensor
 * modules and the ball tilt switch. Each is modelled on the real part — its
 * proportions, finishes and markings — procedurally (no model files), and
 * every lead ends down in its Hole so a Pin can be moved to another Hole.
 */

type Builder = (cache: GeometryCache, settings: Settings, def: ComponentDefinition) => Object3D;

const D = -LEAD_DEPTH;

// ---------------------------------------------------------------------------
// Shared pieces
// ---------------------------------------------------------------------------

/** A straight lead from inside the Hole up to `top`. */
function lead(cache: GeometryCache, x: number, z: number, top: number, key: string): Object3D {
  return mesh(
    cache.part(`${key}:${x}:${z}:${top}`, () =>
      bentLeg([
        [x, D, z],
        [x, top / 2, z],
        [x, top, z],
      ]),
    ),
    tin(),
  );
}

/** Pin offsets in millimetres. */
const pinSpots = (def: ComponentDefinition) =>
  def.pins.map((p) => ({ x: p.offset.x * P, z: p.offset.z * P }));

/** A body of revolution about y from (radius, height) points. */
function lathe(points: readonly (readonly [number, number])[], segments = 40): BufferGeometry {
  return new LatheGeometry(
    points.map(([r, y]) => new Vector2(Math.max(0, r), y)),
    segments,
  );
}

/** A cylinder lying along z (front to back), centred on the origin. */
function cylinderZ(radius: number, length: number, segments = 32): BufferGeometry {
  const g = cylinderY(radius, length, segments);
  g.translate(0, -length / 2, 0);
  g.rotateX(Math.PI / 2);
  return g;
}

const local = new Map<string, Material>();

/** Clear glass (a fuse tube, a reed capsule): thin, glossy and see-through. */
function glass(hex = 0xeaf4f6, opacity = 0.3): Material {
  const key = `glass:${hex}:${opacity}`;
  let m = local.get(key);
  if (!m) {
    const g = new MeshPhysicalNodeMaterial();
    g.color.setHex(hex);
    g.roughness = 0.04;
    g.metalness = 0;
    g.clearcoat = 1;
    g.clearcoatRoughness = 0.02;
    g.transparent = true;
    g.opacity = opacity;
    g.depthWrite = false;
    g.name = key;
    m = g;
    local.set(key, m);
  }
  return m;
}

/**
 * Stainless wire mesh (a gas sensor's flame arrestor) on a cap centred on
 * its own origin: a fine square weave of holes round its side and over its top.
 */
function wireMesh(): Material {
  let m = local.get('wire-mesh');
  if (!m) {
    const s = new MeshStandardNodeMaterial();
    const k = 3.6;
    const p = positionLocal;
    const around = atan(p.z, p.x).mul(4.6 * k);
    const side = around.sin().mul(p.y.mul(k * 1.6).sin());
    const top = p.x
      .mul(k * 1.6)
      .sin()
      .mul(p.z.mul(k * 1.6).sin());
    const weave = p.y.greaterThan(3.1).select(top, side);
    const holes = weave.greaterThan(0.25).select(float(1), float(0));
    s.colorNode = mix(color(0xc9ccd0), color(0x141414), holes);
    s.metalnessNode = mix(float(1), float(0), holes);
    s.roughnessNode = mix(float(0.3), float(0.9), holes);
    s.name = 'wire-mesh';
    m = s;
    local.set('wire-mesh', m);
  }
  return m;
}

/** Enamelled copper winding wire. */
const copper = () => metal(0xc06a32, 0.28);

/**
 * A picture drawn on a canvas, laid on a plane `w` × `h` mm: lying flat at
 * `at` (facing +y), or standing facing +z with `vertical`. Null without a DOM.
 */
function picture(
  key: string,
  w: number,
  h: number,
  at: { x: number; y: number; z: number },
  draw: (ctx: CanvasRenderingContext2D, s: number) => void,
  vertical = false,
): Object3D | null {
  const s = Math.min(64, 2048 / Math.max(w, h));
  const tex = canvasTexture(Math.round(w * s), Math.round(h * s), (ctx) => {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    draw(ctx, s);
  });
  if (!tex) return null;
  const geo = new PlaneGeometry(w, h);
  if (!vertical) geo.rotateX(-Math.PI / 2);
  geo.translate(at.x, at.y, at.z);
  const m = mesh(geo, printed(tex, `extras:${key}`), 'marking');
  m.castShadow = false;
  m.renderOrder = 1;
  return m;
}

/** A round 5 mm through-hole LED body (lens, flange) standing on y = 0. */
function led5(height = 5.8, r = 2.5): BufferGeometry {
  const pts: [number, number][] = [
    [0, 0],
    [r + 0.4, 0],
    [r + 0.4, 1],
    [r, 1],
    [r, height - r],
  ];
  for (let i = 1; i <= 8; i++) {
    const a = (i / 8) * (Math.PI / 2);
    pts.push([r * Math.cos(a), height - r + r * Math.sin(a)]);
  }
  return lathe(pts, 32);
}

// ---------------------------------------------------------------------------
// Inductors
// ---------------------------------------------------------------------------

// The passives' kit pieces (#307), imported here so the passives merge cleanly.
import { formedLead, revolveX, revolveY } from './parts';
import { CatmullRomCurve3, CylinderGeometry, TubeGeometry, Vector3 } from 'three/webgpu';
import { resistorColourBands } from '../../model';
import { BAND_HEX } from '../materials';

/**
 * Printing wrapped round part of a cylinder lying along x (a fuse cap's
 * etching, a coil's tape), text running along the axis. `from`/`span` are
 * the angle round x, 0 facing +z. Null without a DOM.
 */
function wrapAlongX(
  key: string,
  c: { readonly r: number; readonly len: number; readonly from: number; readonly span: number },
  at: { readonly x: number; readonly y: number; readonly z: number },
  lines: readonly string[],
  colour: string,
): Object3D | null {
  const around = c.r * c.span;
  const s = Math.min(64, 2048 / Math.max(around, c.len));
  const w = Math.max(2, Math.round(c.len * s));
  const h = Math.max(2, Math.round(around * s));
  const tex = canvasTexture(h, w, (ctx) => {
    ctx.clearRect(0, 0, h, w);
    ctx.save();
    ctx.translate(0, w);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = colour;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const row = h / lines.length;
    for (const [i, line] of lines.entries()) {
      let px = row * 0.72;
      ctx.font = `600 ${px}px "Inter", system-ui, sans-serif`;
      const width = ctx.measureText(line).width;
      if (width > w * 0.94) px *= (w * 0.94) / width;
      ctx.font = `600 ${px}px "Inter", system-ui, sans-serif`;
      ctx.fillText(line, w / 2, (i + 0.5) * row);
    }
    ctx.restore();
  });
  if (!tex) return null;
  const geo = new CylinderGeometry(c.r, c.r, c.len, 48, 1, true, c.from, c.span);
  geo.rotateZ(-Math.PI / 2);
  geo.translate(at.x, at.y, at.z);
  const m = mesh(geo, printed(tex, `extras:wrapx:${key}`), 'marking');
  m.castShadow = false;
  m.renderOrder = 1;
  return m;
}

/** Points along an arc about (cx, cy), for lathe profiles. */
function arcPts(
  cx: number,
  cy: number,
  r: number,
  from: number,
  to: number,
  n: number,
): [number, number][] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = from + ((to - from) * i) / n;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as [number, number];
  });
}

/** Three significant figures, as printed on a part. */
const sig3 = (v: number) => String(Number(v.toPrecision(3)));

/** An inductance in µH as its three-digit code (100 µH → "101", 10 mH → "103", 4.7 µH → "4R7"). */
function inductanceCode(uh: number): string {
  if (uh < 10) return sig3(uh).replace('.', 'R');
  const exp = Math.floor(Math.log10(uh)) - 1;
  return `${Math.round(uh / 10 ** exp)}${exp}`;
}

/** Close-wound turns as a ridged lathe: one ridge per turn of wire `wire` thick, from y0 to y1. */
function turns(r: number, wire: number, y0: number, y1: number, segments = 64): BufferGeometry {
  const n = Math.max(2, Math.floor((y1 - y0) / wire));
  const step = (y1 - y0) / n;
  const pts: [number, number][] = [[r - wire * 0.5, y0]];
  for (let i = 0; i < n; i++)
    for (let j = 0; j <= 4; j++) {
      const a = (j / 4) * Math.PI;
      pts.push([r + (wire / 2) * Math.sin(a), y0 + step * i + (step * j) / 4]);
    }
  pts.push([r - wire * 0.5, y1]);
  return revolveY(pts, segments);
}

/**
 * A wire lead the way a wound part's leads are: enamelled copper out of the
 * winding, the last few millimetres stripped and tinned down into the Hole.
 * Returns the copper run (`from` down to `tinY`) and the tinned end (the Pin's lead).
 */
function woundLead(
  cache: GeometryCache,
  key: string,
  hole: { x: number; z: number },
  tinY: number,
  path: readonly (readonly [number, number, number])[],
  radius: number,
): Object3D[] {
  const enamel = mesh(
    cache.part(`${key}:enamel`, () =>
      formedLead([[hole.x, tinY - 0.15, hole.z], ...path], radius, radius * 2.5),
    ),
    copper(),
  );
  const tinned = mesh(
    cache.part(`${key}:tin`, () =>
      formedLead(
        [
          [hole.x, D, hole.z],
          [hole.x, tinY, hole.z],
        ],
        radius + 0.03,
      ),
    ),
    tin(),
  );
  return [enamel, tinned];
}

/** Colour bands of an inductance in µH (MIL-style: two digits, multiplier, silver ±10 %). */
function inductorBands(henries: number): string[] {
  const uh = Math.max(0.1, henries * 1e6);
  const [a, b, m] = resistorColourBands(uh);
  return [a, b, m, 'silver'];
}

/**
 * Inductors by part, at their datasheet sizes: radial drum-core chokes
 * (`inductor`: Bourns RLB0914, Ø8.7 × 12 mm, 5 mm pitch, 0.65 mm leads;
 * `power-inductor`: RLB1314, Ø11.7 × 12 mm, 7 mm pitch, 0.8 mm leads — RLB
 * datasheet), a wound iron-powder toroid (Micrometals T50-26: OD 12.7, ID
 * 7.7, 4.83 mm high), a colour-coded moulded axial choke (Fastron SMCC:
 * Ø4 × 9.5 mm, 0.6 mm leads), a ferrite bead on its wire, or (with
 * `solenoid`) an open-frame push-pull solenoid.
 */
const inductorBuilder: Builder = (cache, settings, def) => {
  const g = new Group();
  const spots = pinSpots(def);
  const x0 = spots[0]!.x;
  const x1 = spots[spots.length - 1]!.x;
  const cx = (x0 + x1) / 2;
  const id = def.id;
  const kit = new Kit();
  if (def.geometry.params?.solenoid === true) return solenoid(cache, def, g, cx, spots);
  if (id === 'toroidal-inductor') return toroid(cache, g, cx, x0, x1);
  if (id === 'axial-inductor' || id === 'ferrite-bead') {
    const bead = id === 'ferrite-bead';
    if (bead) {
      // A sintered ferrite bead, Ø3.5 × 6 mm with chamfered ends, threaded on
      // a 0.6 mm tinned wire formed down to the Holes.
      const len = 6;
      const r = 1.75;
      const y = 3.2;
      const body = revolveX(
        [
          [-len / 2, 0.36],
          [-len / 2, r - 0.35],
          [-len / 2 + 0.3, r],
          [len / 2 - 0.3, r],
          [len / 2, r - 0.35],
          [len / 2, 0.36],
        ],
        48,
      );
      body.translate(cx, y, 0);
      kit.add(moulded(0x38393b, 0.72), body);
      kit.into(g, cache, 'inductor:bead', 'body');
      for (const [i, x] of [x0, x1].entries())
        g.add(
          mesh(
            cache.part(`inductor:bead:leg:${i}:${x}`, () =>
              formedLead(
                [
                  [x, D, 0],
                  [x, y, 0],
                  [cx + (i === 0 ? -1 : 1) * (len / 2 - 0.6), y, 0],
                ],
                0.3,
                0.9,
              ),
            ),
            tin(),
          ),
        );
      return g;
    }
    // A moulded axial choke: a green epoxy body with rounded ends and its
    // value in MIL colour bands (from the inductance Setting).
    const len = 9.5;
    const r = 2;
    const y = r + 2.2;
    const body = revolveX(
      [
        [-len / 2, 0.32],
        [-len / 2 + 0.05, 0.62],
        [-len / 2 + 0.3, r * 0.82],
        [-len / 2 + 0.8, r],
        [len / 2 - 0.8, r],
        [len / 2 - 0.3, r * 0.82],
        [len / 2 - 0.05, 0.62],
        [len / 2, 0.32],
      ],
      56,
    );
    body.translate(cx, y, 0);
    kit.add(plastic(0x4f9a6a, 0.34), body);
    kit.into(g, cache, 'inductor:axial', 'body');
    const colours = inductorBands(Number(settings.inductance ?? 100e-6));
    const at = [-2.6, -1.5, -0.4, 2.4];
    colours.forEach((c, i) => {
      const geo = cache.part(`inductor:axial:band:${i}`, () => {
        const band = cylinderX(r + 0.015, i === 3 ? 0.7 : 0.6, 56);
        band.translate(cx + at[i]!, y, 0);
        return band;
      });
      const shiny = c === 'gold' || c === 'silver';
      g.add(
        mesh(
          geo,
          shiny ? metal(BAND_HEX[c] ?? 0, 0.34) : plastic(BAND_HEX[c] ?? 0, 0.34),
          `band-${i}`,
        ),
      );
    });
    for (const [i, x] of [x0, x1].entries()) {
      const s = i === 0 ? -1 : 1;
      const end = cx + s * (len / 2);
      const out = end + s * 1.5;
      g.add(
        mesh(
          cache.part(`inductor:axial:leg:${i}:${x}`, () =>
            formedLead(
              [
                [x, D, 0],
                [x, 0.9, 0],
                [out, 0.9, 0],
                [out, y, 0],
                [end - s * 0.25, y, 0],
              ],
              0.3,
              0.8,
            ),
          ),
          tin(),
        ),
      );
    }
    return g;
  }
  // A radial drum-core choke: a sintered ferrite bobbin (its pressing seam
  // round each flange), close-wound with enamelled copper, the winding's ends
  // brought down through the base flange's slots as tinned leads.
  const power = id === 'power-inductor';
  const dia = power ? 11.7 : 8.7;
  const height = 12;
  const pitch = power ? 7 : 5;
  const lead = power ? 0.8 : 0.65;
  const wire = power ? 0.72 : 0.26;
  const flange = power ? 1.4 : 1.1;
  const rF = dia / 2;
  const rCore = power ? 3.4 : 2.6;
  const base = 2.2;
  const ferrite = moulded(0x343437, 0.68);
  const drum = revolveY(
    [
      [0, 0],
      [rF - 0.25, 0],
      [rF, 0.2],
      [rF, flange / 2 - 0.04],
      [rF + 0.04, flange / 2],
      [rF, flange / 2 + 0.04],
      [rF, flange - 0.2],
      [rF - 0.25, flange],
      [rCore, flange],
      [rCore, height - flange],
      [rF - 0.25, height - flange],
      [rF, height - flange + 0.2],
      [rF, height - flange / 2 - 0.04],
      [rF + 0.04, height - flange / 2],
      [rF, height - flange / 2 + 0.04],
      [rF, height - 0.2],
      [rF - 0.25, height],
      [0, height],
    ],
    64,
  );
  drum.translate(cx, base, 0);
  kit.add(ferrite, drum);
  // The winding fills the bobbin to just inside the flanges.
  const outer = rF - 0.45;
  kit.add(copper(), turns(outer, wire, base + flange + 0.02, base + height - flange - 0.02, 72), {
    x: cx,
  });
  kit.into(g, cache, `inductor:${id}`, 'body');
  const value = Number(settings.inductance ?? (power ? 100e-6 : 10e-3)) * 1e6;
  const code = inductanceCode(value);
  const label = packageMarking(
    `inductor:${id}:${code}`,
    [`${code}K`],
    { w: dia * 0.55, d: dia * 0.3 },
    { x: cx, y: base + height + 0.01, z: 0 },
    { colour: '#c9c9cc' },
  );
  if (label) g.add(label);
  for (const [i, s] of spots.entries()) {
    const exit = cx + (i === 0 ? -1 : 1) * (pitch / 2);
    for (const m of woundLead(
      cache,
      `inductor:${id}:lead:${i}:${s.x}`,
      { x: s.x, z: 0 },
      0.9,
      [
        [exit, 1.7, 0],
        [exit, base + flange + 0.3, 0],
        [cx + (i === 0 ? -1 : 1) * (outer - wire * 0.3), base + flange + 0.6, 0],
      ],
      lead / 2,
    ))
      g.add(m);
  }
  return g;
};

/**
 * A wound iron-powder toroid standing on edge (Micrometals T50-26: OD 12.7,
 * ID 7.7, 4.83 mm high; -26 mix painted yellow with one white face), close
 * wound with 0.4 mm enamelled wire, its ends tinned down to the Holes.
 */
function toroid(cache: GeometryCache, g: Group, cx: number, x0: number, x1: number): Object3D {
  const kit = new Kit();
  const ro = 6.35;
  const ri = 3.85;
  const hh = 2.415;
  const yc = ro + 1.3;
  const rr = 0.45;
  const core = revolveY(
    [
      [ri + rr, -hh],
      [ro - rr, -hh],
      ...arcPts(ro - rr, -hh + rr, rr, -Math.PI / 2, 0, 4).slice(1),
      [ro, hh - rr],
      ...arcPts(ro - rr, hh - rr, rr, 0, Math.PI / 2, 4).slice(1),
      [ri + rr, hh],
      ...arcPts(ri + rr, hh - rr, rr, Math.PI / 2, Math.PI, 4).slice(1),
      [ri, -hh + rr],
      ...arcPts(ri + rr, -hh + rr, rr, Math.PI, Math.PI * 1.5, 4).slice(1),
    ],
    72,
  );
  core.rotateX(Math.PI / 2);
  core.translate(cx, yc, 0);
  kit.add(plastic(0xdcc23c, 0.45), core);
  // The -26 mix's white face.
  const face = revolveY(
    [
      [ri + rr * 0.8, 0],
      [ro - rr * 0.8, 0],
    ],
    72,
  );
  face.rotateX(Math.PI / 2);
  face.translate(cx, yc, hh + 0.01);
  kit.add(plastic(0xf1efe8, 0.45), face);
  // The winding: rounded-rectangle loops round the core's section.
  const wire = 0.2;
  const start = Math.asin(3.81 / ro) + 0.06;
  const n = 30;
  const loop = (angle: number) => {
    const rc = (ro + ri) / 2;
    const a = (ro - ri) / 2 + wire + 0.02;
    const b = hh + wire + 0.02;
    const pts: Vector3[] = [];
    for (let k = 0; k < 16; k++) {
      const t = (k / 16) * Math.PI * 2;
      const u = Math.sign(Math.cos(t)) * Math.abs(Math.cos(t)) ** 0.35 * a;
      const w = Math.sign(Math.sin(t)) * Math.abs(Math.sin(t)) ** 0.35 * b;
      const r = rc + u;
      // Angle measured from the bottom of the core, round through the top.
      pts.push(new Vector3(cx + r * Math.sin(angle), yc - r * Math.cos(angle), w));
    }
    return new TubeGeometry(new CatmullRomCurve3(pts, true), 40, wire, 6, true);
  };
  for (let i = 0; i < n; i++) {
    const angle = start + ((Math.PI * 2 - 2 * start) * (i + 0.5)) / n;
    kit.add(copper(), loop(angle));
  }
  kit.into(g, cache, 'toroid', 'body');
  for (const [i, x] of [x0, x1].entries()) {
    const s = i === 0 ? -1 : 1;
    const a = start - 0.03;
    const ex = cx + s * ro * Math.sin(a);
    const ey = yc - ro * Math.cos(a);
    for (const m of woundLead(
      cache,
      `toroid:lead:${i}:${x}`,
      { x, z: 0 },
      1.1,
      [
        [x, ey - 0.8, 0],
        [ex, ey, 0.4],
      ],
      0.2,
    ))
      g.add(m);
  }
  return g;
}

/**
 * An open-frame push-pull solenoid (JF-0530B outline: 30 × 13 × 15 mm frame,
 * Ø6 plunger, 10 mm stroke — retailer drawings): a U-bent steel frame with
 * two M3 mounting holes in its base, the taped coil on its bobbin between the
 * end walls, the bright plunger with its return spring and E-clip on the push
 * end and the cross hole in the pull end, and the red and black flying leads
 * stripped and tinned into the Holes.
 */
function solenoid(
  cache: GeometryCache,
  def: ComponentDefinition,
  g: Group,
  cx: number,
  spots: readonly { x: number; z: number }[],
): Object3D {
  const big = def.id === 'solenoid-12v';
  const L = 30;
  const W = 13;
  const H = 15;
  const t = 1;
  const base = 0.3;
  const bz = -12.5;
  const ya = base + t + 6.4;
  const kit = new Kit();
  const steel = brushed(0xb9bdc2, 0.3);
  // The frame: base plate with its mounting holes, and the two end walls with the plunger bore.
  const plate = new Shape();
  plate.moveTo(-L / 2, -W / 2);
  plate.lineTo(L / 2, -W / 2);
  plate.lineTo(L / 2, W / 2);
  plate.lineTo(-L / 2, W / 2);
  plate.closePath();
  for (const s of [-1, 1]) {
    const hole = new Shape();
    hole.absarc(s * 9, 0, 1.25, 0, Math.PI * 2, true);
    plate.holes.push(hole);
  }
  const plateGeo = new ExtrudeGeometry(plate, { depth: t, bevelEnabled: false, curveSegments: 24 });
  plateGeo.rotateX(-Math.PI / 2);
  kit.add(steel, plateGeo, { x: cx, y: base, z: bz });
  for (const s of [-1, 1]) {
    const wall = new Shape();
    wall.moveTo(-W / 2, 0);
    wall.lineTo(W / 2, 0);
    wall.lineTo(W / 2, H - 1.2);
    wall.absarc(W / 2 - 1.2, H - 1.2, 1.2, 0, Math.PI / 2, false);
    wall.lineTo(-W / 2 + 1.2, H);
    wall.absarc(-W / 2 + 1.2, H - 1.2, 1.2, Math.PI / 2, Math.PI, false);
    wall.lineTo(-W / 2, 0);
    const bore = new Shape();
    bore.absarc(0, ya - base, 3.15, 0, Math.PI * 2, true);
    wall.holes.push(bore);
    const geo = new ExtrudeGeometry(wall, { depth: t, bevelEnabled: false, curveSegments: 32 });
    // Shape x → z, shape y → y, thickness along x.
    geo.rotateY(Math.PI / 2);
    geo.translate(cx + s * (L / 2) - (s > 0 ? t : 0), base, bz);
    kit.add(steel, geo);
  }
  // The coil on its bobbin, wrapped in tape.
  const c0 = cx - L / 2 + t;
  const c1 = cx + L / 2 - t;
  const bobbin = plastic(0x1d1d1f, 0.5);
  for (const x of [c0, c1 - 0.8]) {
    const flange = cylinderX(6.1, 0.8, 56);
    flange.translate(x + 0.4, ya, bz);
    kit.add(bobbin, flange);
  }
  const coil = revolveX(
    [
      [c0 + 0.8, 3.3],
      [c0 + 0.8, 5.4],
      [c0 + 1.1, 5.7],
      [c1 - 1.1, 5.7],
      [c1 - 0.8, 5.4],
      [c1 - 0.8, 3.3],
    ],
    64,
  );
  coil.translate(0, ya, bz);
  kit.add(plastic(0xe3c233, 0.42), coil);
  // The plunger: Ø6 bright steel, out 18 mm on the push end, 4 mm on the pull end.
  const p0 = cx - L / 2 - 4;
  const p1 = cx + L / 2 + 18;
  const plunger = revolveX(
    [
      [p0, 0],
      [p0, 2.7],
      [p0 + 0.3, 3],
      [p1 - 5, 3],
      [p1 - 5, 1.5],
      [p1 - 2.3, 1.5],
      [p1 - 2.3, 1.2],
      [p1 - 1.7, 1.2],
      [p1 - 1.7, 1.5],
      [p1 - 0.25, 1.5],
      [p1, 1.25],
      [p1, 0],
    ],
    48,
  );
  plunger.translate(0, ya, bz);
  kit.add(metal(0xe1e4e7, 0.14), plunger);
  // The pull end's cross hole.
  const hole = cylinderY(0.9, 6.2, 20);
  hole.translate(p0 + 2, ya - 3.1, bz);
  kit.add(cavity(), hole);
  // The return spring between the end wall and the E-clip, and the clip.
  const springPts: Vector3[] = [];
  const s0 = cx + L / 2 + 0.1;
  const s1 = p1 - 2.4;
  const coils = 8;
  for (let i = 0; i <= coils * 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const x = s0 + ((s1 - s0) * i) / (coils * 24);
    springPts.push(new Vector3(x, ya + 3.6 * Math.cos(a), bz + 3.6 * Math.sin(a)));
  }
  kit.add(
    metal(0xcfd2d5, 0.24),
    new TubeGeometry(new CatmullRomCurve3(springPts), coils * 24, 0.28, 8, false),
  );
  const clip = new Shape();
  clip.absarc(0, 0, 3.9, Math.PI * 0.32, Math.PI * 1.68, false);
  clip.lineTo(1.1 * Math.cos(Math.PI * 1.68), 1.1 * Math.sin(Math.PI * 1.68));
  clip.absarc(0, 0, 1.15, Math.PI * 1.68, Math.PI * 0.32, true);
  clip.closePath();
  const clipGeo = new ExtrudeGeometry(clip, { depth: 0.5, bevelEnabled: false, curveSegments: 24 });
  clipGeo.rotateY(Math.PI / 2);
  clipGeo.translate(p1 - 2.3, ya, bz);
  kit.add(metal(0x3a3c40, 0.35), clipGeo);
  kit.into(g, cache, `solenoid:${def.id}`, 'body');
  const lot = lotCode(def.id);
  const label = wrapAlongX(
    `solenoid:${def.id}`,
    { r: 5.72, len: L - 6, from: -1.15, span: 1.3 },
    { x: cx, y: ya, z: bz },
    ['JF-0530B', `${big ? 'DC12V' : 'DC5V'}  ${lot.date}`],
    '#2a2a2a',
  );
  if (label) g.add(label);
  // Flying leads: red and black PVC-insulated wire from the coil, stripped and tinned.
  const exitX = c0 + 3;
  for (const [i, s] of spots.entries()) {
    const ins = plastic(i === 0 ? 0xc22a22 : 0x1a1a1a, 0.5);
    g.add(
      mesh(
        cache.part(`solenoid:wire:${def.id}:${i}:${s.x}`, () =>
          formedLead(
            [
              [s.x, 2.6, 0],
              [s.x, 4.2, 0],
              [exitX + i * 1.4, ya + 3, bz + W / 2 - 0.5],
              [exitX + i * 1.4, ya + 4.6, bz + 2.5],
            ],
            0.55,
            2,
          ),
        ),
        ins,
      ),
    );
    g.add(
      mesh(
        cache.part(`solenoid:leg:${def.id}:${i}:${s.x}`, () =>
          formedLead(
            [
              [s.x, D, 0],
              [s.x, 2.7, 0],
            ],
            0.32,
          ),
        ),
        tin(),
      ),
    );
  }
  return g;
}

// ---------------------------------------------------------------------------
// Fuses
// ---------------------------------------------------------------------------

/** Mini (ATM) blade fuse colours by rating (A), SAE J2077. */
const BLADE_COLOUR: Readonly<Record<number, number>> = {
  1: 0x1a1a1a,
  2: 0x8d8f93,
  3: 0x7d3fa8,
  5: 0xc8a46e,
};

/** A fuse rating as marked on it: 500 mA, 1 A. */
const fuseRating = (amps: number) => (amps < 1 ? `${Math.round(amps * 1000)}mA` : `${sig3(amps)}A`);

/**
 * Fuses by part: a 5 × 20 mm glass cartridge on pigtail leads, a dipped
 * radial resettable (PTC) fuse, or a mini automotive blade fuse.
 */
const fuseBuilder: Builder = (cache, settings, def) => {
  const g = new Group();
  const spots = pinSpots(def);
  const x0 = spots[0]!.x;
  const x1 = spots[spots.length - 1]!.x;
  const cx = (x0 + x1) / 2;
  const kit = new Kit();
  if (def.id === 'resettable-fuse') {
    // A radial PTC (Littelfuse RXEF050 outline: 7.4 wide, 12.7 high max,
    // 3.0 thick, 5.1 mm pitch, 0.51 mm leads): an epoxy-dipped disc with its
    // coating run down the leads, and the leads' stand-off kinks.
    const w = 7.2;
    const h = 8.6;
    const t = 3;
    const bottom = 3.9;
    const coat = plastic(0xe0ab1c, 0.38);
    const plate = roundedBox(w, t, h, 2.4, t * 0.45);
    plate.rotateX(-Math.PI / 2);
    plate.translate(cx, bottom + h / 2, t / 2);
    kit.add(coat, plate);
    for (const s of [-1, 1]) {
      const drip = revolveY(
        [
          [0, -1.4],
          [0.28, -1.38],
          [0.36, -1.1],
          [0.55, -0.4],
          [0.75, 0.3],
          [0, 0.31],
        ],
        24,
      );
      drip.translate(cx + s * 2.55, bottom + 0.1, 0);
      kit.add(coat, drip);
    }
    kit.into(g, cache, 'fuse:ptc', 'body');
    const lot = lotCode('resettable-fuse');
    const label = packageMarking(
      'fuse:ptc',
      ['X050', lot.date],
      { w: w * 0.62, d: h * 0.42 },
      { x: cx, y: bottom + h * 0.52, z: t / 2 + 0.02 },
      { facing: 'front', colour: '#2b2410' },
    );
    if (label) g.add(label);
    for (const [i, x] of [x0, x1].entries()) {
      const s = i === 0 ? -1 : 1;
      const ex = cx + s * 2.55;
      g.add(
        mesh(
          cache.part(`fuse:ptc:leg:${i}:${x}`, () =>
            formedLead(
              [
                [x, D, 0],
                [x, 0.5, 0],
                [ex, 1.9, 0],
                [ex + s * 0.55, 2.4, 0],
                [ex, 2.9, 0],
                [ex, bottom + 0.6, 0],
              ],
              0.255,
              0.35,
            ),
          ),
          tin(),
        ),
      );
    }
    return g;
  }
  if (def.id === 'blade-fuse') {
    // A mini (ATM) blade fuse (SAE J2077: 10.9 wide, 16.3 high, 3.6 thick):
    // a translucent coloured head showing its fuse link, two test-point
    // windows and the rating on top, on two tinned blades whose tips are
    // wired to the Holes.
    const rating = Number(settings.rating ?? 2);
    const hex = BLADE_COLOUR[rating] ?? 0x8d8f93;
    const bladeBottom = 1.6;
    const bladeLen = 7.7;
    const headY = bladeBottom + bladeLen;
    const headH = 16.3 - bladeLen;
    const W = 10.9;
    const T = 3.6;
    const bx = [cx - 2.75, cx + 2.75] as const;
    kit.add(translucent(hex, 0.6), roundedBox(W, headH - 1.4, T, 0.5, 0.2), { x: cx, y: headY });
    // The grip ridge on top, solid colour.
    kit.add(plastic(hex, 0.32), roundedBox(W, 1.4, T + 0.2, 0.6, 0.3), {
      x: cx,
      y: headY + headH - 1.4,
    });
    for (const x of bx) {
      const blade = roundedBox(2.8, bladeLen + headH - 2.2, 0.64, 0.12, 0.05);
      blade.translate(x, bladeBottom, 0);
      kit.add(tin(), blade);
      // The blade tips are chamfered to go into a fuse holder.
      const window = box(1.5, 0.05, 1.3);
      window.translate(x, headY + headH + 0.0, 0);
      kit.add(cavity(), window);
      const contact = box(1.2, 0.05, 0.9);
      contact.translate(x, headY + headH + 0.02, 0);
      kit.add(tin(), contact);
    }
    // The fuse link between the blades: a necked strip with an S in it.
    const link = bentLeg(
      [
        [bx[0] + 1.2, headY + 4.6, 0],
        [cx - 1.4, headY + 4.6, 0],
        [cx - 0.5, headY + 3.6, 0],
        [cx + 0.5, headY + 4.6, 0],
        [cx + 1.4, headY + 3.6, 0],
        [bx[1] - 1.2, headY + 3.6, 0],
      ],
      0.18,
    );
    kit.add(tin(), link);
    kit.into(g, cache, `fuse:blade:${rating}`, 'body');
    const label = packageMarking(
      `fuse:blade:${rating}`,
      [String(rating)],
      { w: 2.2, d: 2 },
      { x: cx, y: headY + headH + 0.02, z: 0 },
      { colour: rating === 5 ? '#3a2c18' : '#f4f4f4' },
    );
    if (label) g.add(label);
    for (const [i, x] of [x0, x1].entries())
      g.add(
        mesh(
          cache.part(`fuse:blade:leg:${i}:${x}:${cx}`, () =>
            formedLead(
              [
                [x, D, 0],
                [x, 0.5, 0],
                [bx[i]!, 1.2, 0.5],
                [bx[i]!, bladeBottom + 1.4, 0.5],
              ],
              0.3,
              0.5,
            ),
          ),
          tin(),
        ),
      );
    return g;
  }
  // A 5 × 20 mm glass cartridge fuse (IEC 60127-2: Ø5.2 × 20 mm): a glass
  // tube between nickel-plated brass caps, each crimped round the tube, the
  // fuse wire strung diagonally between the caps' solder, the rating etched
  // round a cap, on pigtail leads formed down and back under the body.
  const rating = Number(settings.rating ?? 0.5);
  const length = 20;
  const capLen = 5.6;
  const rCap = 2.6;
  const y = 5;
  const tube = cylinderX(2.45, length - 2 * capLen + 0.6, 48);
  tube.translate(cx, y, 0);
  kit.add(glass(), tube);
  for (const side of [-1, 1]) {
    const cap = revolveX(
      [
        [-capLen / 2, 0],
        [-capLen / 2, rCap - 0.25],
        [-capLen / 2 + 0.2, rCap],
        [capLen / 2 - 1.9, rCap],
        [capLen / 2 - 1.75, rCap - 0.12],
        [capLen / 2 - 1.35, rCap - 0.12],
        [capLen / 2 - 1.2, rCap],
        [capLen / 2 - 0.15, rCap],
        [capLen / 2, rCap - 0.12],
        [capLen / 2, 2.4],
      ],
      56,
    );
    // The crimp groove sits towards the glass.
    if (side > 0) cap.rotateY(Math.PI);
    cap.translate(cx + side * (length / 2 - capLen / 2), y, 0);
    kit.add(nickel(), cap);
  }
  // The element: a fine wire corner to corner, with a bead of solder at each end.
  const inner = length / 2 - capLen;
  const element = bentLeg(
    [
      [cx - inner - 0.3, y + 1.6, 0.6],
      [cx, y, 0],
      [cx + inner + 0.3, y - 1.6, -0.6],
    ],
    0.05,
  );
  kit.add(tin(), element);
  for (const s of [-1, 1]) {
    const blob = new SphereGeometry(0.35, 12, 8);
    blob.translate(cx + s * (inner + 0.3), y + s * -1.6, s * -0.6);
    kit.add(tin(), blob);
  }
  kit.into(g, cache, 'fuse:glass', 'body');
  const etched = wrapAlongX(
    `fuse:${rating}`,
    { r: rCap + 0.012, len: 3.2, from: -0.9, span: 1.8 },
    { x: cx - length / 2 + 2, y, z: 0 },
    [`F${fuseRating(rating)}L250V`],
    '#5d6166',
  );
  if (etched) g.add(etched);
  for (const [i, x] of [x0, x1].entries()) {
    const s = i === 0 ? -1 : 1;
    const end = cx + s * (length / 2);
    const out = end + s * 1.6;
    g.add(
      mesh(
        cache.part(`fuse:leg:${i}:${x}`, () =>
          formedLead(
            [
              [x, D, 0],
              [x, 0.9, 0],
              [out, 0.9, 0],
              [out, y, 0],
              [end - s * 0.2, y, 0],
            ],
            0.3,
            0.8,
          ),
        ),
        tin(),
      ),
    );
  }
  return g;
};

// ---------------------------------------------------------------------------
// ---------------------------------------------------------------------------
// TO-220, TO-126 and the SOT-223 breakout
// ---------------------------------------------------------------------------

/**
 * One flat stamped lead as a single mesh: `w` × `t` from inside the Hole at
 * `hole` up, jogging over to `exit` (where it leaves the body) if they differ,
 * then its wider shoulder (`shoulder` wide, `len` long) up into the body at `top`.
 */
function flatLead(p: {
  hole: number;
  exit: number;
  top: number;
  w: number;
  t: number;
  shoulder: number;
  len: number;
}): BufferGeometry {
  const parts: BufferGeometry[] = [];
  const shoulderAt = p.top - p.len;
  const dx = p.exit - p.hole;
  if (Math.abs(dx) < 0.01) {
    parts.push(box(p.w, shoulderAt + 0.05 - D, p.t).translate(p.hole, D, 0));
  } else {
    const low = shoulderAt - 1.6;
    const rise = 0.9;
    parts.push(box(p.w, low - D + 0.05, p.t).translate(p.hole, D, 0));
    const run = Math.hypot(dx, rise);
    parts.push(box(p.w, run, p.t).rotateZ(-Math.atan2(dx, rise)).translate(p.hole, low, 0));
    parts.push(box(p.w, shoulderAt - low - rise + 0.05, p.t).translate(p.exit, low + rise, 0));
  }
  // The shoulder, with a short taper down to the lead.
  parts.push(box(p.shoulder, p.len, p.t).translate(p.exit, shoulderAt, 0));
  const taper = cylinderY(p.w / Math.SQRT2, 0.35, 4, p.shoulder / Math.SQRT2).rotateY(Math.PI / 4);
  taper.scale(1, 1, p.t / p.shoulder);
  parts.push(taper.translate(p.exit, shoulderAt - 0.35, 0));
  return mergeGeometries(parts);
}

/** Leads' middle x, and each Pin's Hole x. */
const leadSpots = (def: ComponentDefinition) => {
  const spots = pinSpots(def);
  return { spots, cx: (spots[0]!.x + spots[spots.length - 1]!.x) / 2 };
};

/** The part number and a date and lot code of the part's own, as marked on its face. */
function faceMarking(
  key: string,
  def: ComponentDefinition,
  text: string,
  size: { w: number; d: number },
  at: { x: number; y: number; z: number },
): Object3D | null {
  const lot = lotCode(def.id);
  return packageMarking(`${key}:${def.id}`, [text, `${lot.date} ${lot.lot}`], size, at, {
    facing: 'front',
    colour: '#a7a8ac',
  });
}

/**
 * A TO-220 package standing upright (`TO220` in the parts kit): the tin-plated
 * tab with its hole and locking notches across the back, the moulded body
 * with its chamfered top and ejector-pin marks, three flat leads with their
 * shoulders, and the part number and lot code on the face. The BD139/BD140
 * are drawn as their real TO-126 and the AMS1117 as its SOT-223 on a breakout.
 */
const to220Builder: Builder = (cache, _settings, def) => {
  const text = def.geometry.params?.label;
  if (text === 'BD139' || text === 'BD140') return to126(cache, def, text);
  if (text === 'AMS1117') return sot223Breakout(cache, def);
  const g = new Group();
  const { spots, cx } = leadSpots(def);
  const t = TO220;
  const base = t.shoulderLen + 1;
  const kit = new Kit();
  to220Body(kit, { x: cx, y: base });
  kit.into(g, cache, 'to220:jedec', 'body');
  for (const s of spots)
    g.add(
      mesh(
        cache.part(`to220:lead:${s.x}`, () =>
          flatLead({
            hole: s.x,
            exit: s.x,
            top: base + 0.6,
            w: t.lead,
            t: t.leadThick,
            shoulder: t.shoulder,
            len: t.shoulderLen,
          }),
        ),
        tin(),
      ),
    );
  if (typeof text === 'string') {
    const label = faceMarking(
      'to220',
      def,
      text,
      { w: 7.8, d: 3.4 },
      {
        x: cx,
        y: base + 5.1,
        z: t.front + 0.012,
      },
    );
    if (label) g.add(label);
  }
  return g;
};

/** A TO-126 (`TO126`): its leads leave at 2.29 mm and jog out to the Holes' 2.54 mm. */
function to126(cache: GeometryCache, def: ComponentDefinition, text: string): Object3D {
  const g = new Group();
  const { spots, cx } = leadSpots(def);
  const t = TO126;
  const base = t.shoulderLen + 1.6;
  const kit = new Kit();
  to126Body(kit, { x: cx, y: base });
  kit.into(g, cache, 'to126', 'body');
  for (const [i, s] of spots.entries()) {
    const exit = cx + (i - (spots.length - 1) / 2) * t.pitch;
    g.add(
      mesh(
        cache.part(`to126:lead:${s.x}:${exit}`, () =>
          flatLead({
            hole: s.x,
            exit,
            top: base + 0.6,
            w: t.lead,
            t: t.leadThick,
            shoulder: t.shoulder,
            len: t.shoulderLen,
          }),
        ),
        tin(),
      ),
    );
  }
  const label = faceMarking(
    'to126',
    def,
    text,
    { w: 6, d: 2.8 },
    {
      x: cx,
      y: base + 3.5,
      z: t.back + t.thick + 0.012,
    },
  );
  if (label) g.add(label);
  return g;
}

/** The AMS1117 breakout's board (mm): width along the pins, depth, and its blue mask. */
const AMS_BOARD = { w: 11.4, d: 10.2, h: 1.6, mask: 0x1f4aa8, spacer: 2.5 } as const;

/**
 * An AMS1117 as hobbyists buy it: a SOT-223 (`SOT223`) soldered onto a small
 * blue breakout board with its input and output capacitors, copper traces and
 * vias under the mask and the pin names in silkscreen, on a three-pin header
 * whose pins go down into the same Holes as the TO-220's legs.
 */
function sot223Breakout(cache: GeometryCache, def: ComponentDefinition): Object3D {
  const g = new Group();
  const { spots, cx } = leadSpots(def);
  const b = AMS_BOARD;
  const top = b.spacer + b.h;
  const bz = -3.5;
  const kit = new Kit();
  for (const s of spots)
    kit.add(moulded(0x141416, 0.5), roundedBox(P - 0.08, b.spacer, P - 0.08, 0.25, 0.12), {
      x: s.x,
      z: s.z,
    });
  modulePcb(kit, { w: b.w, d: b.d, h: b.h, colour: b.mask, r: 0.5 }, { x: cx, y: b.spacer, z: bz });
  const sz = bz - 1.1;
  sot223Package(kit, { x: cx, y: top, z: sz });
  for (const s of spots) solderJoint(kit, s.x, s.z, top, 0.85);
  // The input and output capacitors beside the regulator.
  for (const side of [-1, 1])
    chip(kit, '0805', 'c', { x: cx + side * 4.6, y: top, z: bz - 0.4, turn: Math.PI / 2 });
  kit.into(g, cache, 'ams1117:breakout', 'body');
  // Canvas (u, v) mm from the board's top-left corner.
  const u = (x: number) => x - (cx - b.w / 2);
  const v = (z: number) => z - (bz - b.d / 2);
  const pins = spots.map((s) => [u(s.x), v(s.z)] as const);
  const feet = [-1, 0, 1].map((i) => [u(cx + i * SOT223.pitch), v(sz + 3)] as const);
  const caps = [-1, 1].map((side) => u(cx + side * 4.6));
  const print = pcbPrint(
    'ams1117-breakout',
    { w: b.w, d: b.d },
    { x: cx, y: top + 0.002, z: bz },
    (ctx, mm) => {
      const capV = v(bz - 0.4);
      copperArt(ctx, mm, {
        w: b.w,
        d: b.d,
        mask: b.mask,
        seed: 'ams1117-breakout',
        width: 0.45,
        vias: 2,
        keepOut: [
          [1.8, 0, 7.8, 8.2],
          [0, 7.6, b.w, 2.6],
        ],
        nets: [
          // GND: header to pin 1 and on to the input capacitor.
          [pins[1]!, feet[0]!, [caps[0]!, capV + 1]],
          // OUT: header to pin 2, and the tab to the output capacitor.
          [pins[2]!, feet[1]!],
          [
            [u(cx), v(sz - 2.6)],
            [caps[1]!, capV - 1],
          ],
          // IN: header and pin 3 meet through vias on the bottom layer.
          [pins[0]!, [pins[0]![0] - 1.4, pins[0]![1] + 0.9]],
          [feet[2]!, [feet[2]![0] + 1.6, feet[2]![1] + 1.3]],
          [
            [caps[0]!, capV - 1],
            [caps[0]!, capV - 2.8],
          ],
          [
            [caps[1]!, capV + 1],
            [caps[1]! + 0.2, capV + 2.6],
          ],
        ],
      });
      const via = (x: number, y: number) => {
        ctx.fillStyle = 'rgba(150, 175, 225, 0.6)';
        ctx.beginPath();
        ctx.arc(mm(x), mm(y), mm(0.4), 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(10, 10, 12, 0.7)';
        ctx.beginPath();
        ctx.arc(mm(x), mm(y), mm(0.17), 0, Math.PI * 2);
        ctx.fill();
      };
      via(pins[0]![0] - 1.4, pins[0]![1] + 0.9);
      via(feet[2]![0] + 1.6, feet[2]![1] + 1.3);
      via(caps[0]!, capV - 2.8);
      via(caps[1]! + 0.2, capV + 2.6);
      // Tinned lands under the regulator's feet and tab.
      ctx.fillStyle = '#aeb3b8';
      for (const [fx, fy] of feet) ctx.fillRect(mm(fx - 0.55), mm(fy - 0.9), mm(1.1), mm(1.8));
      ctx.fillRect(mm(u(cx) - 1.8), mm(v(sz - 3) - 0.9), mm(3.6), mm(1.8));
      for (const [i, name] of ['IN', 'GND', 'OUT'].entries())
        silkText(ctx, mm, name, pins[i]![0], b.d - 0.55, 0.75);
      silkText(ctx, mm, 'C1', caps[0]!, v(bz - 0.4) + 1.9, 0.6);
      silkText(ctx, mm, 'C2', caps[1]!, v(bz - 0.4) + 1.9, 0.6);
    },
  );
  if (print) g.add(print);
  const lot = lotCode(def.id);
  const label = packageMarking(
    `ams1117:${def.id}`,
    ['AMS1117', '3.3', `${lot.date} ${lot.lot}`],
    { w: 5, d: 2.3 },
    { x: cx, y: top + 0.06 + SOT223.h + 0.006, z: sz },
  );
  if (label) g.add(label);
  for (const s of spots)
    g.add(
      mesh(
        cache.part(`ams1117:pin:${s.x}`, () => {
          const shaft = box(0.64, top + 0.9 - D, 0.64).translate(s.x, D, s.z);
          const tip = cylinderY(0.45, 0.35, 4, 0.14)
            .rotateY(Math.PI / 4)
            .translate(s.x, top + 0.9, s.z);
          return mergeGeometries([shaft, tip]);
        }),
        goldPlate(),
      ),
    );
  return g;
}

// ---------------------------------------------------------------------------
// Switches
// ---------------------------------------------------------------------------

/** Slide switches, the PCB toggle and the lever microswitches (#309): see `switches.ts`. */
const slideSwitchBuilder: Builder = (cache, settings, def) =>
  slideSwitchModel(cache, settings, def);

/**
 * SW-520D ball tilt switch (Bailin SW-520 drawing): a Ø5.2 × 11.5 mm nickel
 * can, rolled and crimped onto its black seal at the foot, domed at the cap
 * end, with Ø0.6 leads 2.4 mm apart.
 */
const SW520 = { r: 2.6, len: 11.5, lead: 0.3, spread: 2.4 } as const;

/** A ball tilt switch (SW-520D): the nickel can, its crimp and seal, on leads kinked out to the Holes. */
const tiltSwitchBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const spots = pinSpots(def);
  const cx = (spots[0]!.x + spots[spots.length - 1]!.x) / 2;
  const base = 3;
  const { r, len } = SW520;
  const kit = new Kit();
  const can = lathe(
    [
      [r - 0.32, 0.02],
      [r - 0.08, 0.06],
      [r, 0.25],
      [r, 0.85],
      // The crimp: the can rolled in round the seal.
      [r - 0.2, 1.02],
      [r - 0.26, 1.2],
      [r - 0.2, 1.38],
      [r, 1.55],
      [r, len - 0.75],
      [r - 0.1, len - 0.35],
      [r - 0.35, len - 0.1],
      [r - 0.8, len],
      [0.9, len],
      // A shallow centre dimple in the cap.
      [0.75, len - 0.06],
      [0, len - 0.1],
    ],
    64,
  );
  can.translate(cx, base, 0);
  kit.add(nickel(), can);
  const seal = lathe(
    [
      [0, 0],
      [r - 0.3, 0],
      [r - 0.3, 0.12],
      [r - 0.45, 0.22],
      [0, 0.22],
    ],
    48,
  );
  seal.translate(cx, base - 0.08, 0);
  kit.add(moulded(0x141416, 0.35), seal);
  // Each lead's glass-bead seal where it leaves the epoxy.
  for (const side of [-1, 1]) {
    const bead = cylinderY(0.5, 0.18, 24, 0.36);
    bead.translate(cx + (side * SW520.spread) / 2, base - 0.26, 0);
    kit.add(moulded(0x1a1a1c, 0.3), bead);
  }
  kit.into(g, cache, 'tilt', 'body');
  for (const [i, s] of spots.entries()) {
    const xe = cx + (i === 0 ? -1 : 1) * (SW520.spread / 2);
    g.add(
      mesh(
        cache.part(`tilt:leg:${i}:${s.x}`, () =>
          bentLeg(
            [
              [s.x, D, 0],
              [s.x, 0.4, 0],
              [s.x + (xe - s.x) * 0.5, 1.3, 0],
              [xe, 2.1, 0],
              [xe, base + 0.1, 0],
            ],
            SW520.lead,
          ),
        ),
        tin(),
      ),
    );
  }
  return g;
};

// ---------------------------------------------------------------------------
// Flat resistive sensors
// ---------------------------------------------------------------------------

/** A thin vertical sheet in x–y from a shape, `t` thick, centred on z = 0. */
function sheet(shape: Shape, t: number, curve = 24): BufferGeometry {
  const g = new ExtrudeGeometry(shape, {
    depth: t,
    bevelEnabled: false,
    curveSegments: curve,
  });
  g.translate(0, 0, -t / 2);
  return g;
}

function roundedRectShape(x: number, y: number, w: number, h: number, r: number): Shape {
  const s = new Shape();
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r);
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h);
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r);
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

/**
 * A clincher crimp contact (2.54 mm pitch) pinched through a film `t` thick
 * at its foot: a tin-plated plate either side, the prongs that pierce the
 * film, and the fold under it from which the pin leaves.
 */
function clincher(kit: Kit, x: number, y: number, t: number) {
  for (const side of [-1, 1]) {
    const plate = roundedBox(2.1, 3.2, 0.22, 0.3, 0.06);
    plate.translate(x, y, side * (t / 2 + 0.11));
    kit.add(tin(), plate);
    for (const dy of [0.85, 2.25]) {
      const prong = cylinderZ(0.34, 0.16, 20);
      prong.translate(x, y + dy, side * (t / 2 + 0.29));
      kit.add(tin(), prong);
    }
  }
  const fold = roundedBox(2.1, 0.5, t + 0.44, 0.15, 0.1);
  fold.translate(x, y - 0.5, 0);
  kit.add(tin(), fold);
}

/** A pin from its Hole up to a contact at (x, top), kinked over from the Hole's 5.08 mm spacing. */
function kinkedPin(
  cache: GeometryCache,
  key: string,
  hx: number,
  x: number,
  top: number,
  r = 0.32,
) {
  return mesh(
    cache.part(`${key}:${hx}:${x}:${top}`, () =>
      bentLeg(
        [
          [hx, D, 0],
          [hx, 0.4, 0],
          [hx + (x - hx) * 0.5, 1.3, 0],
          [x, 2.2, 0],
          [x, top, 0],
        ],
        r,
      ),
    ),
    tin(),
  );
}

/**
 * A right-angle header on a standing board whose front face is at z = `zf`
 * and `bt` thick: the moulded strip round the elbows (at z = 0, over the
 * Holes), and each pin's short arm back through the board to its solder
 * joint behind. The pins' vertical arms are the leads, drawn separately.
 */
function rightAngleHeader(kit: Kit, xs: readonly number[], y: number, zf: number, bt: number) {
  const n = xs.length;
  const cx = (xs[0]! + xs[n - 1]!) / 2;
  const span = Math.abs(xs[n - 1]! - xs[0]!);
  const strip = roundedBox(span + P - 0.1, P - 0.08, -zf * 2, 0.2, 0.15);
  strip.translate(cx, y - P / 2, 0);
  kit.add(moulded(0x141416, 0.5), strip);
  const back = zf - bt;
  for (const x of xs) {
    const arm = box(0.64, 0.64, 0.32 - back + 0.7);
    arm.translate(x, y - 0.32, (0.32 + back - 0.7) / 2);
    kit.add(goldPlate(), arm);
    const joint = cylinderY(0.75, 0.5, 20, 0.36);
    joint.rotateX(-Math.PI / 2);
    joint.translate(x, y, back);
    kit.add(tin(), joint);
    const pad = cylinderY(0.95, 0.04, 24);
    pad.rotateX(-Math.PI / 2);
    pad.translate(x, y, back);
    kit.add(tin(), pad);
  }
}

/** A standing board `w` × `h` (front face at z = `zf`, 1.6 thick) from an outline: glass-fibre core between solder mask skins. */
function standingBoard(kit: Kit, outline: Shape, zf: number, mask: number) {
  const core = sheet(outline, 1.5);
  core.translate(0, 0, zf - 0.8);
  kit.add(fibreglass(), core);
  for (const z of [zf - 0.025, zf - 1.575]) {
    const skin = sheet(outline, 0.05);
    skin.translate(0, 0, z);
    kit.add(solderMask(mask), skin);
  }
}

/** A plated hole through a standing board: a tinned ring on each face round the dark bore. */
function boardHole(kit: Kit, x: number, y: number, zf: number, r: number) {
  const bore = cylinderZ(r, 1.64, 40);
  bore.translate(x, y, zf - 0.8);
  kit.add(cavity(), bore);
  for (const z of [zf + 0.01, zf - 1.61]) {
    const ring = new TorusGeometry(r + 0.3, 0.3, 6, 40);
    ring.scale(1, 1, 0.1);
    ring.translate(x, y, z);
    kit.add(tin(), ring);
  }
}

/** Flex sensor sizes (Spectra Symbol FS-L-0112 4.5" and FS-L-0055 2.2" drawings). */
const FLEX = {
  long: { L: 112.24, active: 95.25, label: '4.5"' },
  short: { L: 73.66, active: 55.37, label: '2.2"' },
  w: 6.35,
  t: 0.43,
} as const;

/** FSR sizes (Interlink FSR 402 and 406 drawings): head, active area and overall length, 0.46 thick, a 7.62 mm tail. */
const FSR = {
  round: { head: 18.3, active: 14.68, overall: 56.34 },
  square: { head: 43.69, active: 39.6, overall: 83 },
  t: 0.46,
  tail: 7.62,
} as const;

/** Board sizes: YL-69 soil probe 60 × 20, the water-level board 62 × 20, the FC-37 rain plate 54 × 40 (mm). */
const PROBE = { w: 20, L: 60, prong: 6, neck: 16 } as const;
const LEVEL = { w: 20, L: 62 } as const;
const RAIN = { w: 40, L: 54 } as const;

/**
 * Flat resistive sensors at their real sizes: a flex strip (printed carbon
 * track and conductive bars under the laminate, clincher crimp pins), a
 * force-sensing resistor (round 402 or square 406, its active area, tail
 * traces and vent), a soil probe fork with ENIG prongs, a water-level board
 * with its exposed traces, or a rain plate with its interleaved combs.
 */
const stripSensorBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const spots = pinSpots(def);
  const x0 = spots[0]!.x;
  const x1 = spots[spots.length - 1]!.x;
  const cx = (x0 + x1) / 2;
  const shape = String(def.geometry.params?.shape ?? 'flex');
  const id = def.id;
  const kit = new Kit();
  const prints: (Object3D | null)[] = [];
  const front = (t: number) => t / 2 + 0.012;
  const leads: Object3D[] = [];
  if (shape === 'flex' || (shape === 'pad' && id !== 'rain-sensor')) {
    // Film sensors: the film's foot in two crimp contacts 2.54 mm apart.
    const base = 3.8;
    const t = shape === 'flex' ? FLEX.t : FSR.t;
    for (const [i, s] of spots.entries()) {
      const x = cx + (i === 0 ? -1 : 1) * (P / 2);
      clincher(kit, x, base - 0.3, t);
      leads.push(kinkedPin(cache, 'strip:crimp-pin', s.x, x, base - 0.5));
    }
    if (shape === 'flex') {
      const f = id === 'flex-sensor' ? FLEX.long : FLEX.short;
      const w = FLEX.w;
      kit.add(plastic(0xd2c8b2, 0.3), sheet(roundedRectShape(cx - w / 2, base, w, f.L, 0.9), t));
      prints.push(
        picture(
          `flex:${f.L}`,
          w,
          f.L,
          { x: cx, y: base + f.L / 2, z: front(t) },
          (ctx, s) => {
            const W = w * s;
            // The carbon track over the active length, its conductive bars across it.
            ctx.fillStyle = '#26221f';
            ctx.fillRect(0.75 * s, 0.9 * s, W - 1.5 * s, (f.active + 0.4) * s);
            ctx.fillStyle = 'rgba(176,180,186,0.9)';
            for (let y = 1.6; y < f.active; y += 2.2)
              ctx.fillRect(1.05 * s, y * s, W - 2.1 * s, 0.5 * s);
            // The silver traces down the connector end to the crimps.
            const y0 = (f.active + 1.3) * s;
            ctx.fillRect(1.15 * s, y0, 1.1 * s, (f.L - f.active - 1.3) * s);
            ctx.fillRect(W - 2.25 * s, y0, 1.1 * s, (f.L - f.active - 1.3) * s);
            // The label printed up the connector end.
            ctx.save();
            ctx.translate(W / 2, (f.active + (f.L - f.active) / 2 - 1.5) * s);
            ctx.rotate(-Math.PI / 2);
            ctx.fillStyle = '#3a3632';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.font = `700 ${1.4 * s}px "Inter", system-ui, sans-serif`;
            ctx.fillText(`FLEX ${f.label}`, 0, 0);
            ctx.restore();
          },
          true,
        ),
      );
    } else {
      // A force-sensing resistor: the tail, its sensing head and active area.
      const f = id === 'force-sensor-large' ? FSR.square : FSR.round;
      const square = f === FSR.square;
      const tail = f.overall - f.head;
      const film = plastic(0xd8c9a2, 0.34);
      kit.add(film, sheet(roundedRectShape(cx - FSR.tail / 2, base, FSR.tail, tail + 2, 0.6), t));
      const hy = base + tail + f.head / 2;
      const outline = new Shape();
      const inner = new Shape();
      if (square) {
        outline.copy(roundedRectShape(cx - f.head / 2, hy - f.head / 2, f.head, f.head, 1.6));
        inner.copy(roundedRectShape(cx - f.active / 2, hy - f.active / 2, f.active, f.active, 1));
      } else {
        outline.absarc(cx, hy, f.head / 2, 0, Math.PI * 2, false);
        inner.absarc(cx, hy, f.active / 2, 0, Math.PI * 2, false);
      }
      kit.add(film, sheet(outline, t, 96));
      kit.add(plastic(0x2a2c2f, 0.42), sheet(inner, t + 0.06, 96));
      prints.push(
        picture(
          `fsr:tail:${f.head}`,
          FSR.tail,
          tail + 2,
          { x: cx, y: base + (tail + 2) / 2, z: front(t) },
          (ctx, s) => {
            const W = FSR.tail * s;
            const H = (tail + 2) * s;
            ctx.fillStyle = 'rgba(184,188,194,0.95)';
            ctx.fillRect(1.1 * s, 0, 1.2 * s, H);
            ctx.fillRect(W - 2.3 * s, 0, 1.2 * s, H);
            // The air vent channel from the active area out along the tail.
            ctx.fillStyle = 'rgba(255,255,255,0.35)';
            ctx.fillRect(W / 2 - 0.3 * s, 0, 0.6 * s, H - 3 * s);
          },
          true,
        ),
      );
    }
  } else {
    // Boards (FR-4): the soil probe, the water-level board and the rain plate.
    const zf = -1.25;
    const isRain = id === 'rain-sensor';
    const isLevel = id === 'water-level-sensor';
    const mask = isRain || isLevel ? 0xa51f24 : 0x1d4f8f;
    const base = 2.6;
    const W = isRain ? RAIN.w : isLevel ? LEVEL.w : PROBE.w;
    const L = isRain ? RAIN.L : isLevel ? LEVEL.L : PROBE.L;
    const left = cx - W / 2;
    const outline = new Shape();
    if (isRain || isLevel) outline.copy(roundedRectShape(left, base, W, L, 1));
    else {
      // One board cut into two pointed prongs.
      const { prong, neck } = PROBE;
      const top = base + L;
      const pts: [number, number][] = [
        [left, base],
        [left + W, base],
        [left + W, top - 3],
        [left + W - prong / 2, top],
        [left + W - prong, top - 3],
        [left + W - prong, base + neck],
        [left + prong, base + neck],
        [left + prong, top - 3],
        [left + prong / 2, top],
        [left, top - 3],
      ];
      pts.forEach(([x, y], i) => (i === 0 ? outline.moveTo(x, y) : outline.lineTo(x, y)));
      outline.closePath();
    }
    standingBoard(kit, outline, zf, mask);
    const pinY = base + 1.6;
    const xs = isLevel ? [x0, cx, x1] : [cx - P / 2, cx + P / 2];
    rightAngleHeader(kit, xs, pinY, zf, 1.6);
    if (isLevel) {
      // S + −: S and − are the Pins; the middle (+) pin is clipped short.
      for (const s of spots) leads.push(lead(cache, s.x, s.z, pinY + 0.32, 'strip:level-pin'));
      const clipped = box(0.64, 2.2, 0.64);
      clipped.translate(cx, pinY - 1.9, 0);
      kit.add(goldPlate(), clipped);
    } else
      for (const [i, s] of spots.entries())
        leads.push(kinkedPin(cache, 'strip:board-pin', s.x, xs[i]!, pinY + 0.32, 0.32));
    const fz = zf + 0.012;
    const hasl = (x: number, y: number, w: number, h: number) => {
      const pad = box(w, h, 0.05);
      pad.translate(x, y - h / 2, zf + 0.025);
      kit.add(tin(), pad);
    };
    if (isRain) {
      // FC-37: two interleaved combs in HASL tin, mounting holes at the far corners.
      const fingers = 15;
      const y0 = base + 9;
      const y1 = base + L - 4;
      const step = (y1 - y0) / (fingers - 1);
      hasl(left + 3, (y0 + y1) / 2 - step / 2 + 0.4, 1.4, y1 - y0 + 0.8);
      hasl(left + W - 3, (y0 + y1) / 2 - step / 2 + 0.4, 1.4, y1 - y0 + 0.8);
      for (let i = 0; i < fingers; i++) {
        const y = y0 + i * step - 0.4;
        const fromLeft = i % 2 === 0;
        const len = W - 9;
        hasl(fromLeft ? left + 3 + len / 2 : left + W - 3 - len / 2, y, len, 0.8);
      }
      for (const sx of [-1, 1]) boardHole(kit, cx + sx * (W / 2 - 4), base + L - 4 + 0.2, zf, 1.5);
    } else if (isLevel) {
      // Ten exposed traces, alternately sense and supply, up the top two-thirds.
      for (let i = 0; i < 10; i++) {
        const x = left + 1.9 + i * ((W - 3.8) / 9);
        const h = 40 - (i % 2) * 1.5;
        hasl(x, base + L - 3 - h / 2 + 0.1 - (i % 2) * 0.75, 0.9, h);
      }
      boardHole(kit, cx, base + L - 1.6 - 0.2, zf, 1.4);
      // The transistor, resistors and LED by the header.
      const parts = new Kit();
      sot23(parts, { x: 0, z: 0 });
      chip(parts, '0603', 'r', { x: 4, z: 0 });
      chip(parts, '0603', 'r', { x: 4, z: 1.6 });
      chip(parts, '0603', 'c', { x: -4, z: 1.2 });
      smdLedGeo(parts, 0xd8261d, -4, -1.2);
      const m = parts.meshes(cache, 'strip:level:parts', 'parts');
      for (const p of m) {
        p.rotation.x = Math.PI / 2;
        p.position.set(cx, base + 10, zf);
        g.add(p);
      }
    } else {
      // ENIG prongs.
      for (const side of [-1, 1]) {
        const x = side < 0 ? left : left + W - PROBE.prong;
        const plate = sheet(
          roundedRectShape(
            x + 0.6,
            base + PROBE.neck + 2,
            PROBE.prong - 1.2,
            L - PROBE.neck - 6,
            0.6,
          ),
          1.7,
        );
        plate.translate(0, 0, zf - 0.8);
        kit.add(goldPlate(), plate);
      }
      boardHole(kit, cx, base + PROBE.neck - 4.5, zf, 1.5);
    }
    const key = isRain ? 'rain' : isLevel ? 'level' : 'soil';
    prints.push(
      picture(
        `board:${key}`,
        W,
        L,
        { x: cx, y: base + L / 2, z: fz },
        (ctx, s) => {
          const mm = (v: number) => v * s;
          const u = (x: number) => x - left;
          const v = (y: number) => base + L - y;
          const pads = xs.map((x) => [u(x), v(pinY)] as const);
          const nets: (readonly (readonly [number, number])[])[] = isRain
            ? [
                [pads[0]!, [3, v(base + 9)]],
                [pads[1]!, [W - 3, v(base + 9)]],
              ]
            : isLevel
              ? [
                  [pads[0]!, [u(cx), v(base + 10)], [3, v(base + 19)]],
                  [pads[2]!, [W - 3, v(base + 19)]],
                  [pads[1]!, [u(cx + 4), v(base + 10)]],
                ]
              : [
                  [pads[0]!, [3, v(base + PROBE.neck + 2)]],
                  [pads[1]!, [W - 3, v(base + PROBE.neck + 2)]],
                ];
          copperArt(ctx, mm, {
            w: W,
            d: L,
            mask,
            seed: `strip:${key}`,
            nets,
            width: 0.6,
            vias: isRain ? 0 : 3,
            keepOut: [[0, 0, W, L - 18]],
          });
          const label = isRain ? 'FC-37' : isLevel ? 'Water Sensor' : 'YL-69';
          silkText(ctx, mm, label, W / 2, v(pinY) - (isLevel ? 13 : 5.5), 1.4);
          if (isLevel) {
            silkText(ctx, mm, 'S', u(x0), v(pinY) - 2.6, 1.2);
            silkText(ctx, mm, '+', u(cx), v(pinY) - 2.6, 1.2);
            silkText(ctx, mm, '−', u(x1), v(pinY) - 2.6, 1.2);
          }
        },
        true,
      ),
    );
  }
  kit.into(g, cache, `strip:${id}`, 'body');
  for (const p of prints) if (p) g.add(p);
  for (const l of leads) g.add(l);
  return g;
};

// ---------------------------------------------------------------------------
// Sensor modules
// ---------------------------------------------------------------------------

/**
 * Builds a module's board lying flat: its component face is y = 0, the
 * header edge z = 0 and the far edge z = −h, x across it (0 over the middle
 * Pin). `back` holds the other face's parts, in its own frame (seen from
 * that side: x mirrored, y out of the back). The builder stands it up or
 * lays it down as the real module mounts.
 */
interface Face {
  readonly kit: Kit;
  readonly back: Kit;
  readonly w: number;
  readonly h: number;
  /** Extra meshes in the face's frame (markings, named parts), and the back's. */
  readonly extras: Object3D[];
  readonly backExtras: Object3D[];
  /** Silkscreen and copper drawn on each face, in face millimetres. */
  readonly draws: ((ctx: CanvasRenderingContext2D, mm: (v: number) => number) => void)[];
  readonly backDraws: ((ctx: CanvasRenderingContext2D, mm: (v: number) => number) => void)[];
  /** Copper nets (face x, z points) and part outlines kept clear of vias, per side. */
  readonly nets: [number, number][][];
  readonly backNets: [number, number][][];
  readonly keep: [number, number, number, number][];
  readonly backKeep: [number, number, number, number][];
  /** The header pads (face x), so traces can start there. */
  readonly pads: readonly number[];
  readonly headerZ: number;
  /** The solder mask colour. */
  readonly colour: number;
}

/** A face point (x, z) as canvas millimetres from the board's top-left (front) or seen from the back. */
const onFace = (face: Face, x: number, z: number): [number, number] => [x + face.w / 2, z + face.h];
const onBack = (face: Face, x: number, z: number): [number, number] => [x + face.w / 2, z + face.h];

/** Registers a part's footprint (centre x, z; w × d) to keep vias off it, with a silkscreen outline if asked. */
function outline(
  face: Face,
  x: number,
  z: number,
  w: number,
  d: number,
  silk = true,
  back = false,
) {
  const [u, v] = (back ? onBack : onFace)(face, x - w / 2, z - d / 2);
  (back ? face.backKeep : face.keep).push([u, v, w, d]);
  if (!silk) return;
  (back ? face.backDraws : face.draws).push((ctx, mm) => {
    ctx.strokeStyle = 'rgba(244,244,240,0.92)';
    ctx.lineWidth = mm(0.15);
    ctx.strokeRect(mm(u - 0.25), mm(v - 0.25), mm(w + 0.5), mm(d + 0.5));
  });
}

/** Silkscreen text on a face at (x, z), `size` mm tall. */
function silk(face: Face, text: string, x: number, z: number, size = 1, back = false) {
  const [u, v] = (back ? onBack : onFace)(face, x, z);
  (back ? face.backDraws : face.draws).push((ctx, mm) => silkText(ctx, mm, text, u, v, size));
}

/** A trace (a net of face points) under the mask. */
function net(face: Face, points: readonly (readonly [number, number])[], back = false) {
  const conv = back ? onBack : onFace;
  (back ? face.backNets : face.nets).push(points.map(([x, z]) => conv(face, x, z)));
}

/** An 0603 SMD LED (1.6 × 0.8 mm): white body, its coloured lens over the die. */
function smdLedGeo(kit: Kit, hex: number, x: number, z: number) {
  const body = box(1.6, 0.35, 0.8);
  body.translate(x, 0, z);
  kit.add(plastic(0xf4f2ec, 0.5), body);
  for (const side of [-1, 1]) {
    const cap = box(0.3, 0.37, 0.82);
    cap.translate(x + side * 0.65, 0, z);
    kit.add(tin(), cap);
  }
  const lens = roundedBox(0.95, 0.22, 0.66, 0.1, 0.08);
  lens.translate(x, 0.35, z);
  kit.add(plastic(hex, 0.16), lens);
}

/** An 0603 LED on the front face with its outline and polarity bar. */
function smdLed(face: Face, hex: number, x: number, z: number, back = false) {
  smdLedGeo(back ? face.back : face.kit, hex, x, z);
  outline(face, x, z, 2, 1.1, true, back);
}

/** A Bourns-style 3362P trimmer (6.6 × 6.99 × 4.88 mm, Bourns 3362 datasheet): blue body, cream rotor and slot. */
function trimmer(face: Face, x: number, z: number, back = false) {
  const kit = back ? face.back : face.kit;
  const body = roundedBox(6.6, 4.1, 6.99, 0.45, 0.25);
  body.translate(x, 0, z);
  kit.add(plastic(0x2a5fcf, 0.42), body);
  const rotor = lathe(
    [
      [0, 0],
      [2.55, 0],
      [2.55, 0.62],
      [2.4, 0.78],
      [0, 0.78],
    ],
    48,
  );
  rotor.translate(x, 4.1, z);
  kit.add(plastic(0xefe6cf, 0.45), rotor);
  const slot = box(3.6, 0.1, 0.5);
  slot.rotateY(0.6);
  slot.translate(x, 4.82, z);
  kit.add(cavity(), slot);
  const cross = box(0.5, 0.1, 1.6);
  cross.rotateY(0.6);
  cross.translate(x, 4.82, z);
  kit.add(cavity(), cross);
  outline(face, x, z, 6.6, 6.99, false, back);
  const m = packageMarking(
    `trim:103:${x}:${z}:${back}`,
    ['103'],
    { w: 2.4, d: 0.9 },
    {
      x,
      y: 4.11,
      z: z + 3,
    },
  );
  if (m) (back ? face.backExtras : face.extras).push(m);
}

/** A Bourns-style 3296W multi-turn trimmer (9.53 × 4.83 × 10.03 mm, Bourns 3296 datasheet), its brass screw on top. */
function multiturn(face: Face, x: number, z: number, back = false) {
  const kit = back ? face.back : face.kit;
  // Standing on the board: 9.53 along x, 4.83 along the board (z), 10.03 tall.
  const body = roundedBox(9.53, 10.03, 4.83, 0.35, 0.2);
  body.translate(x, 0, z);
  kit.add(plastic(0x2a5fcf, 0.4), body);
  const screw = cylinderY(1.1, 0.7, 32);
  screw.translate(x - 3.2, 10.03, z);
  kit.add(metal(0xd1aa5a, 0.25), screw);
  const slot = box(1.9, 0.12, 0.32);
  slot.translate(x - 3.2, 10.65, z);
  kit.add(cavity(), slot);
  outline(face, x, z, 9.53, 4.83, false, back);
  // The type and value code on the side facing the board's far edge, read
  // from above with its top towards the board.
  const m = packageMarking(
    `trim:3296:${back}`,
    ['3296', 'W103'],
    { w: 6, d: 3.4 },
    { x: 0, y: 0, z: 0 },
    {
      facing: 'front',
    },
  );
  if (m) {
    m.rotation.set(0, Math.PI, Math.PI);
    m.position.set(x, 5.5, z - 4.83 / 2 - 0.01);
    (back ? face.backExtras : face.extras).push(m);
  }
}

/** An LM393 comparator in SOIC-8 (4.9 × 3.9 mm), with its marking and date code. */
function comparator(face: Face, key: string, x: number, z: number, back = false) {
  gullPackage(
    back ? face.back : face.kit,
    { w: 4.9, d: 3.9, h: 1.45, alongX: 4, pitch: 1.27, lead: 1 },
    { x, z },
  );
  const lot = lotCode(`lm393:${key}`);
  const m = packageMarking(
    `module:lm393:${key}:${back}`,
    ['LM393', `${lot.date}${lot.lot}`],
    { w: 3.7, d: 2.4 },
    { x, y: 1.56, z },
  );
  if (m) (back ? face.backExtras : face.extras).push(m);
  outline(face, x, z, 6, 4.4, false, back);
}

/** An electret microphone capsule (Ø`r`×2, 5 mm tall): a rolled aluminium can under black felt. */
function microphone(face: Face, r: number, x: number, z: number) {
  const hgt = r > 4 ? 6.7 : 5;
  const can = lathe(
    [
      [0, 0],
      [r - 0.1, 0],
      [r, 0.15],
      [r, hgt - 0.35],
      [r - 0.15, hgt - 0.05],
      [r - 0.45, hgt],
      [r - 0.6, hgt - 0.06],
      [r - 0.6, hgt - 0.12],
      [0, hgt - 0.12],
    ],
    64,
  );
  can.translate(x, 0, z);
  face.kit.add(brushed(0xc9cdd2, 0.3), can);
  const felt = cylinderY(r - 0.55, 0.04, 48);
  felt.translate(x, hgt - 0.12, z);
  face.kit.add(plastic(0x121213, 0.97), felt);
  outline(face, x, z, 2 * r, 2 * r, false);
}

/** A 5 mm through-hole LED lying on the face, its leads bent at the board, its dome pointing out past the far edge. */
function lyingLed(face: Face, material: Material, x: number, edge: number, y = 2.8) {
  const l = led5(8.6, 2.5);
  l.rotateX(-Math.PI / 2);
  l.translate(x, y, edge + 3.5);
  face.kit.add(material, l);
  for (const dx of [-1.27, 1.27]) {
    const leg = bentLeg(
      [
        [x + dx, -0.2, edge + 8],
        [x + dx, 0.4, edge + 8],
        [x + dx * 0.6, y - 0.8, edge + 6.5],
        [x + dx * 0.6, y, edge + 4.2],
      ],
      0.22,
    );
    face.kit.add(tin(), leg);
    const joint = cylinderY(0.7, 0.25, 16, 0.3);
    joint.translate(-(x + dx), 0, edge + 8);
    face.back.add(tin(), joint);
  }
  outline(face, x, edge + 7.8, 5.4, 3, true);
}

/**
 * The parts every LM393 comparator module carries, laid out as the real
 * board: the comparator, the power and output LEDs with their resistors near
 * the header, decoupling and the sensitivity trimmer, and the traces joining them.
 */
function comparatorParts(face: Face, key: string, trim: 'small' | 'multi' | 'none' = 'small') {
  const { kit, w } = face;
  const zr = face.headerZ;
  const cz = -zr - 7.4;
  comparator(face, key, -w / 2 + 4.2, cz);
  smdLed(face, 0xe02424, w / 2 - 2.1, cz + 2.3);
  smdLed(face, 0x22c444, w / 2 - 2.1, cz - 0.4);
  chip(kit, '0603', 'r', { x: w / 2 - 4.7, z: cz + 2.3 });
  chip(kit, '0603', 'r', { x: w / 2 - 4.7, z: cz - 0.4 });
  chip(kit, '0603', 'c', { x: -w / 2 + 2.4, z: cz - 4.6, turn: Math.PI / 2 });
  chip(kit, '0603', 'r', { x: -w / 2 + 4.6, z: cz - 4.6, turn: Math.PI / 2 });
  chip(kit, '0603', 'r', { x: -w / 2 + 6.8, z: cz - 4.6, turn: Math.PI / 2 });
  outline(face, w / 2 - 4.7, cz + 1, 2.2, 4.4, false);
  outline(face, -w / 2 + 4.6, cz - 4.6, 6.4, 2.2, false);
  silk(face, 'PWR', w / 2 - 2.1, cz + 3.6, 0.65);
  silk(face, 'OUT', w / 2 - 2.1, cz - 1.7, 0.65);
  const [vcc, gnd, out] = face.pads;
  // Supply to the comparator and the power LED, the output to its LED and the header.
  net(face, [
    [vcc!, -zr],
    [vcc!, cz + 3.2],
    [-w / 2 + 2.3, cz + 2.4],
  ]);
  net(face, [
    [out!, -zr],
    [w / 2 - 4.7 - 0.8, cz - 0.4],
  ]);
  net(face, [
    [gnd!, -zr],
    [gnd!, cz + 1.6],
    [w / 2 - 3, cz + 2.3],
  ]);
  net(face, [
    [-w / 2 + 6.1, cz - 2.6],
    [-w / 2 + 6.8, cz - 4.6],
  ]);
  const tz = cz - 9;
  if (trim === 'multi') multiturn(face, 0, tz + 0.5);
  else if (trim === 'small') trimmer(face, w / 2 - 3.9, tz);
  if (trim !== 'none')
    net(face, [
      [-w / 2 + 6.1, cz - 2.4],
      [trim === 'multi' ? -3 : w / 2 - 6, tz],
    ]);
}

interface ModuleStyle {
  /** Board size: `w` across the header, `h` from the header edge to the far edge (mm). */
  readonly w: number;
  readonly h: number;
  readonly colour: number;
  /** How it mounts: a right-angle header on a standing board, or a straight header under a flat board. */
  readonly mount: 'edge' | 'flat';
  /** The header row's distance from the header edge, and the board's offset across (mm). */
  readonly headerZ?: number;
  readonly shift?: number;
  /** Height of a flat board's top over the Board (mm). */
  readonly top?: number;
  /** Header pads: the Pins' names, and how many more unpopulated pads follow. */
  readonly names?: readonly string[];
  /** Plated holes (face x, z, radius). */
  readonly holes: readonly (readonly [number, number, number])[];
  readonly build: (face: Face, key: string) => void;
  /** Where the module's label goes (face x, z, size), or none. */
  readonly label?: readonly [number, number, number];
}

/**
 * A faceted Fresnel dome (the PIR lens): `rows` zones of facets round it,
 * each zone a flat-shaded ring, over a short collar, standing on y = 0.
 */
function fresnelDome(r: number, collar: number, rows = 8, around = 20): BufferGeometry {
  const pts: [number, number][] = [
    [0, 0],
    [r, 0],
    [r, collar],
  ];
  for (let i = 1; i <= rows; i++) {
    const a = (i / rows) * (Math.PI / 2);
    pts.push([r * Math.cos(a), collar + r * 0.94 * Math.sin(a)]);
  }
  const g = lathe(pts, around).toNonIndexed();
  g.computeVertexNormals();
  return g;
}

/** The MQ gas sensor's stainless mesh cap, centred at its own origin so the weave wraps round it. */
function gasCap(face: Face, x: number, y: number, z: number) {
  // Hanwei MQ-2 outline: a Ø16.6 double-layer mesh cap 10.3 mm tall.
  const cap = lathe(
    [
      [0, 0],
      [8.3, 0],
      [8.3, 9.9],
      [8.0, 10.3],
      [0, 10.3],
    ],
    72,
  );
  const m = mesh(cap, wireMesh(), 'gas-cap');
  m.position.set(x, y, z);
  face.extras.push(m);
}

const LM393_BOARD = { w: 14.2, h: 31.3 } as const;

/**
 * The face of each sensor module, laid out as the real board. Sizes:
 * FC-51-style LM393 boards 31.3 × 14.2 (LEAP#806 measurement); the sound
 * module 32 × 17; KY-0xx boards 18.5 × 15; HC-SR501 32 × 24 with its Ø23
 * lens and M2 holes 28 apart (datasheet); AM312 10 × 8 (datasheet);
 * RCWL-0516 35.9 × 17.3 (Stemedu drawing); MQ-2 module 32 × 20; TTP223 15 × 11.
 */
const MODULE_STYLES: Readonly<Record<string, ModuleStyle>> = {
  pir: {
    w: 32,
    h: 24,
    colour: 0x1e7a3a,
    mount: 'flat',
    headerZ: 1.6,
    top: 10,
    holes: [
      [-14, -12, 1.05],
      [14, -12, 1.05],
    ],
    build: (face, key) => {
      const { kit, w, h } = face;
      // The Fresnel lens on its square clip-in flange.
      const flange = roundedBox(24, 1.4, 24, 1.2, 0.4);
      flange.translate(0, 0, -h / 2);
      kit.add(plastic(0xeeebe2, 0.6), flange);
      const dome = fresnelDome(11.5, 0.8, 9, 22);
      dome.translate(0, 1.4, -h / 2);
      kit.add(plastic(0xf1efe8, 0.58), dome);
      // The back: BISS0001, its two trimmers, the trigger jumper and the regulator.
      gullPackage(
        face.back,
        { w: 9.9, d: 3.9, h: 1.5, alongX: 8, pitch: 1.27 },
        { x: 0, z: -h / 2 + 1 },
      );
      const lot = lotCode(`biss:${key}`);
      const m = packageMarking(
        `pir:biss:${key}`,
        ['BISS0001', `${lot.date} ${lot.lot}`],
        { w: 8.4, d: 2.6 },
        { x: 0, y: 1.62, z: -h / 2 + 1 },
      );
      if (m) face.backExtras.push(m);
      outline(face, 0, -h / 2 + 1, 10.5, 6, false, true);
      trimmer(face, -w / 2 + 5, -h + 5.5, true);
      trimmer(face, w / 2 - 5, -h + 5.5, true);
      // The single/repeat trigger jumper: three pins and a yellow cap.
      maleHeader(face.back, { n: 3, spacer: 2.5, above: 5.5 }, { x: -w / 2 + 4.5, z: -4.6 });
      const cap = roundedBox(5.1, 4.5, 2.5, 0.3, 0.2);
      cap.translate(-w / 2 + 4.5 - 1.27, 2.2, -4.6);
      face.back.add(plastic(0xf0c419, 0.5), cap);
      sot23(face.back, { x: w / 2 - 6, z: -5.2 });
      for (const [x, z, k] of [
        [-6, -4, 'r'],
        [-3, -4, 'c'],
        [3, -4, 'r'],
        [6, -4, 'c'],
        [-5, -18, 'r'],
        [5, -18, 'c'],
      ] as const)
        chip(face.back, '0805', k, { x, z, turn: Math.PI / 2 });
      silk(face, 'HC-SR501', 0, -h + 1.4, 1.2, true);
      net(
        face,
        [
          [-2.54, -1.6],
          [-6, -4],
          [-4, -h / 2 + 3],
        ],
        true,
      );
      net(
        face,
        [
          [2.54, -1.6],
          [w / 2 - 6, -5.2],
        ],
        true,
      );
      net(
        face,
        [
          [0, -1.6],
          [3, -4],
          [3, -h / 2 + 3],
        ],
        true,
      );
    },
  },
  'mini-pir': {
    w: 10,
    h: 8,
    colour: 0x1e7a3a,
    mount: 'flat',
    headerZ: 4,
    top: 9,
    holes: [],
    build: (face) => {
      const { kit, h } = face;
      // The TO-5 pyroelectric can under its Ø10.4 Fresnel cap.
      const can = lathe(
        [
          [0, 0],
          [4.6, 0],
          [4.6, 0.4],
          [4.2, 0.5],
          [4.2, 3.6],
          [0, 3.6],
        ],
        48,
      );
      can.translate(0, 0, -h / 2);
      kit.add(nickel(), can);
      const collar = cylinderY(5.2, 3, 64);
      collar.translate(0, 3.2, -h / 2);
      kit.add(plastic(0xeeebe2, 0.6), collar);
      const dome = fresnelDome(5.2, 0.4, 6, 16);
      dome.translate(0, 6.2, -h / 2);
      kit.add(plastic(0xf1efe8, 0.58), dome);
      chip(face.back, '0402', 'c', { x: -3, z: -2 });
      chip(face.back, '0402', 'r', { x: 3, z: -2 });
      gullPackage(
        face.back,
        { w: 2.9, d: 1.6, h: 1, alongX: 3, pitch: 0.95, lead: 0.6 },
        { x: 0, z: -6 },
      );
    },
  },
  mic: {
    w: 17,
    h: 32,
    colour: 0x1e7a3a,
    mount: 'edge',
    holes: [[-4.5, -18, 1.5]],
    label: [-4, -22.2, 1],
    build: (face, key) => {
      comparatorParts(face, key);
      microphone(face, 3, 0, -face.h + 4.4);
      net(face, [
        [-2, -face.h + 4.4],
        [-face.w / 2 + 3, -face.h + 10],
        [-face.w / 2 + 3, -16],
      ]);
    },
  },
  'big-mic': {
    w: 15,
    h: 35,
    colour: 0x7a1f1f,
    mount: 'edge',
    holes: [[-5, -22, 1.5]],
    label: [3, -22, 1.1],
    build: (face, key) => {
      comparatorParts(face, key, 'multi');
      microphone(face, 4.85, 0, -face.h + 5.4);
      net(face, [
        [-3, -face.h + 5.4],
        [-face.w / 2 + 2.2, -face.h + 12],
        [-face.w / 2 + 2.2, -18],
      ]);
    },
  },
  ir: {
    ...LM393_BOARD,
    colour: 0x1d5fa8,
    mount: 'edge',
    holes: [[-3.6, -18.6, 1.5]],
    label: [3.4, -21.7, 0.8],
    build: (face, key) => {
      comparatorParts(face, key);
      // The emitter (clear) and the receiver (black) lying along the board, out past its end.
      lyingLed(face, epoxy(0xe4edf3), -3.2, -face.h);
      lyingLed(face, moulded(0x0c0c0e, 0.12), 3.2, -face.h);
      // The black sleeve between them, against stray light.
      const sleeve = roundedBox(1.4, 5.2, 7, 0.3, 0.2);
      sleeve.translate(0, 0, -face.h - 1);
      face.kit.add(moulded(0x101012, 0.6), sleeve);
      silk(face, 'IR', -5, -face.h + 9.4, 0.8);
    },
  },
  flame: {
    ...LM393_BOARD,
    colour: 0x1d5fa8,
    mount: 'edge',
    holes: [[-3.6, -18.6, 1.5]],
    label: [3.4, -21.7, 0.8],
    build: (face, key) => {
      comparatorParts(face, key);
      lyingLed(face, moulded(0x0c0c0e, 0.12), 0, -face.h);
    },
  },
  line: {
    ...LM393_BOARD,
    colour: 0x1d5fa8,
    mount: 'edge',
    holes: [[-3.6, -18.6, 1.5]],
    label: [3.4, -21.7, 0.8],
    build: (face, key) => {
      comparatorParts(face, key);
      // The TCRT5000 (10.2 × 5.8 × 7 mm) on the back, looking out of it at the line.
      const z = -face.h + 4;
      const block = roundedBox(10.2, 7, 5.8, 0.4, 0.3);
      block.translate(0, 0, z);
      face.back.add(moulded(0x121214, 0.4), block);
      for (const [x, m] of [
        [-2.6, epoxy(0x5468e0)],
        [2.6, moulded(0x0b0b0d, 0.1)],
      ] as const) {
        const lensGeo = lathe(
          [
            [0, 0],
            [1.55, 0],
            [1.55, 0.35],
            [1.2, 0.6],
            [0, 0.62],
          ],
          32,
        );
        lensGeo.translate(x, 7, z);
        face.back.add(m, lensGeo);
      }
      const lot = lotCode('tcrt5000');
      const mk = packageMarking(
        'tcrt5000',
        ['TCRT5000', lot.date],
        { w: 5, d: 1.8 },
        { x: 0, y: 3.5, z: z - 2.91 },
        { facing: 'front', turn: Math.PI },
      );
      if (mk) face.backExtras.push(mk);
      outline(face, 0, z, 10.4, 6, true, true);
    },
  },
  knock: {
    w: 15,
    h: 18.5,
    colour: 0x1b1b1b,
    mount: 'edge',
    holes: [[-5.2, -15.3, 1.5]],
    label: [2.5, -15.3, 0.9],
    build: (face) => {
      const { kit } = face;
      // The spring-in-tube shock sensor: a black moulded tube lying across the board.
      const housing = lathe(
        [
          [0, 0],
          [2.9, 0],
          [3, 0.2],
          [3, 9.7],
          [2.75, 10],
          [0, 10],
        ],
        48,
      );
      housing.rotateZ(Math.PI / 2);
      housing.translate(5, 3.05, -9.5);
      kit.add(moulded(0x131315, 0.35), housing);
      chip(kit, '0805', 'r', { x: -5.5, z: -4.4, turn: Math.PI / 2 });
      outline(face, -5.5, -4.4, 1.8, 2.6);
      outline(face, 0, -9.5, 10.4, 6.2);
      net(face, [
        [P, -1.3],
        [-5.5, -3.2],
      ]);
      net(face, [
        [-P, -1.3],
        [-5.5, -5.6],
        [-4.4, -9.5],
      ]);
      net(face, [
        [0, -1.3],
        [4.4, -9.5],
      ]);
    },
  },
  light: {
    ...LM393_BOARD,
    colour: 0x1d5fa8,
    mount: 'edge',
    holes: [[-3.6, -18.6, 1.5]],
    label: [3.4, -21.7, 0.8],
    build: (face, key) => {
      comparatorParts(face, key);
      // A GL5528 standing on its leads at the far end, facing out of the board.
      const z = -face.h + 3.4;
      const cell = gl55(7);
      const y = 3;
      for (const [part, m] of [
        ['body', ceramic(0xf1ece0)],
        ['face', plastic(0xc8501c, 0.42)],
        ['electrodes', metal(0xd4d6d8, 0.38)],
      ] as const) {
        const geo = cell[part];
        geo.translate(0, y, z);
        face.kit.add(m, geo);
      }
      cell.coat.translate(0, y, z);
      face.kit.add(cellCoat(), cell.coat);
      for (const dx of [-1.7, 1.7]) {
        const leg = cylinderY(0.25, y + 1.7, 12);
        leg.translate(dx, -1.7, z);
        face.kit.add(tin(), leg);
      }
      outline(face, 0, z, 6, 5);
    },
  },
  heat: {
    ...LM393_BOARD,
    colour: 0x7a1f1f,
    mount: 'edge',
    holes: [[-3.6, -18.6, 1.5]],
    label: [3.4, -21.7, 0.8],
    build: (face, key) => {
      comparatorParts(face, key);
      // An MF52 bead thermistor standing on its legs at the far end.
      const z = -face.h + 3;
      const bead = dippedBead({ d: 3, t: 2.5, neck: 1.5, spread: 2.2 });
      bead.translate(0, 3.2, z);
      face.kit.add(moulded(0x131315, 0.2), bead);
      for (const dx of [-1.1, 1.1]) {
        const leg = bentLeg(
          [
            [dx * 2.3, -1.7, z],
            [dx * 2.3, 1, z],
            [dx, 2.4, z],
            [dx, 4, z],
          ],
          0.225,
        );
        face.kit.add(tin(), leg);
      }
      outline(face, 0, z, 6.4, 3);
    },
  },
  water: {
    w: 16,
    h: 40,
    colour: 0x7a1f1f,
    mount: 'edge',
    holes: [[-5, -19.5, 1.5]],
    label: [0, -23, 1],
    build: (face, key) => {
      comparatorParts(face, key);
      // The sensing comb: two interleaved sets of exposed HASL fingers at the far end.
      const { kit, w, h } = face;
      const top = -h + 1.6;
      const n = 13;
      const step = 1.05;
      for (const side of [-1, 1]) {
        const spine = box(0.8, 0.04, n * step + 0.6);
        spine.translate(side * (w / 2 - 1.4), 0, top + (n * step) / 2);
        kit.add(tin(), spine);
      }
      for (let i = 0; i < n; i++) {
        const side = i % 2 ? 1 : -1;
        const f = box(w - 4.6, 0.04, 0.5);
        f.translate(side * 0.5, 0, top + 0.5 + i * step);
        kit.add(tin(), f);
      }
      face.keep.push([0, 0, w, n * step + 3]);
    },
  },
  gas: {
    w: 20,
    h: 32,
    colour: 0x1d5fa8,
    mount: 'flat',
    headerZ: 1.5,
    top: 8.6,
    shift: P / 2,
    names: ['VCC', 'GND', 'DO', 'AO'],
    holes: [
      [-7.5, -29.5, 1],
      [7.5, -29.5, 1],
    ],
    build: (face, key) => {
      const { kit, w, h } = face;
      // The MQ-2 (Hanwei outline): a Ø20 bakelite base on six pins, under its mesh cap.
      const cz = -h + 12.4;
      const base = lathe(
        [
          [0, 0],
          [9.8, 0],
          [10, 0.25],
          [10, 2.3],
          [9.7, 2.55],
          [0, 2.55],
        ],
        72,
      );
      base.translate(0, 1.2, cz);
      kit.add(moulded(0x2a2420, 0.42), base);
      const lip = lathe(
        [
          [0, 0],
          [8.7, 0],
          [8.7, 0.5],
          [0, 0.5],
        ],
        72,
      );
      lip.translate(0, 3.75, cz);
      kit.add(nickel(), lip);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
        const pin = cylinderY(0.5, 1.3, 12);
        pin.translate(Math.cos(a) * 4.8, 0, cz + Math.sin(a) * 4.8);
        kit.add(nickel(), pin);
      }
      gasCap(face, 0, 4.25, cz);
      outline(face, 0, cz, 20, 20, false);
      smdLed(face, 0xe02424, -w / 2 + 2.6, -4.4);
      smdLed(face, 0xe02424, w / 2 - 2.6, -4.4);
      silk(face, 'PWR', -w / 2 + 2.6, -5.8, 0.65);
      silk(face, 'DOUT', w / 2 - 2.6, -5.8, 0.65);
      // The back: the LM393, the 3296 sensitivity trimmer and the passives.
      comparator(face, key, 4.5, -12, true);
      trimmer(face, -4.5, -12.5, true);
      for (const [x, z, k] of [
        [-6, -20, 'r'],
        [-3, -20, 'r'],
        [0, -20, 'c'],
        [3, -20, 'r'],
        [6, -20, 'c'],
      ] as const)
        chip(face.back, '0805', k, { x, z, turn: Math.PI / 2 });
      // The sensor's part number on the back: MQ-2 for the gas sensor, MQ-7, MQ-135 or MQ-3 for theirs.
      const part = /^mq(\d+)-sensor$/.exec(key)?.[1];
      silk(face, part ? `MQ-${part}` : 'MQ-2', 0, -h + 1.5, 1.2, true);
      net(face, [
        [-1.5 * P, -1.5],
        [-w / 2 + 3, -8],
        [-6, cz + 4],
      ]);
      net(face, [
        [-0.5 * P, -1.5],
        [6, cz + 4],
      ]);
      net(face, [
        [0.5 * P, -1.5],
        [w / 2 - 3.6, -4.4],
      ]);
      net(
        face,
        [
          [-1.5 * P, -1.5],
          [-4.5, -9.5],
        ],
        true,
      );
      net(
        face,
        [
          [1.5 * P, -1.5],
          [4.5, -10.5],
        ],
        true,
      );
    },
  },
  reed: {
    w: 15,
    h: 18.5,
    colour: 0x1b1b1b,
    mount: 'edge',
    holes: [[-5.2, -15.3, 1.5]],
    label: [2.5, -15.3, 0.9],
    build: (face) => {
      const { kit } = face;
      // A 2 mm glass reed lying across the board, its leads bent down into it.
      const z = -9.6;
      reedCapsule(kit, { len: 12, dia: 2 }, { x: 0, y: 1.6, z });
      for (const side of [-1, 1]) {
        const leg = bentLeg(
          [
            [side * 5.6, 1.6, z],
            [side * 6.3, 1.6, z],
            [side * 6.8, 0.8, z],
            [side * 6.8, -1.7, z],
          ],
          0.25,
        );
        kit.add(tin(), leg);
      }
      chip(kit, '0805', 'r', { x: -5.5, z: -4.4, turn: Math.PI / 2 });
      outline(face, -5.5, -4.4, 1.8, 2.6);
      outline(face, 0, z, 14.2, 2.6);
      net(face, [
        [P, -1.3],
        [-5.5, -3.2],
      ]);
      net(face, [
        [-P, -1.3],
        [-5.5, -5.6],
        [-6.8, z],
      ]);
      net(face, [
        [0, -1.3],
        [6.8, z],
      ]);
    },
  },
  touch: {
    w: 11,
    h: 15,
    colour: 0x1e7a3a,
    mount: 'flat',
    headerZ: 1.4,
    top: 4.1,
    holes: [],
    build: (face, key) => {
      const { w, h } = face;
      // The touch pad: copper under the mask, ringed in silkscreen; the parts are on the back.
      face.draws.push((ctx, mm) => {
        ctx.fillStyle = traceColour(face.colour, 0.18);
        ctx.beginPath();
        ctx.arc(mm(w / 2), mm(h / 2 - 1), mm(4.3), 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(244,244,240,0.92)';
        ctx.lineWidth = mm(0.3);
        ctx.beginPath();
        ctx.arc(mm(w / 2), mm(h / 2 - 1), mm(4.8), 0, Math.PI * 2);
        ctx.stroke();
      });
      face.keep.push([0, 0, w, h - 3]);
      gullPackage(
        face.back,
        { w: 2.9, d: 1.6, h: 1.1, alongX: 3, pitch: 0.95, lead: 0.6 },
        { x: -2, z: -6.5 },
      );
      const lot = lotCode(`ttp223:${key}`);
      const m = packageMarking(
        `ttp223:${key}`,
        ['223B', lot.lot],
        { w: 2.4, d: 1.3 },
        { x: -2, y: 1.21, z: -6.5 },
      );
      if (m) face.backExtras.push(m);
      outline(face, -2, -6.5, 3.4, 3, true, true);
      smdLed(face, 0xe02424, 2.6, -6.5, true);
      chip(face.back, '0402', 'r', { x: 2.6, z: -8.6 });
      chip(face.back, '0402', 'c', { x: -2, z: -9.6 });
      silk(face, 'TTP223', 0, -h + 1.6, 0.9, true);
      net(
        face,
        [
          [-P, -1.4],
          [-3, -5.5],
        ],
        true,
      );
      net(
        face,
        [
          [P, -1.4],
          [2.6, -5.5],
        ],
        true,
      );
      net(
        face,
        [
          [0, -1.4],
          [-1, -7.5],
          [-2, -h / 2],
        ],
        true,
      );
    },
  },
};

/** Which face a module wears: its style, refined by id where the part differs. */
function moduleStyle(def: ComponentDefinition, style: string): string {
  if (def.id === 'mini-pir-sensor') return 'mini-pir';
  if (def.id === 'big-sound-sensor') return 'big-mic';
  return MODULE_STYLES[style] ? style : 'pir';
}

/**
 * A 3-pin sensor module as the real board: a solder-mask PCB with its
 * copper traces and vias, silkscreen, plated holes and the parts of its kind
 * on both faces — a Fresnel lens, an electret microphone, IR LEDs, an MQ gas
 * sensor and so on, with the LM393, trimmer, LEDs and passives — standing on
 * a right-angle header, or lying on a straight one as the module mounts.
 */
const sensorModuleBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const spots = pinSpots(def);
  const cx = (spots[0]!.x + spots[spots.length - 1]!.x) / 2;
  const style = moduleStyle(def, String(def.geometry.params?.style ?? 'pir'));
  const look = MODULE_STYLES[style]!;
  const pcbParam = def.geometry.params?.pcb;
  const colour =
    typeof pcbParam === 'string' ? Number.parseInt(pcbParam.slice(1), 16) : look.colour;
  const { w, h } = look;
  const key = def.id;
  const headerZ = look.headerZ ?? 1.3;
  const shift = look.shift ?? 0;
  const names = look.names ?? ['VCC', 'GND', 'OUT'];
  // Header pads on the face, from the first Pin: populated ones first, then any spare.
  const pads = names.map((_, i) => spots[0]!.x - cx + i * P - shift);
  const face: Face = {
    kit: new Kit(),
    back: new Kit(),
    w,
    h,
    extras: [],
    backExtras: [],
    draws: [],
    backDraws: [],
    nets: [],
    backNets: [],
    keep: [],
    backKeep: [],
    pads,
    headerZ,
    colour,
  };
  const { kit } = face;
  modulePcb(kit, { w, d: h, h: 1.6, r: 0.8, colour }, { x: 0, y: -1.6, z: -h / 2 });
  // The face's frame has x across from the middle Pin; the board may sit off it.
  for (const [hx, hz, r] of look.holes) {
    mountingHole(kit, hx, hz, 0, r);
    mountingHole(face.back, -hx, hz, 0, r);
  }
  // Header pads: a tinned ring each side; spare ones left open.
  for (const [i, x] of pads.entries()) {
    for (const [k, px] of [
      [kit, x],
      [face.back, -x],
    ] as const) {
      const ring = cylinderY(0.95, 0.03, 24);
      ring.translate(px, 0, -headerZ);
      k.add(tin(), ring);
      const hole = cylinderY(0.5, 0.04, 20);
      hole.translate(px, 0, -headerZ);
      if (i >= spots.length) k.add(cavity(), hole);
    }
    outline(face, x, -headerZ, 2.3, 2.3, false);
    face.backKeep.push([...onBack(face, -x - 1.2, -headerZ - 1.2), 2.4, 2.4]);
  }
  look.build(face, key);
  // Pin names over the header, and the module's label.
  const label = def.geometry.params?.label;
  const nameSide = look.mount === 'flat' && style !== 'mini-pir';
  names.forEach((name, i) =>
    silk(
      face,
      name,
      nameSide ? -pads[i]! : pads[i]!,
      -headerZ - 2.2,
      name.length > 3 ? 0.7 : 0.85,
      nameSide,
    ),
  );
  if (typeof label === 'string' && look.label)
    silk(face, label, look.label[0], look.label[1], look.label[2]);
  const board = new Group();
  board.name = 'pcb';
  kit.into(board, cache, `module:${key}`, 'pcb');
  for (const e of face.extras) board.add(e);
  const print = (side: 'front' | 'back') =>
    pcbPrint(`module:${key}:${side}`, { w, d: h }, { x: 0, y: 0.012, z: -h / 2 }, (ctx, mm) => {
      copperArt(ctx, mm, {
        w,
        d: h,
        mask: colour,
        seed: `${key}:${side}`,
        nets: side === 'front' ? face.nets : face.backNets,
        keepOut: side === 'front' ? face.keep : face.backKeep,
        vias: Math.round((w * h) / 70),
      });
      for (const d of side === 'front' ? face.draws : face.backDraws) d(ctx, mm);
    });
  const front = print('front');
  if (front) board.add(front);
  const backSide = new Group();
  backSide.rotation.z = Math.PI;
  backSide.position.y = -1.6;
  if (!face.back.empty) face.back.into(backSide, cache, `module:${key}:back`, 'pcb');
  for (const e of face.backExtras) backSide.add(e);
  const back = print('back');
  if (back) backSide.add(back);
  board.add(backSide);
  g.add(board);
  const header = new Kit();
  const leadTop: number[] = [];
  if (look.mount === 'edge') {
    // Stood up: the face looks out at +z from z = −1.25, the header edge down.
    const pinY = 4;
    board.rotation.x = Math.PI / 2;
    board.position.set(cx + shift, pinY - headerZ, -1.25);
    rightAngleHeader(
      header,
      spots.map((s) => s.x),
      pinY,
      -1.25,
      1.6,
    );
    for (const _ of spots) leadTop.push(pinY + 0.32);
  } else {
    // Laid flat on a straight header: the face up, the header row over the Holes.
    const top = look.top ?? 8.6;
    board.position.set(cx + shift, top, headerZ);
    // The AM312's pins run straight into it; the others sit on a header's spacer.
    if (style !== 'mini-pir')
      for (const s of spots) {
        const block = roundedBox(P - 0.08, 2.5, P - 0.08, 0.25, 0.12);
        block.translate(s.x, top - 1.6 - 2.5, s.z);
        header.add(moulded(0x141416, 0.5), block);
      }
    for (const s of spots) {
      solderJoint(header, s.x, s.z, top, 0.85);
      leadTop.push(top + 0.9);
    }
  }
  if (!header.empty)
    header.into(g, cache, `module:header:${style}:${spots.length}:${cx}`, 'header');
  for (const [i, s] of spots.entries())
    g.add(
      mesh(
        cache.part(`module:pin:${style}:${i}:${s.x}:${s.z}:${leadTop[i]}`, () => {
          const pin = box(0.64, leadTop[i]! - D, 0.64);
          pin.translate(s.x, D, s.z);
          return pin;
        }),
        goldPlate(),
      ),
    );
  return g;
};

export const EXTRA_BUILDERS: Readonly<Record<string, Builder>> = {
  inductor: inductorBuilder,
  fuse: fuseBuilder,
  to220: to220Builder,
  slideSwitch: slideSwitchBuilder,
  stripSensor: stripSensorBuilder,
  sensorModule: sensorModuleBuilder,
  tiltSwitch: tiltSwitchBuilder,
};
