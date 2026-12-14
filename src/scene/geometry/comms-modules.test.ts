import { describe, expect, it } from 'vitest';
import { Box3, type Object3D } from 'three/webgpu';
import { PITCH_MM, benchWireHeight, commsModules } from '../../model';
import { GeometryCache } from './cache';
import { componentTemplate } from './components';
import { pinsWithLeads } from './pin-leads';

/** The radio and audio modules' models (#223, #245, #247). */

const named = (o: Object3D, name: string): Object3D[] => {
  const out: Object3D[] = [];
  o.traverse((c) => {
    if (c.name === name) out.push(c);
  });
  return out;
};

describe('radio and audio module models', () => {
  it.each(commsModules.filter((d) => d.mount !== 'bench').map((d) => [d.id, d] as const))(
    '%s stands on a lead into the Hole of every Pin',
    (_, def) => {
      const object = componentTemplate(new GeometryCache(), def);
      expect([...pinsWithLeads(object)].sort()).toEqual(def.pins.map((p) => p.id).sort());
    },
  );

  it.each(commsModules.filter((d) => d.mount === 'bench').map((d) => [d.id, d] as const))(
    '%s takes Wires at the top of its header, at every Pin',
    (_, def) => {
      const object = componentTemplate(new GeometryCache(), def);
      object.updateMatrixWorld(true);
      const height = benchWireHeight(def);
      for (const pin of def.pins) {
        const [socket] = named(object, `socket-${pin.id}`);
        expect(socket, pin.id).toBeDefined();
        const b = new Box3().setFromObject(socket!);
        expect((b.min.x + b.max.x) / 2).toBeCloseTo(pin.offset.x * PITCH_MM, 3);
        expect((b.min.z + b.max.z) / 2).toBeCloseTo(pin.offset.z * PITCH_MM, 3);
        expect(Math.abs(b.max.y - height)).toBeLessThan(0.05);
      }
    },
  );
});
