import { ACTUATOR_BUILDERS } from './actuators';
import {
  Box3,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  LatheGeometry,
  PlaneGeometry,
  Shape,
  SphereGeometry,
  Vector2,
  type BufferGeometry,
  type Object3D,
} from 'three/webgpu';
import {
  PITCH_MM as P,
  isElectrolytic,
  resistorColourBands,
  withDefaults,
  type ComponentDefinition,
  type Settings,
} from '../../model';
import type { GeometryCache } from './cache';
import { settingsKey } from './cache';
import { LEAD_DEPTH, bentLeg, box, canvasTexture, cylinderX, cylinderY, mesh } from './helpers';
import {
  BAND_HEX,
  LED_HEX,
  brushed,
  cavity,
  ceramic,
  epoxy,
  goldPlate,
  lightMaterial,
  metal,
  moulded,
  nickel,
  plastic,
  printed,
  tin,
  translucent,
} from '../materials';
import { Kit, mergeGeometries, roundedBox, type Place } from './parts';
import { TO92, to92Body } from './parts';
import { CatmullRomCurve3, TubeGeometry, Vector3 } from 'three/webgpu';
import { LOGIC_SENSOR_BUILDERS } from './logic-sensors';
import { BUS_DEVICE_BUILDERS } from './bus-devices';
import { SCREEN_BUILDERS } from './screens';
import { CLOCK_GPS_RFID_BUILDERS } from './clock-gps-rfid';
import { IR_LIGHT_SENSOR_BUILDERS } from './ir-light-sensors';
import { LIGHT_SENSOR_BUILDERS } from './light-sensors';
import { ENVIRONMENT_SENSOR_BUILDERS } from './environment-sensors';
import { EXPANDER_BUILDERS } from './expanders';
import { SD_CARD_BUILDERS } from './sd-card';
// #284 displays and meters
import { DISPLAY_METER_BUILDERS } from './displays-meters';
// #287 audio modules
import { AUDIO_MODULE_BUILDERS } from './audio-modules';
// #279 microcontroller boards
import { MORE_BOARD_BUILDERS } from './boards-more';
// #282 light, motion and distance sensors.
import { PRECISION_SENSOR_BUILDERS } from './precision-sensors';
// #281 body, temperature and air sensors
import { BODY_AIR_SENSOR_BUILDERS } from './body-air-sensors';
import { boardBuilder } from './boards';
import { tagPinLeads } from './pin-leads';
import { DIP_MS001, dipBody, dipLeadGeometry, dipLength, packageMarking } from './parts';
import { EXTRA_BUILDERS } from './extras';
import { AUDIO_BUILDERS } from './audio';
import { ROBOT_BUILDERS } from './robot';
import { INTERFACE_MODULE_BUILDERS } from './interface-modules';
import { MOTOR_BUILDERS } from './motors';
import { HOUSEHOLD_BUILDERS } from './household';
import { HOUSEHOLD_POWER_BUILDERS } from './household-power';
import { IR_BUILDERS } from './ir';
import { INPUT_PART_BUILDERS } from './input-parts';
import { FORCE_SENSOR_BUILDERS } from './force-sensors';
import { SHIFT_MUX_BUILDERS } from './shift-mux';
import { MOTION_SENSOR_BUILDERS } from './motion-sensors';
import { COMMS_MODULE_BUILDERS } from './comms-modules';
import { TEMPERATURE_SENSOR_BUILDERS } from './temperature-sensors';
// #283 liquid, weather, sound and other sensors
import { MORE_SENSOR_BUILDERS } from './more-sensors';
// #285
import { WIRELESS_MODULE_BUILDERS } from './wireless-modules';
import { pushButtonModel, toggleSwitchModel } from './switches';
// #286 wired and network comms
import { WIRED_COMMS_BUILDERS } from './wired-comms';
import { LOGIC_CHIP_BUILDERS } from './logic-chips';
import { LIGHT_POWER_BUILDERS } from './lights-power';
import { PASSIVE_PART_BUILDERS } from './passive-parts';
import { POWER_SWITCHING_BUILDERS } from './power-switching';
import { SWITCH_PART_BUILDERS } from './switch-parts';
import { ANALOGUE_POWER_BUILDERS } from './analogue-power';
import { CONNECTOR_BUILDERS } from './connectors';
import { DRIVER_BUILDERS } from './drivers';
import { BIG_ACTUATOR_BUILDERS } from './big-actuators';

/**
 * Per-instance shape changes that don't come from Settings. `reach`: how far (mm) a
 * battery's body sits from the Holes its flying leads end in, so it clears the Board.
 */
export interface ComponentVariant {
  readonly reach?: number;
}

type Builder = (
  cache: GeometryCache,
  settings: Settings,
  def: ComponentDefinition,
  variant?: ComponentVariant,
) => Object3D;

/**
 * The everyday parts, modelled on the real ones at their datasheet sizes:
 * dog-bone resistors with painted bands, LEDs with their lead frame showing
 * through the epoxy, sleeved electrolytics with a vent and a polarity stripe,
 * dipped ceramics, D-shaped TO-92s, DIPs with stamped legs, switches,
 * batteries in their holders and the bench supply. Bodies of revolution are
 * lathed from profiles so they shade smoothly; static pieces of one material
 * are merged with the parts `Kit`. Every Pin's lead stays its own mesh down
 * into its Hole (see `tagPinLeads`).
 */

const D = -LEAD_DEPTH;
const tinned = () => tin();
/** The Bench top under the breadboard, where off-board bodies stand (mm). */
const BENCH_Y = -8.5;

// ---------------------------------------------------------------------------
// Local helpers
// ---------------------------------------------------------------------------

/** Straight vertical lead from inside the Hole up to `top`. */
function straightLead(
  cache: GeometryCache,
  x: number,
  z: number,
  top: number,
  key = 'lead',
): Object3D {
  return mesh(
    cache.part(`${key}:${x}:${z}:${top}`, () =>
      bentLeg([
        [x, D, z],
        [x, top / 2, z],
        [x, top, z],
      ]),
    ),
    tinned(),
  );
}

/** Points along an arc, for lathe profiles. */
function arc(
  cx: number,
  cy: number,
  r: number,
  from: number,
  to: number,
  n = 6,
): [number, number][] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = from + ((to - from) * i) / n;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
}

/** A body of revolution about y from a profile of [radius, y] points. */
function latheY(profile: readonly (readonly [number, number])[], segments = 40): BufferGeometry {
  return new LatheGeometry(
    profile.map(([r, y]) => new Vector2(Math.max(0, r), y)),
    segments,
  );
}

/** A body of revolution about x from a profile of [x, radius] points. */
function latheX(profile: readonly (readonly [number, number])[], segments = 40): BufferGeometry {
  const g = latheY(
    profile.map(([x, r]) => [r, x] as const),
    segments,
  );
  g.rotateZ(-Math.PI / 2);
  return g;
}

/** The radius of an [x, radius] profile at x. */
function radiusAt(profile: readonly (readonly [number, number])[], x: number): number {
  for (let i = 1; i < profile.length; i++) {
    const [x0, r0] = profile[i - 1]!;
    const [x1, r1] = profile[i]!;
    if (x >= x0 && x <= x1) return x1 === x0 ? r1 : r0 + ((r1 - r0) * (x - x0)) / (x1 - x0);
  }
  return profile.at(-1)![1];
}

/** A painted band hugging an [x, radius] profile between x0 and x1, a little proud of it. */
function profileBand(
  profile: readonly (readonly [number, number])[],
  x0: number,
  x1: number,
): BufferGeometry {
  const pts: [number, number][] = [];
  const n = 6;
  pts.push([x0, radiusAt(profile, x0) * 0.9]);
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    pts.push([x, radiusAt(profile, x) * 1.018 + 0.006]);
  }
  pts.push([x1, radiusAt(profile, x1) * 0.9]);
  return latheX(pts, 40);
}

/** A shape's points turned into a flat prism `h` tall standing on y = 0 (shape y → −z). */
function prism(points: readonly (readonly [number, number])[], h: number): BufferGeometry {
  const shape = new Shape();
  points.forEach(([x, z], i) => (i === 0 ? shape.moveTo(x, -z) : shape.lineTo(x, -z)));
  shape.closePath();
  const g = new ExtrudeGeometry(shape, { depth: h, bevelEnabled: false });
  g.rotateX(-Math.PI / 2);
  return g;
}

/** A knurled knob or shaft: a ribbed cylinder standing on y = 0, softened at the top. */
function knurled(radius: number, height: number, ribs = 24, depth = 0.18): BufferGeometry {
  const shape = new Shape();
  const n = ribs * 2;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = i % 2 === 0 ? radius : radius - depth;
    if (i === 0) shape.moveTo(r * Math.cos(a), r * Math.sin(a));
    else shape.lineTo(r * Math.cos(a), r * Math.sin(a));
  }
  const bevel = Math.min(0.4, radius * 0.12, height / 4);
  const g = new ExtrudeGeometry(shape, {
    depth: height - 2 * bevel,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel * 0.6,
    bevelSegments: 2,
  });
  g.rotateX(-Math.PI / 2);
  g.translate(0, bevel, 0);
  return g;
}

/** Fits lines of text into a canvas box (px). */
function drawLines(
  ctx: CanvasRenderingContext2D,
  lines: readonly string[],
  w: number,
  h: number,
  options: { colour?: string; weight?: number; family?: string; align?: 'center' | 'left' } = {},
): void {
  ctx.fillStyle = options.colour ?? '#d8d8d8';
  ctx.textAlign = options.align ?? 'center';
  ctx.textBaseline = 'middle';
  const family = options.family ?? 'system-ui, "Helvetica Neue", Arial, sans-serif';
  let size = (h / lines.length) * 0.78;
  const weight = options.weight ?? 600;
  ctx.font = `${weight} ${size}px ${family}`;
  const widest = Math.max(...lines.map((l) => ctx.measureText(l).width), 1);
  if (widest > w * 0.94) size *= (w * 0.94) / widest;
  ctx.font = `${weight} ${size}px ${family}`;
  const x = options.align === 'left' ? w * 0.03 : w / 2;
  lines.forEach((line, i) => ctx.fillText(line, x, ((i + 0.5) * h) / lines.length));
}

/** Pixels per millimetre for printed text, capped so no texture passes 2048 px. */
const pxPerMm = (w: number, h: number) => Math.min(64, 2048 / Math.max(w, h, 1));

/**
 * Printing on a flat face: horizontal (facing up) or, with `vertical`, an x–y
 * plane facing +z, turned `turn` about y. Null without a DOM (unit tests).
 */
function print(
  key: string,
  size: { readonly w: number; readonly h: number },
  at: { readonly x: number; readonly y: number; readonly z: number },
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  options: { readonly vertical?: boolean; readonly turn?: number } = {},
): Object3D | null {
  const s = pxPerMm(size.w, size.h);
  const w = Math.max(2, Math.round(size.w * s));
  const h = Math.max(2, Math.round(size.h * s));
  const tex = canvasTexture(w, h, (ctx) => {
    ctx.clearRect(0, 0, w, h);
    draw(ctx, w, h);
  });
  if (!tex) return null;
  const geo = new PlaneGeometry(size.w, size.h);
  if (!options.vertical) geo.rotateX(-Math.PI / 2);
  if (options.turn) geo.rotateY(options.turn);
  geo.translate(at.x, at.y, at.z);
  const m = mesh(geo, printed(tex, `c:${key}`), 'marking');
  m.castShadow = false;
  m.renderOrder = 1;
  return m;
}

/** Text lines printed on a flat face. */
function printText(
  key: string,
  lines: readonly string[],
  size: { readonly w: number; readonly h: number },
  at: { readonly x: number; readonly y: number; readonly z: number },
  options: {
    readonly vertical?: boolean;
    readonly turn?: number;
    readonly colour?: string;
    readonly weight?: number;
  } = {},
): Object3D | null {
  return print(
    `${key}:${lines.join('|')}:${options.colour ?? ''}`,
    size,
    at,
    (ctx, w, h) => drawLines(ctx, lines, w, h, options),
    options,
  );
}

/**
 * Printing wrapped round a cylinder (a can's sleeve, a cell's label): about y
 * (`axis: 'y'`, text upright) or about x (text running along the axis).
 * `from`/`span` are the angle round the axis (0 faces +z; about x, positive turns down).
 */
function wrapPrint(
  key: string,
  c: {
    readonly axis: 'x' | 'y';
    readonly r: number;
    readonly len: number;
    readonly from: number;
    readonly span: number;
  },
  at: { readonly x: number; readonly y: number; readonly z: number },
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  name = 'marking',
): Object3D | null {
  const around = c.r * c.span;
  const s = pxPerMm(around, c.len);
  // Canvas: u runs round the cylinder, v along its axis.
  const w = Math.max(2, Math.round(around * s));
  const h = Math.max(2, Math.round(c.len * s));
  const tex = canvasTexture(w, h, (ctx) => {
    ctx.clearRect(0, 0, w, h);
    if (c.axis === 'x') {
      // Text along the axis: draw it turned so it reads left to right along +x.
      ctx.save();
      ctx.translate(0, h);
      ctx.rotate(-Math.PI / 2);
      draw(ctx, h, w);
      ctx.restore();
    } else draw(ctx, w, h);
  });
  if (!tex) return null;
  const geo = new CylinderGeometry(c.r, c.r, c.len, 48, 1, true, c.from, c.span);
  if (c.axis === 'x') geo.rotateZ(-Math.PI / 2);
  geo.translate(at.x, at.y, at.z);
  const m = mesh(geo, printed(tex, `c:wrap:${key}`), name);
  m.castShadow = false;
  m.renderOrder = 1;
  return m;
}

const trim = (v: number) => String(Number(v.toPrecision(3)));

/** 4700 → "4.7K", 1e6 → "1M": a resistance as printed on a part. */
function ohms(r: number): string {
  if (r >= 1e6) return `${trim(r / 1e6)}M`;
  if (r >= 1e3) return `${trim(r / 1e3)}K`;
  return `${trim(r)}Ω`;
}

/** A capacitance as the three-digit EIA code printed on small capacitors (100 nF → "104"). */
function capCode(farads: number): string {
  const pf = farads * 1e12;
  if (pf < 100) return String(Math.round(pf));
  const exp = Math.floor(Math.log10(pf)) - 1;
  return `${Math.round(pf / 10 ** exp)}${exp}`;
}

/** A capacitance in microfarads, as on an electrolytic's sleeve. */
const microfarads = (farads: number) =>
  farads >= 0.1 ? `${trim(farads)}F` : `${trim(farads * 1e6)}µF`;

// The passives' kit pieces (#307), imported here so the passives merge cleanly.
import { electrolyticCase, formedLead, hexNut, threaded } from './parts';

// ---------------------------------------------------------------------------
// Resistors
// ---------------------------------------------------------------------------

/**
 * A lacquered film resistor's body along x, centred on 0, as [x, radius]: the
 * pressed-on end caps at full diameter, a visible step where the caps end, a
 * slightly narrower coated rod between, and the lacquer drawn into a little
 * meniscus round each lead where it leaves the cap.
 */
function filmResistorProfile(len: number, dia: number): [number, number][] {
  const h = len / 2;
  const r = dia / 2;
  const neck = r * 0.88;
  const cap = Math.min(1.5, len * 0.24);
  const end: [number, number][] = [
    [-h, 0],
    [-h, 0.36],
    [-h + 0.04, 0.48],
    [-h + 0.14, r * 0.68],
    [-h + 0.3, r * 0.88],
    [-h + 0.52, r * 0.98],
    [-h + 0.8, r],
    [-h + cap - 0.28, r],
    [-h + cap - 0.1, r * 0.975],
    [-h + cap + 0.06, neck + 0.04],
    [-h + cap + 0.3, neck],
  ];
  const mirrored = end
    .slice()
    .reverse()
    .map(([x, rr]) => [-x, rr] as [number, number]);
  return [...end, ...mirrored];
}

/** Body sizes and finishes of the leaded resistors (mm). */
interface ResistorLook {
  /** Body length and diameter. */
  readonly len: number;
  readonly dia: number;
  /** Lead diameter. */
  readonly lead: number;
  /** Lacquer colour. */
  readonly hex: number;
  /** Band centres (x from the body's centre) and widths, first band first. */
  readonly bands: readonly (readonly [number, number])[];
}

/**
 * Carbon film ¼ W (Yageo CFR-25 / generic): 6.3 × 2.5 mm body, 0.6 mm leads,
 * four bands. Metal film ¼ W 1 % (Yageo MFR-25FRF52): 6.3 × 2.3 mm, blue,
 * five bands. A zero-ohm link: the carbon film body with one black band.
 */
const RESISTOR_LOOK: Readonly<Record<string, ResistorLook>> = {
  resistor: {
    len: 6.3,
    dia: 2.5,
    lead: 0.6,
    hex: 0xd9c49b,
    bands: [
      [-2.25, 0.62],
      [-1.32, 0.52],
      [-0.5, 0.52],
      [2.15, 0.56],
    ],
  },
  'precision-resistor': {
    len: 6.3,
    dia: 2.3,
    lead: 0.6,
    hex: 0x4f8fd2,
    bands: [
      [-2.25, 0.5],
      [-1.5, 0.45],
      [-0.8, 0.45],
      [-0.1, 0.45],
      [2.2, 0.55],
    ],
  },
  'zero-ohm-link': { len: 6.3, dia: 2.5, lead: 0.6, hex: 0xd9c49b, bands: [[0, 0.9]] },
};

/** Five bands for a 1 % resistor: three digits, the multiplier and brown (±1 %). */
function fiveBands(ohms: number): string[] {
  const digits = [
    'black',
    'brown',
    'red',
    'orange',
    'yellow',
    'green',
    'blue',
    'violet',
    'grey',
    'white',
  ];
  let exp = Math.floor(Math.log10(ohms)) - 2;
  let sig = Math.round(ohms / 10 ** exp);
  if (sig >= 1000) {
    sig = Math.round(sig / 10);
    exp += 1;
  }
  const mult = exp === -1 ? 'gold' : exp === -2 ? 'silver' : (digits[exp] ?? 'black');
  return [
    digits[Math.floor(sig / 100)]!,
    digits[Math.floor(sig / 10) % 10]!,
    digits[sig % 10]!,
    mult,
    'brown',
  ];
}

/**
 * A lead from its Hole at `hole` (x) up and along to the body's end at `end`
 * (x), at axis height `y`: up, a formed 90° bend, then straight into the end cap.
 */
function axialFormed(hole: number, end: number, y: number, radius: number): BufferGeometry {
  const s = Math.sign(end - hole) || 1;
  return formedLead(
    [
      [hole, D, 0],
      [hole, y, 0],
      [end + s * 0.25, y, 0],
    ],
    radius,
    0.9,
  );
}

/**
 * A lead for a body longer than the Hole spacing: out of the end cap, bent
 * down outside the body, and back under it to the Hole at `low` above the Board.
 */
function axialUnder(
  hole: number,
  end: number,
  y: number,
  radius: number,
  low: number,
): BufferGeometry {
  const s = Math.sign(end - hole) || 1;
  const out = end + s * 1.6;
  return formedLead(
    [
      [hole, D, 0],
      [hole, low, 0],
      [out, low, 0],
      [out, y, 0],
      [end - s * 0.25, y, 0],
    ],
    radius,
    0.8,
  );
}

const resistorBuilder: Builder = (cache, settings, def) => {
  const g = new Group();
  const len = 4 * P;
  const cx = len / 2;
  if (CEMENT_RESISTORS[def.id]) return cementResistor(cache, settings, def, g, len, cx);
  if (def.id === 'wirewound-resistor') return wirewoundResistor(cache, settings, g, len, cx);
  const look = RESISTOR_LOOK[def.id] ?? RESISTOR_LOOK.resistor!;
  const family = def.id === 'precision-resistor' ? 'mf' : 'cf';
  const profile = filmResistorProfile(look.len, look.dia);
  const y = 3.2;
  // Body and legs never depend on Settings, so they are shared by every resistor.
  g.add(
    mesh(
      cache.part(`resistor:body:${family}`, () => {
        const geo = latheX(profile, 48);
        geo.translate(cx, y, 0);
        return geo;
      }),
      plastic(look.hex, 0.3),
      'body',
    ),
  );
  for (const end of [0, 1]) {
    const x = end * len;
    const s = end === 0 ? 1 : -1;
    g.add(
      mesh(
        cache.part(`resistor:legs:${family}:${end}`, () =>
          axialFormed(x, cx - s * (look.len / 2), y, look.lead / 2),
        ),
        tinned(),
        'leg',
      ),
    );
  }
  // Colour bands depend on the resistance Setting only: the shapes are shared.
  const bands = new Group();
  bands.name = 'bands';
  const link = def.geometry.params?.link === true || settings.resistance === undefined;
  const ohmsValue = Number(settings.resistance);
  const colours: readonly string[] = link
    ? ['black']
    : family === 'mf'
      ? fiveBands(ohmsValue)
      : resistorColourBands(ohmsValue);
  const spots = link ? RESISTOR_LOOK['zero-ohm-link']!.bands : look.bands;
  colours.forEach((c, i) => {
    const bandGeo = cache.part(`resistor:band:${link ? 'link' : family}:${i}`, () => {
      const [at, width] = spots[i] ?? [0, 0.5];
      const geo = profileBand(profile, at - width / 2, at + width / 2);
      geo.translate(cx, y, 0);
      return geo;
    });
    const gold = c === 'gold' || c === 'silver';
    const material = gold ? metal(BAND_HEX[c] ?? 0, 0.34) : plastic(BAND_HEX[c] ?? 0, 0.32);
    bands.add(mesh(bandGeo, material, `band-${i}`));
  });
  g.add(bands);
  return g;
};

/**
 * Cement-cased wirewound resistors (URT/Mayloon SQP series datasheet):
 * 5 W is 22 × 9.5 × 9 mm on 0.8 mm leads, 2 W is 18 × 7 × 7 mm on 0.65 mm leads.
 */
const CEMENT_RESISTORS: Readonly<
  Record<string, { len: number; w: number; h: number; lead: number; watts: string; tol: string }>
> = {
  'power-resistor-5w': { len: 22, w: 9.5, h: 9, lead: 0.8, watts: '5W', tol: 'J' },
  'current-sense-resistor': { len: 18, w: 7, h: 7, lead: 0.65, watts: '2W', tol: 'F' },
};

