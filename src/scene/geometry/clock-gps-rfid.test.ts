import { describe, expect, it } from 'vitest';
import { Box3, type Object3D } from 'three/webgpu';
import { PITCH_MM, clockGpsRfidComponents, sdCardComponents } from '../../model';
import { GeometryCache } from './cache';
import { componentTemplate } from './components';
import { pinsWithLeads } from './pin-leads';

const named = (o: Object3D, name: string): Object3D[] => {
  const out: Object3D[] = [];
  o.traverse((c) => {
    if (c.name === name) out.push(c);
  });
  return out;
};

const all = [...clockGpsRfidComponents, ...sdCardComponents];

describe('clock, GPS, RFID and microSD models (#241, #248)', () => {
  it.each(all.map((d) => [d.id, d] as const))(
    '%s stands on a leg in every Pin’s Hole',
    (_, def) => {
      const object = componentTemplate(new GeometryCache(), def);
      expect([...pinsWithLeads(object)].sort()).toEqual(def.pins.map((p) => p.id).sort());
      object.updateMatrixWorld(true);
      const legs = named(object, 'leg');
      expect(legs).toHaveLength(def.pins.length);
      for (const [i, pin] of def.pins.entries()) {
        const b = new Box3().setFromObject(legs[i]!);
        expect((b.min.x + b.max.x) / 2).toBeCloseTo(pin.offset.x * PITCH_MM, 3);
        expect(b.min.y).toBeLessThan(-2);
      }
    },
  );

  it.each(all.map((d) => [d.id, d] as const))('%s has a board with parts on it', (_, def) => {
    const object = componentTemplate(new GeometryCache(), def);
    object.updateMatrixWorld(true);
    const b = new Box3().setFromObject(object);
    expect(b.max.y).toBeGreaterThan(4.5);
    expect(b.max.z - b.min.z).toBeGreaterThan(15);
  });
});
