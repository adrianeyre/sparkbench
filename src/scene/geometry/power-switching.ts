import {
  CurvePath,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  LatheGeometry,
  LineCurve3,
  Path,
  QuadraticBezierCurve3,
  RingGeometry,
  Shape,
  TubeGeometry,
  Vector2,
  Vector3,
  type BufferGeometry,
  type Material,
  type Object3D,
} from 'three/webgpu';
import { PITCH_MM as P, type ComponentDefinition, type Settings } from '../../model';
import { cavity, epoxy, goldPlate, moulded, nickel, plastic, printed, tin } from '../materials';
import { SILK, headerSpacers, modulePcb, pcbPrint, silkText, solderJoint } from './bus-devices';
import type { GeometryCache } from './cache';
import { LEAD_DEPTH, box, canvasTexture, cylinderY, mesh } from './helpers';
import { marking } from './marking';
import { Kit, mergeGeometries, roundedBox, sot23 } from './parts';

/**
 * 3D models for the discrete FETs and thyristors (#271, #272): the TO-92
 * small-signal MOSFETs and JFETs, the TO-220AB power MOSFETs and TRIAC, the
 * TO-126 SCR, the TO-18 unijunction transistor, the SOT-23 MOSFET on its
 * breakout board and the DO-35 glass DIAC.
 *
 * Generic look-alikes at their JEDEC outline sizes (ADR-0080, ADR-0101), from
 * the parts kit and the real finishes: moulded epoxy with its parting-line
 * seam, ejector-pin marks and chamfers, tin-plated stamped leads with their
 * shoulders and the bends that form them to the 2.54 mm grid, a nickel can on
 * its welded header, glass with the slugs and die showing through, and
 * laser-etched part numbers with a lot/date code. No logos.
 *
 * Each model stands with its marked face toward the viewer (+z), legs down,
 * Pins left to right along x as in the definition. Every Pin's leg is its own
 * mesh named `leg-<pin id>`, down into its Hole so `tagPinLeads` finds it;
 * everything else is merged by material with a `Kit`, so a model is a handful
 * of draw calls at any Quality level.
 */

type Builder = (cache: GeometryCache, settings: Settings, def: ComponentDefinition) => Object3D;

const D = -LEAD_DEPTH;
/** Laser-etched marking on black epoxy. */
const LASER = 'rgba(176,178,182,0.9)';
/** Printing ink on a metal can or glass. */
const DARK_INK = '#1d1f24';

/**
 * Package sizes (mm), each from its JEDEC outline (minimum–maximum in the
 * comments; the model takes a nominal value inside the range).
 */
export const PACKAGE_MM = {
  /** JEDEC TO-92 (TO-226AA): D 4.45–5.20 wide, E 3.18–4.19 deep, A 4.32–5.33 tall, leads 0.36–0.53, e 1.27. */
  to92: { w: 4.8, d: 3.6, h: 4.9, lead: 0.46, pitch: 1.27 },
  /**
   * JEDEC TO-220AB: E 9.66–10.66 wide, plastic D 8.38–9.40 tall, overall
   * (with the tab) 14.7–16.5, A 4.06–4.83 deep, tab A1 1.14–1.40 thick with
   * a Ø3.53–3.96 hole, leads b 0.69–1.02 × c 0.36–0.61 with b1 1.14–1.78 shoulders,
   * lead centre to tab back J1 2.03–2.92.
   */
  to220: {
    w: 10.16,
    body: 9.15,
    overall: 15.5,
    d: 4.5,
    tab: 1.27,
    hole: 3.7,
    holeFromTop: 2.8,
    lead: 0.8,
    leadThick: 0.5,
    shoulder: 1.27,
    leadToBack: 2.55,
  },
  /**
   * JEDEC TO-225AA (TO-126, SOT-32): 7.4–7.8 wide, 10.5–11.1 tall, 2.5–2.9
   * deep with a Ø3.0–3.2 hole 3.75–4.05 from the top, leads 0.66–0.86 × 0.45–0.55
   * at e 2.28 (formed to 2.54 here).
   */
  to126: { w: 7.6, h: 10.8, d: 2.7, hole: 3.1, holeFromTop: 3.9, lead: 0.76, pitch: 2.28 },
  /**
   * JEDEC TO-18 (TO-206AA): flange Ø5.31–5.84, cap Ø4.52–4.95, height
   * 4.32–5.33, flange 0.25–1.02; tab 0.71–0.86 wide, 0.74–1.14 past the
   * flange at 45° to the emitter; leads Ø0.41–0.53 on a Ø2.54 circle.
   */
  to18: { flange: 5.6, cap: 4.8, h: 4.8, flangeH: 0.5, tab: 0.8, tabOut: 0.9, lead: 0.45 },
  /** JEDEC TO-236 (SOT-23): 2.80–3.04 × 1.20–1.40 × 0.89–1.12, e 0.95. */
  sot23: { w: 2.9, d: 1.3, h: 1.0 },
  /** JEDEC DO-204AH (DO-35): glass 3.05–5.08 long × Ø1.53–2.28, leads Ø0.46–0.56. */
  do35: { len: 3.8, dia: 1.85, lead: 0.5 },
} as const;