/** A cement resistor: a white ceramic case, its value printed on the top and the front. */
function cementResistor(
  cache: GeometryCache,
  settings: Settings,
  def: ComponentDefinition,
  g: Group,
  len: number,
  cx: number,
): Object3D {
  const c = CEMENT_RESISTORS[def.id]!;
  const base = 2.2;
  const y = base + c.h / 2;
  const kit = new Kit();
  // The case: a ceramic box with slightly radiused edges, and the cement fill
  // in its two end faces, a touch greyer and recessed.
  kit.add(ceramic(0xf0ede5), roundedBox(c.len, c.h, c.w, 0.7, 0.35), { x: cx, y: base });
  for (const s of [-1, 1]) {
    const fill = roundedBox(0.3, c.h - 1.4, c.w - 1.4, 0.4, 0.1);
    fill.translate(cx + s * (c.len / 2 - 0.05), base + 0.7, 0);
    kit.add(ceramic(0xd9d5ca), fill);
  }
  kit.into(g, cache, `resistor:cement:${def.id}`, 'body');
  for (const end of [0, 1]) {
    const x = end * len;
    const s = end === 0 ? -1 : 1;
    g.add(
      mesh(
        cache.part(`resistor:cement:leg:${def.id}:${end}`, () =>
          axialUnder(x, cx + s * (c.len / 2), y, c.lead / 2, 0.9),
        ),
        tinned(),
        'leg',
      ),
    );
  }
  const value = ohms(Number(settings.resistance ?? 0));
  const lot = lotCode(def.id);
  const top = printText(
    `cement:${def.id}`,
    [`${c.watts} ${value}${c.tol}`],
    { w: c.len * 0.7, h: c.w * 0.38 },
    { x: cx, y: base + c.h + 0.01, z: 0 },
    { colour: '#262626', weight: 700 },
  );
  if (top) g.add(top);
  const front = printText(
    `cement:front:${def.id}`,
    [`${c.watts}  ${value} ${c.tol}`, lot.date],
    { w: c.len * 0.62, h: c.h * 0.5 },
    { x: cx, y: base + c.h / 2, z: c.w / 2 + 0.01 },
    { vertical: true, colour: '#2c2c2c', weight: 600 },
  );
  if (front) g.add(front);
  return g;
}

/**
 * A 3 W silicone-coated wirewound resistor (Vishay AC03 outline, AC/AC-AT
 * datasheet: 4.8 mm × 13 mm max, 0.8 mm leads): a green coated body with
 * stepped end caps and its value printed round it.
 */
function wirewoundResistor(
  cache: GeometryCache,
  settings: Settings,
  g: Group,
  len: number,
  cx: number,
): Object3D {
  const bodyLen = 12.6;
  const dia = 4.7;
  const y = dia / 2 + 2.1;
  const profile = filmResistorProfile(bodyLen, dia);
  g.add(
    mesh(
      cache.part('resistor:ww:body', () => {
        const geo = latheX(profile, 56);
        geo.translate(cx, y, 0);
        return geo;
      }),
      plastic(0x3f7d4f, 0.34),
      'body',
    ),
  );
  for (const end of [0, 1]) {
    const s = end === 0 ? -1 : 1;
    g.add(
      mesh(
        cache.part(`resistor:ww:leg:${end}`, () =>
          axialUnder(end * len, cx + s * (bodyLen / 2), y, 0.4, 0.9),
        ),
        tinned(),
        'leg',
      ),
    );
  }
  const value = ohms(Number(settings.resistance ?? 10));
  const lot = lotCode('wirewound-resistor');
  const label = wrapPrint(
    `ww:${value}`,
    { axis: 'x', r: dia * 0.44 + 0.02, len: bodyLen - 4, from: -0.75, span: 1.5 },
    { x: cx, y, z: 0 },
    (ctx, w, h) => drawLines(ctx, [`3W ${value} J  ${lot.date}`], w, h, { colour: '#f1f1ea' }),
  );
  if (label) g.add(label);
  return g;
}

// ---------------------------------------------------------------------------
// LEDs
// ---------------------------------------------------------------------------

/** Lens tint for LEDs whose colour isn't a Setting (IR, UV, bicolour). */
const LED_LENS: Readonly<Record<string, number>> = {
  'infrared-led': 0x6a6e8c,
  'uv-led': 0x9a74ff,
  'bicolour-led': 0xf2ece4,
};

/**
 * Round LED packages, from the Kingbright L-934 (T-1, 3 mm), L-53 (T-1¾, 5 mm)
 * and L-813 (10 mm) drawings: lens diameter, flange diameter and thickness, and
 * the height from the flange's base to the top of the dome. Leads are 0.5 mm
 * square at 2.54 mm, and resin protrudes up to 1.0 mm under the flange.
 */
const LED_SIZES: Readonly<
  Record<number, { d: number; flange: number; flangeH: number; height: number }>
> = {
  3: { d: 3, flange: 3.8, flangeH: 1, height: 5.3 },
  5: { d: 5, flange: 5.8, flangeH: 1, height: 8.6 },
  10: { d: 10, flange: 11, flangeH: 1.2, height: 13.5 },
};

/** How high the flange's base stands over the Board, held there by the leads' kinks. */
const LED_BASE = 4.5;

/**
 * An LED lead's path up from its Hole: the snap-in stand-off kink just above
 * the Board (pointing `out`, away from the other lead), then up into the resin
 * at `top`. The anode is longer than the cathode, so seated to the same depth
 * it takes up the extra in a gentle bow (`bow` mm) above the kink.
 */
function ledLeadPath(x: number, top: number, out: number, bow = 0): [number, number, number][] {
  const pts: [number, number, number][] = [
    [x, D, 0],
    [x, 0.7, 0],
    [x + out * 0.42, 1.35, 0],
    [x, 2, 0],
  ];
  const from = 2.2;
  const to = top - 0.5;
  for (let i = 1; i < 6; i++) {
    const t = i / 6;
    pts.push([x + out * bow * Math.sin(Math.PI * t), from + (to - from) * t, 0]);
  }
  pts.push([x, to, 0], [x, top, 0]);
  return pts;
}

/**
 * A round through-hole LED (3, 5 or 10 mm): the clear or tinted epoxy lens
 * (flange with the cathode flat at +x, the cylinder and dome, the resin
 * meniscus under the flange), and inside it the lead frame — the cathode's
 * anvil with its reflector cup and die, the anode's post and the gold bond
 * wire. Leads 0.5 mm square, each with its stand-off kink; the longer anode
 * bows a little.
 */
const ledBuilder: Builder = (cache, settings, def) => {
  const g = new Group();
  const cx = P / 2;
  const size = Number(def.geometry.params?.size ?? 5);
  const dims = LED_SIZES[size] ?? LED_SIZES[5]!;
  const base = LED_BASE;
  const r = dims.d / 2;
  const fr = dims.flange / 2;
  const cyl = dims.height - dims.flangeH - r;
  const flashing = def.geometry.params?.flashing === true;
  const k = `led:${size}${flashing ? ':flashing' : ''}`;
  const hex =
    LED_LENS[def.id] ??
    (def.id === 'led-superbright'
      ? 0xf8f9ff
      : (LED_HEX[String(settings.colour)] ?? LED_HEX.red ?? 0xff0000));
  const lens = epoxy(hex);
  // Flange with a flat on the cathode side (+x).
  g.add(
    mesh(
      cache.part(`${k}:flange`, () => {
        const flat = fr - 0.35;
        const angle = Math.acos(flat / fr);
        const shape = new Shape();
        shape.absarc(0, 0, fr - 0.08, angle, 2 * Math.PI - angle, false);
        shape.closePath();
        const geo = new ExtrudeGeometry(shape, {
          depth: dims.flangeH - 0.16,
          bevelEnabled: true,
          bevelThickness: 0.08,
          bevelSize: 0.08,
          bevelSegments: 3,
          curveSegments: 64,
        });
        geo.rotateX(-Math.PI / 2);
        geo.translate(cx, base + 0.08, 0);
        return geo;
      }),
      lens,
      'flange',
    ),
  );
  // The resin's meniscus under the flange, where the leads leave it.
  g.add(
    mesh(
      cache.part(`${k}:resin`, () => {
        const w = Math.min(fr * 0.7, 1.9);
        const geo = latheY(
          [
            [0, -0.55],
            [w * 0.62, -0.55],
            [w * 0.8, -0.35],
            [w * 0.95, -0.1],
            [w, 0.02],
            [0, 0.02],
          ],
          40,
        );
        geo.scale(1, 1, 0.55);
        geo.translate(cx, base, 0);
        return geo;
      }),
      lens,
      'resin',
    ),
  );
  g.add(
    mesh(
      cache.part(`${k}:body`, () => {
        const geo = latheY(
          [
            [0, 0],
            [r * 0.97, 0],
            [r, 0.08],
            [r, cyl],
          ],
          64,
        );
        geo.translate(cx, base + dims.flangeH, 0);
        return geo;
      }),
      lens,
      'body',
    ),
  );
  g.add(
    mesh(
      cache.part(`${k}:dome`, () => {
        const geo = new SphereGeometry(r, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2);
        geo.translate(cx, base + dims.flangeH + cyl, 0);
        return geo;
      }),
      lens,
      'dome',
    ),
  );
  // The lead frame inside the epoxy: the cathode's anvil (a wide stamped plate
  // carrying the reflector cup and the die on the lens axis), the anode's post
  // bent in toward it, and the gold bond wire from the die to the post.
  const inside = new Kit();
  const fs = Math.min(1.3, dims.d / 5);
  const frameTop = base + dims.flangeH + Math.min(cyl * 0.42, 3) + 0.4;
  const lead = 0.5;
  const anvil = new Shape();
  anvil.moveTo(P - lead / 2, base - 0.3);
  anvil.lineTo(P + lead / 2, base - 0.3);
  anvil.lineTo(P + lead / 2, base + 0.6);
  anvil.lineTo(Math.min(P + 0.55 * fs, cx + r - 0.35), frameTop - 0.9 * fs);
  anvil.lineTo(cx + 0.8 * fs, frameTop);
  anvil.lineTo(cx - 0.8 * fs, frameTop);
  anvil.lineTo(cx - 0.5 * fs, frameTop - 0.6 * fs);
  anvil.lineTo(P - lead / 2, base + 1.2);
  anvil.closePath();
  const plate = new ExtrudeGeometry(anvil, { depth: 0.4, bevelEnabled: false });
  plate.translate(0, 0, -0.2);
  inside.add(nickel(), plate);
  const post = new Shape();
  post.moveTo(-lead / 2, base - 0.3);
  post.lineTo(lead / 2, base - 0.3);
  post.lineTo(lead / 2, frameTop - 1.2 * fs);
  post.lineTo(cx - 0.95 * fs, frameTop - 0.55 * fs);
  post.lineTo(cx - 0.95 * fs, frameTop - 0.25 * fs);
  post.lineTo(-lead / 2 - 0.1, frameTop - 0.6 * fs);
  post.closePath();
  const postGeo = new ExtrudeGeometry(post, { depth: 0.4, bevelEnabled: false });
  postGeo.translate(0, 0, -0.2);
  inside.add(nickel(), postGeo);
  const cup = latheY(
    [
      [0, 0],
      [0.38 * fs, 0],
      [0.62 * fs, 0.42 * fs],
      [0.55 * fs, 0.42 * fs],
      [0.32 * fs, 0.08],
      [0, 0.08],
    ],
    32,
  );
  cup.translate(cx, frameTop, 0);
  inside.add(nickel(), cup);
  const die = box(0.28 * fs, 0.14, 0.28 * fs);
  die.translate(cx, frameTop + 0.08, 0);
  inside.add(plastic(0x2c2a35, 0.4), die);
  if (flashing) {
    // A flashing LED's oscillator chip sits on the anode's post beside the LED die.
    const oscillator = box(0.5 * fs, 0.2, 0.4 * fs);
    oscillator.translate(cx - 1.05 * fs, frameTop - 0.45 * fs, 0);
    inside.add(moulded(0x141416, 0.5), oscillator);
  }
  inside.add(
    goldPlate(),
    bentLeg(
      [
        [cx, frameTop + 0.22, 0],
        [cx - 0.3 * fs, frameTop + 0.75 * fs, 0],
        [cx - 0.8 * fs, frameTop + 0.3 * fs, 0],
        [cx - 0.85 * fs, frameTop - 0.25 * fs, 0],
      ],
      0.025,
    ),
  );
  inside.into(g, cache, `${k}:frame`, 'lead-frame');
  // Anode (−x): the longer lead, bowing a little; cathode (+x): straight above its kink.
  g.add(
    mesh(
      cache.part('led:anode:kinked', () => bentLeg(ledLeadPath(0, base + 0.2, -1, 0.35), 0.25)),
      tinned(),
      'anode',
    ),
  );
  g.add(
    mesh(
      cache.part('led:cathode:kinked', () => bentLeg(ledLeadPath(P, base + 0.2, 1), 0.25)),
      tinned(),
      'cathode',
    ),
  );
  return g;
};

// ---------------------------------------------------------------------------
// Capacitors
// ---------------------------------------------------------------------------

type CapStyle = 'electrolytic' | 'disc' | 'tantalum' | 'film' | 'mica' | 'mlcc';

const CAP_STYLE: Readonly<Record<string, CapStyle>> = {
  'tantalum-capacitor': 'tantalum',
  supercapacitor: 'electrolytic',
  'electrolytic-capacitor-63v': 'electrolytic',
  'electrolytic-capacitor-6v3': 'electrolytic',
  'low-esr-capacitor': 'electrolytic',
  'bipolar-capacitor': 'electrolytic',
  'polyester-capacitor': 'film',
  'polypropylene-capacitor': 'film',
  'x2-safety-capacitor': 'film',
  'mica-capacitor': 'mica',
  'mlcc-capacitor': 'mlcc',
};

/** Sleeve colour, stripe colour, ink, rated voltage and series of each electrolytic. */
const SLEEVES: Readonly<
  Record<
    string,
    { sleeve: number; stripe: string; ink: string; volts: number; series: string; np?: boolean }
  >
> = {
  capacitor: { sleeve: 0x18181b, stripe: '#c9ccd2', ink: '#c9ccd2', volts: 25, series: '105°C' },
  'electrolytic-capacitor-63v': {
    sleeve: 0x1f4590,
    stripe: '#e9edf5',
    ink: '#e9edf5',
    volts: 63,
    series: '105°C',
  },
  'electrolytic-capacitor-6v3': {
    sleeve: 0x4a2a1e,
    stripe: '#d8b46a',
    ink: '#d8b46a',
    volts: 6.3,
    series: '85°C',
  },
  'low-esr-capacitor': {
    sleeve: 0x141416,
    stripe: '#cfa956',
    ink: '#cfa956',
    volts: 25,
    series: 'LOW ESR 105°C',
  },
  'bipolar-capacitor': {
    sleeve: 0x76acd6,
    stripe: '#1d3550',
    ink: '#14283f',
    volts: 50,
    series: 'BP 85°C',
    np: true,
  },
  supercapacitor: {
    sleeve: 0x2a2a2d,
    stripe: '#d0a84a',
    ink: '#d0a84a',
    volts: 5.5,
    series: 'EDLC',
  },
};

const capacitorBuilder: Builder = (cache, settings, def) => {
  const g = new Group();
  const cx = P / 2;
  const c = Number(settings.capacitance);
  const style = CAP_STYLE[def.id] ?? (isElectrolytic(c) ? 'electrolytic' : 'disc');
  switch (style) {
    case 'electrolytic':
      electrolytic(cache, g, def, c, cx);
      break;
    case 'disc':
      discCap(cache, g, cx, c);
      break;
    case 'mlcc':
      dippedPlate(cache, g, cx, c, 'mlcc');
      break;
    case 'mica':
      dippedPlate(cache, g, cx, c, 'mica');
      break;
    case 'tantalum':
      tantalum(cache, g, cx, c);
      break;
    case 'film':
      filmCap(cache, g, def, cx, c);
      break;
  }
  return g;
};

/**
 * A radial lead from its Hole at x = `hole` up to a body at height `top`,
 * leaving it at x = `exit`: straight when the body's pitch matches the
 * Holes, else formed with a short joggle low down (the way a 5 mm-pitch part
 * is bent to sit in 2.54 mm Holes).
 */
function radialLead(hole: number, exit: number, top: number, radius: number): BufferGeometry {
  const jog = exit - hole;
  if (Math.abs(jog) < 0.05)
    return formedLead(
      [
        [hole, D, 0],
        [hole, top, 0],
      ],
      radius,
    );
  const low = Math.min(0.5, top * 0.25);
  const high = Math.min(top - 0.2, low + 0.6 + Math.abs(jog) * 0.7);
  return formedLead(
    [
      [hole, D, 0],
      [hole, low, 0],
      [exit, high, 0],
      [exit, top, 0],
    ],
    radius,
    0.6,
  );
}

/** Electrolytic case sizes for the supercapacitor (5.5 V two-cell EDLC cans). */
function supercapCase(farads: number): ReturnType<typeof electrolyticCase> {
  if (farads <= 0.5) return { d: 10, l: 20, pitch: 5, lead: 0.6 };
  if (farads <= 1.5) return { d: 12.5, l: 20, pitch: 5, lead: 0.6 };
  if (farads <= 4.7) return { d: 16, l: 25, pitch: 7.5, lead: 0.8 };
  return { d: 18, l: 35, pitch: 7.5, lead: 0.8 };
}

/**
 * An aluminium electrolytic at its datasheet case size: a PVC sleeve shrunk
 * over the can, rolled over the top edge and under the base, with the
 * sealing groove rolled in near the base; the bare aluminium top scored with
 * its safety vent; the rubber bung; the polarity stripe of minus signs over
 * the negative lead; and the value, voltage and temperature printed up the side.
 */
function electrolytic(
  cache: GeometryCache,
  g: Group,
  def: ComponentDefinition,
  farads: number,
  cx: number,
): void {
  const look = SLEEVES[def.id] ?? SLEEVES.capacitor!;
  const size =
    def.id === 'supercapacitor' ? supercapCase(farads) : electrolyticCase(farads, look.volts);
  const r = size.d / 2;
  const h = size.l;
  const exits = [cx - size.pitch / 2, cx + size.pitch / 2];
  const base = Math.abs(exits[0]!) > 0.05 ? 2.2 : 0.5;
  const k = `cap:e:${size.d}:${h}`;
  // The rolled sealing groove, about 1.5–2.5 mm above the base.
  const gy = Math.min(2.6, 1.2 + size.d * 0.12);
  g.add(
    mesh(
      cache.part(`${k}:body:${base}`, () => {
        const geo = latheY(
          [
            [r - 0.55, 0.32],
            [r - 0.35, 0.08],
            [r - 0.1, 0],
            [r, 0.14],
            [r, gy - 0.45],
            [r - 0.06, gy - 0.3],
            [r - 0.2, gy - 0.14],
            [r - 0.24, gy],
            [r - 0.2, gy + 0.14],
            [r - 0.06, gy + 0.3],
            [r, gy + 0.45],
            [r, h - 0.38],
            ...arc(r - 0.38, h - 0.38, 0.38, 0, Math.PI / 2, 6),
            [r - 0.5, h],
            [r - 0.62, h - 0.06],
          ],
          64,
        );
        geo.translate(cx, base, 0);
        return geo;
      }),
      plastic(look.sleeve, 0.3),
      'body',
    ),
  );
  // The bare aluminium top, its vent scored in it, and the rubber bung underneath.
  const top = new Kit();
  const disc = cylinderY(r - 0.58, 0.06, 64);
  disc.translate(cx, base + h - 0.1, 0);
  top.add(brushed(0xc9cdd1, 0.26), disc);
  const vr = r - 0.95;
  const score = (len: number, turn: number, from = 0) => {
    const s = box(len, 0.02, 0.13);
    s.translate(from + len / 2, 0, 0);
    s.rotateY(turn);
    s.translate(cx, base + h - 0.04, 0);
    top.add(metal(0x80858b, 0.5), s);
  };
  if (size.d < 8) {
    // A "+" vent on the small cans.
    score(vr * 2, 0, -vr);
    score(vr * 2, Math.PI / 2, -vr);
  } else {
    // A "K" vent: one score across, and two from its middle.
    score(vr * 2, Math.PI / 2, -vr);
    score(vr, Math.PI / 4);
    score(vr, -Math.PI / 4);
  }
  const bung = cylinderY(r - 0.55, 0.42, 48);
  bung.translate(cx, base - 0.08, 0);
  top.add(moulded(0x2a2a2c, 0.86), bung);
  top.into(g, cache, `${k}:top:${base}`, 'top');
  const sleeveY = base + gy + 0.5;
  const sleeveLen = h - gy - 0.95;
  // Polarity stripe on the negative side (+x), with its minus signs.
  if (!look.np) {
    const stripe = wrapPrint(
      `stripe:${def.id}:${r}:${h}`,
      { axis: 'y', r: r + 0.012, len: sleeveLen, from: Math.PI / 2 - 0.62, span: 1.24 },
      { x: cx, y: sleeveY + sleeveLen / 2, z: 0 },
      (ctx, w, hh) => {
        ctx.fillStyle = look.stripe;
        ctx.fillRect(0, 0, w, hh);
        ctx.fillStyle = `#${look.sleeve.toString(16).padStart(6, '0')}`;
        const n = Math.max(3, Math.round(sleeveLen / 3.2));
        const step = hh / n;
        for (let i = 0; i < n; i++)
          ctx.fillRect(w * 0.34, step * (i + 0.5) - w * 0.045, w * 0.32, w * 0.09);
      },
      'stripe',
    );
    g.add(
      stripe ??
        mesh(
          cache.part(`${k}:stripe:${base}`, () => {
            const geo = box(0.2, sleeveLen, 1.8);
            geo.translate(cx + r, sleeveY, 0);
            return geo;
          }),
          plastic(0xd8dde6, 0.4),
          'stripe',
        ),
    );
  }
  // Value, voltage, temperature and date code printed up the front of the sleeve.
  const lot = lotCode(def.id);
  const volts = `${trim(look.volts)}V`;
  const lines = [microfarads(farads), look.np ? `${volts} NP` : volts, look.series, lot.date];
  const text = wrapPrint(
    `sleeve:${def.id}:${farads}:${r}:${h}`,
    { axis: 'y', r: r + 0.012, len: sleeveLen, from: -1.0, span: 2.0 },
    { x: cx, y: sleeveY + sleeveLen / 2, z: 0 },
    (ctx, w, hh) => {
      ctx.save();
      ctx.translate(w / 2, hh / 2);
      ctx.rotate(-Math.PI / 2);
      const bw = hh * 0.9;
      const bh = w * 0.78;
      ctx.translate(-bw / 2, -bh / 2);
      drawLines(ctx, lines, bw, bh, { colour: look.ink, weight: 700 });
      ctx.restore();
    },
  );
  if (text) g.add(text);
  // Leads: at the case's own pitch out of the bung, formed to the 2.54 mm Holes.
  for (const [i, exit] of exits.entries())
    g.add(
      mesh(
        cache.part(`cap:e:lead:${i}:${size.pitch}:${size.lead}:${base}`, () =>
          radialLead(i * P, exit, base + 0.2, size.lead / 2),
        ),
        tinned(),
      ),
    );
}

/** A dipped coating's drip down a lead: a tapered sleeve round x, from `top` down `len`. */
function meniscus(x: number, top: number, len: number, r0: number, r1: number): BufferGeometry {
  const geo = latheY(
    [
      [0, top - len - 0.05],
      [r1 * 0.9, top - len - 0.02],
      [r1, top - len + 0.08],
      [r1 + (r0 - r1) * 0.35, top - len * 0.5],
      [r0, top],
      [0, top + 0.01],
    ],
    24,
  );
  geo.translate(x, 0, 0);
  return geo;
}

/**
 * A ceramic disc capacitor: a round disc dipped in lacquer, its coating
 * running down into a web between the leads and a drip down each one, the
 * value code on its face, and the leads kinked a little above the Board for
 * a stand-off. Diameter from the value (Vishay/BC K-series 50 V Y5V discs:
 * 3.5–4 mm up to 1 nF, 5 mm to 10 nF, 5.5 mm for 100 nF, 7.5 mm above).
 */
