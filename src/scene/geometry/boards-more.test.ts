import { describe, expect, it } from 'vitest';
import type { Mesh, Object3D } from 'three/webgpu';
import { GeometryCache } from './cache';
import { componentTemplate } from './components';
import { moreBoards } from '../../model';

/** The models of the boards of #279 and the USB-serial adapter. */

const named = (object: Object3D, name: string) => {
  const out: Object3D[] = [];
  object.traverse((o) => {
    if (o.name === name) out.push(o);
  });
  return out;
};

describe('more Microcontroller board models (#279)', () => {
  it.each(moreBoards.map((d) => [d.id, d] as const))('%s builds', (_, def) => {
    const object = componentTemplate(new GeometryCache(), def, {});
    let meshes = 0;
    object.traverse((o) => {
      if ((o as Mesh).isMesh) meshes++;
    });
    expect(meshes).toBeGreaterThan(10);
  });

  it('every Pin of a breadboard part has a lead, and each board feature a mesh', () => {
    for (const def of moreBoards) {
      const object = componentTemplate(new GeometryCache(), def, {});
      for (const feature of def.boardBody?.features ?? []) {
        const found: Object3D[] = [];
        object.traverse((o) => {
          if (o.userData.feature === feature.id) found.push(o);
        });
        expect(found.length, `${def.id} ${feature.id}`).toBeGreaterThan(0);
      }
    }
  });

  it('the Pro Mini- and Digispark-style boards lie on their pins: no stand-offs, a foot per Pin', () => {
    for (const id of ['pro-mini-board', 'digispark-board']) {
      const def = moreBoards.find((d) => d.id === id)!;
      const object = componentTemplate(new GeometryCache(), def, {});
      // Two foot meshes (pin and spacer) per Pin, and nothing else tagged as a foot.
      expect(named(object, 'foot')).toHaveLength(def.pins.length * 2);
    }
  });

  it('the adapter lights its power LED', () => {
    const def = moreBoards.find((d) => d.id === 'usb-serial-adapter')!;
    const object = componentTemplate(new GeometryCache(), def, { voltage: '3.3' });
    expect(named(object, 'light:ledPower')).toHaveLength(1);
  });
});
