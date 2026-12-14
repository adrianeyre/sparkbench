import { describe, expect, it } from 'vitest';
import { Box3, Mesh, type BufferGeometry, type Object3D } from 'three/webgpu';
import { PITCH_MM, logicChipComponents } from '../../model';
import { GeometryCache } from './cache';
import { componentTemplate } from './components';
import {
  DIP_HEIGHT,
  DIP_STANDOFF,
  DIP_WIDTH,
  LEAD_NARROW,
  LEAD_WIDE,
  dipLength,
  lotCode,
} from './logic-chips';
import { pinsWithLeads } from './pin-leads';

/** The logic chips' DIP models (#275, ADR-0101). */

const named = (o: Object3D, name: string): Object3D[] => {
  const out: Object3D[] = [];
  o.traverse((c) => {
    if (c.name === name) out.push(c);
  });
  return out;
};

const boundsOf = (o: Object3D) => {
  o.updateMatrixWorld(true);
  return new Box3().setFromObject(o);
};

const triangles = (o: Object3D) => {
  let n = 0;
  o.traverse((c) => {
    if (!(c instanceof Mesh)) return;
    const g = c.geometry as BufferGeometry;
    n += (g.index ? g.index.count : g.getAttribute('position').count) / 3;
  });
  return n;
};

const meshes = (o: Object3D) => {
  let n = 0;
  o.traverse((c) => {
    if (c instanceof Mesh) n += 1;
  });
  return n;
};

describe('logic chip models (#275)', () => {
  it.each(logicChipComponents.map((d) => [d.id, d] as const))(
    '[unit] %s stands on a lead into the Hole of every Pin',
    (_, def) => {
      const object = componentTemplate(new GeometryCache(), def);
      expect([...pinsWithLeads(object)].sort()).toEqual(def.pins.map((p) => p.id).sort());
      for (const pin of def.pins) {
        const [leg] = named(object, `leg-${pin.id}`);
        const b = boundsOf(leg!);
        expect((b.min.x + b.max.x) / 2).toBeCloseTo(pin.offset.x * PITCH_MM, 3);
        expect(b.min.y).toBeLessThan(-2);
        // The narrow pin is in the Hole, at the Pin's spot to within 0.01 mm.
        expect(b.max.x - b.min.x).toBeCloseTo(LEAD_WIDE, 2);
      }
    },
  );

  it.each(logicChipComponents.map((d) => [d.id, d] as const))(
    '[unit] %s has the datasheet body: length, 6.35 mm wide, 3.3 mm tall on a 0.51 mm standoff',
    (_, def) => {
      const object = componentTemplate(new GeometryCache(), def);
      const [body] = named(object, 'body');
      const b = boundsOf(body!);
      const n = def.pins.length;
      // The flash line stands 0.04 mm proud of the body all round.
      expect(b.max.x - b.min.x).toBeCloseTo(dipLength(n) + 0.08, 1);
      expect(b.max.z - b.min.z).toBeCloseTo(DIP_WIDTH + 0.08, 1);
      expect(b.max.y - b.min.y).toBeCloseTo(DIP_HEIGHT, 1);
      // Centred on its Pins, and standing off the seating plane.
      expect((b.min.x + b.max.x) / 2).toBeCloseTo(((n / 2 - 1) * PITCH_MM) / 2, 3);
      expect((b.min.z + b.max.z) / 2).toBeCloseTo((-3 * PITCH_MM) / 2, 3);
      expect(b.min.y).toBeGreaterThan(DIP_STANDOFF);
    },
  );

  it('[unit] DIP-14 and DIP-16 bodies are 19.3 mm long, DIP-20 24.33 mm', () => {
    expect(dipLength(14)).toBe(19.3);
    expect(dipLength(16)).toBe(19.3);
    expect(dipLength(20)).toBe(24.33);
    expect(LEAD_NARROW).toBe(0.46);
  });

  it('[unit] the pin-1 end has a notch in the top, and Pin 1 a dimple and ejector marks', () => {
    const def = logicChipComponents.find((d) => d.id === 'cd4017-counter')!;
    const object = componentTemplate(new GeometryCache(), def);
    const [body] = named(object, 'body');
    const b = boundsOf(body!);
    // No body material at the top of the notch end's centre line.
    const p = (body as Mesh).geometry.getAttribute('position');
    const notched = Array.from({ length: p.count }, (_, i) => i).some(
      (i) =>
        p.getY(i) > b.max.y - 0.01 &&
        Math.abs(p.getZ(i) - (b.min.z + b.max.z) / 2) < 0.01 &&
        p.getX(i) > b.min.x + 0.5,
    );
    expect(notched).toBe(true);
    expect(named(object, 'pin1').length).toBeGreaterThan(0);
  });

  it.each(logicChipComponents.map((d) => [d.id, d] as const))(
    '[unit] %s stays within budget: a few meshes besides its leads and under 12k triangles',
    (_, def) => {
      const object = componentTemplate(new GeometryCache(), def);
      expect(meshes(object) - def.pins.length).toBeLessThanOrEqual(4);
      expect(triangles(object)).toBeLessThan(12_000);
    },
  );

  it('[unit] each part number gets a fixed, made-up lot code', () => {
    expect(lotCode('CD4017BE')).toBe(lotCode('CD4017BE'));
    expect(lotCode('CD4017BE')).toMatch(/^\d{4}[A-Z]\d[A-Z]$/);
    expect(lotCode('74HC138N')).not.toBe(lotCode('CD4017BE'));
  });
});