function discCap(cache: GeometryCache, g: Group, cx: number, farads: number): void {
  const dia = farads <= 1e-9 ? 4 : farads <= 10e-9 ? 5 : farads <= 100e-9 ? 5.5 : 7.5;
  const t = 2.6;
  const R = dia / 2;
  const bottom = 4;
  const yc = bottom + R;
  const k = `cap:disc:${dia}`;
  const kit = new Kit();
  const lacquer = plastic(0xcf7f2a, 0.5);
  const disc = latheY(
    [
      [0, -t / 2 - 0.08],
      [R * 0.55, -t / 2 - 0.02],
      [R - t / 2, -t / 2],
      ...arc(R - t / 2, 0, t / 2, -Math.PI / 2, Math.PI / 2, 12),
      [R * 0.55, t / 2 + 0.02],
      [0, t / 2 + 0.08],
    ],
    64,
  );
  disc.rotateX(Math.PI / 2);
  disc.translate(cx, yc, 0);
  kit.add(lacquer, disc);
  // The web of lacquer between the leads where the disc came out of the dip.
  const web = new SphereGeometry(1, 24, 12);
  web.scale(P / 2 + 0.55, 0.9, t * 0.3);
  web.translate(cx, bottom + 0.15, 0);
  kit.add(lacquer, web);
  for (const x of [0, P]) kit.add(lacquer, meniscus(x, bottom + 0.4, 1.5, 0.62, 0.3));
  kit.into(g, cache, k, 'disc');
  const code = capCode(farads);
  const label = printText(
    `cap:disc:${dia}:${farads}`,
    [farads >= 10e-9 ? `${code}Z` : `${code}J`, '50V'],
    { w: dia * 0.68, h: dia * 0.5 },
    { x: cx, y: yc, z: t / 2 + 0.1 },
    { vertical: true, colour: '#3a2410', weight: 700 },
  );
  if (label) g.add(label);
  for (const end of [0, 1]) {
    const x = end * P;
    const out = end === 0 ? -1 : 1;
    g.add(
      mesh(
        cache.part(`cap:disc:l${end}:${bottom}`, () =>
          formedLead(
            [
              [x, D, 0],
              [x, 0.9, 0],
              [x + out * 0.55, 1.4, 0],
              [x, 1.9, 0],
              [x, bottom + 0.6, 0],
            ],
            0.25,
            0.35,
          ),
        ),
        tinned(),
      ),
    );
  }
}

/**
 * Dipped plates: a radial MLCC (KEMET Goldmax C315/C320/C330 outlines:
 * 3.81 × 3.81 × 2.54, 5.08 × 5.08 × 3.18 and 7.62 × 7.62 × 3.81 mm max on
 * 2.54 mm leads) or a dipped silver-mica capacitor (CD10-style, about
 * 8 × 7 × 3.4 mm), each with its coating run down the leads.
 */
function dippedPlate(
  cache: GeometryCache,
  g: Group,
  cx: number,
  farads: number,
  kind: 'mlcc' | 'mica',
): void {
  const [w, h, t] =
    kind === 'mica'
      ? [8, 7, 3.4]
      : farads <= 100e-9
        ? [3.7, 3.7, 2.45]
        : farads <= 1e-6
          ? [4.95, 4.95, 3.1]
          : [7.4, 7.4, 3.7];
  const bottom = kind === 'mica' ? 2.6 : 2.2;
  const hex = kind === 'mica' ? 0x8a3f2a : 0xd6a23c;
  const k = `cap:${kind}:${w}`;
  const kit = new Kit();
  const coat = plastic(hex, kind === 'mica' ? 0.38 : 0.5);
  // A plate dipped thick: rounded all round, a little fuller at the bottom where it drained.
  const plate = roundedBox(w, t, h, Math.min(w, h) * 0.3, t * 0.42);
  plate.rotateX(-Math.PI / 2);
  plate.translate(cx, bottom + h / 2, t / 2);
  kit.add(coat, plate);
  const drain = new SphereGeometry(1, 24, 12);
  drain.scale(w * 0.36, 0.75, t * 0.36);
  drain.translate(cx, bottom + 0.25, 0);
  kit.add(coat, drain);
  for (const x of [0, P]) kit.add(coat, meniscus(x, bottom + 0.3, 1.3, 0.55, 0.28));
  kit.into(g, cache, k, 'body');
  const lot = lotCode(`${kind}:${farads}`);
  const code = capCode(farads);
  const lines = kind === 'mica' ? [`${code}J`, '500V', lot.date] : [`${code}K`, 'X7R 25V'];
  const label = printText(
    `cap:${kind}:${w}:${farads}`,
    lines,
    { w: w * 0.7, h: h * 0.55 },
    { x: cx, y: bottom + h * 0.52, z: t / 2 + 0.02 },
    { vertical: true, colour: kind === 'mica' ? '#f0e2cc' : '#3a2a10', weight: 700 },
  );
  if (label) g.add(label);
  for (const end of [0, 1]) {
    const x = end * P;
    g.add(
      mesh(
        cache.part(`cap:${kind}:l${end}:${bottom}`, () =>
          formedLead(
            [
              [x, D, 0],
              [x, bottom + 0.8, 0],
            ],
            kind === 'mica' ? 0.32 : 0.255,
          ),
        ),
        tinned(),
      ),
    );
  }
}

/**
 * A dipped tantalum bead (AVX TAP / KEMET T350 outlines: about 4.5 × 7.5 ×
 * 3 mm to 6 × 10 × 4 mm by value, 2.54 mm leads): a resin teardrop drawn into
 * a neck round the leads, the + marking over the positive lead, the value and
 * voltage, and the leads kinked for a stand-off.
 */
function tantalum(cache: GeometryCache, g: Group, cx: number, farads: number): void {
  const [w, h, t] = farads <= 4.7e-6 ? [4.5, 7.5, 3] : farads <= 22e-6 ? [5, 8.5, 3.5] : [6, 10, 4];
  const bottom = 2.6;
  const r = w / 2;
  const kit = new Kit();
  const resin = plastic(0xd9a12a, 0.36);
  const bead = latheY(
    [
      [0, 0],
      [0.55, 0.05],
      [0.95, 0.35],
      [r * 0.82, h * 0.3],
      [r * 0.98, h * 0.5],
      ...arc(0, h - r, r, 0, Math.PI / 2, 12).slice(1),
    ],
    48,
  );
  bead.scale(1, 1, t / w);
  bead.translate(cx, bottom, 0);
  kit.add(resin, bead);
  for (const x of [0, P]) kit.add(resin, meniscus(x, bottom + 0.8, 1.2, 0.5, 0.27));
  kit.into(g, cache, `cap:tant:${w}`, 'body');
  const label = printText(
    `cap:tant:${w}:${farads}`,
    [`${trim(farads * 1e6)}µ`, '16V'],
    { w: w * 0.62, h: h * 0.32 },
    { x: cx, y: bottom + h * 0.5, z: (t / 2) * 0.97 + 0.06 },
    { vertical: true, colour: '#3b2a0c', weight: 700 },
  );
  if (label) g.add(label);
  const plus = printText(
    `cap:tant:plus:${w}`,
    ['+'],
    { w: 1.2, h: 1.2 },
    { x: cx - w * 0.22, y: bottom + h * 0.78, z: (t / 2) * 0.9 + 0.05 },
    { vertical: true, colour: '#3b2a0c', weight: 800 },
  );
  if (plus) g.add(plus);
  for (const end of [0, 1]) {
    const x = end * P;
    const out = end === 0 ? -1 : 1;
    g.add(
      mesh(
        cache.part(`cap:tant:l${end}`, () =>
          formedLead(
            [
              [x, D, 0],
              [x, 0.8, 0],
              [x + out * 0.5, 1.3, 0],
              [x, 1.8, 0],
              [x, bottom + 0.9, 0],
            ],
            0.25,
            0.35,
          ),
        ),
        tinned(),
      ),
    );
  }
}

/**
 * Box film capacitors: a flame-retardant plastic box filled with epoxy at the
 * base, the type, value, tolerance and voltage printed on its face.
 * Polyester: WIMA MKS 2 box for 0.1 µF/63–100 V, 7.2 × 2.5 × 6.5 mm on a 5 mm
 * pitch. Polypropylene: MKP 2 box for 47 nF/250 V, 7.2 × 3.5 × 8.5 mm, 5 mm
 * pitch. X2: KEMET R46-style 0.1 µF/275 V AC box, 13 × 5 × 11 mm, 10 mm pitch,
 * with its safety class and climatic category.
 */
const FILM: Readonly<
  Record<
    string,
    {
      hex: number;
      w: number;
      h: number;
      d: number;
      pitch: number;
      lead: number;
      ink: string;
      type: string;
      volts: string;
      extra?: string;
    }
  >
> = {
  'polyester-capacitor': {
    hex: 0xb3262a,
    w: 7.2,
    h: 6.5,
    d: 2.5,
    pitch: 5,
    lead: 0.5,
    ink: '#f4ece6',
    type: 'MKT',
    volts: '100-',
  },
  'polypropylene-capacitor': {
    hex: 0xa3212b,
    w: 7.2,
    h: 8.5,
    d: 3.5,
    pitch: 5,
    lead: 0.5,
    ink: '#f4ece6',
    type: 'MKP',
    volts: '250-',
  },
  'x2-safety-capacitor': {
    hex: 0xe5bf24,
    w: 13,
    h: 11,
    d: 5,
    pitch: 10,
    lead: 0.6,
    ink: '#1c1c1c',
    type: 'MKP X2',
    volts: '275V~',
    extra: '40/110/56/B',
  },
};

function filmCap(
  cache: GeometryCache,
  g: Group,
  def: ComponentDefinition,
  cx: number,
  farads: number,
): void {
  const f = FILM[def.id] ?? FILM['polyester-capacitor']!;
  const wide = f.pitch > 6;
  const base = wide ? 1.6 : 1.5;
  const kit = new Kit();
  // The case, with sharp-ish moulded edges, and the epoxy seal recessed into its base.
  kit.add(plastic(f.hex, 0.42), roundedBox(f.w, f.h, f.d, 0.35, 0.22), { x: cx, y: base });
  const seal = box(f.w - 0.5, 0.2, f.d - 0.45);
  seal.translate(cx, base - 0.12, 0);
  kit.add(plastic(f.hex === 0xe5bf24 ? 0xc49a18 : 0x8a1c1f, 0.6), seal);
  kit.into(g, cache, `cap:film:${def.id}`, 'body');
  const tol = def.id === 'polypropylene-capacitor' ? 'J' : 'K';
  const value =
    farads >= 1e-6
      ? `${trim(farads * 1e6)}µ`
      : farads >= 10e-9
        ? trim(farads * 1e6).replace(/^0/, '')
        : `${trim(farads * 1e9)}n`;
  const lot = lotCode(def.id);
  const lines = f.extra
    ? [f.type, `${value}µF ${tol}  ${f.volts}`, f.extra, lot.date]
    : [f.type, `${value} ${tol} ${f.volts}`, lot.date];
  const label = printText(
    `cap:film:${def.id}:${farads}`,
    lines,
    { w: f.w - 1, h: f.h * 0.64 },
    { x: cx, y: base + f.h * 0.54, z: f.d / 2 + 0.015 },
    { vertical: true, colour: f.ink, weight: 600 },
  );
  if (label) g.add(label);
  for (const [i, exit] of [cx - f.pitch / 2, cx + f.pitch / 2].entries())
    g.add(
      mesh(
        cache.part(`cap:film:lead:${def.id}:${i}`, () =>
          wide
            ? formedLead(
                [
                  [i * P, D, 0],
                  [i * P, 0.6, 0],
                  [exit, 0.6, 0],
                  [exit, base + 0.2, 0],
                ],
                f.lead / 2,
                0.5,
              )
            : radialLead(i * P, exit, base + 0.2, f.lead / 2),
        ),
        tinned(),
      ),
    );
}

// ---------------------------------------------------------------------------
// Potentiometers
// ---------------------------------------------------------------------------

/** Angle of a rotary wiper (270° travel), 0…1. */
const wiperTurn = (wiper: number) => (0.75 - wiper * 1.5) * Math.PI;

/**
 * A stamped flat terminal from a pot's housing at height `top` down into the
 * Hole at x: the wide root where it leaves the moulding, a shoulder, and the
 * narrow pin. One mesh per Pin, so `tagPinLeads` finds it.
 */
function stampedPin(x: number, z: number, top: number, wide = 1.2, narrow = 0.7): BufferGeometry {
  const t = 0.3;
  const root = box(wide, top - 0.9, t);
  root.translate(x, 0.9, z);
  const shoulder = box(wide * 0.82, 0.25, t);
  shoulder.translate(x, 0.65, z);
  const pin = box(narrow, 0.65 - D, t);
  pin.translate(x, D, z);
  return mergeGeometries([root, shoulder, pin]);
}

/** A knurled shaft's slot, or a trimmer's cross slot: dark recesses, centred on the origin. */
function slot(len: number, w: number, depth: number, cross = false): BufferGeometry {
  const a = box(len, depth, w);
  if (!cross) return a;
  const b = box(w, depth, len);
  return mergeGeometries([a, b]);
}

/** A D-flat shaft of radius r, `len` long standing on y = 0, the flat `flat` deep over the top `flatLen`. */
function dShaft(r: number, len: number, flat: number, flatLen: number): BufferGeometry {
  const round = cylinderY(r, len - flatLen, 48);
  const shape = new Shape();
  const chord = r - flat;
  const a0 = Math.acos(chord / r);
  shape.moveTo(chord, -r * Math.sin(a0));
  shape.absarc(0, 0, r, -a0 + Math.PI * 2, a0, true);
  shape.lineTo(chord, -r * Math.sin(a0));
  const bevel = 0.25;
  const d = new ExtrudeGeometry(shape, {
    depth: flatLen - bevel,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel * 0.8,
    bevelOffset: -bevel * 0.8,
    bevelSegments: 2,
    curveSegments: 40,
  });
  d.rotateX(-Math.PI / 2);
  d.translate(0, len - flatLen, 0);
  return mergeGeometries([round, d]);
}

const potentiometerBuilder: Builder = (cache, settings, def) => {
  const g = new Group();
  const cx = P;
  const wiper = Number(settings.wiper);
  const ohmsText = ohms(Number(settings.resistance ?? 10000)).replace('Ω', '');
  const code = capCode(Number(settings.resistance ?? 10000) * 1e-12);
  const look = def.id;
  const lot = lotCode(look);
  const body = new Kit();
  const knob = new Kit();
  /** Where the knob turns about (its axis through x, z), and how. */
  let knobAt: { x: number; y: number; z: number; turnY?: number; turnZ?: number };
  let pointer: Object3D;
  /** Each Pin's lead: a stamped terminal, a round pin, or a wire from a solder tab. */
  let pinLead: (i: number) => BufferGeometry;
  let leadKey: string;
  if (look === 'trimmer-potentiometer') {
    // Bourns 3362 outline (3362 datasheet): 6.60 × 6.99 mm body, 4.88 mm over
    // the rotor, cross slot 2.77 × 0.64 × 0.89 deep, 0.46 mm pins in line at 2.54.
    const w = 6.6;
    const d = 6.99;
    const bz = -1.4;
    const base = 0.5;
    const hBody = 3.84;
    body.add(moulded(0x1f55b8, 0.4), roundedBox(w, hBody, d, 0.45, 0.32), {
      x: cx,
      y: base,
      z: bz,
    });
    // Moulded stand-off feet and the pin-1 index bump.
    for (const sx of [-1, 1])
      for (const sz of [-1, 1])
        body.add(moulded(0x1f55b8, 0.4), box(0.9, base, 0.9), {
          x: cx + sx * (w / 2 - 0.7),
          z: bz + sz * (d / 2 - 0.7),
        });
    body.add(moulded(0x1f55b8, 0.4), cylinderY(0.35, 0.12, 16), {
      x: cx - w / 2 + 0.75,
      y: base + hBody,
      z: bz + d / 2 - 0.75,
    });
    const rotor = latheY(
      [
        [0, 0],
        [2.45, 0],
        [2.45, 0.85],
        [2.3, 1.04],
        [0, 1.04],
      ],
      40,
    );
    knob.add(plastic(0xf2efe6, 0.45), rotor);
    knobAt = { x: cx, y: base + hBody - 0.5, z: bz, turnY: wiperTurn(wiper) };
    pointer = mesh(
      cache.part('pot:3362:slot', () => slot(2.77, 0.64, 0.89, true)),
      cavity(),
      'pointer',
    );
    pointer.position.set(cx, base + hBody - 0.5 + 1.04 - 0.88, bz);
    pointer.rotation.y = wiperTurn(wiper);
    const label = printText(
      `pot:3362:${code}`,
      [`3362P-${code}`, lot.date],
      { w: w - 1.2, h: hBody * 0.6 },
      { x: cx, y: base + hBody * 0.5, z: bz + d / 2 + 0.015 },
      { vertical: true, colour: '#eef2f8', weight: 600 },
    );
    if (label) g.add(label);
    leadKey = 'pot:3362:pin';
    pinLead = (i) =>
      formedLead(
        [
          [i * P, D, 0],
          [i * P, base + 0.3, 0],
        ],
        0.23,
      );
  } else if (look === 'multiturn-trimmer') {
    // Bourns 3296W outline (3296 datasheet): 9.53 × 4.83 mm, 10.03 mm tall over
    // the brass adjusting screw at one end, 0.5 mm pins in line at 2.54 mm.
    const w = 9.53;
    const d = 4.83;
    const base = 0.4;
    const hBody = 9.1;
    const blue = moulded(0x1f55b8, 0.4);
    body.add(blue, roundedBox(w, hBody, d, 0.3, 0.22), { x: cx, y: base, z: 0 });
    for (const sx of [-1, 1])
      body.add(blue, box(1.2, base, d - 0.6), { x: cx + sx * (w / 2 - 0.8) });
    const sx = cx + w / 2 - 1.7;
    const screw = latheY(
      [
        [0, 0],
        [1.15, 0],
        [1.15, 0.38],
        [1.0, 0.53],
        [0, 0.53],
      ],
      32,
    );
    knob.add(metal(0xd4b25e, 0.28), screw);
    // The screw sits in a counterbore in the top.
    body.add(cavity(), cylinderY(1.3, 0.02, 32), { x: sx, y: base + hBody, z: 0 });
    knobAt = { x: sx, y: base + hBody, z: 0, turnY: wiperTurn(wiper) * 8 };
    pointer = mesh(
      cache.part('pot:3296:slot', () => slot(2.1, 0.45, 0.5)),
      cavity(),
      'pointer',
    );
    pointer.position.set(sx, base + hBody + 0.06, 0);
    pointer.rotation.y = wiperTurn(wiper) * 8;
    const label = printText(
      `pot:3296:${code}`,
      ['3296W', code, lot.date],
      { w: w - 1.6, h: hBody * 0.5 },
      { x: cx - 0.4, y: base + hBody * 0.52, z: d / 2 + 0.015 },
      { vertical: true, colour: '#eef2f8', weight: 600 },
    );
    if (label) g.add(label);
    leadKey = 'pot:3296:pin';
    pinLead = (i) =>
      formedLead(
        [
          [i * P, D, 0],
          [i * P, base + 0.3, 0],
        ],
        0.25,
      );
  } else if (look === 'slide-potentiometer') {
    // A short-travel slide pot, kept to the footprint of the 9 mm pot: a
    // moulded base under a folded steel cover with the lever's slot, the lever
    // and its ribbed cap, and stamped terminals out of the base.
    const len = 10.4;
    const bz = -4.5;
    const base = 0.8;
    body.add(moulded(0x1c1c1e, 0.5), roundedBox(len, 4.6, 9, 0.4, 0.25), {
      x: cx,
      y: base,
      z: bz,
    });
    const steel = brushed(0xc7cbd0, 0.3);
    body.add(steel, roundedBox(len + 0.3, 0.3, 9.3, 0.3, 0.08), { x: cx, y: base + 4.6, z: bz });
    for (const s of [-1, 1])
      body.add(steel, box(len + 0.3, 2.4, 0.3), { x: cx, y: base + 2.5, z: bz + s * 4.65 });
    for (const s of [-1, 1])
      body.add(steel, box(1.6, base + 2.6, 0.3), { x: cx + s * 3, y: 0, z: bz - 4.65 });
    body.add(cavity(), box(len - 2.2, 0.02, 1.2), { x: cx, y: base + 4.9, z: bz });
    const travel = (len - 4) * (wiper - 0.5);
    knob.add(steel, box(1, 2.2, 0.8), { y: -0.6 });
    knob.add(moulded(0x1c1c1e, 0.45), roundedBox(3.4, 4.2, 6.4, 0.7, 0.5), { y: 1.6 });
    for (let i = -2; i <= 2; i++)
      knob.add(moulded(0x1c1c1e, 0.45), roundedBox(0.4, 0.35, 5.6, 0.15, 0.1), {
        x: i * 0.62,
        y: 5.8,
      });
    knobAt = { x: cx + travel, y: base + 4.9, z: bz };
    pointer = mesh(
      cache.part('pot:slide:line', () => box(0.4, 0.02, 5.2)),
      plastic(0xf2f2f2, 0.5),
      'pointer',
    );
    pointer.position.set(cx + travel - 1.35, base + 4.9 + 5.8, bz);
    leadKey = 'pot:slide:pin';
    pinLead = (i) => stampedPin(i * P, 0, base + 0.6);
    const label = printText(
      `pot:slide:${ohmsText}`,
      [`B${ohmsText}`, lot.date],
      { w: len - 3, h: 2.4 },
      { x: cx, y: base + 2.2, z: bz + 4.82 },
      { vertical: true, colour: '#d8d8d8' },
    );
    if (label) g.add(label);
  } else if (look === 'panel-potentiometer') {
    // A 16 mm panel pot (Alpha RV16 outline): a Ø16 steel cover crimped over
    // the phenolic track board, M7 × 0.75 threaded bushing 7 mm long with its
    // washer and hex nut, a Ø6 shaft 15 mm from the mounting face with a D
    // flat and a slot, the anti-rotation lug, and three solder tabs on 5 mm
    // centres, wired down to the Holes.
    const bz = -10.4;
    const base = 1.2;
    const board = 1.6;
    const can = 6.2;
    body.add(plastic(0x6b4526, 0.62), cylinderY(7.9, board, 64), { x: cx, y: base, z: bz });
    const steel = brushed(0xc3c7cc, 0.3);
    const cover = latheY(
      [
        [7.6, 0],
        [8, 0.05],
        [8, can - 0.35],
        ...arc(7.65, can - 0.35, 0.35, 0, Math.PI / 2, 5),
        [3.9, can],
        [3.9, can + 0.35],
        [0, can + 0.35],
      ],
      72,
    );
    body.add(steel, cover, { x: cx, y: base + board, z: bz });
    // Crimp tabs folded down over the board's edge.
    for (const a of [Math.PI / 4, (3 * Math.PI) / 4, (5 * Math.PI) / 4, (7 * Math.PI) / 4]) {
      const tab = box(2.2, board + 0.3, 0.35);
      tab.translate(0, -0.1, 8.05);
      tab.rotateY(a);
      body.add(steel, tab, { x: cx, y: base, z: bz });
    }
    const lug = box(1.6, 2.2, 0.6);
    body.add(steel, lug, { x: cx, y: base + board + can, z: bz - 6.2 });
    const top = base + board + can + 0.35;
    body.add(nickel(), threaded(3.5, 7, 0.75), { x: cx, y: top, z: bz });
    const washer = latheY(
      [
        [3.6, 0],
        [5, 0],
        [5, 0.5],
        [3.6, 0.5],
        [3.6, 0],
      ],
      48,
    );
    body.add(nickel(), washer, { x: cx, y: top, z: bz });
    body.add(nickel(), hexNut(10, 2, 3.55), { x: cx, y: top + 0.5, z: bz });
    // Solder tabs on the board's front edge, each punched with its hole.
    const tabY = base + 0.5;
    for (const i of [-1, 0, 1]) {
      const tab = new Shape();
      tab.moveTo(-1.1, 0);
      tab.lineTo(1.1, 0);
      tab.lineTo(1.1, 2.6);
      tab.absarc(0, 2.6, 1.1, 0, Math.PI, false);
      tab.lineTo(-1.1, 0);
      const hole = new Shape();
      hole.absarc(0, 2.5, 0.55, 0, Math.PI * 2, true);
      tab.holes.push(hole);
      const geo = new ExtrudeGeometry(tab, { depth: 0.35, bevelEnabled: false, curveSegments: 16 });
      // Lying flat, pointing +z out of the board.
      geo.rotateX(Math.PI / 2);
      geo.translate(cx + i * 5, tabY + 0.35, bz + 7.2);
      body.add(tin(), geo);
    }
    const shaftLen = 15 - 0.35;
    knob.add(nickel(), dShaft(3, shaftLen, 1.5, 7));
    knobAt = { x: cx, y: top, z: bz, turnY: wiperTurn(wiper) };
    pointer = mesh(
      cache.part('pot:panel:slot', () => slot(6.2, 0.8, 1)),
      cavity(),
      'pointer',
    );
    pointer.position.set(cx, top + shaftLen - 0.98, bz);
    pointer.rotation.y = wiperTurn(wiper) + Math.PI / 2;
    const label = printText(
      `pot:panel:${ohmsText}`,
      [`B${ohmsText}  ${lot.date}`],
      { w: 6, h: 1.3 },
      { x: cx, y: top - 0.33, z: bz + 6.25 },
      { colour: '#2a2a2a', weight: 700 },
    );
    if (label) g.add(label);
    leadKey = `pot:panel:wire:${bz}`;
    pinLead = (i) => {
      const tx = cx + (i - 1) * 5;
      const tz = bz + 7.2 + 2.5;
      return formedLead(
        [
          [i * P, D, 0],
          [i * P, 0.5, 0],
          [tx, tabY - 0.3, tz],
          [tx, tabY + 1.4, tz],
        ],
        0.3,
        0.6,
      );
    };
  } else if (look === 'thumbwheel-potentiometer') {
    // A 10 mm thumbwheel pot (Piher PT10 with its knurled wheel): a moulded
    // frame standing on the Board, the Ø10.6 wheel turning in it, stamped terminals.
    const bz = -2;
    const base = 0.6;
    const frame = moulded(0x2a5bc8, 0.45);
    body.add(frame, roundedBox(10.4, 4.2, 4.6, 0.4, 0.25), { x: cx, y: base, z: bz });
    for (const s of [-1, 1])
      body.add(frame, roundedBox(1.2, 7.2, 4.6, 0.3, 0.2), { x: cx + s * 4.6, y: base, z: bz });
    const wheel = knurled(5.3, 2.6, 36, 0.28);
    wheel.translate(0, -1.3, 0);
    wheel.rotateX(Math.PI / 2);
    knob.add(moulded(0x1d1d1f, 0.45), wheel);
    const hub = cylinderY(1.6, 2.8, 24);
    hub.translate(0, -1.4, 0);
    hub.rotateX(Math.PI / 2);
    knob.add(plastic(0xe9e6dd, 0.5), hub);
    const wy = base + 6.4;
    knobAt = { x: cx, y: wy, z: bz, turnZ: wiperTurn(wiper) };
    pointer = mesh(
      cache.part('pot:thumb:dot', () => {
        const geo = box(0.5, 0.05, 1.2);
        geo.rotateX(Math.PI / 2);
        geo.translate(0, 5.32, 0);
        return geo;
      }),
      plastic(0xf4f4f0, 0.4),
      'pointer',
    );
    pointer.position.set(cx, wy, bz);
    pointer.rotation.z = wiperTurn(wiper);
    leadKey = 'pot:thumb:pin';
    pinLead = (i) => stampedPin(i * P, 0, base + 0.4);
    const label = printText(
      `pot:thumb:${code}`,
      [`${code}  ${lot.date}`],
      { w: 6, h: 1.1 },
      { x: cx, y: base + 0.75, z: bz + 2.31 },
      { vertical: true, colour: '#eef2f8' },
    );
    if (label) g.add(label);
  } else {
    // The everyday 9 mm pot (Alps RK09/Alpha RV09 vertical outline): a black
    // moulded housing under a folded steel bracket with its mounting legs, a
    // plastic bushing, a Ø6 knurled shaft with a slot, and stamped terminals.
    const bz = -4.5;
    const base = 0.8;
    const hBody = 5.2;
    body.add(moulded(0x1e1e20, 0.5), roundedBox(9.8, hBody, 9.8, 0.5, 0.3), {
      x: cx,
      y: base,
      z: bz,
    });
    const steel = brushed(0xc4c8cd, 0.3);
    const plate = new Shape();
    plate.moveTo(-5, -5);
    plate.lineTo(5, -5);
    plate.lineTo(5, 5);
    plate.lineTo(-5, 5);
    plate.closePath();
    const hole = new Shape();
    hole.absarc(0, 0, 3.6, 0, Math.PI * 2, true);
    plate.holes.push(hole);
    const plateGeo = new ExtrudeGeometry(plate, {
      depth: 0.35,
      bevelEnabled: false,
      curveSegments: 40,
    });
    plateGeo.rotateX(-Math.PI / 2);
    body.add(steel, plateGeo, { x: cx, y: base + hBody, z: bz });
    // The bracket's legs down each side, and the crimp tabs folded under the front and back.
    for (const s of [-1, 1]) {
      body.add(steel, box(0.35, base + hBody, 2.2), { x: cx + s * 5.02, z: bz - 1.5 });
      body.add(steel, box(2.2, 1.4, 0.35), {
        x: cx + s * 2.6,
        y: base + hBody - 1.3,
        z: bz + 4.98,
      });
    }
    body.add(plastic(0x2a2a2c, 0.5), cylinderY(3.6, 1.1, 40), {
      x: cx,
      y: base + hBody + 0.35,
      z: bz,
    });
    const shaftTop = base + hBody + 1.45;
    knob.add(plastic(0xefece3, 0.5), knurled(3, 5, 18, 0.22));
    knobAt = { x: cx, y: shaftTop, z: bz, turnY: wiperTurn(wiper) };
    pointer = mesh(
      cache.part('pot:rv09:slot', () => slot(6.1, 0.8, 1)),
      cavity(),
      'pointer',
    );
    pointer.position.set(cx, shaftTop + 5 - 0.98, bz);
    pointer.rotation.y = wiperTurn(wiper);
    const label = printText(
      `pot:rv09:${ohmsText}`,
      [`B${ohmsText}`, lot.date],
      { w: 6, h: 2.6 },
      { x: cx, y: base + hBody * 0.5, z: bz + 4.92 },
      { vertical: true, colour: '#e8e8e8' },
    );
    if (label) g.add(label);
    leadKey = 'pot:rv09:pin';
    pinLead = (i) => stampedPin(i * P, 0.15, base + 0.6);
  }
  body.into(g, cache, `pot:${look}:body`, 'body');
  const knobs = knob.meshes(cache, `pot:${look}:knob`, 'knob');
  for (const m of knobs) {
    m.position.set(knobAt.x, knobAt.y, knobAt.z);
    if (knobAt.turnY !== undefined) m.rotation.y = knobAt.turnY;
    if (knobAt.turnZ !== undefined) m.rotation.z = knobAt.turnZ;
    g.add(m);
  }
  g.add(pointer);
  for (let i = 0; i < 3; i++)
    g.add(
      mesh(
        cache.part(`${leadKey}:${i}`, () => pinLead(i)),
        tinned(),
      ),
    );
  return g;
};

