import { Group, type Object3D } from 'three/webgpu';
import { PITCH_MM as P, type ComponentDefinition, type Settings } from '../../model';
import type { GeometryCache } from './cache';
import { LEAD_DEPTH } from './helpers';
import {
  dogBone,
  fanTrace,
  headerPost,
  passiveAreas,
  passivePads,
  passives,
  soLead,
  soPackage,
  soPads,
  via,
  type Copper,
  type Passive,
  type SoPackage,
} from './ic-breakouts';
import {
  Kit,
  boardArt,
  headerSpacers,
  modulePcb,
  mountingHole,
  solderJoint,
  type BoardPen,
  type Net,
} from './parts';

/**
 * 3D models for the wide breakout modules of #245, to the ADR-0101 bar
 * (#317): a 74HC4067 16-channel multiplexer board and a TXS0108E-style
 * 8-channel level shifter board. Each is a generic, unbranded board on two
 * header rows 0.7 in apart: solder mask over a glass-fibre core, the chip in
 * its datasheet package (SSOP-24, TSSOP-20) with its laser marking and pin-1
 * dimple on tinned land pads, its decoupling capacitors and resistor with
 * their designators, the copper from every Pin to its lead under the mask
 * with vias, soldered header joints on square posts and the Pin names in
 * silkscreen. The 74HC595, 74HC165 and CD4051 are DIP chips and use the DIP
 * model.
 */

type Builder = (cache: GeometryCache, settings: Settings, def: ComponentDefinition) => Object3D;

const D = -LEAD_DEPTH;
/** Height of the black header strips under each board. */
const HEADER = 2.5;
const PCB = 1.6;
const TOP = HEADER + PCB;

/** A Pin's pad by its id: model (x, z). */
type PadOf = (id: string) => readonly [number, number];

interface Style {
  readonly key: string;
  /** Solder mask colour. */
  readonly colour: number;
  /** Board size (mm): `w` along the rows, `d` across them. */
  readonly w: number;
  readonly d: number;
  /** The chip, from its datasheet's outline drawing, and its laser marking. */
  readonly chip: SoPackage;
  readonly code: string;
  /** The chip's lead (1-based) each Pin's copper runs to. */
  readonly leads: Readonly<Record<string, number>>;
  /**
   * Pins routed to their lead on the top layer; the rest drop through a via
   * beside the pad (a dog-bone) and come up through one beside the lead.
   */
  readonly top: readonly string[];
  /** Leads whose copper the style draws itself (no dog-bone). */
  readonly own?: readonly number[];
  /** Its passives, from the chip's centre (cx, cz). */
  readonly parts: (cx: number, cz: number) => readonly Passive[];
  /** Extra copper: the passives to the chip, Pins and ground vias. */
  readonly copper: (
    copper: Copper,
    cx: number,
    cz: number,
    lead: (pin: number) => Net[number],
  ) => void;
  /** Mounting holes (model x, z from the chip's centre). */
  readonly holes: readonly (readonly [number, number])[];
  /** The rest of the silkscreen. */
  readonly silk: (pen: BoardPen, cx: number, cz: number) => void;
}

/** CD74HC4067 pinout: channel inputs I0–I7 on leads 9 down to 2, I8–I15 on 23 down to 16. */
const MUX_LEADS: Readonly<Record<string, number>> = {
  sig: 1,
  s0: 10,
  s1: 11,
  gnd: 12,
  s3: 13,
  s2: 14,
  en: 15,
  vcc: 24,
  ...Object.fromEntries(
    Array.from({ length: 16 }, (_, i) => [`c${i}`, i < 8 ? 9 - i : 31 - i] as const),
  ),
};

/** TXS0108E (TSSOP-20) pinout. */
const TXS_LEADS: Readonly<Record<string, number>> = {
  a1: 1,
  va: 2,
  ...Object.fromEntries([2, 3, 4, 5, 6, 7, 8].map((n) => [`a${n}`, n + 1] as const)),
  oe: 10,
  gnd: 11,
  ...Object.fromEntries([2, 3, 4, 5, 6, 7, 8].map((n) => [`b${n}`, 20 - n] as const)),
  vb: 19,
  b1: 20,
};