// ---------------------------------------------------------------------------
// Markings
// ---------------------------------------------------------------------------

/** A stable year–week date code and lot letter for a part number, e.g. "2417 K". */
export function lotCode(label: string): string {
  let h = 7;
  for (const c of label) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const year = 20 + (h % 6);
  const week = 1 + ((h >>> 3) % 52);
  const lot = String.fromCharCode(65 + ((h >>> 9) % 26));
  return `${year}${String(week).padStart(2, '0')} ${lot}`;
}

/** The lines printed on a part: its part number and a lot/date code. */
export function markingLines(def: ComponentDefinition): readonly string[] {
  const label = String(def.geometry.params?.label ?? '');
  // A SOT-23 is too small for more than its code: "A0" is the part, "9T" the year and week.
  if (def.geometry.kind === 'sot23Breakout') return [label];
  return [label, lotCode(label)];
}

/** The x of each Pin (mm), left to right. */
const spotsOf = (def: ComponentDefinition) => def.pins.map((p) => p.offset.x * P);

// ---------------------------------------------------------------------------
// Local geometry helpers
// ---------------------------------------------------------------------------

/** A cylinder along z centred on the origin (a dimple or disc on a front face). */
function cylinderZ(radius: number, length: number, segments = 32): BufferGeometry {
  const g = cylinderY(radius, length, segments);
  g.translate(0, -length / 2, 0);
  g.rotateX(Math.PI / 2);
  return g;
}

/**
 * A round lead formed along a polyline: straight runs joined by bends of
 * radius about `bend`, as a lead is formed in a die. Fine enough round and
 * along that it never looks faceted.
 */
function wire(
  points: readonly (readonly [number, number, number])[],
  r: number,
  bend = 0.6,
): TubeGeometry {
  const v = points.map(([x, y, z]) => new Vector3(x, y, z));
  const path = new CurvePath<Vector3>();
  let from = v[0]!.clone();
  for (let i = 1; i < v.length - 1; i++) {
    const corner = v[i]!;
    const back = v[i - 1]!.clone().sub(corner);
    const ahead = v[i + 1]!.clone().sub(corner);
    // Cut each side back by the bend, but never past half a run.
    const cut = Math.min(bend, back.length() / 2, ahead.length() / 2);
    const start = corner.clone().add(back.normalize().multiplyScalar(cut));
    const end = corner.clone().add(ahead.normalize().multiplyScalar(cut));
    path.add(new LineCurve3(from, start));
    path.add(new QuadraticBezierCurve3(start, corner.clone(), end));
    from = end;
  }
  path.add(new LineCurve3(from, v[v.length - 1]!.clone()));
  return new TubeGeometry(path, 24 + 16 * (v.length - 2), r, 12, false);
}

/**
 * A flat stamped lead in the x–y plane, `thick` deep in z: a centre line of
 * [x, y, half width] from its tip up into the body.
 */
function stampedLead(
  line: readonly (readonly [number, number, number])[],
  thick: number,
): BufferGeometry {
  const s = new Shape();
  s.moveTo(line[0]![0] - line[0]![2], line[0]![1]);
  for (const [x, y, hw] of line.slice(1)) s.lineTo(x - hw, y);
  for (const [x, y, hw] of [...line].reverse()) s.lineTo(x + hw, y);
  s.closePath();
  const g = new ExtrudeGeometry(s, {
    depth: thick - 0.06,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 1,
  });
  g.translate(0, 0, -thick / 2 + 0.03);
  return g;
}

/** A lead tip chamfered to a point, then straight up: the start of every stamped lead. */
const tip = (x: number, hw: number): [number, number, number][] => [
  [x, D, hw * 0.45],
  [x, D + 0.35, hw],
];

/** A body of revolution about y from an (r, y) profile. */
function lathe(profile: readonly (readonly [number, number])[], segments = 64): BufferGeometry {
  return new LatheGeometry(
    profile.map(([r, y]) => new Vector2(r, y)),
    segments,
  );
}