// ---------------------------------------------------------------------------
// Switches and buttons
// ---------------------------------------------------------------------------

/** The toggle, rocker and key switches (#309): see `switches.ts`. */
const toggleBuilder: Builder = (cache, settings, def) => toggleSwitchModel(cache, settings, def);

/** The tactile, arcade and self-locking push buttons (#309): see `switches.ts`. */
const pushButtonBuilder: Builder = (cache, settings, def) => pushButtonModel(cache, settings, def);

// ---------------------------------------------------------------------------
// Batteries (#305, ADR-0101)
// ---------------------------------------------------------------------------

import {
  BINDING_POST_HEIGHT,
  CYLINDRICAL_CELLS,
  barrelPlug,
  batterySnap,
  bindingPost4mm,
  bs1363Pins,
  cellHolder as cellHolderBox,
  cellSleeveMaterial,
  chip,
  coinCell,
  coinCellHolder,
  cylindricalCell,
  copperArt,
  faceRounded,
  jstHousing,
  lotCode,
  modulePcb,
  pcbPrint,
  roundedBar,
  rubberFoot,
  screwTerminal,
  silkText,
  skirtedKnob,
  sot23,
  turnedProfile,
  usbA,
  usbAPlug,
  usbC,
  wireAlong,
  type CylindricalCell,
  type PrintDraw,
} from './parts';

/** Nearest the battery's body (its snap) comes to the Holes its leads end in, in mm. */
export const BATTERY_MIN_REACH = 12;
/** Every battery fits the 9 V battery's place: this far either side of its middle… */
const BATTERY_HALF_WIDTH = 14.2;
/** …and this far back from its front edge (mm). */
const BATTERY_LENGTH = 53.6;

const SANS = '"Inter", system-ui, "Helvetica Neue", Arial, sans-serif';
const cssHex = (n: number) => `#${n.toString(16).padStart(6, '0')}`;

/** Text at (x, y) mm on a millimetre canvas. */
function mmText(
  ctx: CanvasRenderingContext2D,
  mm: (v: number) => number,
  s: string,
  x: number,
  y: number,
  size: number,
  colour: string,
  options: {
    readonly weight?: number;
    readonly align?: CanvasTextAlign;
    readonly maxW?: number;
  } = {},
): void {
  ctx.fillStyle = colour;
  ctx.textAlign = options.align ?? 'center';
  ctx.textBaseline = 'middle';
  let px = mm(size);
  ctx.font = `${options.weight ?? 700} ${px}px ${SANS}`;
  if (options.maxW) {
    const w = ctx.measureText(s).width;
    if (w > mm(options.maxW)) px *= mm(options.maxW) / w;
    ctx.font = `${options.weight ?? 700} ${px}px ${SANS}`;
  }
  ctx.fillText(s, mm(x), mm(y));
}

/** `print` drawn in millimetres from the top-left corner. */
function printMm(
  key: string,
  size: { readonly w: number; readonly h: number },
  at: { readonly x: number; readonly y: number; readonly z: number },
  draw: PrintDraw,
  options: { readonly vertical?: boolean; readonly turn?: number } = {},
): Object3D | null {
  return print(key, size, at, (ctx, w) => draw(ctx, (v) => (v * w) / size.w), options);
}

/** A cell's look: which IEC size it is, its sleeve colours and printing; packs hold `count` side by side. */
interface CellLook {
  readonly kind: keyof typeof CYLINDRICAL_CELLS;
  readonly wrap: number;
  readonly band: number;
  readonly ink: string;
  readonly bandInk: string;
  readonly size: string;
  readonly code: string;
  readonly volts: string;
  readonly chem: string;
  readonly count?: number;
  readonly layers?: 1 | 2;
}

const AA: CellLook = {
  kind: 'aa',
  wrap: 0x1d1d1f,
  band: 0xc9a23a,
  ink: '#f2f2f2',
  bandInk: '#1d1d1f',
  size: 'AA',
  code: 'LR6',
  volts: '1.5V',
  chem: 'ALKALINE',
};

const CELLS: Readonly<Record<string, CellLook>> = {
  'aa-battery': AA,
  'aaa-battery': { ...AA, kind: 'aaa', wrap: 0x2a2d33, band: 0xb8bcc4, size: 'AAA', code: 'LR03' },
  'c-cell': {
    ...AA,
    kind: 'c',
    wrap: 0xc9581c,
    band: 0x1d1d1f,
    ink: '#fff6ea',
    bandInk: '#f0c75a',
    size: 'C',
    code: 'LR14',
  },
  'd-cell': {
    ...AA,
    kind: 'd',
    wrap: 0xa4161a,
    band: 0x1d1d1f,
    ink: '#fff6ea',
    bandInk: '#f0c75a',
    size: 'D',
    code: 'LR20',
  },
  'nimh-cell': {
    ...AA,
    kind: 'nimhAa',
    wrap: 0x2f8f4a,
    band: 0xe8e8e8,
    ink: '#ffffff',
    bandInk: '#2f8f4a',
    code: 'HR6',
    volts: '1.2V',
    chem: 'NiMH 2000mAh RECHARGEABLE',
  },
  'cell-18650': {
    ...AA,
    kind: 'r18650',
    wrap: 0x2d5bb5,
    band: 0xe6e6e6,
    ink: '#ffffff',
    bandInk: '#2d5bb5',
    size: '18650',
    code: 'ICR18650',
    volts: '3.7V',
    chem: 'Li-ion 2600mAh',
  },
  'battery-pack-2aa': { ...AA, count: 2 },
  'battery-pack-3aa': { ...AA, count: 3 },
  'battery-pack-4aa': { ...AA, count: 4 },
  'battery-pack-8aa': { ...AA, count: 4, layers: 2 },
};

/**
 * A cell's printed sleeve, drawn along the cell (− end at the left) and round
 * it (the cell's top is the canvas's middle row): its band at the + end with the
 * + sign, the size and voltage at the height real cells print them (about a
 * third of the diameter), the chemistry and IEC code, a warning and a lot code.
 */
function cellArt(look: CellLook, cell: CylindricalCell, seed: string): PrintDraw {
  return (ctx, mm) => {
    const L = cell.len;
    const d = cell.d;
    const H = Math.PI * d;
    const top = H / 2;
    const bandAt = L * 0.74;
    ctx.fillStyle = cssHex(look.band);
    ctx.fillRect(mm(bandAt), 0, mm(L - bandAt), mm(H));
    ctx.fillStyle = look.bandInk;
    ctx.fillRect(mm(bandAt - 1.1), 0, mm(0.35), mm(H));
    const big = Math.min(d * 0.34, 7);
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    ctx.fillStyle = look.ink;
    ctx.font = `800 ${mm(big)}px ${SANS}`;
    const x0 = L * 0.1;
    const base = top + big * 0.3;
    ctx.fillText(look.size, mm(x0), mm(base));
    const wide = ctx.measureText(look.size).width;
    ctx.font = `700 ${mm(big * 0.46)}px ${SANS}`;
    ctx.fillText(look.volts, mm(x0) + wide + mm(1), mm(base));
    mmText(ctx, mm, `${look.chem}  ${look.code}`, x0, base + big * 0.42, big * 0.24, look.ink, {
      align: 'left',
      weight: 600,
      maxW: bandAt - x0 - 2,
    });
    mmText(ctx, mm, '+', (bandAt + L) / 2, top, big * 0.9, look.bandInk, { weight: 800 });
    const small = Math.min(1.1, d * 0.075);
    const { date, lot } = lotCode(seed);
    mmText(
      ctx,
      mm,
      `${look.code}  ${look.volts}  ${date} ${lot}`,
      x0,
      top + d * 0.62,
      small,
      look.ink,
      { align: 'left', weight: 600 },
    );
    mmText(
      ctx,
      mm,
      look.kind.startsWith('nimh') || look.kind === 'r18650'
        ? 'CHARGE WITH A SUITABLE CHARGER ONLY · INSERT CORRECTLY'
        : 'DO NOT RECHARGE · INSERT CORRECTLY · KEEP AWAY FROM CHILDREN',
      x0,
      top - d * 0.62,
      small,
      look.ink,
      { align: 'left', weight: 600, maxW: bandAt - x0 - 2 },
    );
  };
}

type Start = { pos: [number, number, number]; neg: [number, number, number] };

/**
 * Battery body sits off the board in front; flying leads end in the two Holes. A
 * longer `reach` moves the body further out (and stretches the leads) so it never
 * sits inside the Board when the leads go into an inner row.
 */
const batteryBuilder: Builder = (cache, _settings, def, variant) => {
  const g = new Group();
  const extra = Math.max(0, Math.round((variant?.reach ?? BATTERY_MIN_REACH) - BATTERY_MIN_REACH));
  const key = extra === 0 ? '' : `:${extra}`;
  const bz = 42 + extra;
  /** The leads' loop rises a little and reaches further out with the body. */
  const loopZ = 18 + extra * 0.7;
  const loopY = 10 + Math.min(extra * 0.2, 6);
  const front = bz - 30;
  const id = def.id;
  const look = CELLS[id];
  let start: Start;
  if (id === 'battery' || id === undefined) {
    start = nineVolt(cache, g, bz, key);
  } else {
    // Every other battery is drawn at its real size, then scaled about its front
    // edge to fit the 9 V battery's place, so Templates laid out round it still fit.
    const pack = new Group();
    pack.name = 'pack';
    if (look) start = cellPack(cache, pack, look, front, key, id);
    else if (id === 'coin-cell' || id === 'button-cell-lr44')
      start = coinPack(cache, pack, id === 'coin-cell', front, key);
    else if (id === 'lipo-battery' || id === 'lipo-2s-battery')
      start = lipoPack(cache, pack, id === 'lipo-2s-battery', front, key);
    else if (id === 'lead-acid-battery') start = leadAcid(cache, pack, front, key);
    else start = nineVolt(cache, pack, bz, key);
    const size = new Box3().setFromObject(pack);
    const k = Math.min(
      1,
      BATTERY_HALF_WIDTH / Math.max(-size.min.x, size.max.x, 1),
      BATTERY_LENGTH / Math.max(size.max.z - front, 1),
    );
    if (k < 1) {
      pack.scale.setScalar(k);
      pack.position.set(0, BENCH_Y * (1 - k), front * (1 - k));
      const fit = ([x, y, z]: [number, number, number]): [number, number, number] => [
        x * k,
        BENCH_Y + (y - BENCH_Y) * k,
        front + (z - front) * k,
      ];
      start = { pos: fit(start.pos), neg: fit(start.neg) };
    }
    g.add(pack);
  }
  const lead = (from: [number, number, number], to: number, hex: number, name: string, k: string) =>
    mesh(
      cache.part(`battery:${id}:lead${k}${key}`, () =>
        bentLeg(
          [
            from,
            [from[0], Math.max(from[1] + 9, 4), from[2] + 2],
            [from[0] < 0 ? -1 : 2, loopY - (from[0] < 0 ? 0 : 1), loopZ],
            [0, 6, to + 4],
            [0, 1, to],
            [0, D, to],
          ],
          0.7,
        ),
      ),
      plastic(hex, 0.45),
      name,
    );
  g.add(lead(start.pos, 0, 0xc62828, 'lead-positive', '+'));
  g.add(lead(start.neg, P, 0x1b1b1b, 'lead-negative', '-'));
  return g;
};

/**
 * A 9 V PP3 (IEC 6LR61: 26.5 × 17.5 mm, 48.5 mm over its terminals, terminals
 * 12.7 mm apart) lying on its side: the steel jacket with its rolled rims, the
 * printed wrap, the terminal plate with the round + stud and hexagonal − socket,
 * and the I-type snap pressed onto them, its wires leaving its back.
 */
function nineVolt(cache: GeometryCache, g: Group, bz: number, key: string): Start {
  const W = 26.5;
  const H = 17.5;
  const LEN = 46.0;
  const snapFace = bz - 21.1;
  const caseFront = snapFace + 2.0;
  const caseBack = caseFront + LEN;
  const y0 = BENCH_Y;
  g.add(
    mesh(
      cache.part(`battery:body${key}`, () => {
        const jacket = faceRounded(W, H, LEN, 2.4, 0.8);
        jacket.translate(0, y0, caseBack);
        const rims = [caseFront + 0.9, caseBack].map((z) => {
          const rim = faceRounded(W + 0.2, H + 0.2, 0.9, 2.5, 0.3);
          rim.translate(0, y0 - 0.1, z);
          return rim;
        });
        return mergeGeometries([jacket, ...rims]);
      }),
      brushed(0x868b92, 0.32),
      'body',
    ),
  );
  const labelLen = LEN - 6;
  const labelBack = caseBack - 3;
  g.add(
    mesh(
      cache.part(`battery:label${key}`, () => {
        const geo = faceRounded(W + 0.12, H + 0.12, labelLen, 2.45, 0.05);
        geo.translate(0, y0 - 0.06, labelBack);
        return geo;
      }),
      plastic(0x1f2d55, 0.35),
      'label',
    ),
  );
  const { date, lot } = lotCode('6LR61');
  const zMid = labelBack - labelLen / 2;
  // The top face (the canvas's top edge at the terminal end).
  const top = printMm(
    `battery:9v:top${key}`,
    { w: 22.6, h: labelLen - 0.4 },
    { x: 0, y: y0 + H + 0.07, z: zMid },
    (ctx, mm) => {
      const w = 22.6;
      const h = labelLen - 0.4;
      const grad = ctx.createLinearGradient(0, 0, 0, mm(h));
      grad.addColorStop(0, '#22315c');
      grad.addColorStop(1, '#16203f');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, mm(w), mm(h));
      const gold = ctx.createLinearGradient(0, 0, 0, mm(7));
      gold.addColorStop(0, '#f0c75a');
      gold.addColorStop(1, '#c08f22');
      ctx.fillStyle = gold;
      ctx.fillRect(0, 0, mm(w), mm(6.5));
      // Polarity by the terminals: + over the stud (x = −6.35), − over the socket.
      mmText(ctx, mm, '+', w / 2 - 6.35, 3.3, 4.2, '#1d1d1f', { weight: 800 });
      mmText(ctx, mm, '−', w / 2 + 6.35, 3.3, 4.2, '#1d1d1f', { weight: 800 });
      mmText(ctx, mm, '9V', w / 2, 15.5, 8.5, '#ffffff', { weight: 900 });
      mmText(ctx, mm, 'ALKALINE', w / 2, 22.5, 2.4, '#cfd8ee', { weight: 700 });
      mmText(ctx, mm, '6LR61', w / 2, 26, 2.0, '#cfd8ee', { weight: 600 });
      mmText(
        ctx,
        mm,
        `EXP ${String((Number(date.slice(2)) % 12) + 1).padStart(2, '0')}-20${Number(date.slice(0, 2)) + 7}  ${lot}`,
        w / 2,
        37,
        1.1,
        '#9aa6c4',
        {
          weight: 600,
        },
      );
    },
  );
  if (top) g.add(top);
  for (const side of [-1, 1]) {
    const art = printMm(
      `battery:9v:side${key}:${side}`,
      { w: labelLen - 0.4, h: H - 4.4 },
      { x: side * (W / 2 + 0.07), y: y0 + H / 2, z: zMid },
      (ctx, mm) => {
        const w = labelLen - 0.4;
        const h = H - 4.4;
        ctx.fillStyle = '#1b2850';
        ctx.fillRect(0, 0, mm(w), mm(h));
        // The gold band at the terminal end: the right edge seen from +x, the left from −x.
        ctx.fillStyle = '#d9a83a';
        if (side > 0) ctx.fillRect(mm(w - 6.5), 0, mm(6.5), mm(h));
        else ctx.fillRect(0, 0, mm(6.5), mm(h));
        const cx = side > 0 ? (w - 6.5) / 2 : 6.5 + (w - 6.5) / 2;
        if (side > 0) {
          mmText(ctx, mm, '9V', cx, h * 0.38, 6, '#ffffff', { weight: 900 });
          mmText(ctx, mm, 'ALKALINE BATTERY  6LR61', cx, h * 0.78, 1.5, '#cfd8ee', {
            weight: 600,
          });
        } else {
          mmText(ctx, mm, 'Do not recharge. Do not short-circuit.', cx, h * 0.32, 1.2, '#cfd8ee', {
            weight: 600,
          });
          mmText(ctx, mm, 'Insert correctly. Dispose of properly.', cx, h * 0.52, 1.2, '#cfd8ee', {
            weight: 600,
          });
          mmText(ctx, mm, `${date} ${lot}`, cx, h * 0.76, 1.1, '#9aa6c4', { weight: 600 });
        }
      },
      { vertical: true, turn: (side * Math.PI) / 2 },
    );
    if (art) g.add(art);
  }
  // The terminal plate and its snap terminals, seen in the gap before the snap.
  const ends = new Kit();
  ends.add(moulded(0x141416, 0.5), faceRounded(W - 2.6, H - 2.6, 0.4, 1.4, 0.1), {
    y: y0 + 1.3,
    z: caseFront,
  });
  const stud = turnedProfile(
    [
      [2.85, 0],
      [2.85, 1.7],
      [2.6, 2.1],
      [0, 2.1],
    ],
    32,
  );
  stud.rotateX(-Math.PI / 2);
  ends.add(nickel(), stud, { x: -6.35, y: y0 + H / 2, z: caseFront - 0.4 });
  const socket = turnedProfile(
    [
      [4.15, 0],
      [4.15, 1.9],
      [3.7, 2.1],
      [2.3, 2.1],
      [2.3, 2.1],
      [2.3, 1.2],
    ],
    6,
  );
  socket.rotateX(-Math.PI / 2);
  socket.rotateZ(Math.PI / 6);
  ends.add(nickel(), socket, { x: 6.35, y: y0 + H / 2, z: caseFront - 0.4 });
  ends.into(g, cache, `battery:terminals${key}`, 'terminals');
  const snap = new Kit();
  batterySnap(snap, { y: y0 + (H - 15) / 2, z: snapFace });
  snap.into(g, cache, `battery:snap${key}`, 'snap');
  const wy = y0 + (H - 15) / 2 + 15 * 0.42;
  return { pos: [-2.54, wy, bz - 30], neg: [2.54, wy, bz - 30] };
}

