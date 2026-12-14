import { describe, expect, it } from 'vitest';
import { Box3, Mesh, type Object3D } from 'three/webgpu';
import { GeometryCache } from './cache';
import { componentTemplate } from './components';
import { BOARD_HEIGHTS, boardTop, wirelessBoards } from '../../model';

/** The #279 boards' models: their features, lamps and how they stand. */

const build = (id: string): Object3D => {
  const def = wirelessBoards.find((d) => d.id === id)!;
  return componentTemplate(new GeometryCache(), def, {});
};

const featureIds = (object: Object3D): Set<string> => {
  const ids = new Set<string>();
  object.traverse((o) => {
    if (typeof o.userData.feature === 'string') ids.add(o.userData.feature as string);
  });
  return ids;
};

describe('the #279 boards', () => {
  it.each(wirelessBoards.map((d) => [d.id, d] as const))(
    '%s builds, every Board feature its own tagged meshes',
    (_, def) => {
      const object = componentTemplate(new GeometryCache(), def, {});
      expect(object.children.length).toBeGreaterThan(10);
      expect([...featureIds(object)].sort()).toEqual(
        def.boardBody!.features.map((f) => f.id).sort(),
      );
    },
  );

  it('the micro:bit-style board has a lamp for each of its 25 matrix LEDs', () => {
    const object = build('microbit-board');
    for (let i = 0; i < 25; i++) {
      const lamp = object.getObjectByName(`light:led${i}`);
      expect(lamp, `led${i}`).toBeInstanceOf(Mesh);
      expect(lamp!.userData.feature).toBe('ledMatrix');
    }
  });

  it('the micro:bit-style board rests on rubber feet, with no header pins or stand-offs', () => {
    const object = build('microbit-board');
    const names = new Set<string>();
    object.traverse((o) => names.add(o.name));
    expect([...names].some((n) => n.startsWith('socket-') || n.startsWith('leg-'))).toBe(false);
    const feet: Object3D[] = [];
    object.traverse((o) => o.name === 'foot' && feet.push(o));
    expect(feet).toHaveLength(4);
    const bounds = new Box3().setFromObject(object);
    // The feet reach the Bench: the board doesn't float.
    expect(bounds.min.y).toBeCloseTo(0, 3);
    expect(bounds.max.y).toBeGreaterThan(BOARD_HEIGHTS.benchStandoff);
  });

  it('the ESP32-CAM-style board has its flash LED and its small red LED as lamps', () => {
    const object = build('esp32-cam-board');
    expect(object.getObjectByName('light:ledFlash')?.userData.feature).toBe('ledFlash');
    expect(object.getObjectByName('light:ledL')?.userData.feature).toBe('ledBuiltin');
  });

  it('the ESP-01-style module stands on its header pins, down to the Bench', () => {
    const def = wirelessBoards.find((d) => d.id === 'esp01-board')!;
    const object = build('esp01-board');
    const header = new Box3();
    object.traverse((o) => {
      if (o.userData.feature === 'headers') header.expandByObject(o);
    });
    expect(header.min.y).toBeLessThan(0.5);
    expect(header.max.y).toBeGreaterThan(boardTop(def));
  });

  it('the Pi Zero-style board has its ACT lamp and no header pin in its USB socket', () => {
    const object = build('pi-zero-board');
    expect(object.getObjectByName('light:ledL')).toBeDefined();
    expect(object.getObjectByName('socket-USB')).toBeUndefined();
    expect(
      object.getObjectByName('socket-GPIO2') ?? object.getObjectByName('socket-5V'),
    ).toBeDefined();
  });

  it('the power LEDs take their colour from the definition (red on the ESP32-C3-style board)', () => {
    const def = wirelessBoards.find((d) => d.id === 'esp32-c3-board')!;
    expect(def.lights?.find((l) => l.primitive === 'ledPower')?.colour).toBe('red');
    const lamp = build('esp32-c3-board').getObjectByName('light:ledPower') as Mesh;
    const material = lamp.material as unknown as { emissive: { getHex(): number } };
    expect(material.emissive.getHex()).toBe(0xff3030);
  });
});
