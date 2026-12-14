import { describe, expect, it } from 'vitest';
import { Box3, Mesh, Vector3, type Object3D } from 'three/webgpu';
import { GeometryCache } from './cache';
import { componentTemplate } from './components';
import { pinLeadMeshes, pinsWithLeads } from './pin-leads';
import {
  PITCH_MM,
  TERMINAL_HEIGHT,
  max485Module,
  mcp2515Can,
  pn532Nfc,
  rdm6300Rfid,
  sim800lGsm,
  tea5767Radio,
  w5500Ethernet,
  type ComponentDefinition,
} from '../../model';

/** The wired and network comms modules' models (#286, ADR-0101). */

const ALL = [
  max485Module,
  mcp2515Can,
  w5500Ethernet,
  sim800lGsm,
  pn532Nfc,
  rdm6300Rfid,
  tea5767Radio,
];
const BENCH = ALL.filter((d) => d.mount === 'bench');

const meshes = (o: Object3D): Mesh[] => {
  const out: Mesh[] = [];
  o.traverse((c) => {
    if (c instanceof Mesh) out.push(c);
  });
  return out;
};

/** The size of the meshes named `name` (the board, without its pins). */
function size(o: Object3D, name: string): Vector3 {
  const box = new Box3();
  o.updateMatrixWorld(true);
  for (const m of meshes(o).filter((x) => x.name === name)) box.expandByObject(m);
  return box.getSize(new Vector3());
}

function triangles(o: Object3D): number {
  let n = 0;
  for (const m of meshes(o)) {
    const g = m.geometry;
    n += (g.index ? g.index.count : g.getAttribute('position').count) / 3;
  }
  return n;
}

describe('wired and network comms module models', () => {
  it.each(ALL.map((d) => [d.id, d] as const))(
    '%s builds with no NaN positions, in a handful of draw calls and within budget',
    (_, def) => {
      const object = componentTemplate(new GeometryCache(), def);
      const list = meshes(object);
      expect(list.length).toBeGreaterThan(0);
      for (const m of list) {
        const pos = m.geometry.getAttribute('position');
        expect(pos.count).toBeGreaterThan(0);
        expect(Array.from(pos.array).every(Number.isFinite)).toBe(true);
      }
      expect(list.length).toBeLessThanOrEqual(def.pins.length + 24);
      expect(triangles(object)).toBeLessThan(60_000);
    },
  );

  it.each(BENCH.map((d) => [d.id, d] as const))(
    '%s stands on the Bench with a header pin up at every Pin, its top where Wires land',
    (_, def) => {
      const object = componentTemplate(new GeometryCache(), def);
      for (const pin of def.pins) {
        const terminal = object.getObjectByName(`terminal:${pin.id}`) as Mesh | undefined;
        expect(terminal, pin.id).toBeDefined();
        terminal!.geometry.computeBoundingBox();
        const b = terminal!.geometry.boundingBox!;
        expect(b.max.y).toBeCloseTo(TERMINAL_HEIGHT, 3);
        expect(b.min.y).toBeGreaterThanOrEqual(0);
        expect((b.min.x + b.max.x) / 2).toBeCloseTo(pin.offset.x * PITCH_MM, 3);
        expect((b.min.z + b.max.z) / 2).toBeCloseTo(pin.offset.z * PITCH_MM, 3);
      }
    },
  );

  it('the TEA5767 has one header pin into every Pin Hole', () => {
    const object = componentTemplate(new GeometryCache(), tea5767Radio);
    expect(tea5767Radio.pins.filter((p) => !pinsWithLeads(object).has(p.id))).toEqual([]);
    for (const pin of tea5767Radio.pins) expect(pinLeadMeshes(object, pin.id)).toHaveLength(1);
  });

  it.each(
    [
      [max485Module, 44, 14],
      [mcp2515Can, 44, 28],
      [w5500Ethernet, 28, 55],
      [sim800lGsm, 25, 23],
      [pn532Nfc, 43, 41],
      [rdm6300Rfid, 38.5, 19],
      [tea5767Radio, 30, 30],
    ].map(([def, w, d]) => [(def as ComponentDefinition).id, def, w, d]) as [
      string,
      ComponentDefinition,
      number,
      number,
    ][],
  )('%s board is its datasheet size, within 0.5 mm', (_, def, w, d) => {
    const board = size(componentTemplate(new GeometryCache(), def), 'pcb');
    expect(Math.abs(board.x - w)).toBeLessThanOrEqual(0.5);
    expect(Math.abs(board.z - d)).toBeLessThanOrEqual(0.5);
  });

  it('every Pin sits on its board', () => {
    for (const def of ALL) {
      const object = componentTemplate(new GeometryCache(), def);
      object.updateMatrixWorld(true);
      const box = new Box3();
      for (const m of meshes(object).filter((x) => x.name === 'pcb')) box.expandByObject(m);
      for (const pin of def.pins) {
        const x = pin.offset.x * PITCH_MM;
        const z = pin.offset.z * PITCH_MM;
        expect(x, `${def.id} ${pin.id}`).toBeGreaterThan(box.min.x);
        expect(x, `${def.id} ${pin.id}`).toBeLessThan(box.max.x);
        expect(z, `${def.id} ${pin.id}`).toBeGreaterThan(box.min.z);
        expect(z, `${def.id} ${pin.id}`).toBeLessThan(box.max.z);
      }
    }
  });

  it("the MCP2515's J1 jumper cap and the PN532's DIP switch follow their Settings", () => {
    const cache = new GeometryCache();
    const fitted = triangles(componentTemplate(cache, mcp2515Can, { terminator: true }));
    const open = triangles(componentTemplate(cache, mcp2515Can, { terminator: false }));
    expect(fitted).toBeGreaterThan(open);
    const i2c = componentTemplate(cache, pn532Nfc, { interface: 'I2C' });
    const spi = componentTemplate(cache, pn532Nfc, { interface: 'SPI' });
    expect(i2c).not.toBe(spi);
  });

  it("the RDM6300's antenna coil lies on the Bench beside its board", () => {
    const object = componentTemplate(new GeometryCache(), rdm6300Rfid);
    const coil = size(object, 'antenna');
    expect(coil.x).toBeGreaterThan(44);
    expect(coil.z).toBeGreaterThan(30);
  });
});