/** One or more cells in their moulded holder, the wires leaving its front wall. */
function cellPack(
  cache: GeometryCache,
  g: Group,
  look: CellLook,
  front: number,
  key: string,
  id: string,
): Start {
  const cell = CYLINDRICAL_CELLS[look.kind];
  const count = look.count ?? 1;
  const L = cell.len + 4.5 + 4.0;
  const kit = new Kit();
  const at = { x: 0, y: BENCH_Y, z: front + 1 + L / 2 };
  const layout = cellHolderBox(kit, { d: cell.d, len: cell.len, count, layers: look.layers }, at);
  const sleeve = cellSleeveMaterial(id, cell, look.wrap, cellArt(look, cell, id));
  for (const s of layout.slots)
    cylindricalCell(
      kit,
      cell,
      { sleeve },
      {
        x: s.x,
        y: at.y + s.y,
        z: at.z + s.z,
        turn: s.flip ? Math.PI : 0,
      },
    );
  kit.into(g, cache, `battery:${id}:pack${key}`, 'body');
  // Moulded polarity marks on the front wall's top, by each cell's end.
  const marks = printMm(
    `battery:${id}:marks`,
    { w: layout.w - 1, h: 1.6 },
    { x: 0, y: BENCH_Y + layout.h + 0.01, z: at.z - layout.len / 2 + 1 },
    (ctx, mm) => {
      for (const s of layout.slots)
        mmText(ctx, mm, s.flip ? '+' : '−', s.x + (layout.w - 1) / 2, 0.8, 1.5, '#5a5c62', {
          weight: 800,
        });
    },
  );
  if (marks) g.add(marks);
  return layout.exits;
}

/**
 * A coin cell (CR2032, 20 × 3.2 mm) or button cell (LR44, 11.6 × 5.4 mm) in its
 * moulded holder under the spring clip, laser-marked on its + face; the wires
 * leave the clip's tab and the − contact at the back.
 */
function coinPack(
  cache: GeometryCache,
  g: Group,
  cr2032: boolean,
  front: number,
  key: string,
): Start {
  const c = cr2032 ? { d: 20, t: 3.2 } : { d: 11.6, t: 5.4 };
  const R = c.d / 2 + 1.6;
  const zc = front + 2.5 + R;
  const k = `battery:coin:${cr2032}${key}`;
  const kit = new Kit();
  const floor = coinCellHolder(kit, c, { y: BENCH_Y, z: zc });
  coinCell(kit, c, { y: BENCH_Y + floor, z: zc });
  // The − contact's solder tab out of the back, beside the clip's.
  kit.add(nickel(), box(2.2, 0.25, 3.2), { x: 3.4, y: BENCH_Y + 0.4, z: zc - R - 1 });
  kit.into(g, cache, k, 'body');
  const { date, lot } = lotCode(cr2032 ? 'CR2032' : 'LR44');
  const label = printMm(
    `coin:${cr2032}:mark`,
    { w: c.d * 0.62, h: c.d * 0.34 },
    { x: 0, y: BENCH_Y + floor + c.t + 0.01, z: zc + c.d * 0.24 },
    (ctx, mm) => {
      const w = c.d * 0.62;
      const h = c.d * 0.34;
      const col = '#5c6068';
      mmText(ctx, mm, cr2032 ? 'CR2032' : 'LR44', w / 2, h * 0.22, h * 0.3, col, {
        weight: 700,
        maxW: w * 0.9,
      });
      mmText(ctx, mm, cr2032 ? '3V  LITHIUM' : '1.5V  ALKALINE', w / 2, h * 0.55, h * 0.17, col, {
        weight: 600,
        maxW: w * 0.9,
      });
      mmText(ctx, mm, `+  ${date}${lot}`, w / 2, h * 0.82, h * 0.15, col, {
        weight: 600,
        maxW: w * 0.9,
      });
    },
  );
  if (label) g.add(label);
  const by = BENCH_Y + 0.6;
  return { pos: [-0.6, BENCH_Y + 1.5, zc - R - 1.6], neg: [3.4, by, zc - R - 2.4] };
}

/**
 * A LiPo: one 603450 pouch (6.0 × 34 × 50 mm, 1000 mAh) with its sealed edges
 * folded up, the protection board folded over the top seal under Kapton tape
 * and its wires to a JST PH plug; or a 2S pack (two pouches, 70 × 35 × 15 mm,
 * as common 1500 mAh RC packs) in printed shrink with its JST XH balance lead.
 */
function lipoPack(
  cache: GeometryCache,
  g: Group,
  twoCell: boolean,
  front: number,
  key: string,
): Start {
  const k = `battery:lipo:${twoCell}${key}`;
  const kit = new Kit();
  const foil = brushed(0xc3c7cc, 0.34);
  const wires: [string, number, [number, number, number][], number][] = [];
  let start: Start;
  let art: Object3D | null;
  const { date, lot } = lotCode(twoCell ? 'lipo-2s' : 'lipo-603450');
  if (!twoCell) {
    const w = 34;
    const t = 6.0;
    const len = 50;
    const z0 = front + 15;
    const zb = z0 + 5;
    kit.add(foil, roundedBox(w - 1.6, t, len - 5, 2.2, t * 0.36), {
      y: BENCH_Y,
      z: zb + (len - 5) / 2,
    });
    // The side seals, folded up against the cell.
    for (const sx of [-1, 1])
      kit.add(foil, roundedBox(0.25, t * 0.86, len - 6.5, 0.1, 0.05), {
        x: sx * (w / 2 - 0.55),
        y: BENCH_Y + 0.35,
        z: zb + (len - 5) / 2,
      });
    // The top seal, and the protection board folded onto it with its tabs welded on.
    kit.add(foil, roundedBox(w - 1.6, 0.3, 5.4, 0.6, 0.05), {
      y: BENCH_Y + t / 2 - 0.15,
      z: z0 + 2.6,
    });
    const pcbY = BENCH_Y + t / 2 + 0.15;
    modulePcb(kit, { w: 27, d: 3.6, h: 0.8, colour: 0x1b6b36, r: 0.3 }, { y: pcbY, z: z0 + 2.4 });
    sot23(kit, { x: -4, y: pcbY + 0.8, z: z0 + 2.4 });
    sot23(kit, { x: 3, y: pcbY + 0.8, z: z0 + 2.4 });
    chip(kit, '0603', 'r', { x: 8, y: pcbY + 0.8, z: z0 + 2.4 });
    for (const [x, m] of [
      [-10, brushed(0xd6d9dd, 0.3)],
      [10, nickel()],
    ] as const)
      kit.add(m, box(3.5, 0.1, 3.2), { x, y: pcbY + 0.8, z: z0 + 2.6 });
    // Kapton tape over the board and round the seal.
    kit.add(translucent(0xd8901a, 0.72), roundedBox(w - 1.2, t + 0.5, 7, 0.8, 0.3), {
      y: BENCH_Y - 0.25,
      z: z0 + 3,
    });
    // The JST PH plug the wires run to (PHR-2, 2.0 mm pitch), mating face to the front.
    jstHousing(
      kit,
      { series: 'PH', ways: 2 },
      { x: 0, y: BENCH_Y, z: front + 3, turn: Math.PI / 2 },
    );
    for (const [x, hexc] of [
      [-1, 0xc62828],
      [1, 0x1b1b1b],
    ] as const)
      wires.push([
        x < 0 ? 'wire+' : 'wire-',
        hexc,
        [
          [x * 1.0, BENCH_Y + 2.2, front + 5.8],
          [x * 1.6, BENCH_Y + 1.2, front + 8.5],
          [x * 4.5, BENCH_Y + 1.6, z0 - 3],
          [x * 6, pcbY + 1.1, z0 + 0.6],
          [x * 6, pcbY + 1.0, z0 + 2.2],
        ],
        0.42,
      ]);
    start = { pos: [-1, BENCH_Y + 1.6, front], neg: [1, BENCH_Y + 1.6, front] };
    art = printMm(
      `lipo:1s:label`,
      { w: w - 6, h: len - 12 },
      { x: 0, y: BENCH_Y + t + 0.01, z: zb + (len - 5) / 2 + 1 },
      (ctx, mm) => {
        const lw = w - 6;
        const lh = len - 12;
        ctx.fillStyle = '#f4f6f8';
        ctx.fillRect(0, 0, mm(lw), mm(lh));
        ctx.fillStyle = '#2f6fb5';
        ctx.fillRect(0, 0, mm(lw), mm(9));
        mmText(ctx, mm, 'Li-Polymer', lw / 2, 4.5, 4, '#ffffff', { weight: 800 });
        mmText(ctx, mm, '3.7V  1000mAh', lw / 2, 15, 3.6, '#1d2a3a', { weight: 800 });
        mmText(ctx, mm, '3.7Wh   603450', lw / 2, 20.5, 2.2, '#1d2a3a', { weight: 600 });
        mmText(ctx, mm, 'Do not short circuit, puncture or heat', lw / 2, 27, 1.25, '#44505e', {
          weight: 600,
          maxW: lw - 2,
        });
        mmText(ctx, mm, 'Charge with a Li-ion charger only', lw / 2, 29.2, 1.25, '#44505e', {
          weight: 600,
          maxW: lw - 2,
        });
        mmText(ctx, mm, `${date} ${lot}`, lw / 2, 34, 1.3, '#44505e', { weight: 600 });
      },
    );
  } else {
    const w = 35;
    const t = 15;
    const len = 70;
    const z0 = front + 4;
    const shrink = plastic(0x1f56b8, 0.3);
    kit.add(shrink, roundedBox(w, t, len, 3.2, 2.2), { y: BENCH_Y, z: z0 + len / 2 });
    // The seam between the two stacked pouches, pressing through the shrink.
    kit.add(plastic(0x15438f, 0.4), roundedBox(w + 0.08, 0.6, len - 4, 3.2, 0.2), {
      y: BENCH_Y + t / 2 - 0.3,
      z: z0 + len / 2,
    });
    // The shrink's open ends, showing the pouches' sealed edges.
    for (const end of [-1, 1]) {
      const opening = faceRounded(w - 9, t - 6, 0.3, 2.5, 0.1);
      opening.rotateY(end < 0 ? 0 : Math.PI);
      kit.add(foil, opening, { y: BENCH_Y + 3, z: end < 0 ? z0 + 0.25 : z0 + len - 0.25 });
    }
    // The balance lead to its JST XH plug (XHP-3), lying on top of the pack.
    const xy = BENCH_Y + t;
    jstHousing(
      kit,
      { series: 'XH', ways: 3 },
      { x: 8, y: xy, z: z0 + 22 + 3.9, turn: -Math.PI / 2 },
    );
    for (const [i, hexc] of [
      [-1, 0x1b1b1b],
      [0, 0xf2f2f2],
      [1, 0xc62828],
    ] as const)
      wires.push([
        `balance${i}`,
        hexc,
        [
          [10 + i * 0.85, BENCH_Y + t * 0.72, z0 - 0.2],
          [10 + i * 0.85, BENCH_Y + t * 0.8, z0 - 4],
          [9 + i * 1.4, xy + 3.5, z0 - 1.5],
          [8 + i * 2.2, xy + 1.6, z0 + 8],
          [8 + i * 2.5, xy + 2.8, z0 + 22],
        ],
        0.38,
      ]);
    start = {
      pos: [-3, BENCH_Y + t / 2, z0 - 0.2],
      neg: [3, BENCH_Y + t / 2, z0 - 0.2],
    };
    art = printMm(
      `lipo:2s:label`,
      { w: w - 4, h: len - 10 },
      { x: 0, y: BENCH_Y + t + 0.01, z: z0 + len / 2 + 2 },
      (ctx, mm) => {
        const lw = w - 4;
        mmText(ctx, mm, '7.4V', lw / 2, 31, 7, '#ffffff', { weight: 900 });
        mmText(ctx, mm, '1500mAh  25C', lw / 2, 38, 3.4, '#ffffff', { weight: 800 });
        mmText(ctx, mm, '2S1P  LiPo  11.1Wh', lw / 2, 43, 2.2, '#cfe0ff', { weight: 700 });
        mmText(
          ctx,
          mm,
          'Balance charge only · Never leave unattended',
          lw / 2,
          50,
          1.2,
          '#cfe0ff',
          {
            weight: 600,
            maxW: lw - 2,
          },
        );
        mmText(ctx, mm, `${date} ${lot}`, lw / 2, 54, 1.2, '#cfe0ff', { weight: 600 });
      },
    );
  }
  kit.into(g, cache, `${k}:pack`, 'body');
  for (const [name, hexc, pts, r] of wires)
    g.add(
      mesh(
        cache.part(`${k}:${name}`, () => bentLeg(pts, r)),
        plastic(hexc, 0.45),
        'wire',
      ),
    );
  if (art) g.add(art);
  return start;
}

/**
 * A 12 V 1.2 Ah sealed lead-acid battery (97 × 43 × 52 mm, 57 mm over its F1
 * terminals, as the NP1.2-12 size): the ABS case and its bonded lid with the
 * valve cover, F1 (4.75 mm) tabs in polarity-coloured bosses with crimped
 * receptacles on them, and the printed label on its sides.
 */
function leadAcid(cache: GeometryCache, g: Group, front: number, key: string): Start {
  const w = 43;
  const h = 52;
  const d = 97;
  const zc = front + 3 + d / 2;
  const k = `battery:sla${key}`;
  const kit = new Kit();
  const abs = moulded(0x1c1c1e, 0.62);
  kit.add(abs, roundedBox(w, h - 6, d, 2.2, 0.8), { y: BENCH_Y, z: zc });
  // The lid, bonded on a little proud of the case, with its valve cover.
  kit.add(moulded(0x252528, 0.5), roundedBox(w + 0.8, 6, d + 0.8, 2.6, 0.9), {
    y: BENCH_Y + h - 6,
    z: zc,
  });
  kit.add(moulded(0x18181a, 0.55), roundedBox(26, 0.5, 58, 2, 0.2), { y: BENCH_Y + h, z: zc + 12 });
  for (let i = 0; i < 6; i++)
    kit.add(abs, cylinderY(1.4, 0.3, 20), { x: -10 + i * 4, y: BENCH_Y + h + 0.5, z: zc + 12 });
  // Ribs moulded into the ends.
  for (const end of [-1, 1])
    for (const x of [-12, 0, 12])
      kit.add(abs, roundedBox(2, h - 10, 0.8, 0.4, 0.3), {
        x,
        y: BENCH_Y + 2,
        z: zc + end * (d / 2 + 0.3),
      });
  const zt = front + 12;
  const tabs: [number, number][] = [
    [-w / 2 + 7.5, 0xc62828],
    [w / 2 - 7.5, 0x1b1b1b],
  ];
  const ty = BENCH_Y + h + 1.2;
  for (const [x, colour] of tabs) {
    kit.add(abs, roundedBox(9, 1.2, 9, 1.2, 0.4), { x, y: BENCH_Y + h, z: zt });
    kit.add(plastic(colour, 0.4), roundedBox(7, 0.25, 7, 1, 0.1), { x, y: ty, z: zt });
    // The F1 tab: 4.75 × 0.8 mm, with its hole.
    kit.add(tin(), box(4.75, 5.2, 0.8), { x, y: ty, z: zt });
    const hole = cylinderY(0.8, 1.0, 16);
    hole.rotateX(Math.PI / 2);
    kit.add(cavity(), hole, { x, y: ty + 3.4, z: zt });
    // A crimped receptacle pushed half on, its barrel and the wire's sleeve above.
    kit.add(nickel(), roundedBox(6.2, 4.2, 1.8, 0.4, 0.3), { x, y: ty + 3.0, z: zt });
    kit.add(nickel(), cylinderY(1.1, 2.6, 16), { x, y: ty + 7.2, z: zt });
    kit.add(plastic(colour, 0.4), cylinderY(1.45, 3.4, 20), { x, y: ty + 9.6, z: zt });
  }
  kit.into(g, cache, `${k}:case`, 'body');
  const { date, lot } = lotCode('NP1.2-12');
  for (const side of [-1, 1]) {
    const art = printMm(
      `sla:label:${side}`,
      { w: d - 10, h: h - 16 },
      { x: side * (w / 2 + 0.02), y: BENCH_Y + 4 + (h - 16) / 2, z: zc },
      (ctx, mm) => {
        const lw = d - 10;
        const lh = h - 16;
        ctx.fillStyle = '#e9e9e6';
        ctx.fillRect(0, 0, mm(lw), mm(lh));
        ctx.fillStyle = '#b8241f';
        ctx.fillRect(0, 0, mm(lw), mm(7));
        mmText(ctx, mm, 'SEALED RECHARGEABLE LEAD-ACID BATTERY', lw / 2, 3.6, 2.6, '#ffffff', {
          weight: 800,
          maxW: lw - 4,
        });
        mmText(ctx, mm, '12V 1.2Ah', 4, 14, 7.5, '#1d1d1f', { weight: 900, align: 'left' });
        mmText(ctx, mm, '(20HR)  VRLA', 4, 20.5, 2.6, '#1d1d1f', { weight: 700, align: 'left' });
        const lines = [
          'Cycle use: 14.4–15.0V',
          'Standby use: 13.5–13.8V',
          'Initial current: less than 0.36A',
        ];
        lines.forEach((s, i) =>
          mmText(ctx, mm, s, 4, 25 + i * 2.6, 1.8, '#333336', { weight: 600, align: 'left' }),
        );
        // The recycling marks: Pb in a ring, and the crossed-out bin.
        ctx.strokeStyle = '#1d1d1f';
        ctx.lineWidth = mm(0.4);
        ctx.beginPath();
        ctx.arc(mm(lw - 24), mm(18), mm(5), 0, Math.PI * 2);
        ctx.stroke();
        mmText(ctx, mm, 'Pb', lw - 24, 18, 4, '#1d1d1f', { weight: 800 });
        ctx.strokeRect(mm(lw - 13), mm(13), mm(7), mm(9));
        ctx.beginPath();
        ctx.moveTo(mm(lw - 15), mm(11));
        ctx.lineTo(mm(lw - 4), mm(24));
        ctx.moveTo(mm(lw - 4), mm(11));
        ctx.lineTo(mm(lw - 15), mm(24));
        ctx.stroke();
        mmText(ctx, mm, `${date} ${lot}`, lw - 14, lh - 3, 1.6, '#333336', { weight: 600 });
      },
      { vertical: true, turn: (side * Math.PI) / 2 },
    );
    if (art) g.add(art);
  }
  const marks = printMm(
    'sla:lid',
    { w: w - 4, h: 8 },
    { x: 0, y: BENCH_Y + h + 0.01, z: zt + 7 },
    (ctx, mm) => {
      mmText(ctx, mm, '+', 6, 3.5, 5, '#c62828', { weight: 900 });
      mmText(ctx, mm, '−', w - 10, 3.5, 5, '#d8d8d8', { weight: 900 });
      mmText(ctx, mm, 'NP1.2-12', (w - 4) / 2, 4, 2, '#8a8a90', { weight: 700 });
    },
  );
  if (marks) g.add(marks);
  const sy = ty + 13;
  return { pos: [tabs[0]![0], sy, zt], neg: [tabs[1]![0], sy, zt] };
}

// ---------------------------------------------------------------------------
// Supplies (#305, ADR-0101)
// ---------------------------------------------------------------------------

/** Red and black flying leads from `pos`/`neg` on a supply down into the two Holes. */
function supplyLeads(
  cache: GeometryCache,
  g: Group,
  k: string,
  pos: readonly [number, number, number],
  neg: readonly [number, number, number],
): void {
  const path = (s: readonly [number, number, number], to: number): [number, number, number][] => [
    [s[0], s[1], s[2]],
    [s[0], s[1] + 0.6, s[2] - 4],
    [s[0] * 0.4 + (to ? 1.5 : 0), Math.max(s[1] + 2, 10), s[2] * 0.55 + (to ? 1.5 : 0)],
    [0, 5, to + 3],
    [0, 1, to],
    [0, D, to],
  ];
  g.add(
    mesh(
      cache.part(`${k}:lead+`, () => bentLeg(path(pos, 0), 0.7)),
      plastic(0xc62828, 0.45),
      'lead-positive',
    ),
  );
  g.add(
    mesh(
      cache.part(`${k}:lead-`, () => bentLeg(path(neg, P), 0.7)),
      plastic(0x1b1b1b, 0.45),
      'lead-negative',
    ),
  );
}

/** Panel hardware on the bench instruments, drawn at the instruments' scale. */
const PANEL_SCALE = 0.62;

/**
 * The bench supply, modelled at about a third of the size of the common 0–30 V
 * 3 A linear supplies (a 180 × 90 × 140 mm case): a powder-coated wrap-round
 * cover on a steel tray with louvred sides and top vents, rubber feet, a moulded
 * front bezel round a printed panel with two LED meters behind smoked windows,
 * skirted knobs with pointers and scales, knurled binding posts with banana
 * plugs in them, the power rocker, and the fan grille and inlet at the back.
 */
