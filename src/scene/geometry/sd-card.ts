import { Group, type Object3D } from 'three/webgpu';
import { PITCH_MM as P, type ComponentDefinition, type Settings } from '../../model';
import { cavity, goldPlate, moulded, nickel, plastic, tin } from '../materials';
import { Face, assemble, hole, smd, soic, straightHeader } from './breakout-faces';
import type { GeometryCache } from './cache';
import { box } from './helpers';
import { lotCode, roundedBox, sot223Package } from './parts';

/**
 * The microSD card module (#248), rebuilt to the ADR-0101 bar (#317): the
 * common 42 × 24 mm blue adapter board lying flat on a straight six-pin header
 * along its near edge, with its two mounting holes, the SOT-223 3.3 V
 * regulator (1117 type) and its capacitors, the SOIC-14 74LVC125A level
 * shifter and its resistors, and the push-push microSD socket (14 × 15.2 ×
 * 1.85 mm) at the far edge with an unbranded 11 × 15 mm card in it. Copper,
 * vias and silkscreen under and on the mask; no logos or makers' names
 * (ADR-0065).
 */
type Builder = (cache: GeometryCache, settings: Settings, def: ComponentDefinition) => Object3D;

const HEADER = 2.5;
const PCB = 1.6;
const TOP = HEADER + PCB;
/** The board (mm): 24 along the header, 42 deep. */
const W = 24;
const D = 42;
const BLUE = 0x1b4fa8;

/**
 * The push-push socket: a black moulded base under a stamped nickel shell
 * with its embossing, latch spring and side tabs, eight contact tails out of
 * its back, and the card in its mouth at `mouth` (z), its end showing.
 */
function socket(f: Face, cx: number, mouth: number): void {
  const len = 15.2;
  const wide = 14;
  const h = 1.85;
  const z = mouth - len / 2;
  f.kit.add(moulded(0x18181b, 0.55), roundedBox(wide + 0.4, 0.45, len - 0.4, 0.2, 0.05), {
    x: cx,
    z: z - 0.2,
  });
  f.kit.add(nickel(), roundedBox(wide, h - 0.45, len, 0.25, 0.12), { x: cx, y: 0.45, z });
  // The shell's pressed-in panel and the latch spring's slot.
  f.kit.add(nickel(), roundedBox(9.6, 0.06, 9.4, 0.8, 0.02), { x: cx - 0.6, y: h, z: z - 1.4 });
  f.kit.add(cavity(), box(0.5, 0.02, 7), { x: cx + 5.2, y: h + 0.001, z: z - 0.6 });
  f.kit.add(nickel(), roundedBox(1.4, 0.12, 5.8, 0.3, 0.04), {
    x: cx + 5.95,
    y: h - 0.08,
    z: z - 0.6,
  });
  // Side tabs soldered to their pads.
  for (const sx of [-1, 1])
    for (const dz of [-5.4, 4.6]) {
      f.kit.add(nickel(), box(1, 0.9, 2), { x: cx + sx * (wide / 2 + 0.25), z: z + dz });
      f.kit.add(tin(), roundedBox(1.6, 0.22, 2.4, 0.3, 0.1), {
        x: cx + sx * (wide / 2 + 0.4),
        z: z + dz,
      });
    }
  // The contacts' eight tails out of the back, 1.1 mm apart.
  for (let i = 0; i < 8; i++) {
    const x = cx - 3.85 + i * 1.1;
    f.kit.add(goldPlate(), box(0.5, 0.15, 1.6), { x, z: z - len / 2 - 0.6 });
    f.kit.add(tin(), box(0.62, 0.05, 1.3), { x, z: z - len / 2 - 0.75 });
  }
  // The mouth's dark slot above the card.
  f.kit.add(cavity(), box(11.6, 0.9, 0.05), { x: cx, y: 0.5, z: mouth + 0.001 });
  // The card (11 × 15 × 0.76 mm), latched in with 2.6 mm of its end showing, its grip ridge.
  const out = 2.6;
  const card = roundedBox(11, 0.76, 15, 0.5, 0.12);
  f.kit.add(plastic(0x141519, 0.5), card, { x: cx, y: 0.55, z: mouth + out - 7.5 });
  f.kit.add(plastic(0x1d1e23, 0.45), roundedBox(9.6, 0.12, 0.6, 0.25, 0.04), {
    x: cx,
    y: 1.31,
    z: mouth + out - 0.7,
  });
  f.mark(['8GB'], 3, 1.2, cx - 2.6, 1.312, mouth + 1.2, 0, '#e8e8ea');
  f.keep(cx, z - 0.6, wide + 3.4, len + 2.6);
}