const STYLES: Readonly<Record<string, Style>> = {
  // A red 40.9 × 20.6 mm board: the CD74HC4067 in SSOP-24 (TI "DB": 8.2 ×
  // 5.3 mm body, 7.8 mm across the leads, 0.65 mm pitch), a 100 nF
  // decoupling capacitor and the EN pull-down, two M3 holes by the control row.
  muxBreakout: {
    key: 'mux4067',
    colour: 0xb3261e,
    w: 40.9,
    d: 20.6,
    chip: { w: 8.2, d: 5.3, h: 1.75, n: 12, pitch: 0.65, lead: 1.25, leadWidth: 0.3 },
    code: 'HC4067',
    leads: MUX_LEADS,
    top: ['en'],
    own: [15],
    parts: (cx, cz) => [
      {
        x: cx - 6.4,
        z: cz - 2,
        size: '0603',
        kind: 'c',
        turned: true,
        ref: 'C1',
        refAt: [-1.5, 0],
      },
      { x: cx + 5.4, z: cz - 2, size: '0603', kind: 'r', turned: true, ref: 'R1', refAt: [1.5, 0] },
    ],
    copper(copper, cx, cz, lead) {
      // C1 from VCC (lead 24) to a ground via; R1 pulls EN (lead 15) to ground.
      copper.nets.push([[cx - 6.4, cz - 2.6], lead(24)]);
      dogBone(copper, [cx - 6.4, cz - 1.4], 1.1);
      copper.nets.push(
        [
          [cx + 5.4, cz - 2.6],
          [cx + 5.4, cz - 6.1],
        ],
        [
          [cx + 5.4, cz - 6.1],
          [cx + 3.81, cz - 7.7],
        ],
      );
      dogBone(copper, [cx + 5.4, cz - 1.4], 1.1);
    },
    holes: [
      [-17.1, -7.7],
      [17.1, -7.7],
    ],
    silk(pen, cx, cz) {
      pen.text('74HC4067', cx - 12.4, cz + 0.1, 1.25);
      pen.text('16CH ANALOG MUX', cx - 12.4, cz + 1.9, 0.6);
      pen.text('VCC 2V–6V', cx + 12.4, cz + 0.1, 0.8);
      pen.text('S0–S3: ADDRESS', cx + 12.4, cz + 1.6, 0.6);
    },
  },
  // A blue 26 × 20.6 mm board: the TXS0108E in TSSOP-20 (TI "PW": 6.5 × 4.4 mm
  // body, 6.4 mm across the leads, 0.65 mm pitch) and a 100 nF capacitor on
  // each supply.
  txs0108Module: {
    key: 'txs0108',
    colour: 0x163c93,
    w: 26,
    d: 20.6,
    chip: { w: 6.5, d: 4.4, h: 1.0, n: 10, pitch: 0.65, lead: 1.0, leadWidth: 0.25 },
    code: 'YF08E',
    leads: TXS_LEADS,
    parts: (cx, cz) => [
      { x: cx - 6, z: cz + 1.3, size: '0603', kind: 'c', ref: 'C1', refAt: [-2.2, 0] },
      { x: cx - 6, z: cz - 1.3, size: '0603', kind: 'c', ref: 'C2', refAt: [-2.2, 0] },
    ],
    top: [
      'a1',
      'a2',
      'a3',
      'a4',
      'a5',
      'a6',
      'a7',
      'a8',
      'oe',
      'b1',
      'b2',
      'b3',
      'b4',
      'b5',
      'b6',
      'b7',
      'b8',
      'gnd',
    ],
    own: [2, 19],
    copper(copper, cx, cz, lead) {
      // C1 on VCCA (lead 2), C2 on VCCB (lead 19), running in under the body;
      // their other ends join at a ground via.
      for (const [n, s] of [
        [2, 1],
        [19, -1],
      ] as const) {
        const [lx, lz] = lead(n);
        copper.nets.push(
          [
            [lx, lz],
            [lx, cz + s * 1.9],
          ],
          [
            [lx, cz + s * 1.9],
            [cx - 5.4, cz + s * 1.3],
          ],
        );
      }
      copper.nets.push([
        [cx - 6.6, cz + 1.3],
        [cx - 6.6, cz - 1.3],
      ]);
      dogBone(copper, [cx - 6.6, cz], -1.2);
    },
    holes: [],
    silk(pen, cx, cz) {
      pen.text('TXS0108E', cx + 8.3, cz - 0.6, 1);
      pen.text('8CH LEVEL', cx + 8.3, cz + 0.9, 0.6);
    },
  },
};

/**
 * A wide breakout: two rows of header Pins with their names, the chip
 * between them on its pads, its passives and the copper joining them.
 */