function benchSupply(cache: GeometryCache, g: Group, settings: Settings): void {
  const k = 'supply';
  const W = 60;
  const H = 30;
  const DEPTH = 46;
  const back = 40;
  const front = back + DEPTH;
  const zc = (back + front) / 2;
  const foot = 1.6;
  const y0 = BENCH_Y + foot;
  const kit = new Kit();
  const coat = moulded(0xc9c4b4, 0.5);
  kit.add(brushed(0x8d9298, 0.4), roundedBox(W - 0.6, 1.4, DEPTH - 1, 0.8, 0.3), { y: y0, z: zc });
  kit.add(coat, roundedBox(W, H - 1.2, DEPTH - 3.4, 2.4, 1.1), { y: y0 + 1.2, z: zc - 0.4 });
  // Front bezel with its raised rim, and the rear panel.
  const bezel = moulded(0x26282d, 0.5);
  kit.add(bezel, faceRounded(W + 1.2, H + 0.8, 3.2, 2.6, 0.6), { y: y0 - 0.4, z: front + 0.4 });
  for (const [x, y, bw, bh] of [
    [0, y0 - 0.4, W + 1.2, 1.4],
    [0, y0 + H - 1.0, W + 1.2, 1.4],
    [-(W + 1.2) / 2 + 0.7, y0 - 0.4, 1.4, H + 0.8],
    [(W + 1.2) / 2 - 0.7, y0 - 0.4, 1.4, H + 0.8],
  ] as const)
    kit.add(bezel, faceRounded(bw, bh, 0.8, 0.5, 0.2), { x, y, z: front + 1.2 });
  const rear = faceRounded(W - 0.4, H - 0.4, 1.2, 2, 0.3);
  rear.rotateY(Math.PI);
  kit.add(moulded(0x2b2d31, 0.55), rear, { y: y0 + 0.2, z: back + 1.4 });
  // Fan grille and IEC inlet on the back.
  const grille = cylinderY(9, 0.1, 48);
  grille.rotateX(-Math.PI / 2);
  kit.add(cavity(), grille, { x: 12, y: y0 + H / 2, z: back + 0.15 });
  for (const r of [2.5, 4.6, 6.7, 8.8]) {
    const ring: [number, number, number][] = [];
    for (let i = 0; i <= 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      ring.push([r * Math.cos(a), r * Math.sin(a), 0]);
    }
    kit.add(nickel(), wireAlong(ring, 0.25, 6), { x: 12, y: y0 + H / 2, z: back });
  }
  kit.add(nickel(), box(0.5, 18, 0.5), { x: 12, y: y0 + H / 2 - 9, z: back - 0.1 });
  kit.add(cavity(), box(10, 6.4, 0.2), { x: -14, y: y0 + 12, z: back + 0.1 });
  for (const x of [-17, -14, -11])
    kit.add(nickel(), box(0.6, 1.6, 2), { x: -14 + (x + 14) * 0.8, y: y0 + 14, z: back + 0.6 });
  // Louvred vents in both sides, and slots in the top towards the back.
  for (const sx of [-1, 1])
    for (let i = 0; i < 8; i++) {
      const z = back + 7 + i * 3.4;
      kit.add(cavity(), box(0.1, H * 0.42, 1.1), { x: sx * (W / 2 + 0.01), y: y0 + H * 0.28, z });
      kit.add(coat, box(0.5, H * 0.42, 0.45), {
        x: sx * (W / 2 + 0.2),
        y: y0 + H * 0.28,
        z: z - 0.7,
      });
    }
  for (let i = 0; i < 10; i++)
    kit.add(cavity(), roundedBox(1.0, 0.06, 13, 0.5, 0.02), {
      x: -18 + i * 4,
      y: y0 + H - 0.02,
      z: back + 7.5,
    });
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      rubberFoot(kit, 3.2, foot, { x: sx * (W / 2 - 6), y: BENCH_Y, z: zc + sz * (DEPTH / 2 - 6) });
  // The panel: meters' smoked windows, knobs, LEDs, the rocker and the posts.
  const pz = front + 0.42;
  const meterY = y0 + 16.6;
  for (const x of [-14, 13])
    kit.add(moulded(0x0b0c0e, 0.1), faceRounded(22, 9.6, 0.5, 0.8, 0.2), {
      x,
      y: meterY,
      z: pz + 0.5,
    });
  const knobAt = [-15, -4];
  const knobY = y0 + 8;
  for (const x of knobAt)
    skirtedKnob(
      kit,
      { r: 3.3, h: 4.2, body: moulded(0x1a1b1e, 0.38), pointer: plastic(0xeeeeee, 0.4) },
      { x, y: knobY, z: pz },
    );
  for (const [y, colour] of [
    [meterY + 6.8, 0x2fbf4a],
    [meterY + 2.6, 0xd83a2a],
  ] as const) {
    const led = turnedProfile(
      [
        [1.0, 0],
        [1.0, 0.4],
        [0.7, 0.75],
        [0, 0.85],
      ],
      24,
    );
    led.rotateX(Math.PI / 2);
    kit.add(plastic(colour, 0.25), led, { x: 26.5, y, z: pz });
  }
  kit.add(moulded(0x111113, 0.5), faceRounded(5.2, 7.6, 1.2, 0.6, 0.3), {
    x: -25,
    y: knobY - 3.8,
    z: pz + 1.2,
  });
  const rocker = faceRounded(4.2, 6.4, 1.0, 0.5, 0.3);
  rocker.rotateX(-0.12);
  kit.add(plastic(0xc62828, 0.45), rocker, { x: -25, y: knobY - 3.2, z: pz + 2.0 });
  const posts: [number, number][] = [
    [8, 0xc62828],
    [15.5, 0x1b1b1b],
    [23, 0x2f8a3c],
  ];
  const tip = BINDING_POST_HEIGHT * PANEL_SCALE;
  for (const [x, colour] of posts) {
    bindingPost4mm(kit, colour, { x, y: knobY, z: pz }, { facing: 'front', scale: PANEL_SCALE });
    if (colour === 0x2f8a3c) continue;
    // A banana plug in the post's socket.
    const plug = turnedProfile(
      [
        [0.9, 0],
        [1.6, 0.4],
        [1.6, 6.5],
        [1.2, 7.4],
        [0.9, 7.6],
        [0, 7.6],
      ],
      24,
    );
    plug.rotateX(Math.PI / 2);
    kit.add(plastic(colour === 0xc62828 ? 0xc62828 : 0x202022, 0.4), plug, {
      x,
      y: knobY,
      z: pz + tip,
    });
  }
  kit.into(g, cache, `${k}:case`, 'case');
  const volts = Number(settings.voltage ?? 5);
  const amps = Number(settings.currentLimit ?? 1);
  const PW = W - 2;
  const PH = H - 2;
  const panel = printMm(
    `supply:panel`,
    { w: PW, h: PH },
    { x: 0, y: y0 + H / 2, z: pz + 0.01 },
    (ctx, mm) => {
      // Canvas (x, y) from the panel's top-left; panel x = cx − PW/2, height y0 + H − 1 − cy.
      const cx = (x: number) => x + PW / 2;
      const cy = (y: number) => y0 + H - 1 - y;
      ctx.fillStyle = '#2b2e34';
      ctx.fillRect(0, 0, mm(PW), mm(PH));
      const ink = '#c9ccd2';
      mmText(ctx, mm, 'DC REGULATED POWER SUPPLY', cx(-26), cy(meterY + 11.4), 1.5, ink, {
        align: 'left',
        weight: 700,
      });
      mmText(ctx, mm, '0–30V  0–3A', cx(24), cy(meterY + 11.4), 1.5, ink, {
        align: 'right',
        weight: 700,
      });
      mmText(ctx, mm, 'CV', cx(24.2), cy(meterY + 6.8), 1.1, ink, { align: 'right' });
      mmText(ctx, mm, 'CC', cx(24.2), cy(meterY + 2.6), 1.1, ink, { align: 'right' });
      // Scales round the knobs: 11 ticks over 270°.
      for (const [i, x] of knobAt.entries()) {
        ctx.strokeStyle = ink;
        ctx.lineWidth = mm(0.18);
        for (let t = 0; t <= 10; t++) {
          const a = Math.PI * 0.75 + (t / 10) * Math.PI * 1.5;
          const r0 = 4.75;
          const r1 = t % 5 === 0 ? 5.6 : 5.25;
          ctx.beginPath();
          ctx.moveTo(mm(cx(x) + r0 * Math.cos(a)), mm(cy(knobY) + r0 * Math.sin(a)));
          ctx.lineTo(mm(cx(x) + r1 * Math.cos(a)), mm(cy(knobY) + r1 * Math.sin(a)));
          ctx.stroke();
        }
        mmText(ctx, mm, i === 0 ? 'VOLTAGE' : 'CURRENT', cx(x), cy(knobY - 6.4), 1.15, ink);
      }
      mmText(ctx, mm, 'POWER', cx(-25), cy(knobY + 1.9), 1.0, ink);
      mmText(ctx, mm, 'I / O', cx(-25), cy(knobY - 5), 0.9, ink);
      mmText(ctx, mm, 'OUTPUT', cx(11.75), cy(knobY + 3.6), 1.1, ink);
      ctx.fillStyle = ink;
      ctx.fillRect(mm(cx(7)), mm(cy(knobY + 2.9)), mm(9.5), mm(0.15));
      for (const [x, s] of [
        [8, '+'],
        [15.5, '−'],
        [23, '⏚'],
      ] as const)
        mmText(ctx, mm, s, cx(x), cy(knobY - 4), 2, ink, { weight: 800 });
    },
    { vertical: true },
  );
  if (panel) g.add(panel);
  // The meters' readings behind their windows.
  for (const [x, text, colour, unit] of [
    [-14, volts.toFixed(2), '#ff3b2e', 'V'],
    [13, amps.toFixed(3), '#34e06a', 'A'],
  ] as const) {
    const meter = printMm(
      `supply:meter:${unit}:${text}`,
      { w: 21, h: 8.6 },
      { x, y: meterY + 4.8, z: pz + 0.52 },
      (ctx, mm) => {
        ctx.fillStyle = '#100707';
        ctx.fillRect(0, 0, mm(21), mm(8.6));
        ctx.shadowColor = colour;
        ctx.shadowBlur = mm(0.8);
        ctx.fillStyle = colour;
        ctx.font = `700 ${mm(6.2)}px "DSEG7 Classic", ui-monospace, "SF Mono", Menlo, monospace`;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, mm(17.6), mm(4.5));
        ctx.shadowBlur = 0;
        mmText(ctx, mm, unit, 19.3, 6.2, 2, '#c9ccd2', { weight: 700 });
      },
      { vertical: true },
    );
    if (meter) g.add(meter);
  }
  // A rating sticker on the top, by the vents.
  const sticker = printMm(
    'supply:sticker',
    { w: 28, h: 13 },
    { x: 0, y: y0 + H + 0.01, z: zc + 2 },
    (ctx, mm) => {
      ctx.fillStyle = '#ecebe6';
      ctx.fillRect(0, 0, mm(28), mm(13));
      ctx.fillStyle = '#c62828';
      ctx.fillRect(0, 0, mm(28), mm(3));
      mmText(ctx, mm, 'CAUTION: DO NOT COVER THE VENTS', 14, 1.5, 1.3, '#ffffff', {
        weight: 700,
        maxW: 26,
      });
      mmText(ctx, mm, 'DC REGULATED POWER SUPPLY', 14, 4.8, 1.3, '#2b2b2e', { weight: 700 });
      mmText(ctx, mm, 'INPUT: 220–240V~ 50/60Hz 250W', 14, 6.9, 1.2, '#2b2b2e', { weight: 600 });
      mmText(ctx, mm, 'OUTPUT: 0–30V ⎓ 0–3A', 14, 8.8, 1.2, '#2b2b2e', { weight: 600 });
      const { date, lot } = lotCode('bench-supply');
      mmText(ctx, mm, `S/N ${date}${lot}0417`, 14, 11, 1.1, '#55565a', { weight: 600 });
    },
  );
  if (sticker) g.add(sticker);
  // The leads hang from the plugs to the bench, run round the right side and up to the Board.
  for (const [x, to, name, hexc, o] of [
    [8, 0, 'lead-positive', 0xc62828, 0],
    [15.5, P, 'lead-negative', 0x1b1b1b, 1.6],
  ] as const) {
    const z0 = pz + tip + 7.4;
    const ly = BENCH_Y + 0.75;
    g.add(
      mesh(
        cache.part(`${k}:${name}`, () =>
          bentLeg(
            [
              [x, knobY, z0 - 0.4],
              [x, knobY - 0.6, z0 + 4],
              [x + 4, ly + 2, z0 + 9 - o],
              [x + 12 + o, ly, z0 + 8 - o],
              [W / 2 + 5 + o, ly, front - 4],
              [W / 2 + 5 + o, ly, back + 6],
              [W / 2 - 2 + o, ly + 1, back - 8],
              [6 + o, 6, 12 + to],
              [0, 4, to + 3],
              [0, 1, to],
              [0, D, to],
            ],
            0.7,
          ),
        ),
        plastic(hexc, 0.45),
        name,
      ),
    );
  }
}

/** Tapers a moulding standing on y = 0 inwards towards its top by `amount` (its draft). */
function drafted(geo: BufferGeometry, h: number, amount: number): BufferGeometry {
  const p = geo.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const t = Math.min(1, Math.max(0, p.getY(i) / h));
    const k = 1 - amount * t;
    p.setX(i, p.getX(i) * k);
    p.setZ(i, p.getZ(i) * k);
  }
  return geo;
}

/** A USB-C plug on its overmould, the 8.25 × 2.4 mm shell along +x from x = 0, standing on y = 0. */
function usbCPlug(kit: Kit, colour: number, at: Place): void {
  const over = plastic(colour, 0.42);
  const body = roundedBar(14, 11, 5.6, 2.4);
  body.translate(-7, 0, 0);
  kit.add(over, body, at);
  const relief = cylinderX(2, 6, 24);
  relief.translate(-17, 2.8, 0);
  kit.add(over, relief, at);
  const shell = roundedBar(6.65, 8.25, 2.4, 1.2);
  shell.translate(3.33, 1.6, 0);
  kit.add(nickel(), shell, at);
}

/**
 * A plug-in supply on the bench, lying on its back with its BS 1363 pins up: a
 * USB charger with a USB-A cable to a USB-C breakout board, or a wall adapter
 * whose DC cable ends in a 5.5/2.1 mm barrel plug pushed into a jack-to-screw-
 * terminal adapter. The leads start at the screw terminals.
 */