export const sdCardModuleBuilder: Builder = (cache, _settings, def) => {
  const n = def.pins.length;
  const cx = ((n - 1) * P) / 2;
  const cz = D / 2 - 2;
  const far = cz + D / 2;
  const g = new Group();
  const front = new Face('sd2');
  const back = new Face('sd2', true);
  straightHeader(g, front, cache, 'sd2', n, HEADER, TOP);
  for (let i = 0; i < n; i++) back.keep(i * P, 0, 1.9, 1.9);

  const names = def.pins.map((p) => p.name);
  names.forEach((name, i) => front.text(name, i * P, 2.6, name.length > 3 ? 0.62 : 0.72));
  front.outline(cx, 0, n * P + 0.3, 2.7);
  for (const sx of [-1, 1]) hole(front, back, cx + sx * 9.2, 6.2, 1.5);

  // The 3.3 V regulator, its tab toward the header, and its two capacitors.
  sot223Package(front.kit, { x: cx, z: 9.8 });
  const reg = lotCode('sd:1117');
  front.mark(['1117-3.3', `${reg.date} ${reg.lot}`], 5.2, 2.2, cx, 1.67, 9.8);
  front.keep(cx, 9.8, 7.2, 7.6).text('U1', cx - 4.6, 11.8, 0.6);
  smd(front, [
    [cx - 8, 11.6, '0805', 'c', true],
    [cx + 8, 11.6, '0805', 'c', true],
  ]);
  front.text('C1', cx - 8, 14, 0.55).text('C2', cx + 8, 14, 0.55);

  // The level shifter, its rows of leads along x, and its resistors.
  soic(front, 14, cx, 18.6, 'LVC125A');
  front.text('U2', cx - 6, 21.8, 0.6);
  smd(front, [
    [cx - 8.8, 16.6, '0603', 'r', true],
    [cx - 6.8, 16.6, '0603', 'r', true],
    [cx + 6.8, 16.6, '0603', 'r', true],
    [cx + 8.8, 16.6, '0603', 'r', true],
    [cx - 8.8, 21, '0603', 'c', true],
    [cx + 8.8, 21, '0603', 'r', true],
  ]);
  front.text('R1 R2', cx - 7.8, 23.2, 0.5).text('R3 R4', cx + 7.8, 23.2, 0.5);

  // The socket at the far edge, the card's way in marked by its outline.
  socket(front, cx, far - 0.2);
  front.outline(cx, far - 7.8, 15.4, 15.6, 0.15);

  // Traces: the header to the regulator and buffer, the buffer to the socket.
  front.net([0, 0], [cx - 2.3, 4.4]);
  front.net([P, 0], [cx + 2.3, 4.4]);
  for (let i = 2; i < n; i++) front.net([i * P, 0], [i * P, 3.8], [cx - 4 + (i - 2) * 2.5, 15.4]);
  for (let i = 0; i < 4; i++)
    front.net([cx - 3.8 + i * 1.27, 21.8], [cx - 3.85 + i * 2.2, far - 16.4]);
  front.net([cx + 3.8, 21.8], [cx + 4.3, far - 16.4]);
  front.net([cx - 8.8, 17.8], [cx - 8.8, 20]);
  front.net([cx + 8.8, 17.8], [cx + 8.8, 20]);
  front.net([cx - 8, 12.8], [cx - 2.3, 13.6]);
  // The back: copper pours' stitching and the board's ground return.
  back.net([0, 0], [-1.6, 6], [-1.6, far - 6], [cx, far - 2]);
  back.text('SD', cx, far - 8, 1.6);

  const board = assemble(
    cache,
    { key: 'sd2:board', w: W, d: D, cx, cz, h: PCB, colour: BLUE, r: 0.8 },
    front,
    back,
  );
  board.position.y = TOP;
  g.add(board);
  return g;
};

export const SD_CARD_BUILDERS: Readonly<Record<string, Builder>> = {
  sdCardModule: sdCardModuleBuilder,
};