/** Printing wrapped round a body along x (an axial part), facing up and toward the viewer. */
function wrapInk(
  key: string,
  lines: readonly string[],
  c: { readonly r: number; readonly len: number; readonly x: number; readonly y: number },
  colour: string,
): Object3D | null {
  const from = -Math.PI * 0.62;
  const span = Math.PI * 0.74;
  const around = c.r * span;
  const s = Math.min(64, 2048 / Math.max(around, c.len));
  const w = Math.round(around * s);
  const h = Math.round(c.len * s);
  const tex = canvasTexture(w, h, (ctx) => {
    ctx.clearRect(0, 0, w, h);
    // Text along the axis: turned so it reads left to right along +x.
    ctx.save();
    ctx.translate(0, h);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = colour;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const size = (w / lines.length) * 0.62;
    ctx.font = `600 ${size}px system-ui, "Helvetica Neue", Arial, sans-serif`;
    lines.forEach((line, i) => ctx.fillText(line, h / 2, ((i + 0.5) * w) / lines.length));
    ctx.restore();
  });
  if (!tex) return null;
  const geo = new CylinderGeometry(c.r, c.r, c.len, 48, 1, true, from, span);
  geo.rotateZ(-Math.PI / 2);
  geo.translate(c.x, c.y, 0);
  const m = mesh(geo, printed(tex, `power:wrap:${key}`), 'marking');
  m.castShadow = false;
  m.renderOrder = 1;
  return m;
}

/** Adds a leg mesh for `pin`, its geometry cached under `key`. */
function leg(
  g: Group,
  cache: GeometryCache,
  key: string,
  pin: string,
  make: () => BufferGeometry,
  material: Material = tin(),
): void {
  g.add(mesh(cache.part(key, make), material, `leg-${pin}`));
}

function addMarking(g: Group, mark: Object3D | null): void {
  if (mark) g.add(mark);
}

// ---------------------------------------------------------------------------
// TO-92
// ---------------------------------------------------------------------------

/**
 * A TO-92 FET (2N7000, BS170, J201, 2N5457): the D-shaped moulded body, its
 * flat marked face toward the viewer, the parting-line seam round its widest
 * point (through the leads), an ejector-pin mark on the round back, and three
 * leads leaving the base at 1.27 mm and joggled out to the 2.54 mm grid.
 * There is no pin-1 mark: the flat face is the key.
 */