function plugInSupply(cache: GeometryCache, g: Group, def: ComponentDefinition): void {
  const usb = def.id === 'usb-supply';
  const k = `supply:${def.id}`;
  const kit = new Kit();
  const volts = usb ? 5 : Number(def.id.replace(/\D/g, '')) || 9;
  const { date, lot } = lotCode(def.id);
  let cable: [number, number, number][];
  let leadsFrom: { pos: [number, number, number]; neg: [number, number, number] };
  let label: Object3D | null;
  if (usb) {
    // The charger: 44 × 38 mm face, 26 mm deep, white gloss with a mid seam.
    const bx = 16;
    const bz = 61;
    const depth = 26;
    const white = plastic(0xf4f4f2, 0.3);
    kit.add(white, drafted(roundedBox(44, depth, 38, 5, 2.4), depth, 0.03), {
      x: bx,
      y: BENCH_Y,
      z: bz,
    });
    kit.add(plastic(0xdcdcd8, 0.4), roundedBox(44.3, 0.4, 38.3, 5, 0.1), {
      x: bx,
      y: BENCH_Y + 12,
      z: bz,
    });
    bs1363Pins(kit, white, { x: bx, y: BENCH_Y + depth, z: bz + 9.5 });
    // Its USB-A socket in the side, with the cable's plug in it.
    usbA(kit, { x: bx - 22 + 6.9, y: BENCH_Y + 12 - 2.85, z: bz, turn: Math.PI });
    usbAPlug(kit, plastic(0xeeeeee, 0.42), { x: bx - 23, y: BENCH_Y + 12 - 3.8, z: bz });
    // The USB-C breakout: board, socket, a pair of chips and the screw terminal.
    const ax = -22;
    const az = 46;
    modulePcb(kit, { w: 18, d: 22, colour: 0x1c5e9e, r: 0.8 }, { x: ax, y: BENCH_Y, z: az });
    const zs = az + 11 - 3.7 + 0.6;
    usbC(kit, { x: ax, y: BENCH_Y + 1.6, z: zs, turn: -Math.PI / 2 });
    usbCPlug(kit, 0xeeeeee, { x: ax, y: BENCH_Y + 0.4, z: zs + 3.7 + 0.3, turn: Math.PI / 2 });
    chip(kit, '0603', 'r', { x: ax - 5, y: BENCH_Y + 1.6, z: az + 1, turn: Math.PI / 2 });
    chip(kit, '0603', 'r', { x: ax - 3, y: BENCH_Y + 1.6, z: az + 1, turn: Math.PI / 2 });
    chip(kit, '0805', 'c', { x: ax + 4, y: BENCH_Y + 1.6, z: az + 1, turn: Math.PI / 2 });
    screwTerminal(kit, 2, { x: ax, y: BENCH_Y + 1.6, z: az - 7, turn: Math.PI });
    const pcbArt = pcbPrint(
      `${k}:pcb`,
      { w: 18, d: 22 },
      { x: ax, y: BENCH_Y + 1.62, z: az },
      (ctx, mm) => {
        copperArt(ctx, mm, {
          w: 18,
          d: 22,
          mask: 0x1c5e9e,
          seed: k,
          nets: [
            [
              [6.5, 2.5],
              [6.5, 9],
              [9, 13],
            ],
            [
              [11.5, 2.5],
              [11.5, 9],
              [13, 11],
            ],
          ],
          vias: 6,
          keepOut: [
            [3, 0, 12, 7.5],
            [4, 14, 10, 8],
            [2, 9, 14, 3],
          ],
          width: 0.5,
        });
        silkText(ctx, mm, '+5V', 6.5, 8.6, 1.1);
        silkText(ctx, mm, 'GND', 11.5, 8.6, 1.1);
        silkText(ctx, mm, 'USB-C 5V', 9, 12.6, 1.0);
        silkText(ctx, mm, `${date}`, 3, 20.5, 0.8);
      },
    );
    if (pcbArt) g.add(pcbArt);
    cable = [
      [bx - 45, BENCH_Y + 3.8, bz],
      [bx - 50, BENCH_Y + 2.2, bz + 6],
      [ax + 4, BENCH_Y + 2.2, zs + 34],
      [ax, BENCH_Y + 2.8, zs + 26],
      [ax, BENCH_Y + 3.2, zs + 3.7 + 0.3 + 18],
    ];
    const ty = BENCH_Y + 1.6 + 3.0;
    leadsFrom = { pos: [ax + 2.5, ty, az - 10.7], neg: [ax - 2.5, ty, az - 10.7] };
    label = printMm(
      `${k}:label`,
      { w: 30, h: 7 },
      { x: bx, y: BENCH_Y + depth + 0.01, z: bz + 0.8 },
      (ctx, mm) => {
        const col = '#8a8d93';
        mmText(ctx, mm, 'INPUT 100–240V~ 50/60Hz 0.3A', 15, 1.4, 1.2, col, { weight: 600 });
        mmText(ctx, mm, 'OUTPUT 5V ⎓ 2.1A   ⧈   CE', 15, 3.4, 1.2, col, { weight: 600 });
        mmText(ctx, mm, `${date} ${lot}`, 15, 5.4, 1.0, col, { weight: 600 });
      },
    );
  } else {
    // The adapter: a 46 × 62 mm face, 34 mm deep, in black ABS with a little draft.
    const bx = 14;
    const bz = 64;
    const depth = 34;
    const abs = moulded(0x19191b, 0.5);
    kit.add(abs, drafted(roundedBox(46, depth, 62, 5, 2.2), depth, 0.035), {
      x: bx,
      y: BENCH_Y,
      z: bz,
    });
    kit.add(moulded(0x232326, 0.45), roundedBox(46.3, 0.5, 62.3, 5, 0.1), {
      x: bx,
      y: BENCH_Y + 15,
      z: bz,
    });
    bs1363Pins(kit, abs, { x: bx, y: BENCH_Y + depth, z: bz - 4 });
    // Vent slots in both sides and across the face's lower end.
    for (const sx of [-1, 1])
      for (let i = 0; i < 7; i++)
        kit.add(cavity(), roundedBox(0.1, 14, 1.2, 0.05, 0.02), {
          x: bx + sx * 22.6,
          y: BENCH_Y + 9,
          z: bz + 6 + i * 3.2,
        });
    for (let i = 0; i < 9; i++)
      kit.add(cavity(), roundedBox(1.1, 0.08, 8, 0.5, 0.02), {
        x: bx - 13 + i * 3.25,
        y: BENCH_Y + depth - 0.02,
        z: bz + 25,
      });
    // The DC cable's strain relief, out of the left side.
    const relief = turnedProfile(
      [
        [0, 0],
        [3.6, 0],
        [3.6, 1],
        [3.1, 3],
        [2.4, 8],
        [2.1, 10],
        [0, 10],
      ],
      32,
    );
    relief.rotateZ(Math.PI / 2);
    kit.add(abs, relief, { x: bx - 22.6, y: BENCH_Y + 12, z: bz + 18 });
    // The jack-to-screw-terminal adapter and the barrel plug pushed into it.
    const ax = -22;
    const az = 50;
    kit.add(moulded(0x161618, 0.5), roundedBox(14, 12, 18, 1.2, 0.5), { x: ax, y: BENCH_Y, z: az });
    const mouth = cylinderY(3.6, 0.2, 32);
    mouth.rotateX(Math.PI / 2);
    kit.add(cavity(), mouth, { x: ax, y: BENCH_Y + 6, z: az + 9 });
    barrelPlug(kit, 6, { x: ax, y: BENCH_Y, z: az + 9 + 30.8 - 8, turn: Math.PI / 2 });
    screwTerminal(kit, 2, { x: ax, y: BENCH_Y + 12, z: az - 3, turn: Math.PI });
    cable = [
      [bx - 32.6, BENCH_Y + 12, bz + 18],
      [bx - 38, BENCH_Y + 3, bz + 20],
      [ax + 3, BENCH_Y + 3, az + 50],
      [ax, BENCH_Y + 5, az + 38],
      [ax, BENCH_Y + 6, az + 31.6],
    ];
    const ty = BENCH_Y + 12 + 3.0;
    leadsFrom = { pos: [ax + 2.5, ty, az - 6.7], neg: [ax - 2.5, ty, az - 6.7] };
    label = printMm(
      `${k}:label`,
      { w: 36, h: 20 },
      { x: bx, y: BENCH_Y + depth + 0.01, z: bz + 13 },
      (ctx, mm) => {
        ctx.fillStyle = '#2a2b2f';
        ctx.fillRect(0, 0, mm(36), mm(20));
        const col = '#d7d9dd';
        mmText(ctx, mm, 'AC/DC ADAPTOR', 18, 2.2, 2, col, { weight: 800 });
        mmText(ctx, mm, `MODEL: AD-${String(volts).padStart(2, '0')}10`, 18, 5.0, 1.3, col, {
          weight: 600,
        });
        mmText(ctx, mm, 'INPUT: 230V~ 50Hz 150mA', 18, 7.6, 1.4, col, { weight: 600 });
        mmText(ctx, mm, `OUTPUT: ${volts}V ⎓ 1000mA`, 18, 10.2, 1.6, col, { weight: 700 });
        // Centre-positive polarity symbol.
        ctx.strokeStyle = col;
        ctx.fillStyle = col;
        ctx.lineWidth = mm(0.25);
        const py = 13.6;
        ctx.beginPath();
        ctx.arc(mm(18), mm(py), mm(1.2), Math.PI * 0.3, Math.PI * 1.7);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(mm(18), mm(py), mm(0.45), 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(mm(18), mm(py));
        ctx.lineTo(mm(21.5), mm(py));
        ctx.moveTo(mm(16.6), mm(py));
        ctx.lineTo(mm(14.5), mm(py));
        ctx.stroke();
        mmText(ctx, mm, '−', 13.4, py, 1.6, col, { weight: 800 });
        mmText(ctx, mm, '+', 22.6, py, 1.6, col, { weight: 800 });
        ctx.strokeRect(mm(29), mm(12.4), mm(2.6), mm(2.6));
        ctx.strokeRect(mm(29.6), mm(13), mm(1.4), mm(1.4));
        mmText(ctx, mm, 'FOR INDOOR USE ONLY', 18, 16.6, 1.1, col, { weight: 600 });
        mmText(ctx, mm, `${date} ${lot}`, 18, 18.6, 1.0, '#9a9ca2', { weight: 600 });
      },
    );
  }
  kit.into(g, cache, `${k}:body`, 'case');
  if (label) g.add(label);
  g.add(
    mesh(
      cache.part(`${k}:cable`, () => bentLeg(cable, usb ? 1.6 : 1.75)),
      usb ? plastic(0xeeeeee, 0.5) : moulded(0x1a1a1c, 0.5),
      'cable',
    ),
  );
  supplyLeads(cache, g, k, leadsFrom.pos, leadsFrom.neg);
}

const dcSupplyBuilder: Builder = (cache, settings, def) => {
  const g = new Group();
  if (def.id === 'dc-supply') benchSupply(cache, g, settings);
  else plugInSupply(cache, g, def);
  return g;
};

/** How much smaller than a 4 mm post the earth terminal is: a 2 mm (5 mm cap) earth post. */
const EARTH_POST_SCALE = 0.62;

/**
 * Ground: a green earth binding post screwed into the Hole, as on a bench
 * instrument's earth terminal — a nickel nut and washer, the threaded neck
 * with its cross-hole and a knurled green cap with the earth symbol on top.
 */
const groundBuilder: Builder = (cache) => {
  const g = new Group();
  g.add(straightLead(cache, 0, 0, 3, 'ground:lead'));
  const kit = new Kit();
  bindingPost4mm(kit, 0x2f8a3c, {}, { scale: EARTH_POST_SCALE, socket: false });
  kit.into(g, cache, 'ground:post', 'post');
  const sym = printMm(
    'ground:symbol',
    { w: 3.2, h: 3.2 },
    { x: 0, y: BINDING_POST_HEIGHT * EARTH_POST_SCALE + 0.01, z: 0 },
    (ctx, mm) => {
      ctx.strokeStyle = '#e8efe6';
      ctx.lineWidth = mm(0.22);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(mm(1.6), mm(0.4));
      ctx.lineTo(mm(1.6), mm(1.5));
      for (const [i, half] of [1.15, 0.75, 0.35].entries()) {
        const y = 1.5 + i * 0.6;
        ctx.moveTo(mm(1.6 - half), mm(y));
        ctx.lineTo(mm(1.6 + half), mm(y));
      }
      ctx.stroke();
    },
  );
  if (sym) g.add(sym);
  return g;
};

// ---------------------------------------------------------------------------
// Semiconductors, ICs and displays (#65, #66, #69, #71, #77)
// ---------------------------------------------------------------------------

/**
 * Axial diode packages from their JEDEC outlines (body length and diameter,
 * lead diameter, mm), each at a nominal inside the outline's range:
 * - DO-35 (DO-204AH, NXP SOD27): body ≤ 4.25 × ≤ 1.85, leads ≤ 0.56;
 * - DO-34 (NXP SOD68, the BAT85): body ≤ 3.04 × ≤ 1.6, leads ≤ 0.55;
 * - DO-7 (the OA91's glass): body 5.84–7.62 × 2.16–2.72, leads 0.46–0.56;
 * - DO-41 (DO-204AL, Vishay): body 4.1–5.2 × 2.0–2.7, leads 0.71–0.86;
 * - DO-15 (DO-204AC, Vishay P6KE): body 5.8–7.6 × 2.6–3.6, leads 0.71–0.86;
 * - DO-201AD (Vishay 1N5820–22, 1N5400–08): body 7.2–9.5 × 4.8–5.3, leads 1.2–1.3.
 */
interface AxialPackage {
  readonly key: string;
  readonly len: number;
  readonly d: number;
  readonly lead: number;
  /** Glass tint (a glass body with its slugs and die showing), or a moulded body. */
  readonly glass?: number;
}
const DO35: AxialPackage = { key: 'do35', len: 3.8, d: 1.75, lead: 0.5, glass: 0xff7a2e };
const DO34: AxialPackage = { key: 'do34', len: 2.9, d: 1.55, lead: 0.5, glass: 0xcfe6d6 };
const DO7: AxialPackage = { key: 'do7', len: 6.4, d: 2.5, lead: 0.5, glass: 0xe4ece4 };
const DO41: AxialPackage = { key: 'do41', len: 4.8, d: 2.6, lead: 0.8 };
const DO15: AxialPackage = { key: 'do15', len: 6.6, d: 3.2, lead: 0.8 };
const DO201: AxialPackage = { key: 'do201', len: 7.5, d: 5, lead: 1.25 };

/** Each axial diode's package and the part number printed on it. */
const DIODE_PACKAGE: Readonly<Record<string, readonly [AxialPackage, string]>> = {
  'schottky-diode': [DO41, '1N5819'],
  'germanium-diode': [DO7, 'OA91'],
  'rectifier-diode-3a': [DO201, '1N5408'],
  'diode-1n4004': [DO41, '1N4004'],
  'diode-1n4007': [DO41, '1N4007'],
  'diode-1n914': [DO35, '914'],
  'schottky-diode-1n5822': [DO201, '1N5822'],
  'schottky-diode-bat85': [DO34, ''],
  'fast-diode-uf4007': [DO41, 'UF4007'],
  'tvs-diode': [DO15, 'P6KE15A'],
};

/** A zener's voltage code as printed on its glass: 5.1 → "C5V1", 12 → "C12". */
const zenerCode = (volts: number) =>
  `C${Number.isInteger(volts) ? volts : String(volts).replace('.', 'V')}`;

/** The package and printed part number for an axial diode Component. */
function diodePackage(
  def: ComponentDefinition,
  settings: Settings,
): readonly [AxialPackage, string] {
  const known = DIODE_PACKAGE[def.id];
  if (known) return known;
  if (def.geometry.params?.glass === true) {
    const zener = def.electrical.find((e) => e.kind === 'diode') as
      { breakdownVoltage?: number } | undefined;
    const volts = Number(settings.voltage ?? zener?.breakdownVoltage ?? 5.1);
    return [DO35, zenerCode(volts)];
  }
  const model = String(settings.model ?? '1N4001');
  return model === '1N4148' ? [DO35, '4148'] : [DO41, model];
}

/** A round lead along a smooth path, with enough sides for a thick lead not to look faceted. */
function roundLead(points: readonly [number, number, number][], radius: number): BufferGeometry {
  const curve = new CatmullRomCurve3(
    points.map(([x, y, z]) => new Vector3(x, y, z)),
    false,
    'catmullrom',
    0.05,
  );
  return new TubeGeometry(curve, Math.max(24, points.length * 8), radius, 16, false);
}

/**
 * Axial diode in its real package (see `DIODE_PACKAGE`), cathode band at +x,
 * lying over the Board on its leads: a glass body with the silvered slugs and
 * the die between them showing through and a printed band, or a moulded body
 * with a painted band and its part number and date code laser-marked round it.
 * The leads leave the body's ends, run out a little and bend down into the Holes.
 */
const axialDiodeBuilder: Builder = (cache, settings, def) => {
  const g = new Group();
  const [pkg, text] = diodePackage(def, settings);
  const glass = pkg.glass !== undefined;
  const span = 4 * P;
  const cx = span / 2;
  const r = pkg.d / 2;
  const half = pkg.len / 2;
  // The body stands about a millimetre clear of the Board on its leads.
  const y = Math.max(2.6, r + 1.1);
  const k = `diode:${pkg.key}`;
  // Glass: a tube with fused, rounded ends; moulded: a cylinder with softened ends.
  const end = glass ? r * 0.55 : Math.min(0.35, r * 0.3);
  const profile: [number, number][] = [
    [-half, pkg.lead / 2 + 0.04],
    ...arc(-half + end, r - end, end, Math.PI, Math.PI / 2, 8),
    ...arc(half - end, r - end, end, Math.PI / 2, 0, 8),
    [half, pkg.lead / 2 + 0.04],
  ];
  g.add(
    mesh(
      cache.part(`${k}:body`, () => latheX(profile, 48).translate(cx, y, 0)),
      glass ? translucent(pkg.glass!, 0.34) : moulded(0x19191b, 0.42),
      'body',
    ),
  );
  if (glass) {
    // The two silvered slugs sealed in the glass, the die between them.
    const inside = new Kit();
    const gap = Math.max(0.18, pkg.len * 0.05);
    // A DO-7's slugs are short pins, the lead wire running on through the glass to them.
    const reach = half - gap / 2 - end * 0.5;
    const slug = pkg.key === 'do7' ? 1.3 : reach;
    for (const s of [-1, 1]) {
      const geo = cylinderX(r * (pkg.key === 'do7' ? 0.4 : 0.68), slug, 32);
      geo.translate(cx + s * (gap / 2 + slug / 2), y, 0);
      inside.add(nickel(), geo);
      const wire = cylinderX(pkg.lead / 2, half - gap / 2 - slug, 16);
      wire.translate(cx + s * (half + gap / 2 + slug) * 0.5, y, 0);
      inside.add(tin(), wire);
    }
    const die = box(gap * 0.9, r * 0.75, r * 0.75);
    die.translate(cx, y - r * 0.375, 0);
    inside.add(plastic(0x34343a, 0.35), die);
    inside.into(g, cache, `${k}:inside`, 'inside');
  }
  // The cathode band: printed black on glass, painted pale grey on epoxy.
  const bandW = glass ? Math.max(0.45, pkg.len * 0.14) : pkg.len * 0.16;
  const bandAt = half - end - bandW / 2 - (glass ? 0.05 : 0.25);
  g.add(
    mesh(
      cache.part(`${k}:band`, () =>
        profileBand(profile, bandAt - bandW / 2, bandAt + bandW / 2).translate(cx, y, 0),
      ),
      glass ? plastic(0x111113, 0.3) : plastic(0xc9ccd0, 0.4),
      'band',
    ),
  );
  if (text) {
    const lot = lotCode(def.id);
    const lines = glass ? [text] : [text, lot.date];
    const room = bandAt - bandW / 2 + half - end - 0.25;
    const label = wrapPrint(
      `diode:${pkg.key}:${lines.join('|')}`,
      { axis: 'x', r: r + 0.012, len: room, from: -Math.PI * 0.6, span: Math.PI * 0.7 },
      { x: cx - half + end + 0.1 + room / 2, y, z: 0 },
      (ctx, w, h) => {
        ctx.translate(w * 0.06, h * 0.14);
        drawLines(ctx, lines, w * 0.88, h * 0.72, {
          colour: glass ? '#1a1a1c' : '#b4b7bc',
          weight: 600,
        });
      },
    );
    if (label) g.add(label);
  }
  // Leads out of the body's ends, a short straight run, then a bend down into each Hole.
  for (const side of [0, 1]) {
    const x = side * span;
    const dir = side === 0 ? 1 : -1;
    const bodyEnd = cx - dir * (half - 0.3);
    const bend = Math.min(1.1, Math.abs(bodyEnd - x) - 0.35, y * 0.5);
    g.add(
      mesh(
        cache.part(`${k}:leg:${side}`, () =>
          roundLead(
            [
              [x, D, 0],
              [x, y - bend - 0.4, 0],
              [x, y - bend, 0],
              [x + dir * bend * 0.293, y - bend * 0.293, 0],
              [x + dir * bend, y, 0],
              [x + dir * (bend + 0.4), y, 0],
              [bodyEnd, y, 0],
            ],
            pkg.lead / 2,
          ),
        ),
        tinned(),
        side === 0 ? 'anode' : 'cathode',
      ),
    );
  }
  return g;
};

/**
 * Bridge rectifier packages: body width × height × thickness, lead pitch where
 * the leads leave the body and lead size (mm), and the 3.2 × 45° chamfer that
 * marks the + lead.
 * - KBP (Seno KBP301–307): body 14.22–15.24 × 10.6–11.68 × 3.7–3.9, round
 *   leads 0.7–0.9 at 3.6–4.1, formed out to the Holes' 5.08;
 * - GBU (Vishay GBU4A–M): body 21.8–22.3 × 18.3–18.8 × 3.30–3.56, flat leads
 *   1.02–1.27 × 0.51–0.66 at 4.83–5.33, Ø3.8 mounting hole (1.9 R).
 */
const BRIDGES = {
  kbp: { w: 14.7, h: 11.1, d: 3.8, pitch: 3.81, lead: 0.8, base: 3.2, part: 'KBP307' },
  gbu: { w: 22, h: 18.5, d: 3.43, pitch: 5.08, lead: 1.15, base: 2.9, part: 'GBU4J' },
} as const;

/** The moulded + ~ ~ − beside the leads: raised glyphs on the face, centred at (x, y). */
function bridgeGlyph(kit: Kit, glyph: '+' | '~' | '-', x: number, y: number, z: number, s: number) {
  const m = moulded(0x2e2e32, 0.3);
  const bar = (w: number, h: number) => {
    const b = roundedBox(w, 0.12, h, 0.08, 0.03);
    b.rotateX(Math.PI / 2);
    return b;
  };
  if (glyph === '~') {
    const pts: [number, number, number][] = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      pts.push([x + (t - 0.5) * 1.5 * s, y + Math.sin(t * Math.PI * 2) * 0.28 * s, z]);
    }
    kit.add(m, bentLeg(pts, 0.15 * s));
    return;
  }
  kit.add(m, bar(1.4 * s, 0.32 * s).translate(x, y, z));
  if (glyph === '+') kit.add(m, bar(0.32 * s, 1.4 * s).translate(x, y, z));
}

/**
 * Single-in-line bridge rectifier: a KBP (or, `bridge-rectifier-4a`, a GBU
 * with its mounting hole) standing on its four leads (+ ~ ~ −), the + end's
 * top corner chamfered off, the + ~ ~ − moulded beside the leads, the part
 * number and date code printed on the face, and ejector-pin marks.
 */
const bridgeRectifierBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const big = def.id === 'bridge-rectifier-4a';
  const b = big ? BRIDGES.gbu : BRIDGES.kbp;
  const cx = 3 * P;
  const k = `bridge:${big ? 'gbu' : 'kbp'}`;
  const body = new Kit();
  {
    const hw = b.w / 2;
    const c = 3.2;
    const bevel = 0.3;
    const shape = new Shape();
    shape.moveTo(-hw + bevel, bevel);
    shape.lineTo(hw - bevel, bevel);
    shape.lineTo(hw - bevel, b.h - bevel);
    shape.lineTo(-hw + c, b.h - bevel);
    shape.lineTo(-hw + bevel, b.h - c);
    shape.closePath();
    if (big) {
      const hole = new Shape();
      hole.absarc(0, b.h - 7.65, 1.9 + bevel, 0, Math.PI * 2, true);
      shape.holes.push(hole);
    }
    const geo = new ExtrudeGeometry(shape, {
      depth: b.d - 2 * bevel,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 3,
      curveSegments: 48,
    });
    geo.translate(cx, b.base, -b.d / 2 + bevel);
    body.add(moulded(0x1c1c1e, 0.5), geo);
  }
  const front = b.d / 2;
  const glyphs = ['+', '~', '~', '-'] as const;
  for (const [i, glyph] of glyphs.entries())
    bridgeGlyph(
      body,
      glyph,
      cx + (i - 1.5) * b.pitch,
      b.base + (big ? 2.6 : 1.9),
      front,
      big ? 1.2 : 0.95,
    );
  // Ejector-pin marks.
  for (const s of [-1, 1]) {
    const mark = cylinderX(big ? 0.9 : 0.6, 0.03, 32).rotateY(Math.PI / 2);
    mark.translate(cx + s * (b.w / 2 - (big ? 2.6 : 2.2)), b.base + b.h * 0.42, front);
    body.add(moulded(0x111113, 0.32), mark);
  }
  body.into(g, cache, k, 'body');
  const lot = lotCode(def.id);
  const label = packageMarking(
    `${k}:${def.id}`,
    [b.part, `${lot.date} ${lot.lot}`],
    { w: big ? 11 : 8.4, d: big ? 5 : 3.6 },
    { x: cx + (big ? 0 : 0.6), y: b.base + (big ? 6.4 : 6), z: front + 0.012 },
    { facing: 'front', colour: '#a9aaae' },
  );
  if (label) g.add(label);
  for (const i of [0, 1, 2, 3]) {
    const hole = i * 2 * P;
    const exit = cx + (i - 1.5) * b.pitch;
    g.add(
      mesh(
        cache.part(`${k}:lead:${i}`, () => {
          if (big) {
            // Flat leads straight down, each with its wider shoulder under the body.
            const leg = box(b.lead, b.base - 1.6 - D, 0.58).translate(hole, D, 0);
            const shoulder = box(1.9, 2.1, 0.58).translate(hole, b.base - 1.8, 0);
            return mergeGeometries([leg, shoulder]);
          }
          // Round leads formed out from the 3.81 pitch to the Holes' 5.08.
          return roundLead(
            [
              [hole, D, 0],
              [hole, 0.6, 0],
              [hole, 1, 0],
              [exit, b.base - 1, 0],
              [exit, b.base - 0.6, 0],
              [exit, b.base + 0.4, 0],
            ],
            b.lead / 2,
          );
        }),
        tinned(),
      ),
    );
  }
  return g;
};

/**
 * TO-92 transistor, regulator or melody chip (`TO92` in the parts kit): the
 * D-shaped body with its flat face toward +z (the viewer, row a side), legs
 * left to right looking at the flat face. The outer legs leave the body at
 * its 1.27 mm pitch and are formed out to the Holes' 2.54 mm, as bought
 * taped and pre-formed. The flat face carries the part number and a date
 * and lot code of its own.
 */
const to92Builder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const cx = P;
  const base = 5;
  const kit = new Kit();
  to92Body(kit, { x: cx, y: base });
  kit.into(g, cache, 'to92', 'body');
  for (const i of [0, 1, 2]) {
    const hole = i * P;
    const exit = cx + (i - 1) * TO92.pitch;
    g.add(
      mesh(
        cache.part(`to92:leg:formed:${i}`, () =>
          roundLead(
            [
              [hole, D, 0],
              [hole, base - 3.6, 0],
              [hole, base - 3.2, 0],
              [exit, base - 2, 0],
              [exit, base - 1.6, 0],
              [exit, base + 0.3, 0],
            ],
            TO92.lead / 2,
          ).scale(1, 1, TO92.leadThick / TO92.lead),
        ),
        tinned(),
        ['emitter', 'base', 'collector'][i],
      ),
    );
  }
  const text = def.geometry.params?.label;
  if (typeof text === 'string') {
    const lot = lotCode(def.id);
    const label = packageMarking(
      `to92:${def.id}`,
      [text, lot.date, lot.lot],
      { w: 3.4, d: 2.9 },
      { x: cx, y: base + TO92.h * 0.6, z: TO92.flat + 0.012 },
      { facing: 'front', colour: '#a4a5a9' },
    );
    if (label) g.add(label);
  }
  return g;
};

/**
 * One DIP leg as a single mesh, from the parts kit's stamped lead: the narrow
 * pin into the Hole, the tapered shoulder the package seats on and the bend
 * into the body's side; or, under an overhanging body (`under`), a straight
 * pin `pin` wide up into its underside.
 */
function dipLeg(
  x: number,
  z: number,
  edge: number,
  exitY: number,
  under?: { readonly y: number; readonly pin: number },
): BufferGeometry {
  return dipLeadGeometry({
    x,
    z,
    edge,
    exitY,
    below: -D,
    ...(under && { under: under.y, pin: under.pin, shoulder: under.pin, seat: 0 }),
  });
}

/** Optocouplers moulded in white epoxy (the 4N25 is black, the 4N35 white). */
const WHITE_DIPS = new Set(['PC817', 'LTV817', 'TLP521', '4N35']);

/**
 * The full type number each part carries on its top, package suffix and all
 * (PDIP "P"/"N", CMOS "BE"). Parts not listed take the family's usual suffix.
 */
const DIP_PART_MARK: Readonly<Record<string, string>> = {
  '741': 'UA741CP',
  NE555: 'NE555P',
  NE556: 'NE556N',
  LM386: 'LM386N-1',
  L293D: 'L293DNE',
  SN754410: 'SN754410NE',
  ULN2003: 'ULN2003AN',
  ULN2803: 'ULN2803A',
  CA3140: 'CA3140EZ',
  ICM7555: 'ICM7555IPAZ',
  ICM7556: 'ICM7556IPDZ',
  TLC555: 'TLC555CP',
  LMC555: 'LMC555CN',
  OP07: 'OP07CP',
  TL071: 'TL071CP',
  TL072: 'TL072CP',
  TL074: 'TL074CN',
  PC817: 'PC817C',
  LTV817: 'LTV-817C',
  TLP521: 'P521GB',
  MCP6002: 'MCP6002',
};

/**
 * The laser marking of a DIP: the part number, then its date and lot code
 * (seeded by the part number, so each part has its own), laid out the way
 * that family's real parts are: 74xx and CD40xx a lot-and-date line, the
 * MCP6002 its temperature/package line, optocouplers a short date code.
 */
function dipMarking(label: string, pins: number): string[] {
  const { date, lot } = lotCode(label);
  const part =
    DIP_PART_MARK[label] ??
    (/^CD40/.test(label)
      ? `${label}BE`
      : /^74/.test(label)
        ? `${label}N`
        : pins <= 6
          ? label
          : pins === 8
            ? `${label}P`
            : `${label}N`);
  if (label === 'MCP6002') return [part, 'I/P', `${date}${lot}`];
  if (pins <= 6) return [part, `${date}${lot}`];
  if (/^(74|CD40)/.test(label)) return [part, `${lot}${date}`];
  return [part, `${date} ${lot}`];
}

/** What the legs of a DIP-style body need: its side, lead exit, and any overhang. */
interface DipFrame {
  readonly width: number;
  readonly exitY: number;
  readonly under?: { readonly y: number; readonly pin: number };
}

/**
 * A moulded DIP chip to JEDEC MS-001 (optocouplers to their PC817 / 4N35
 * drawings): drafted body with its parting line and pin-1 notch, the pin-1
 * dimple and an ejector-pin mark, and the part's own laser marking.
 */
