import { Group, type Object3D } from 'three/webgpu';
import { PITCH_MM as P, type ComponentDefinition, type Settings } from '../../model';
import { tin } from '../materials';
import type { GeometryCache } from './cache';
import { LEAD_DEPTH, box } from './helpers';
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
 * Procedural models for the ADS1115 ADC and MCP4725 DAC modules (#245), to
 * the ADR-0101 bar (#317): small generic breakout boards lying flat on a
 * straight header along one edge, the chip in its datasheet package (MSOP-10,
 * SOT-23-6) with its laser marking and pin-1 dimple on tinned land pads, its
 * pull resistors and decoupling capacitors with their designators, the copper
 * from each Pin to its lead under the mask with vias, and the pin names and
 * board title in silkscreen. No logos or makers' names (ADR-0080). The
 * PCF8574, MCP23017 and 24LC256 are bare DIP chips and use the `dip` builder.
 */
type Builder = (cache: GeometryCache, settings: Settings, def: ComponentDefinition) => Object3D;

const HEADER = 2.5;
const PCB = 1.6;
const TOP = HEADER + PCB;

interface Style {
  /** Board size (mm): `w` along the header, `d` toward the viewer. */
  readonly w: number;
  readonly d: number;
  readonly colour: number;
  /** The chip, from its datasheet's outline drawing, its marking and its centre's z. */
  readonly chip: SoPackage;
  readonly code: string;
  readonly chipZ: number;
  /** The chip's lead (1-based) each header Pin's copper runs to, by Pin index. */
  readonly leads: readonly number[];
  /** Its passives (model x, z from the header's centre `cx`). */
  readonly parts: (cx: number) => readonly Passive[];
  /** Pins (by index) routed to their lead on the top layer, and the z each turns at. */
  readonly top: Readonly<Record<number, number>>;
  /** Copper joining the passives (model x, z), and their vias. */
  readonly copper: (copper: Copper, cx: number, lead: (pin: number) => Net[number]) => void;
  /** Mounting holes (model x, z from (cx, 0)) and their radius. */
  readonly holes: readonly (readonly [number, number])[];
  readonly hole: number;
  /** Extra hardware on the board's top. */
  readonly extras?: (kit: Kit, cx: number) => void;
  /** The rest of the silkscreen. */
  readonly silk: (pen: BoardPen, cx: number) => void;
}

const STYLES: Readonly<Record<string, Style>> = {
  // A blue 28 × 17.6 mm board, ten pins, two M2.5 holes: the ADS1115 in
  // MSOP-10 (TI "DGS": 3 × 3 mm body, 4.9 mm across the leads, 0.5 mm pitch),
  // 10 kΩ pull-ups on SCL, SDA and ALRT, a pull-down on ADDR and a 1 µF
  // capacitor on VDD.
  ads1115: {
    w: 28,
    d: 17.6,
    colour: 0x163c93,
    chip: { w: 3, d: 3, h: 0.95, n: 5, pitch: 0.5, lead: 0.95, leadWidth: 0.23 },
    code: 'BOGI',
    chipZ: 8.4,
    // VDD, GND, SCL, SDA, ADDR, ALRT, A0–A3.
    leads: [8, 3, 10, 9, 1, 2, 4, 5, 6, 7],
    parts: (cx) => [
      { x: cx - 6.4, z: 6.2, size: '0603', kind: 'r', ref: 'R1', refAt: [-2.1, 0] },
      { x: cx - 6.4, z: 7.9, size: '0603', kind: 'r', ref: 'R2', refAt: [-2.1, 0] },
      { x: cx - 6.4, z: 9.6, size: '0603', kind: 'r', ref: 'R3', refAt: [-2.1, 0] },
      { x: cx + 6.4, z: 6.4, size: '0603', kind: 'r', ref: 'R4', refAt: [2.1, 0] },
      { x: cx + 6.4, z: 9.2, size: '0603', kind: 'c', ref: 'C1', refAt: [2.1, 0] },
    ],
    // SCL and SDA fan in to leads 10 and 9, AIN3 round to lead 7.
    top: { 2: 4.0, 3: 3.5, 9: 3.9 },
    copper(copper, cx) {
      // R1–R3 hang from a VDD rail; R1 joins SCL, R2 and R3 drop to vias.
      copper.nets.push(
        [
          [cx - 7.2, 6.2],
          [cx - 7.2, 9.6],
        ],
        [
          [cx - 5.6, 6.2],
          [cx - 1, 5],
        ],
      );
      dogBone(copper, [cx - 7.2, 9.6], 1.2);
      dogBone(copper, [cx - 5.6, 7.9], 0.9);
      dogBone(copper, [cx - 5.6, 9.6], 0.9);
      // R4 (ADDR to ground) and C1 (VDD) share a ground strap.
      copper.nets.push([
        [cx + 7.2, 6.4],
        [cx + 7.2, 9.2],
      ]);
      dogBone(copper, [cx + 7.2, 9.2], 1.2);
      dogBone(copper, [cx + 5.6, 6.4], -0.9);
      dogBone(copper, [cx + 5.6, 9.2], 1);
    },
    holes: [
      [-11.5, 13.4],
      [11.5, 13.4],
    ],
    hole: 1.25,
    silk(pen, cx) {
      pen.text('ADS1115', cx, 13.5, 1.35);
      pen.text('16-BIT ADC · I²C', cx, 15, 0.6);
    },
  },
  // A purple 17.8 × 13.4 mm board, six pins: the MCP4725 in SOT-23-6 (2.9 ×
  // 1.6 mm body, 2.8 mm across the leads, 0.95 mm pitch), 4.7 kΩ I²C
  // pull-ups, the A0 pull-down with its jumper, and 100 nF and 10 µF on VDD.
  mcp4725: {
    w: 17.8,
    d: 13.4,
    colour: 0x4a2a7a,
    chip: { w: 2.9, d: 1.6, h: 1.1, n: 3, pitch: 0.95, lead: 0.6, leadWidth: 0.4 },
    code: 'AJ25',
    chipZ: 6.6,
    // VCC, GND, SCL, SDA, A0, OUT.
    leads: [3, 2, 5, 4, 6, 1],
    parts: (cx) => [
      { x: cx - 4.2, z: 5.2, size: '0603', kind: 'r', ref: 'R1', refAt: [-2, 0] },
      { x: cx - 4.2, z: 7.0, size: '0603', kind: 'r', ref: 'R2', refAt: [-2, 0] },
      { x: cx + 4.2, z: 8.6, size: '0603', kind: 'r', ref: 'R3', refAt: [-1.9, 0] },
      { x: cx + 4.2, z: 5.2, size: '0603', kind: 'c', ref: 'C1', refAt: [2, 0] },
      { x: cx - 4.2, z: 8.8, size: '0805', kind: 'c', ref: 'C2', refAt: [-2.1, 0] },
    ],
    // SCL and SDA fan in to leads 5 and 4.
    top: { 2: 3.7, 3: 3.2 },
    copper(copper, cx, lead) {
      // R1, R2 and C2 hang from a VCC rail; R1 joins SCL, R2 drops to a via.
      copper.nets.push(
        [
          [cx - 5, 5.2],
          [cx - 5.1, 8.8],
        ],
        [
          [cx - 3.4, 5.2],
          [2 * P, 3],
        ],
      );
      dogBone(copper, [cx - 3.4, 7], 0.9);
      dogBone(copper, [cx - 3.3, 8.8], 1.1);
      // C1 across VDD (lead 3) to ground; R3 from A0's jumper to ground.
      copper.nets.push(
        [[cx + 3.4, 5.2], lead(3)],
        [
          [cx + 5, 8.6],
          [cx + 5.3, 9.8],
        ],
      );
      dogBone(copper, [cx + 5, 5.2], -0.9);
      dogBone(copper, [cx + 3.4, 8.6], 1);
    },
    holes: [],
    hole: 0,
    extras(kit, cx) {
      // The A0 address jumper's two pads.
      for (const dx of [-0.7, 0.7])
        kit.add(tin(), box(1, 0.04, 1.2), { x: cx + 6 + dx, y: TOP, z: 9.8 });
    },
    silk(pen, cx) {
      pen.text('MCP4725', cx, 9.7, 1);
      pen.text('12-BIT DAC', cx, 10.8, 0.5);
      pen.text('A0', cx + 6, 8.6, 0.55);
      pen.outline(cx + 6, 9.8, 2.9, 1.7, 0.1);
    },
  },
};

/** The ADS1115 or MCP4725 module, by `params.style`. */
export const expanderModuleBuilder: Builder = (cache, _settings, def) => {
  const key = String(def.geometry.params?.style ?? 'ads1115');
  const style = STYLES[key] ?? STYLES.ads1115!;
  const n = def.pins.length;
  const cx = ((n - 1) * P) / 2;
  const cz = style.d / 2 - 2;
  const chipAt = { x: cx, y: TOP, z: style.chipZ };
  const lead = (pin: number) => soLead(style.chip, chipAt, pin);
  const parts = style.parts(cx);
  const g = new Group();

  // One square gold post per Pin, down into its Hole (a lead the Bench can move).
  for (let i = 0; i < n; i++)
    g.add(headerPost(cache, `expander:${key}`, i * P, 0, -LEAD_DEPTH, TOP + 0.9, 'leg'));
  const header = new Kit();
  headerSpacers(
    header,
    Array.from({ length: n }, (_, i) => [i * P, 0] as const),
    HEADER,
  );
  header.into(g, cache, `expander:${key}:header`, 'header');

  const board = new Kit();
  modulePcb(
    board,
    { w: style.w, d: style.d, h: PCB, r: 0.9, colour: style.colour },
    { x: cx, y: HEADER, z: cz },
  );
  for (let i = 0; i < n; i++) solderJoint(board, i * P, 0, TOP);
  for (const [hx, hz] of style.holes) mountingHole(board, cx + hx, hz, TOP, style.hole);
  const markings: Object3D[] = [];
  soPackage(board, markings, `expander:${def.id}`, style.chip, chipAt, style.code);
  passives(board, parts, TOP);
  style.extras?.(board, cx);
  board.into(g, cache, `expander:${key}:board`, 'pcb');
  for (const m of markings) g.add(m);

  // Copper: SCL and SDA (and what else can) fan in to their leads on the
  // top layer; the rest drop through a via below the pad and come up through
  // one beside the lead, staggered so the vias clear each other.
  const copper: Copper = { nets: [], vias: [] };
  style.leads.forEach((l, i) => {
    const turn = style.top[i];
    if (turn !== undefined) fanTrace(copper, [i * P, 0], lead(l), turn);
    else dogBone(copper, [i * P, 0], 2.75);
  });
  const routed = new Set(Object.keys(style.top).map((i) => style.leads[Number(i)]));
  for (let l = 1; l <= 2 * style.chip.n; l++) {
    if (routed.has(l)) continue;
    const out = l <= style.chip.n ? 1 : -1;
    dogBone(copper, lead(l), out * (l % 2 ? 0.8 : 1.5));
  }
  style.copper(copper, cx, lead);
  const print = boardArt(
    {
      key: `expander:${key}`,
      w: style.w,
      d: style.d,
      cx,
      cz,
      y: TOP,
      mask: style.colour,
      nets: copper.nets,
      parts: [
        [cx, style.chipZ, style.chip.w + 2 * style.chip.lead, style.chip.d + 0.4],
        ...passiveAreas(parts),
        ...style.holes.map(
          ([hx, hz]) => [cx + hx, hz, 2 * style.hole + 2, 2 * style.hole + 2] as const,
        ),
        [cx, 0.6, style.w, 4.4],
        [cx, style.d - 4.6, 12, 3.6],
      ],
      vias: Math.round((style.w * style.d) / 60),
      width: 0.2,
    },
    (pen) => {
      for (const [x, z] of copper.vias) via(pen, style.colour, x, z);
      soPads(pen, style.chip, chipAt);
      passivePads(pen, parts);
      def.pins.forEach((pin, i) =>
        pen.text(pin.name, i * P, 2.05, pin.name.length > 3 ? 0.72 : 0.9),
      );
      pen.outline(cx, 0, n * P + 0.25, 2.8);
      style.silk(pen, cx);
    },
  );
  if (print) g.add(print);
  return g;
};

export const EXPANDER_BUILDERS: Readonly<Record<string, Builder>> = {
  expanderModule: expanderModuleBuilder,
};
