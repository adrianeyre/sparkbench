import { describe, expect, it } from 'vitest';
import { Box3, Mesh, Vector3, type BufferGeometry, type Object3D } from 'three/webgpu';
import { PITCH_MM, benchWireHeight, connectorComponents } from '../../model';
import { GeometryCache } from './cache';
import { componentTemplate } from './components';
import { CROC_CLIP_LENGTH, DIP_SOCKET_HEIGHT, crocodileClip } from './connectors';
import { pinLeadMeshes, pinsWithLeads, type PinLead } from './pin-leads';

/** The connectors' models (#290, ADR-0101): leads into every Hole, within budget. */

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

/** Draw calls and triangles of a model. */
function cost(o: Object3D): { meshes: number; triangles: number } {
  let meshes = 0;
  let triangles = 0;
  o.traverse((c) => {
    if (!(c instanceof Mesh)) return;
    meshes += 1;
    const g = c.geometry as BufferGeometry;
    triangles += (g.index ? g.index.count : g.getAttribute('position').count) / 3;
  });
  return { meshes, triangles };
}

const onBoard = connectorComponents.filter((d) => d.mount !== 'bench');

describe('connector models (#290)', () => {
  it.each(connectorComponents.map((d) => [d.id, d] as const))(
    '%s builds in a few draw calls and within the triangle budget',
    (_, def) => {
      const { meshes, triangles } = cost(componentTemplate(new GeometryCache(), def));
      expect(meshes).toBeLessThanOrEqual(24);
      expect(triangles).toBeLessThan(80_000);
      expect(triangles).toBeGreaterThan(300);
    },
  );

  it.each(onBoard.map((d) => [d.id, d] as const))(
    '%s has a lead down into the Hole of every Pin',
    (_, def) => {
      const object = componentTemplate(new GeometryCache(), def);
      expect([...pinsWithLeads(object)].sort()).toEqual(def.pins.map((p) => p.id).sort());
      for (const pin of def.pins) {
        const leads = pinLeadMeshes(object, pin.id);
        expect(leads.length, pin.id).toBe(1);
        const b = boundsOf(leads[0]!);
        expect(b.min.y).toBeLessThan(-2);
        // The lead's bottom is under the Pin's spot on the footprint.
        const geometry = leads[0]!.geometry as BufferGeometry;
        const position = geometry.getAttribute('position');
        let lowest = new Vector3(0, Infinity, 0);
        for (let i = 0; i < position.count; i++) {
          const v = new Vector3().fromBufferAttribute(position, i);
          if (v.y < lowest.y) lowest = v;
        }
        expect(Math.abs(lowest.x - pin.offset.x * PITCH_MM)).toBeLessThan(1);
        expect(Math.abs(lowest.z - pin.offset.z * PITCH_MM)).toBeLessThan(1);
      }
    },
  );

  it('the terminal blocks are 5.08 mm a way, 10 mm tall, with a screw per way', () => {
    const cache = new GeometryCache();
    for (const ways of [2, 3]) {
      const def = connectorComponents.find((d) => d.id === `screw-terminal-${ways}`)!;
      const b = boundsOf(named(componentTemplate(cache, def), 'body')[0]!.parent!);
      expect(b.max.y).toBeCloseTo(10, 0);
      expect(b.max.x - b.min.x).toBeGreaterThan(ways * 5.08 - 0.2);
      expect(b.max.x - b.min.x).toBeLessThan(ways * 5.08 + 1.5);
    }
  });

  it('the DIP socket leaves a chip seated DIP_SOCKET_HEIGHT up, its frame round both rows', () => {
    const def = connectorComponents.find((d) => d.id === 'dip-ic-socket')!;
    const object = componentTemplate(new GeometryCache(), def);
    const body = new Box3();
    for (const m of named(object, 'body')) body.union(boundsOf(m));
    expect(DIP_SOCKET_HEIGHT).toBeGreaterThan(2.5);
    expect(DIP_SOCKET_HEIGHT).toBeLessThan(body.max.y);
    expect(body.max.y - DIP_SOCKET_HEIGHT).toBeLessThan(1.5);
    expect(body.max.z - body.min.z).toBeGreaterThan(3 * PITCH_MM);
    expect(body.max.x - body.min.x).toBeGreaterThan(7 * PITCH_MM);
  });

  it('the crocodile lead takes its Wires at the top of each end', () => {
    const def = connectorComponents.find((d) => d.id === 'crocodile-clip-leads')!;
    const object = componentTemplate(new GeometryCache(), def, { colour: 'black' });
    const height = benchWireHeight(def);
    for (const pin of def.pins) {
      const [socket] = named(object, `terminal:${pin.id}`);
      expect(socket, pin.id).toBeDefined();
      const b = boundsOf(socket!);
      expect((b.min.x + b.max.x) / 2).toBeCloseTo(pin.offset.x * PITCH_MM, 3);
      expect((b.min.z + b.max.z) / 2).toBeCloseTo(pin.offset.z * PITCH_MM, 3);
      expect(Math.abs(b.max.y - height)).toBeLessThan(0.05);
    }
  });

  it('a crocodile clip grips at its origin and its lead leaves along +x', () => {
    const clip = crocodileClip(new GeometryCache(), 'red');
    const b = boundsOf(clip);
    expect(b.min.x).toBeGreaterThan(-1);
    expect(b.max.x).toBeCloseTo(CROC_CLIP_LENGTH, 0);
    expect(Math.abs(b.min.y)).toBeLessThan(5);
    const { meshes } = cost(clip);
    expect(meshes).toBeLessThanOrEqual(4);
    // Each colour is its own boot; the steel is shared.
    const other = crocodileClip(new GeometryCache(), 'black');
    expect(boundsOf(other).max.x).toBeCloseTo(b.max.x, 3);
  });

  it('the battery snap reaches further out for a longer reach, its leads still in the Holes', () => {
    const def = connectorComponents.find((d) => d.id === 'battery-snap-9v')!;
    const cache = new GeometryCache();
    const near = boundsOf(componentTemplate(cache, def, {}, { reach: 12 }));
    const far = boundsOf(componentTemplate(cache, def, {}, { reach: 40 }));
    expect(far.max.z).toBeGreaterThan(near.max.z + 20);
    const object = componentTemplate(cache, def, {}, { reach: 40 });
    const [lead] = pinLeadMeshes(object, 'positive');
    expect((lead!.userData.pinLead as PinLead).attach[2]).toBeGreaterThan(20);
  });
});