function dipChip(
  g: Group,
  cache: GeometryCache,
  pins: number,
  label: string,
  cx: number,
  cz: number,
): DipFrame {
  const opto = pins <= 6;
  const white = WHITE_DIPS.has(label);
  const len = dipLength(pins);
  // PC817/4N35 drawings: 6.5 wide, 3.5 tall, 0.5 clear of the seating plane.
  const width = opto ? 6.5 : DIP_MS001.width;
  const h = opto ? 3.5 : DIP_MS001.height;
  const base = DIP_MS001.seat + (opto ? 0.5 : DIP_MS001.standoff);
  const parting = h * 0.38;
  const notch = opto ? 0 : pins === 8 ? 0.65 : 0.75;
  const k = `dip:chip:${pins}`;
  g.add(
    mesh(
      cache.part(`${k}:body`, () => {
        const geo = dipBody({ len, w: width, h, parting, notch });
        geo.translate(cx, base, cz);
        return geo;
      }),
      moulded(white ? 0xebe9e1 : 0x1c1c1e, white ? 0.5 : 0.6),
      'body',
    ),
  );
  // The polished pin-1 dimple by pin 1 and a matt ejector-pin mark at the far corner.
  const top = base + h;
  const marks = new Kit();
  const inset = opto ? 0.75 : 1.25;
  marks.add(
    moulded(white ? 0xc9c6bc : 0x0b0b0c, 0.4),
    cylinderY(opto ? 0.35 : pins === 8 ? 0.45 : 0.6, 0.012, 32),
    { x: cx - len / 2 + inset, y: top, z: cz + width / 2 - inset },
  );
  if (!opto)
    marks.add(moulded(0x252528, 0.78), cylinderY(pins === 8 ? 0.6 : 0.75, 0.008, 32), {
      x: cx + len / 2 - (pins === 8 ? 1.15 : 1.5),
      y: top,
      z: cz - width / 2 + 1.35,
    });
  marks.into(g, cache, `${k}:marks:${white}`, 'pin1');
  if (label) {
    const lines = dipMarking(label, pins);
    const mark = packageMarking(
      `dip:${label}`,
      lines,
      opto
        ? { w: len - 0.6, d: width - 3.4 }
        : { w: Math.min(len - (pins === 8 ? 4.2 : 5.2), 11), d: lines.length > 2 ? 3.9 : 3.3 },
      { x: cx + (opto ? 0 : 0.25), y: top + 0.004, z: cz },
      white ? { colour: '#36363a' } : {},
    );
    if (mark) g.add(mark);
  }
  return { width, exitY: base + parting };
}

/**
 * A slide DIP switch to the CTS 206-series drawing (mm): body (N + 0.86) ×
 * 2.54 long, 9.78 wide, 7.60 tall on 0.38 stand-offs; a 1.52 × 4.06 slot per
 * switch with a 1.27-wide actuator standing 0.89 proud and travelling 2.03,
 * towards the moulded ON legend and the numbers when on (`on1`…`onN`);
 * 0.48 mm pins straight down out of the base.
 */
function dipSwitch(
  g: Group,
  cache: GeometryCache,
  settings: Settings,
  n: number,
  cx: number,
  cz: number,
): DipFrame {
  const len = (n + 0.86) * P;
  const width = 9.78;
  const base = 0.38;
  const top = 7.6;
  const slot = { w: 1.52, d: 4.06 };
  const zs = cz - 0.25;
  const travel = 2.03;
  const k = `dip:switch:${n}`;
  const blue = moulded(0x2456c2, 0.42);
  const body = new Kit();
  body.add(blue, roundedBox(len, top - base, width, 0.3, 0.18), { x: cx, y: base, z: cz });
  // Stand-off feet moulded under each corner.
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      body.add(blue, box(1.1, base + 0.05, 1.1), {
        x: cx + sx * (len / 2 - 0.75),
        z: cz + sz * (width / 2 - 0.75),
      });
  body.into(g, cache, `${k}:body`, 'body');
  const slots = new Kit();
  const sliders = new Kit();
  for (let i = 0; i < n; i++) {
    const x = i * P;
    slots.add(cavity(), box(slot.w, 0.02, slot.d), { x, y: top - 0.012, z: zs });
    const on = settings[`on${i + 1}`] === true;
    sliders.add(plastic(0xf1f1ec, 0.42), roundedBox(1.27, 1.2, travel - 0.02, 0.12, 0.08), {
      x,
      y: top + 0.89 - 1.2,
      z: zs + (on ? -travel / 2 : travel / 2),
    });
  }
  slots.into(g, cache, `${k}:slots`, 'slots');
  sliders.into(g, cache, `${k}:sliders:${JSON.stringify(settings)}`, 'sliders');
  // The moulded-in legend: O/N by the first slot, a number over each slot,
  // and the type and date code along the front.
  const { date } = lotCode(`dipsw:${n}`);
  const legend = print(
    `dipsw:legend:${n}`,
    { w: len, h: width },
    { x: cx, y: top + 0.004, z: cz },
    (ctx, w, h) => {
      const s = w / len;
      const at = (x: number) => (x - (cx - len / 2)) * s;
      const atZ = (z: number) => (z - (cz - width / 2)) * s;
      ctx.fillStyle = '#f2f4f8';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const family = 'system-ui, "Helvetica Neue", Arial, sans-serif';
      ctx.font = `700 ${1.05 * s}px ${family}`;
      for (let i = 0; i < n; i++)
        ctx.fillText(String(i + 1), at(i * P), atZ(zs - slot.d / 2 - 0.85));
      ctx.font = `700 ${0.95 * s}px ${family}`;
      const ox = at(-P / 2 - 0.55);
      ctx.fillText('O', ox, atZ(zs - 1.25));
      ctx.fillText('N', ox, atZ(zs - 0.2));
      ctx.fillRect(at(-1.75), atZ(zs + slot.d / 2 + 0.55), 0.7 * s, 0.7 * s);
      ctx.textAlign = 'left';
      ctx.font = `600 ${0.8 * s}px ${family}`;
      ctx.fillText(
        `DS-${n}  ${date}`,
        at(-0.8),
        atZ(zs + slot.d / 2 + 0.92),
        Math.max(1, (len - 2) * s),
      );
      void h;
    },
  );
  if (legend) g.add(legend);
  return { width, exitY: base, under: { y: base, pin: 0.48 } };
}

/**
 * A 10-segment LED bar graph to its drawing: 25.40 × 10.16 × 8.0 mm, a black
 * body whose face carries ten 1.78 × 5.08 mm diffused segment windows on the
 * 2.54 mm pitch, each its own light (`light:d1`…), the type and date code
 * printed on the pin-1 side, and 0.5 mm pins straight down out of the base.
 */
function barGraph(g: Group, cache: GeometryCache, label: string, cx: number, cz: number): DipFrame {
  const len = 25.4;
  const width = 10.16;
  const h = 8;
  const k = 'dip:bar';
  g.add(
    mesh(
      cache.part(`${k}:body`, () => {
        const geo = roundedBox(len, h, width, 0.25, 0.15);
        geo.translate(cx, 0, cz);
        return geo;
      }),
      moulded(0x161618, 0.55),
      'body',
    ),
  );
  for (let i = 0; i < 10; i++) {
    const x = i * P;
    g.add(
      mesh(
        cache.part(`${k}:seg:${i}`, () => {
          // Diffused window flush with the face, a hair proud so it reads.
          const geo = roundedBox(1.78, 0.3, 5.08, 0.08, 0.02);
          geo.translate(x, h - 0.29, cz);
          return geo;
        }),
        lightMaterial(0xcdd3c6, 0x2bd94a),
        `light:d${i + 1}`,
      ),
    );
  }
  const { date, lot } = lotCode(label || 'bar');
  const side = printText(
    `dip:bar:side:${label}`,
    [`●  BG-10GW   ${date} ${lot}`],
    { w: len - 3, h: 1.6 },
    { x: cx, y: h * 0.45, z: cz + width / 2 + 0.01 },
    { vertical: true, colour: '#b4b4b8', weight: 500 },
  );
  if (side) g.add(side);
  return { width, exitY: 0, under: { y: 0.1, pin: 0.5 } };
}

/**
 * Dual in-line package straddling the centre gap: pins 1…n/2 along z = 0
 * (x = 0…), the rest back along z = −3P; pin 1 at the notched end.
 */
const dipBuilder: Builder = (cache, settings, def) => {
  const g = new Group();
  const pins = Number(def.geometry.params?.pins ?? 8);
  const perSide = pins / 2;
  const text = def.geometry.params?.label;
  const label = typeof text === 'string' ? text : '';
  const cx = ((perSide - 1) * P) / 2;
  const cz = (-3 * P) / 2;
  const kind = def.id.startsWith('dip-switch')
    ? 'switch'
    : def.id === 'led-bar-graph'
      ? 'bar'
      : 'chip';
  const frame =
    kind === 'switch'
      ? dipSwitch(g, cache, settings, perSide, cx, cz)
      : kind === 'bar'
        ? barGraph(g, cache, label, cx, cz)
        : dipChip(g, cache, pins, label, cx, cz);
  const k = `dip:${kind}:${pins}:${frame.width}`;
  for (let i = 0; i < pins; i++) {
    const near = i < perSide;
    const x = near ? i * P : (pins - 1 - i) * P;
    const z = near ? 0 : -3 * P;
    const edge = cz + ((near ? 1 : -1) * frame.width) / 2;
    g.add(
      mesh(
        cache.part(`${k}:leg:${i}`, () => dipLeg(x, z, edge, frame.exitY, frame.under)),
        tinned(),
        `leg-${i + 1}`,
      ),
    );
  }
  return g;
};

/**
 * A 0.56" single-digit display (the common 5161AS/BS outline): 12.6 wide,
 * 19.0 tall, 8.0 deep; a 14.2 mm (0.56") digit slanted 10°, segments 1.5 mm
 * wide; ten 0.5 mm pins in two rows 15.24 mm apart.
 */
const SEGMENT_DISPLAY = { w: 12.6, d: 19, h: 8, digit: 14.2, stroke: 1.5, slant: 0.176 } as const;

/** Segment bars on the face: [segment, centre x, centre z, length along x, along z] (mm). */
function segmentLayout(): (readonly [string, number, number, number, number])[] {
  const { digit, stroke } = SEGMENT_DISPLAY;
  const gap = 0.3;
  const row = (digit - stroke) / 2;
  const half = 3.1;
  const tall = row - gap;
  const wide = 2 * half - gap;
  return [
    ['a', 0, -row, wide, stroke],
    ['b', half, -row / 2, stroke, tall],
    ['c', half, row / 2, stroke, tall],
    ['d', 0, row, wide, stroke],
    ['e', -half, row / 2, stroke, tall],
    ['f', -half, -row / 2, stroke, tall],
    ['g', 0, 0, wide, stroke],
  ];
}

/** A segment's outline: a bar with pointed ends, slanted as real digits are. */
function segmentShape(x: number, z: number, w: number, d: number): [number, number][] {
  const slant = (px: number, pz: number): [number, number] => [px - pz * SEGMENT_DISPLAY.slant, pz];
  const pts: [number, number][] =
    w > d
      ? [
          [x - w / 2, z],
          [x - w / 2 + d / 2, z - d / 2],
          [x + w / 2 - d / 2, z - d / 2],
          [x + w / 2, z],
          [x + w / 2 - d / 2, z + d / 2],
          [x - w / 2 + d / 2, z + d / 2],
        ]
      : [
          [x, z - d / 2],
          [x + w / 2, z - d / 2 + w / 2],
          [x + w / 2, z + d / 2 - w / 2],
          [x, z + d / 2],
          [x - w / 2, z + d / 2 - w / 2],
          [x - w / 2, z - d / 2 + w / 2],
        ];
  return pts.map(([px, pz]) => slant(px, pz));
}

/**
 * Single-digit 0.56" 7-segment display (`SEGMENT_DISPLAY`): a grey reflector
 * housing with a matte black face, each segment's light pipe a diffuser window
 * set into the face (a mesh named `light:<segment>` with its own material),
 * the decimal point, the part number and date code printed on its lower side, and
 * two rows of five pins (6 pitches apart).
 */
const sevenSegmentBuilder: Builder = (cache, _settings, def) => {
  const g = new Group();
  const { w, d, h } = SEGMENT_DISPLAY;
  const cx = 2 * P;
  const cz = -3 * P;
  const base = 2;
  const top = base + h;
  const green = def.geometry.params?.colour === 'green';
  const anode = def.geometry.params?.common === 'anode';
  const lit = green ? 0x2bd94a : 0xff2200;
  const off = green ? 0x3c5a40 : 0x6a2c2a;
  const body = new Kit();
  // The housing (reflector walls), its black face and the epoxy fill showing underneath.
  body.add(moulded(0x3a3a3d, 0.6), roundedBox(w, h - 0.35, d, 0.25, 0.08), {
    x: cx,
    y: base,
    z: cz,
  });
  body.add(moulded(0x141416, 0.78), roundedBox(w, 0.35, d, 0.25, 0.1), {
    x: cx,
    y: top - 0.35,
    z: cz,
  });
  body.add(plastic(0xe6e2d6, 0.5), box(w - 1.4, 0.05, d - 1.4), { x: cx, y: base - 0.03, z: cz });
  // Moulding marks: the two stand-off pads under the housing.
  for (const s of [-1, 1])
    body.add(moulded(0x2e2e31, 0.55), roundedBox(1.6, 0.4, 1.6, 0.3, 0.1), {
      x: cx + s * (w / 2 - 1.4),
      y: base - 0.38,
      z: cz,
    });
  body.into(g, cache, '7seg:body', 'body');
  const dx = cx - 0.7;
  for (const [segment, x, z, sw, sd] of segmentLayout()) {
    g.add(
      mesh(
        cache.part(`7seg:056:segment:${segment}`, () => {
          const geo = prism(segmentShape(x, z, sw, sd), 0.4);
          geo.translate(dx, top - 0.39, cz);
          return geo;
        }),
        lightMaterial(off, lit),
        `light:${segment}`,
      ),
    );
  }
  g.add(
    mesh(
      cache.part('7seg:056:segment:dp', () => {
        const row = (SEGMENT_DISPLAY.digit - SEGMENT_DISPLAY.stroke) / 2;
        const geo = cylinderY(0.8, 0.4, 32);
        geo.translate(dx + 4.85 - row * SEGMENT_DISPLAY.slant, top - 0.39, cz + row);
        return geo;
      }),
      lightMaterial(off, lit),
      'light:dp',
    ),
  );
  const lot = lotCode(def.id);
  const part = `5161${anode ? 'B' : 'A'}${green ? 'G' : 'S'}`;
  const label = packageMarking(
    `7seg:${def.id}`,
    [`${part}  ${lot.date}`],
    { w: 9, d: 1.3 },
    { x: cx, y: base + h * 0.5, z: cz + d / 2 + 0.012 },
    { facing: 'front', colour: '#d6d6d8' },
  );
  if (label) g.add(label);
  for (const row of [0, 1]) {
    for (let i = 0; i < 5; i++) {
      const x = i * P;
      const z = row === 0 ? 0 : -6 * P;
      g.add(
        mesh(
          cache.part(`7seg:pin:${x}:${z}`, () =>
            roundLead(
              [
                [x, D, z],
                [x, base / 2, z],
                [x, base + 0.3, z],
              ],
              0.25,
            ),
          ),
          tinned(),
        ),
      );
    }
  }
  return g;
};

/**
 * RGB LED: a 5 mm diffused lens (5.85 mm flange, resin meniscus under it) on
 * four leads (R, common, G, B) that leave the resin at 1.27 mm and are formed
 * out to the Holes' 2.54 mm (RND 135-00191 drawing); the common lead is the
 * longest and bows a little. Inside, faintly, the lead frame with its three dies.
 */
const rgbLedBuilder: Builder = (cache) => {
  const g = new Group();
  const cx = 1.5 * P;
  const base = 5;
  const r = 2.5;
  const fr = 5.85 / 2;
  const flangeH = 1;
  const cyl = 8.6 - flangeH - r;
  const lens = lightMaterial(0xeeeef2, 0x000000, { translucent: true });
  g.add(
    mesh(
      cache.part('rgb:flange', () => {
        const angle = Math.acos((fr - 0.35) / fr);
        const shape = new Shape();
        shape.absarc(0, 0, fr - 0.08, angle, 2 * Math.PI - angle, false);
        shape.closePath();
        const geo = new ExtrudeGeometry(shape, {
          depth: flangeH - 0.16,
          bevelEnabled: true,
          bevelThickness: 0.08,
          bevelSize: 0.08,
          bevelSegments: 3,
          curveSegments: 64,
        });
        geo.rotateX(-Math.PI / 2);
        geo.translate(cx, base + 0.08, 0);
        return geo;
      }),
      lens,
      'flange',
    ),
  );
  g.add(
    mesh(
      cache.part('rgb:resin', () => {
        const geo = latheY(
          [
            [0, -0.6],
            [1.4, -0.6],
            [1.75, -0.3],
            [1.95, 0.02],
            [0, 0.02],
          ],
          40,
        );
        geo.scale(1, 1, 0.5);
        geo.translate(cx, base, 0);
        return geo;
      }),
      lens,
      'resin',
    ),
  );
  g.add(
    mesh(
      cache.part('rgb:body', () => {
        const geo = latheY(
          [
            [0, 0],
            [r * 0.97, 0],
            [r, 0.08],
            [r, cyl],
          ],
          64,
        );
        geo.translate(cx, base + flangeH, 0);
        return geo;
      }),
      lens,
      'body',
    ),
  );
  g.add(
    mesh(
      cache.part('rgb:dome', () => {
        const geo = new SphereGeometry(r, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2);
        geo.translate(cx, base + flangeH + cyl, 0);
        return geo;
      }),
      lens,
      'light:rgb',
    ),
  );
  // The lead frame: four posts, the common one carrying the cup with three dies.
  const inside = new Kit();
  const frameTop = base + flangeH + 2.4;
  for (const i of [0, 1, 2, 3]) {
    const x = cx + (i - 1.5) * 1.27;
    const tall = i === 1 ? frameTop - base + 0.3 : frameTop - base - 0.5;
    inside.add(nickel(), box(0.5, tall, 0.4).translate(x, base - 0.3, 0));
  }
  const cup = latheY(
    [
      [0, 0],
      [0.5, 0],
      [0.8, 0.45],
      [0.72, 0.45],
      [0.42, 0.08],
      [0, 0.08],
    ],
    32,
  );
  inside.add(nickel(), cup.translate(cx - 0.3, frameTop, 0));
  for (const [i, hex] of [0x7a2a24, 0x2a6a34, 0x2a3a7a].entries())
    inside.add(
      plastic(hex, 0.4),
      box(0.22, 0.12, 0.22).translate(cx - 0.6 + i * 0.3, frameTop + 0.08, 0),
    );
  inside.into(g, cache, 'rgb:frame', 'lead-frame');
  for (const i of [0, 1, 2, 3]) {
    const hole = i * P;
    const exit = cx + (i - 1.5) * 1.27;
    const common = i === 1;
    const pts: [number, number, number][] = [
      [hole, D, 0],
      [hole, 0.8, 0],
      [hole, 1.2, 0],
      [exit, 2.6, 0],
      [exit, 3, 0],
    ];
    if (common) pts.push([exit - 0.3, 3.7, 0], [exit, 4.4, 0]);
    pts.push([exit, base + 0.2, 0]);
    g.add(
      mesh(
        cache.part(`rgb:leg:formed:${i}`, () => roundLead(pts, 0.25)),
        tinned(),
        ['red', 'common', 'green', 'blue'][i],
      ),
    );
  }
  return g;
};

export const COMPONENT_BUILDERS: Readonly<Record<string, Builder>> = {
  axialResistor: resistorBuilder,
  led: ledBuilder,
  capacitor: capacitorBuilder,
  potentiometer: potentiometerBuilder,
  toggleSwitch: toggleBuilder,
  pushButton: pushButtonBuilder,
  battery: batteryBuilder,
  dcSupply: dcSupplyBuilder,
  ground: groundBuilder,
  axialDiode: axialDiodeBuilder,
  bridgeRectifier: bridgeRectifierBuilder,
  to92: to92Builder,
  dip: dipBuilder,
  // The Nano-style board keeps its recipe name; every board shares one builder (#180).
  microcontroller: boardBuilder,
  board: boardBuilder,
  sevenSegment: sevenSegmentBuilder,
  rgbLed: rgbLedBuilder,
  ...LOGIC_SENSOR_BUILDERS,
  ...BUS_DEVICE_BUILDERS,
  ...SCREEN_BUILDERS,
  ...LIGHT_SENSOR_BUILDERS,
  ...ENVIRONMENT_SENSOR_BUILDERS,
  ...SD_CARD_BUILDERS,
  // #279 microcontroller boards
  ...MORE_BOARD_BUILDERS,
  ...ACTUATOR_BUILDERS,
  ...EXTRA_BUILDERS,
  ...AUDIO_BUILDERS,
  ...ROBOT_BUILDERS,
  ...INTERFACE_MODULE_BUILDERS,
  ...MOTOR_BUILDERS,
  ...HOUSEHOLD_BUILDERS,
  ...HOUSEHOLD_POWER_BUILDERS,
  ...IR_LIGHT_SENSOR_BUILDERS,
  ...CLOCK_GPS_RFID_BUILDERS,
  ...IR_BUILDERS,
  ...INPUT_PART_BUILDERS,
  ...FORCE_SENSOR_BUILDERS,
  ...SHIFT_MUX_BUILDERS,
  ...EXPANDER_BUILDERS,
  ...MOTION_SENSOR_BUILDERS,
  ...COMMS_MODULE_BUILDERS,
  ...TEMPERATURE_SENSOR_BUILDERS,
  // #284 displays and meters
  ...DISPLAY_METER_BUILDERS,
  // #285 433 MHz, Bluetooth and LoRa modules
  ...WIRELESS_MODULE_BUILDERS,
  // #282 light, motion and distance sensors.
  ...PRECISION_SENSOR_BUILDERS,
  // #287 audio modules
  ...AUDIO_MODULE_BUILDERS,
  // #281 body, temperature and air sensors
  ...BODY_AIR_SENSOR_BUILDERS,
  // #283 liquid, weather, sound and other sensors
  ...MORE_SENSOR_BUILDERS,
  // #286 wired and network comms
  ...WIRED_COMMS_BUILDERS,
  ...LOGIC_CHIP_BUILDERS,
  ...LIGHT_POWER_BUILDERS,
  ...PASSIVE_PART_BUILDERS,
  ...POWER_SWITCHING_BUILDERS,
  ...SWITCH_PART_BUILDERS,
  ...ANALOGUE_POWER_BUILDERS,
  ...CONNECTOR_BUILDERS,
  ...DRIVER_BUILDERS,
  ...BIG_ACTUATOR_BUILDERS,
};

/**
 * The cached 3D template for a definition + Settings combination. Instances
 * clone it, sharing geometry and materials.
 */
export function componentTemplate(
  cache: GeometryCache,
  def: ComponentDefinition,
  settings: Settings = {},
  variant: ComponentVariant = {},
): Object3D {
  const full = withDefaults(def, settings);
  const reach = variant.reach === undefined ? '' : `|reach=${Math.round(variant.reach)}`;
  return cache.template(`${def.id}|${settingsKey(full)}${reach}`, () => {
    const build = COMPONENT_BUILDERS[def.geometry.kind];
    if (!build) throw new Error(`No geometry builder for "${def.geometry.kind}"`);
    const object = build(cache, full, def, variant);
    object.name = def.id;
    // Find each Pin's lead, so a Pin moved to another Hole can have its lead bent there.
    tagPinLeads(object, def);
    return object;
  });
}
