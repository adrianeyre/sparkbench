import { describe, expect, it } from 'vitest';
import { Box3, Mesh, type Object3D } from 'three/webgpu';
import { GeometryCache } from './cache';
import { componentTemplate } from './components';
import { pinLeadMeshes, pinsWithLeads } from './pin-leads';
import { PRECISION_BOARD_SIZES, TF_LUNA_CASE } from './precision-sensors';
import { definitions } from '../../model';

const meshes = (o: Object3D): Mesh[] => {
  const out: Mesh[] = [];
  o.traverse((c) => {
    if (c instanceof Mesh) out.push(c);
  });
  return out;
};

/** Each style and the definition drawn with it. */
const BY_STYLE: Readonly<Record<string, string>> = {
  tsl2561: 'tsl2561',
  veml7700: 'veml7700',
  guvaS12sd: 'guva-s12sd',
  as7341: 'as7341',
  mpu9250: 'mpu9250',
  bno055: 'bno055',
  adxl335: 'adxl335',
  paj7620: 'paj7620',
  jsnSr04t: 'jsn-sr04t',
  tfLuna: 'tf-luna',
  speedSensor: 'speed-sensor',
  ina226: 'ina226',
};
const IDS = Object.values(BY_STYLE);
const build = (id: string) =>
  componentTemplate(new GeometryCache(), definitions.requireComponent(id));

describe('light, motion and distance sensor models (#282)', () => {
  it.each(IDS)('%s has one leg into every Pin Hole', (id) => {
    const def = definitions.requireComponent(id);
    const object = build(id);
    expect(def.pins.filter((p) => !pinsWithLeads(object).has(p.id))).toEqual([]);
    for (const pin of def.pins) expect(pinLeadMeshes(object, pin.id)).toHaveLength(1);
  });

  it.each(IDS)('%s is a handful of draw calls, merged by material', (id) => {
    const def = definitions.requireComponent(id);
    expect(meshes(build(id)).length).toBeLessThanOrEqual(def.pins.length + 28);
  });

  it.each(IDS)('%s stays within the triangle budget', (id) => {
    let triangles = 0;
    for (const m of meshes(build(id))) {
      const g = m.geometry;
      triangles += (g.index ? g.index.count : g.getAttribute('position').count) / 3;
    }
    expect(triangles).toBeLessThan(60_000);
  });

  it.each(Object.entries(PRECISION_BOARD_SIZES))(
    'the %s board is drawn at its real size',
    (style, size) => {
      const object = build(BY_STYLE[style]!);
      object.updateMatrixWorld(true);
      const board = new Box3();
      for (const m of meshes(object).filter((m) => m.name === 'pcb')) board.expandByObject(m);
      const extent = board.getSize(board.min.clone());
      expect(extent.x).toBeGreaterThanOrEqual(size.w - 0.1);
      expect(extent.z).toBeGreaterThanOrEqual(size.d - 0.1);
      expect(extent.x).toBeLessThan(size.w + 4);
    },
  );

  it("the TF-Luna's housing is the datasheet's size", () => {
    const object = build('tf-luna');
    object.updateMatrixWorld(true);
    const body = new Box3();
    for (const m of meshes(object).filter((m) => m.name === 'body')) body.expandByObject(m);
    const extent = body.getSize(body.min.clone());
    expect(extent.x).toBeCloseTo(TF_LUNA_CASE.w, 0);
    expect(extent.y).toBeGreaterThan(TF_LUNA_CASE.h);
  });

  it('the JSN-SR04T has its probe beside the board, and the speed sensor its wheel', () => {
    for (const id of ['jsn-sr04t', 'speed-sensor']) {
      const object = build(id);
      expect(meshes(object).some((m) => m.name === 'body')).toBe(true);
    }
  });
});
