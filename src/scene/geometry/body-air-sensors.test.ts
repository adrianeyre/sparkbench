import { describe, expect, it } from 'vitest';
import { Box3, Mesh, type Object3D } from 'three/webgpu';
import { PITCH_MM, bodyAirSensorComponents, definitions } from '../../model';
import {
  BODY_BOARD_SIZES,
  DUST_CASE,
  PMS5003_BOX,
  PT100_PROBE,
  PULSE_DISC,
} from './body-air-sensors';
import { GeometryCache } from './cache';
import { componentTemplate } from './components';
import { pinLeadMeshes, pinsWithLeads } from './pin-leads';

/** The #281 models (ADR-0080, ADR-0101): leads into every Hole, real sizes, few draw calls. */

const meshes = (o: Object3D): Mesh[] => {
  const out: Mesh[] = [];
  o.traverse((c) => {
    if (c instanceof Mesh) out.push(c);
  });
  return out;
};

const boundsOf = (list: readonly Mesh[]): Box3 => {
  const b = new Box3();
  for (const m of list) {
    m.updateWorldMatrix(true, false);
    b.expandByObject(m);
  }
  return b;
};

const build = (id: string) =>
  componentTemplate(new GeometryCache(), definitions.requireComponent(id));

const entries = bodyAirSensorComponents.map((d) => [d.id, d] as const);

/** The definition id for a board style. */
const ID: Readonly<Record<string, string>> = { mhz19: 'mh-z19' };

describe('body, temperature and air sensor models (#281)', () => {
  it.each(entries)('%s has one lead down into the Hole of every Pin', (_, def) => {
    const object = componentTemplate(new GeometryCache(), def);
    expect([...pinsWithLeads(object)].sort()).toEqual(def.pins.map((p) => p.id).sort());
    for (const pin of def.pins) {
      expect(pinLeadMeshes(object, pin.id)).toHaveLength(1);
      const b = boundsOf(pinLeadMeshes(object, pin.id));
      const centre = b.getCenter(b.min.clone());
      expect(centre.x).toBeCloseTo(pin.offset.x * PITCH_MM, 1);
      expect(centre.z).toBeCloseTo(pin.offset.z * PITCH_MM, 1);
    }
  });

  it.each(entries)('%s has no NaN and no empty mesh', (_, def) => {
    for (const m of meshes(componentTemplate(new GeometryCache(), def))) {
      const position = m.geometry.getAttribute('position');
      expect(position.count).toBeGreaterThan(0);
      for (const v of position.array as Float32Array) expect(Number.isFinite(v)).toBe(true);
    }
  });

  it.each(entries)('%s is a handful of draw calls and within its triangle budget', (_, def) => {
    const list = meshes(componentTemplate(new GeometryCache(), def));
    // Merged by material (ADR-0080): leads plus a couple of dozen finishes.
    expect(list.length).toBeLessThanOrEqual(def.pins.length + 24);
    const triangles = list.reduce((n, m) => n + m.geometry.getAttribute('position').count / 3, 0);
    expect(triangles).toBeLessThan(80_000);
  });

  it.each(entries)('%s sits on the Board, nothing below its leads, a sane size', (_, def) => {
    const b = boundsOf(meshes(componentTemplate(new GeometryCache(), def)));
    expect(b.min.y).toBeGreaterThanOrEqual(-3.01);
    expect(b.min.x).toBeLessThanOrEqual(0);
    const size = b.getSize(b.min.clone());
    expect(size.x).toBeLessThan(50);
    // An MQ module stands about 26 mm: the real-size Hanwei mesh cap (#316) on its
    // bakelite base, over the module board and its header leads.
    expect(size.y).toBeLessThan(30);
    expect(size.z).toBeLessThan(110);
  });

  it.each(Object.entries(BODY_BOARD_SIZES))(
    'the %s board is drawn at its real size',
    (style, s) => {
      const board = boundsOf(meshes(build(ID[style] ?? style)).filter((m) => m.name === 'pcb'));
      const size = board.getSize(board.min.clone());
      expect(size.x).toBeCloseTo(s.w, 1);
      expect(size.z).toBeCloseTo(s.d, 1);
    },
  );

  it("the pulse sensor's 16 mm disc lies on the Board beyond its leads", () => {
    const b = boundsOf(meshes(build('pulse-sensor')).filter((m) => m.name === 'body'));
    expect(b.min.y).toBeGreaterThanOrEqual(-0.01);
    expect(b.min.z).toBeCloseTo(PULSE_DISC.z - PULSE_DISC.r, 1);
  });

  it("the dust sensor's case is 46 × 30 × 17.6 mm, beyond its leads", () => {
    const b = boundsOf(meshes(build('gp2y1010')).filter((m) => m.name === 'body'));
    const size = b.getSize(b.min.clone());
    expect(size.x).toBeCloseTo(DUST_CASE.w, 1);
    expect(b.max.y).toBeCloseTo(DUST_CASE.h, 1);
    expect(b.min.z).toBeCloseTo(DUST_CASE.z - DUST_CASE.d, 1);
  });

  it("the particle sensor's box is 50 × 38 × 21 mm on the Board", () => {
    const b = boundsOf(meshes(build('pms5003')).filter((m) => m.name === 'body'));
    const size = b.getSize(b.min.clone());
    expect(size.x).toBeCloseTo(PMS5003_BOX.w, 1);
    // The flat screw heads stand a hair proud of the shell.
    expect(size.y).toBeGreaterThanOrEqual(PMS5003_BOX.h);
    expect(size.y).toBeLessThan(PMS5003_BOX.h + 0.1);
    expect(size.z).toBeGreaterThan(PMS5003_BOX.l);
    expect(size.z).toBeLessThan(PMS5003_BOX.l + 2);
    expect(b.min.y).toBeGreaterThanOrEqual(-0.01);
  });

  it("the RTD amplifier's PT100 probe reaches beyond its board", () => {
    const b = boundsOf(meshes(build('max31865')).filter((m) => m.name === 'probe'));
    expect(b.max.z - b.min.z).toBeGreaterThan(PT100_PROBE.len);
    expect(b.min.y).toBeGreaterThanOrEqual(-0.01);
  });
});
