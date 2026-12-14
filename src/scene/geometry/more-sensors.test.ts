import { describe, expect, it } from 'vitest';
import { Box3, Mesh, type Object3D } from 'three/webgpu';
import { PITCH_MM, moreSensorComponents } from '../../model';
import { GeometryCache } from './cache';
import { componentTemplate } from './components';
import { GEIGER_TUBE_LENGTH, OV7670_LENS_HEIGHT } from './more-sensors';
import { pinsWithLeads } from './pin-leads';

/** The #283 models (ADR-0080, ADR-0101): leads into every Hole, sound geometry, few draw calls. */

const meshes = (o: Object3D): Mesh[] => {
  const out: Mesh[] = [];
  o.traverse((c) => {
    if (c instanceof Mesh) out.push(c);
  });
  return out;
};

const boundsOf = (o: Object3D) => {
  o.updateMatrixWorld(true);
  return new Box3().setFromObject(o);
};

const entries = moreSensorComponents.map((d) => [d.id, d] as const);
const model = (id: string) =>
  componentTemplate(
    new GeometryCache(),
    moreSensorComponents.find((d) => d.id === id)!,
  );

describe('liquid, weather, sound and other sensor models (#283)', () => {
  it.each(entries.filter(([, d]) => d.mount !== 'bench'))(
    '%s has a lead down into the Hole of every Pin',
    (_, def) => {
      const object = componentTemplate(new GeometryCache(), def);
      expect([...pinsWithLeads(object)].sort()).toEqual(def.pins.map((p) => p.id).sort());
    },
  );

  it('the OV7670 stands on the Bench (its 2 × 9 header would short on a breadboard), a pin up to 6 mm at every Pin', () => {
    const def = moreSensorComponents.find((d) => d.id === 'ov7670-camera')!;
    expect(def.mount).toBe('bench');
    const object = componentTemplate(new GeometryCache(), def);
    for (const pin of def.pins) {
      const terminal = object.getObjectByName(`terminal:${pin.id}`) as Mesh | undefined;
      expect(terminal, pin.id).toBeDefined();
      terminal!.geometry.computeBoundingBox();
      const b = terminal!.geometry.boundingBox!;
      expect(b.max.y).toBeGreaterThan(5.5);
      expect(b.min.y).toBeGreaterThan(-0.5);
      expect((b.min.x + b.max.x) / 2).toBeCloseTo(pin.offset.x * PITCH_MM, 1);
      expect((b.min.z + b.max.z) / 2).toBeCloseTo(pin.offset.z * PITCH_MM, 1);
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
    expect(list.length).toBeLessThanOrEqual(def.pins.length * 2 + 16);
    const triangles = list.reduce((n, m) => n + m.geometry.getAttribute('position').count / 3, 0);
    expect(triangles).toBeLessThan(60_000);
  });

  it.each(entries)('%s sits on the Board, nothing below its leads', (_, def) => {
    const b = boundsOf(componentTemplate(new GeometryCache(), def));
    expect(b.min.y).toBeGreaterThan(-3.5);
    expect(b.min.x).toBeLessThanOrEqual(0.5);
  });

  it('the OV7670 lens holder stands well proud of its board', () => {
    const b = boundsOf(model('ov7670-camera'));
    expect(b.max.y).toBeGreaterThan(OV7670_LENS_HEIGHT);
    // The 35 mm square board over its 2 × 9 header.
    expect(b.max.x - b.min.x).toBeGreaterThan(34);
    expect(b.max.z - b.min.z).toBeGreaterThan(33);
  });

  it('the Geiger counter carries a tube about 90 mm long on its long board', () => {
    const b = boundsOf(model('geiger-counter'));
    expect(GEIGER_TUBE_LENGTH).toBeGreaterThanOrEqual(90);
    expect(b.max.z - b.min.z).toBeGreaterThan(GEIGER_TUBE_LENGTH);
  });

  it('the electret capsule is a 9.7 mm can', () => {
    const b = boundsOf(model('electret-mic'));
    expect(b.max.x - b.min.x).toBeCloseTo(9.7, 0);
  });
});