const to92: Builder = (cache, _settings, def) => {
  const g = new Group();
  const { w, d, h } = PACKAGE_MM.to92;
  const spots = spotsOf(def);
  const cx = (spots[0]! + spots[spots.length - 1]!) / 2;
  const base = 3.2;
  const r = w / 2;
  // Circle centre on the lead plane (z = 0), the flat d − r in front of it.
  const flat = d - r;
  const body = new Kit();
  // The outline is inset by the bevel, which grows it back out to the datasheet size.
  const bevel = 0.22;
  const ri = r - bevel;
  const fi = flat - bevel;
  const shape = new Shape();
  const half = Math.sqrt(ri * ri - fi * fi);
  const a = Math.asin(fi / ri);
  // Seen from above, shape y is −z: the flat face is at shape y = −flat.
  shape.moveTo(-half, -fi);
  shape.lineTo(half, -fi);
  shape.absarc(0, 0, ri, -a, Math.PI + a, false);
  shape.closePath();
  const geo = new ExtrudeGeometry(shape, {
    depth: h - 2 * bevel,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 48,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(cx, base + bevel, 0);
  body.add(moulded(0x1b1b1d, 0.5), geo);
  body.into(g, cache, `power:to92:body:${cx}`, 'body');
  const detail = new Kit();
  const flash = moulded(0x232326, 0.42);
  // The parting-line seam: a hair of flash up each side and over the top, in the lead plane.
  for (const s of [-1, 1])
    detail.add(flash, box(0.05, h - 0.5, 0.1), { x: cx + s * r, y: base + 0.25 });
  detail.add(flash, box(w - 0.9, 0.035, 0.1), { x: cx, y: base + h - 0.02 });
  // The ejector-pin mark on the top.
  const ejector = cylinderY(0.5, 0.02, 32);
  ejector.translate(cx, base + h - 0.005, -0.7);
  detail.add(moulded(0x141416, 0.32), ejector);
  // The flat face's slightly glossier marking field.
  const field = box(w * 0.78, h - 0.9, 0.02);
  field.translate(cx, base + 0.45, flat);
  detail.add(moulded(0x1f1f22, 0.46), field);
  detail.into(g, cache, `power:to92:detail:${cx}`, 'detail');
  const lr = PACKAGE_MM.to92.lead / 2;
  for (const [i, pin] of def.pins.entries()) {
    const x = spots[i]!;
    const top = cx + (i - 1) * PACKAGE_MM.to92.pitch;
    leg(g, cache, `power:to92:leg:${x}:${top}`, pin.id, () =>
      wire(
        [
          [x, D, 0],
          [x, 1.2, 0],
          [top, 2.4, 0],
          [top, base + 0.6, 0],
        ],
        lr,
        0.45,
      ),
    );
  }
  addMarking(
    g,
    marking(
      `power:to92:${markingLines(def).join('|')}`,
      markingLines(def),
      { w: 3.4, h: 2.4 },
      { x: cx, y: base + h * 0.56, z: flat + 0.025 },
      { vertical: true, colour: LASER },
    ),
  );
  return g;
};

// ---------------------------------------------------------------------------
// TO-220AB
// ---------------------------------------------------------------------------

/** The TO-220's tin-plated tab (x across, y up from the body's base), with its hole and notches. */
function to220Tab(): BufferGeometry {
  const { w, tab, hole, holeFromTop } = PACKAGE_MM.to220;
  // The outline is inset by the bevel, which grows it back out to the datasheet size.
  const b = 0.06;
  const hw = w / 2 - b;
  const overall = PACKAGE_MM.to220.overall - b;
  const c = 0.5;
  const s = new Shape();
  s.moveTo(-hw, b);
  s.lineTo(hw, b);
  s.lineTo(hw, overall - 2.3);
  s.lineTo(hw - 0.4, overall - 2.1);
  s.lineTo(hw - 0.4, overall - 1.3);
  s.lineTo(hw, overall - 1.1);
  s.lineTo(hw, overall - c);
  s.lineTo(hw - c, overall);
  s.lineTo(-hw + c, overall);
  s.lineTo(-hw, overall - c);
  s.lineTo(-hw, overall - 1.1);
  s.lineTo(-hw + 0.4, overall - 1.3);
  s.lineTo(-hw + 0.4, overall - 2.1);
  s.lineTo(-hw, overall - 2.3);
  s.closePath();
  const ring = new Path();
  ring.absarc(0, overall + b - holeFromTop, hole / 2 + b, 0, Math.PI * 2, true);
  s.holes.push(ring);
  const g = new ExtrudeGeometry(s, {
    depth: tab - 2 * b,
    bevelEnabled: true,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: 1,
    curveSegments: 48,
  });
  g.translate(0, 0, b);
  return g;
}

/**
 * A TO-220AB power MOSFET or TRIAC: the moulded body over its tin-plated
 * copper tab (with its Ø3.7 mounting hole and locking notches), the
 * parting-line seam round the body, two ejector-pin marks on the face, and
 * three stamped leads with their wide shoulders under the body. The tab is
 * its own mesh, tagged with the Pin it is joined to (`params.tab`).
 */
const to220: Builder = (cache, _settings, def) => {
  const g = new Group();
  const p = PACKAGE_MM.to220;
  const spots = spotsOf(def);
  const cx = (spots[0]! + spots[spots.length - 1]!) / 2;
  const base = 3.6;
  const back = -p.leadToBack;
  const front = back + p.d;
  const tabFront = back + p.tab;
  const body = new Kit();
  const plasticD = front - tabFront + 0.05;
  const geo = roundedBox(p.w, p.body, plasticD, 0.3, 0.3);
  geo.translate(cx, base, (front + tabFront - 0.05) / 2);
  body.add(moulded(0x18181a, 0.5), geo);
  body.into(g, cache, `power:to220:body:${cx}`, 'body');
  const tabKit = new Kit();
  const tab = to220Tab();
  tab.translate(cx, base, back);
  tabKit.add(tin(), tab);
  const tabPin = String(def.geometry.params?.tab ?? '');
  tabKit.into(g, cache, `power:to220:tab:${cx}`, 'tab', { joinedTo: tabPin });
  const detail = new Kit();
  const flash = moulded(0x232326, 0.42);
  // The parting line runs round the sides and top at mid-depth of the moulding.
  const seamZ = (front + tabFront) / 2;
  for (const s of [-1, 1])
    detail.add(flash, box(0.05, p.body - 0.6, 0.12), {
      x: cx + s * (p.w / 2),
      y: base + 0.3,
      z: seamZ,
    });
  detail.add(flash, box(p.w - 0.6, 0.05, 0.12), { x: cx, y: base + p.body - 0.02, z: seamZ });
  // Two ejector-pin marks on the face.
  for (const [dx, dy] of [
    [-2.9, 7.3],
    [2.9, 7.3],
  ] as const) {
    const pin = cylinderZ(0.6, 0.05, 32);
    pin.translate(cx + dx, base + dy, front + 0.004);
    detail.add(moulded(0x111113, 0.3), pin);
  }
  detail.into(g, cache, `power:to220:detail:${cx}`, 'detail');
  const hw = p.lead / 2;
  const sw = p.shoulder / 2;
  for (const [i, pin] of def.pins.entries()) {
    const x = spots[i]!;
    leg(g, cache, `power:to220:leg:${x}`, pin.id, () =>
      stampedLead(
        [...tip(x, hw), [x, base - 2.4, hw], [x, base - 1.9, sw], [x, base + 0.4, sw]],
        p.leadThick,
      ),
    );
  }
  addMarking(
    g,
    marking(
      `power:to220:${markingLines(def).join('|')}`,
      markingLines(def),
      { w: 7.6, h: 3.4 },
      { x: cx, y: base + 3.9, z: front + 0.02 },
      { vertical: true, colour: LASER },
    ),
  );
  return g;
};

// ---------------------------------------------------------------------------
// TO-126
// ---------------------------------------------------------------------------

/** A rounded rectangle `w` × `h` from (−w/2, 0) with a round hole at height `hy`. */
function slabWithHole(w: number, h: number, r: number, hole: number, hy: number): Shape {
  const s = new Shape();
  const hw = w / 2;
  s.moveTo(-hw + r, 0);
  s.lineTo(hw - r, 0);
  s.absarc(hw - r, r, r, -Math.PI / 2, 0, false);
  s.lineTo(hw, h - r);
  s.absarc(hw - r, h - r, r, 0, Math.PI / 2, false);
  s.lineTo(-hw + r, h);
  s.absarc(-hw + r, h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-hw, r);
  s.absarc(-hw + r, r, r, Math.PI, Math.PI * 1.5, false);
  const ring = new Path();
  ring.absarc(0, hy, hole / 2, 0, Math.PI * 2, true);
  s.holes.push(ring);
  return s;
}

/**
 * A TO-126 (TO-225AA) SCR: the flat moulded body with its Ø3.1 mounting hole
 * (countersunk on the face), the metal heat-spreader showing on the back, the
 * parting-line seam, an ejector-pin mark, and three stamped leads leaving at
 * the 2.28 mm pitch, formed out to the 2.54 mm grid below their shoulders.
 */
const to126: Builder = (cache, _settings, def) => {
  const g = new Group();
  const p = PACKAGE_MM.to126;
  const spots = spotsOf(def);
  const cx = (spots[0]! + spots[spots.length - 1]!) / 2;
  const base = 3.6;
  // The lead frame lies 1.05 mm in front of the back face.
  const back = -1.05;
  const front = back + p.d;
  const hy = p.h - p.holeFromTop;
  const body = new Kit();
  const b = 0.15;
  const slab = new ExtrudeGeometry(
    slabWithHole(p.w - 2 * b, p.h - 2 * b, 0.35, p.hole + 2 * b, hy - b),
    {
      depth: p.d - 2 * b,
      bevelEnabled: true,
      bevelThickness: b,
      bevelSize: b,
      bevelSegments: 2,
      curveSegments: 40,
    },
  );
  slab.translate(cx, base + b, back + b);
  body.add(moulded(0x1a1a1c, 0.5), slab);
  body.into(g, cache, `power:to126:body:${cx}`, 'body');
  const detail = new Kit();
  // The heat-spreader on the back: tinned copper, with the hole through it.
  const spreader = new ExtrudeGeometry(
    slabWithHole(p.w - 1.6, p.h - 2.2, 0.2, p.hole + 0.5, hy - 1.2),
    {
      depth: 0.06,
      bevelEnabled: false,
      curveSegments: 40,
    },
  );
  // Proud of the back by a hair, as the copper is.
  spreader.translate(cx, base + 1.2, back - 0.02);
  detail.add(tin(), spreader);
  // The countersink round the hole on the face.
  const sink = new RingGeometry(p.hole / 2, p.hole / 2 + 0.55, 48);
  sink.translate(cx, base + hy, front + 0.008);
  detail.add(moulded(0x121214, 0.35), sink);
  const flash = moulded(0x232326, 0.42);
  const seamZ = back + p.d * 0.45;
  for (const s of [-1, 1])
    detail.add(flash, box(0.05, p.h - 0.6, 0.1), {
      x: cx + s * (p.w / 2),
      y: base + 0.3,
      z: seamZ,
    });
  detail.add(flash, box(p.w - 0.6, 0.05, 0.1), { x: cx, y: base + p.h - 0.02, z: seamZ });
  const ejector = cylinderZ(0.5, 0.04, 32);
  ejector.translate(cx + 2.6, base + 1.2, front + 0.005);
  detail.add(moulded(0x111113, 0.3), ejector);
  detail.into(g, cache, `power:to126:detail:${cx}`, 'detail');
  const hw = p.lead / 2;
  for (const [i, pin] of def.pins.entries()) {
    const x = spots[i]!;
    const top = cx + (i - 1) * p.pitch;
    leg(g, cache, `power:to126:leg:${x}:${top}`, pin.id, () =>
      stampedLead(
        [
          ...tip(x, hw),
          [x, 0.9, hw],
          [top, 1.6, hw],
          [top, base - 1.7, hw],
          [top, base - 1.3, 0.55],
          [top, base + 0.4, 0.55],
        ],
        0.5,
      ),
    );
  }
  addMarking(
    g,
    marking(
      `power:to126:${markingLines(def).join('|')}`,
      markingLines(def),
      { w: 6.2, h: 3 },
      { x: cx, y: base + 2.9, z: front + 0.02 },
      { vertical: true, colour: LASER },
    ),
  );
  return g;
};

// ---------------------------------------------------------------------------
// TO-18
// ---------------------------------------------------------------------------

/**
 * A TO-18 metal can (the 2N2646 UJT): the nickel cap welded to its flanged
 * header, the tab at 45° beside the emitter lead (the pin-1 mark), glass
 * seals round the leads under the header, the part number printed on the
 * top, and three leads that leave on their Ø2.54 circle and are formed into
 * an inline row on the 2.54 mm grid.
 */
const to18: Builder = (cache, _settings, def) => {
  const g = new Group();
  const p = PACKAGE_MM.to18;
  const spots = spotsOf(def);
  const cx = (spots[0]! + spots[spots.length - 1]!) / 2;
  const base = 3.4;
  const fr = p.flange / 2;
  const cr = p.cap / 2;
  const edge = 0.45;
  const body = new Kit();
  const arc = Array.from({ length: 9 }, (_, i) => {
    const t = (Math.PI / 2) * (i / 8);
    return [cr - edge + edge * Math.cos(t), p.h - edge + edge * Math.sin(t)] as const;
  });
  const can = lathe([
    [0, 0],
    [fr - 0.08, 0],
    [fr, 0.08],
    [fr, p.flangeH - 0.08],
    [fr - 0.08, p.flangeH],
    // The weld bead where the cap's lip meets the header.
    [cr + 0.12, p.flangeH],
    [cr + 0.06, p.flangeH + 0.12],
    [cr, p.flangeH + 0.2],
    ...arc,
    [0, p.h],
  ]);
  can.translate(cx, base, 0);
  body.add(nickel(), can);
  // The tab, at 45° between the emitter (−x) and the viewer.
  const tabLen = p.tabOut + 0.4;
  const tabGeo = box(tabLen, p.flangeH - 0.04, p.tab);
  tabGeo.translate(fr - 0.4 + tabLen / 2, 0.02, 0);
  tabGeo.rotateY((-Math.PI * 3) / 4);
  tabGeo.translate(cx, base, 0);
  body.add(nickel(), tabGeo);
  body.into(g, cache, `power:to18:body:${cx}`, 'body');
  // Where each lead leaves the header: emitter left, B1 behind, B2 right, on the Ø2.54 circle.
  const lc = 1.27;
  const exits: readonly (readonly [number, number])[] = [
    [cx - lc, 0],
    [cx, -lc],
    [cx + lc, 0],
  ];
  const seals = new Kit();
  for (const [x, z] of exits) {
    const seal = cylinderY(0.55, 0.05, 24);
    seal.translate(x, base - 0.05, z);
    seals.add(plastic(0x2c4038, 0.12), seal);
  }
  seals.into(g, cache, `power:to18:seals:${cx}`, 'detail');
  const lr = p.lead / 2;
  for (const [i, pin] of def.pins.entries()) {
    const x = spots[i]!;
    const [ex, ez] = exits[i]!;
    leg(g, cache, `power:to18:leg:${x}:${ex}:${ez}`, pin.id, () =>
      wire(
        [
          [x, D, 0],
          [x, 1.0, 0],
          [ex, 2.3, ez],
          [ex, base + 0.3, ez],
        ],
        lr,
        0.5,
      ),
    );
  }
  addMarking(
    g,
    marking(
      `power:to18:${markingLines(def).join('|')}`,
      markingLines(def),
      { w: 3.3, h: 2.2 },
      { x: cx, y: base + p.h + 0.01, z: 0 },
      { colour: DARK_INK },
    ),
  );
  return g;
};

// ---------------------------------------------------------------------------
// SOT-23 breakout
// ---------------------------------------------------------------------------

const HEADER = 2.5;
const PCB = 1.6;
const TOP = HEADER + PCB;

/**
 * A SOT-23 MOSFET on a small blue breakout board: the moulded SOT-23 with
 * its code on tinned pads, the copper traces under the mask out to the
 * header pads, stitching vias on the drain copper, the silkscreen outline,
 * pin-1 dot and G S D names, and a 3-pin 2.54 mm male header (its spacer
 * under the board) into the breadboard.
 */
const sot23Breakout: Builder = (cache, _settings, def) => {
  const g = new Group();
  const spots = spotsOf(def);
  const cx = (spots[0]! + spots[spots.length - 1]!) / 2;
  const size = { w: 7.6, d: 11.4 };
  const front = 2.7;
  const cz = front - size.d / 2;
  const chipZ = -5.4;
  const board = new Kit();
  modulePcb(board, { ...size, h: PCB, r: 0.5, colour: 0x1d4fa3 }, { x: cx, y: HEADER, z: cz });
  for (const x of spots) solderJoint(board, x, 0, TOP, 0.85);
  // The SOT-23's tinned land pattern: pins 1 and 2 toward the header, pin 3 behind.
  for (const [x, z] of [
    [cx - 0.95, chipZ + 1.0],
    [cx + 0.95, chipZ + 1.0],
    [cx, chipZ - 1.0],
  ] as const) {
    const pad = box(0.7, 0.035, 0.95);
    pad.translate(x, TOP, z);
    board.add(tin(), pad);
  }
  // Stitching vias on the drain copper.
  for (const [x, z] of [
    [cx + 2.2, chipZ - 1.6],
    [cx + 2.2, chipZ - 2.6],
  ] as const) {
    const ring = cylinderY(0.36, 0.03, 24);
    ring.translate(x, TOP, z);
    const hole = cylinderY(0.16, 0.04, 20);
    hole.translate(x, TOP, z);
    board.add(tin(), ring).add(cavity(), hole);
  }
  board.into(g, cache, `power:sot23:board:${cx}`, 'body');
  const header = new Kit();
  headerSpacers(
    header,
    spots.map((x) => [x, 0] as const),
    HEADER,
  );
  header.into(g, cache, `power:sot23:header:${cx}`, 'header');
  const chip = new Kit();
  sot23(chip, { x: cx, y: TOP + 0.03, z: chipZ });
  chip.into(g, cache, `power:sot23:chip:${cx}`, 'chip');
  for (const [i, pin] of def.pins.entries()) {
    const x = spots[i]!;
    leg(
      g,
      cache,
      `power:sot23:leg:${x}`,
      pin.id,
      () => {
        // A 0.64 mm square gold pin, pointed at both ends.
        const top = TOP + 1.3;
        const shaft = box(0.64, top - 0.35 - (D + 0.35), 0.64);
        shaft.translate(x, D + 0.35, 0);
        const lower = cylinderY(0.45, 0.35, 4, 0.12);
        lower.rotateX(Math.PI);
        lower.rotateY(Math.PI / 4);
        lower.translate(x, D + 0.35, 0);
        const upper = cylinderY(0.45, 0.35, 4, 0.12);
        upper.rotateY(Math.PI / 4);
        upper.translate(x, top - 0.35, 0);
        return mergeGeometries([shaft, lower, upper]);
      },
      goldPlate(),
    );
  }
  const x0 = cx - size.w / 2;
  const z0 = cz - size.d / 2;
  const at = (x: number, z: number) => [x - x0, z - z0] as const;
  addMarking(
    g,
    pcbPrint(`power:sot23:${def.id}`, size, { x: cx, y: TOP + 0.012, z: cz }, (ctx, mm) => {
      // Copper under the mask shows as a lighter blue.
      ctx.strokeStyle = 'rgba(96,150,230,0.55)';
      ctx.lineWidth = mm(0.5);
      const trace = (pts: readonly (readonly [number, number])[]) => {
        ctx.beginPath();
        pts.forEach(([x, z], i) => {
          const [u, v] = at(x, z);
          if (i === 0) ctx.moveTo(mm(u), mm(v));
          else ctx.lineTo(mm(u), mm(v));
        });
        ctx.stroke();
      };
      trace([
        [cx - 0.95, chipZ + 1],
        [cx - 0.95, -3],
        [spots[0]!, -1.6],
        [spots[0]!, 0],
      ]);
      trace([
        [cx + 0.95, chipZ + 1],
        [cx + 0.95, -3],
        [spots[1]!, -1.6],
        [spots[1]!, 0],
      ]);
      ctx.lineWidth = mm(0.8);
      trace([
        [cx, chipZ - 1],
        [cx, chipZ - 2.1],
        [cx + 2.2, chipZ - 2.1],
        [cx + 2.2, -2.2],
        [spots[2]!, -1.2],
        [spots[2]!, 0],
      ]);
      for (const [i, pin] of def.pins.entries())
        silkText(ctx, mm, pin.name, ...at(spots[i]!, 1.75), 0.9);
      // The part outline, its pin-1 dot, the reference and the part number.
      ctx.strokeStyle = SILK;
      ctx.lineWidth = mm(0.15);
      const [ox, oz] = at(cx - 1.9, chipZ - 1.0);
      ctx.strokeRect(mm(ox), mm(oz), mm(3.8), mm(2));
      ctx.fillStyle = SILK;
      ctx.beginPath();
      const [dx, dz] = at(cx - 2.3, chipZ + 1.4);
      ctx.arc(mm(dx), mm(dz), mm(0.22), 0, Math.PI * 2);
      ctx.fill();
      silkText(ctx, mm, 'Q1', ...at(cx - 2.7, chipZ - 0.2), 0.8);
      silkText(ctx, mm, 'AO3400', ...at(cx, cz - size.d / 2 + 0.9), 0.85);
    }),
  );
  addMarking(
    g,
    marking(
      `power:sot23:${markingLines(def).join('|')}`,
      markingLines(def),
      { w: 2.4, h: 0.9 },
      { x: cx, y: TOP + 0.03 + 0.05 + PACKAGE_MM.sot23.h + 0.006, z: chipZ },
      { colour: LASER },
    ),
  );
  return g;
};

// ---------------------------------------------------------------------------
// DO-35 DIAC
// ---------------------------------------------------------------------------

/**
 * A DO-35 glass DIAC (DB3): the tinted glass body with its rounded seals,
 * the two dumet slugs and the die showing through, no cathode band (it
 * conducts both ways), the part number printed round it, and Ø0.5 leads bent
 * down into the Holes 10.16 mm apart.
 */
const do35Diac: Builder = (cache, _settings, def) => {
  const g = new Group();
  const p = PACKAGE_MM.do35;
  const spots = spotsOf(def);
  const x0 = spots[0]!;
  const x1 = spots[spots.length - 1]!;
  const cx = (x0 + x1) / 2;
  const y = 1.9;
  const R = p.dia / 2;
  const half = p.len / 2;
  const lr = p.lead / 2;
  // The glass: full width along most of its length, rounding down onto the leads (superellipse).
  const profile = Array.from({ length: 41 }, (_, i) => {
    const t = -half + (p.len * i) / 40;
    const r = R * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t) / half, 4)), 1 / 4);
    return [Math.max(lr + 0.04, r), t] as const;
  });
  const glass = new Kit();
  const geo = lathe([[0, -half], ...profile, [0, half]], 64);
  geo.rotateZ(-Math.PI / 2);
  geo.translate(cx, y, 0);
  glass.add(epoxy(0xf2b48a), geo);
  glass.into(g, cache, `power:do35:glass:${cx}`, 'body');
  const inside = new Kit();
  for (const s of [-1, 1]) {
    const slug = lathe(
      [
        [0, -0.6],
        [0.48, -0.6],
        [0.5, -0.55],
        [0.5, 0.55],
        [0.48, 0.6],
        [0, 0.6],
      ],
      32,
    );
    slug.rotateZ(-Math.PI / 2);
    slug.translate(cx + s * 0.78, y, 0);
    inside.add(nickel(), slug);
  }
  const die = box(0.32, 0.6, 0.6);
  die.translate(cx, y - 0.3, 0);
  inside.add(plastic(0x3a3a40, 0.35), die);
  inside.into(g, cache, `power:do35:inside:${cx}`, 'inside');
  for (const [i, pin] of def.pins.entries()) {
    const x = spots[i]!;
    const s = i === 0 ? 1 : -1;
    const end = cx - s * (half - 0.4);
    leg(g, cache, `power:do35:leg:${x}:${cx}`, pin.id, () =>
      wire(
        [
          [x, D, 0],
          [x, y, 0],
          [end, y, 0],
        ],
        lr,
        0.9,
      ),
    );
  }
  addMarking(
    g,
    wrapInk(
      `do35:${markingLines(def).join('|')}`,
      markingLines(def),
      { r: R + 0.012, len: p.len - 1.2, x: cx, y },
      DARK_INK,
    ),
  );
  return g;
};

export const POWER_SWITCHING_BUILDERS: Readonly<Record<string, Builder>> = {
  to92Discrete: to92,
  to220Power: to220,
  to126,
  to18,
  sot23Breakout,
  do35Diac,
};