const wideBreakoutBuilder: Builder = (cache, _settings, def) => {
  const style = STYLES[def.geometry.kind] ?? STYLES.txs0108Module!;
  const g = new Group();
  const far = Math.min(...def.pins.map((p) => p.offset.z)) * P;
  const cx = (Math.max(...def.pins.map((p) => p.offset.x)) * P) / 2;
  const cz = far / 2;
  const spots = def.pins.map((pin) => [pin.offset.x * P, pin.offset.z * P] as const);
  const padOf = new Map(def.pins.map((pin) => [pin.id, [pin.offset.x * P, pin.offset.z * P]]));
  const pad: PadOf = (id) => (padOf.get(id) as [number, number] | undefined) ?? [cx, cz];
  const chipAt = { x: cx, y: TOP, z: cz };
  const lead = (pin: number) => soLead(style.chip, chipAt, pin);
  const parts = style.parts(cx, cz);

  const board = new Kit();
  modulePcb(
    board,
    { w: style.w, d: style.d, h: PCB, r: 0.8, colour: style.colour },
    {
      x: cx,
      y: HEADER,
      z: cz,
    },
  );
  for (const [x, z] of spots) solderJoint(board, x, z, TOP, 0.9);
  for (const [hx, hz] of style.holes) mountingHole(board, cx + hx, cz + hz, TOP, 1.6);
  const markings: Object3D[] = [];
  soPackage(board, markings, `${style.key}:${def.id}`, style.chip, chipAt, style.code);
  passives(board, parts, TOP);
  board.into(g, cache, `${style.key}:board`, 'body');
  for (const m of markings) g.add(m);

  const header = new Kit();
  headerSpacers(header, spots, HEADER);
  header.into(g, cache, `${style.key}:header`, 'header');

  // Copper: Pins on the top layer fan in to their leads, each turning a
  // little further out than the one inside it so none cross; the rest drop
  // through a via beside the pad and come up through one beside the lead.
  const copper: Copper = { nets: [], vias: [] };
  const top = new Set(style.top);
  const own = new Set(style.own ?? []);
  const routed = def.pins
    .filter((pin) => top.has(pin.id) && style.leads[pin.id] !== undefined)
    .map((pin) => ({ pad: pad(pin.id), lead: lead(style.leads[pin.id]!) }))
    .sort((a, b) => Math.abs(a.pad[0] - a.lead[0]) - Math.abs(b.pad[0] - b.lead[0]));
  const rank = new Map<string, number>();
  for (const r of routed) {
    const side = `${r.pad[1]}:${Math.sign(r.lead[0] - r.pad[0])}`;
    const k = rank.get(side) ?? 0;
    rank.set(side, k + 1);
    const toward = r.pad[1] < cz ? 1 : -1;
    fanTrace(copper, r.pad, r.lead, r.pad[1] + toward * (2.4 + 0.28 * k));
  }
  for (const pin of def.pins) {
    const n = style.leads[pin.id];
    if (n === undefined || top.has(pin.id)) continue;
    const [, pz] = pad(pin.id);
    dogBone(copper, pad(pin.id), pz < cz ? 2.5 : -2.5);
  }
  for (let n = 1; n <= 2 * style.chip.n; n++) {
    const id = Object.keys(style.leads).find((k) => style.leads[k] === n);
    if (own.has(n) || (id !== undefined && top.has(id))) continue;
    const out = n <= style.chip.n ? 1 : -1;
    dogBone(copper, lead(n), out * (n % 2 ? 0.8 : 1.5));
  }
  style.copper(copper, cx, cz, lead);
  const print = boardArt(
    {
      key: style.key,
      w: style.w,
      d: style.d,
      cx,
      cz,
      y: TOP,
      mask: style.colour,
      nets: copper.nets,
      parts: [
        [cx, cz, style.chip.w + 2 * style.chip.lead, style.chip.d + 0.4],
        ...passiveAreas(parts),
        ...style.holes.map(([hx, hz]) => [cx + hx, cz + hz, 4.6, 4.6] as const),
        // The silkscreen names along both rows.
        [cx, 0, style.w, 6],
        [cx, far, style.w, 6],
      ],
      vias: 8,
      width: 0.22,
    },
    (pen) => {
      for (const [x, z] of copper.vias) via(pen, style.colour, x, z);
      soPads(pen, style.chip, chipAt);
      passivePads(pen, parts);
      for (const pin of def.pins) {
        const [x, z] = pad(pin.id);
        // Names on the inside of each row, towards the chip.
        pen.text(pin.name, x, z + (z < cz ? 1.75 : -1.75), pin.name.length > 3 ? 0.62 : 0.75);
      }
      style.silk(pen, cx, cz);
    },
  );
  if (print) g.add(print);
  for (const pin of def.pins) {
    const [x, z] = pad(pin.id);
    g.add(headerPost(cache, style.key, x, z, D, TOP + 0.9, `leg-${pin.id}`));
  }
  return g;
};

export const SHIFT_MUX_BUILDERS: Readonly<Record<string, Builder>> = {
  muxBreakout: wideBreakoutBuilder,
  txs0108Module: wideBreakoutBuilder,
};
