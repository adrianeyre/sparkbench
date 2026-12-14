import { describe, expect, it } from 'vitest';
import { InstancedMesh, Mesh } from 'three/webgpu';
import { GeometryCache } from './cache';
import { componentTemplate } from './components';
import { applyLeds, ledsShown, LED_CHAIN_KINDS, SCREEN_KINDS, touchAt } from './screens';
import { ledRing12, ledStrip, screenComponents, tftIli9341 } from '../../model';

/** The screens' and displays' models (#229–#233) and the TFT's touch (#254). */

describe('screen and display models', () => {
  it.each(screenComponents.map((d) => [d.id, d] as const))(
    '%s builds with its screen or LEDs',
    (_, def) => {
      const object = componentTemplate(new GeometryCache(), def, {});
      const kind = def.geometry.kind;
      if (LED_CHAIN_KINDS.has(kind)) {
        expect(object.getObjectByName('led-dies')).toBeInstanceOf(InstancedMesh);
        expect(object.getObjectByName('led-halos')?.userData.effect).toBeTruthy();
      } else {
        expect(SCREEN_KINDS.has(kind) || kind === 'segmentModule' || kind === 'max7219Module').toBe(
          true,
        );
      }
    },
  );

  it('the TFT has a screen mesh sized to its pixels, for frames and touches', () => {
    const object = componentTemplate(new GeometryCache(), tftIli9341, {});
    const screen = object.getObjectByName('screen-pixels');
    expect(screen).toBeInstanceOf(Mesh);
    expect(screen?.userData.pixels).toEqual({ w: 240, h: 320 });
  });

  it('a strip has as many LEDs as its length Setting, and shows a frame once', () => {
    const object = componentTemplate(new GeometryCache(), ledStrip, { length: 30 }).clone();
    expect((object.getObjectByName('led-dies') as InstancedMesh).count).toBe(30);
    const ring = componentTemplate(new GeometryCache(), ledRing12, {}).clone();
    expect(applyLeds(ring, [0xff0000, ...Array(11).fill(0)])).toBe(true);
    expect(applyLeds(ring, [0xff0000, ...Array(11).fill(0)])).toBe(false);
    expect(ledsShown(ring)?.startsWith(String(0xff0000))).toBe(true);
  });
});

describe('touching the TFT (#254)', () => {
  it('the top-left corner is (0, 0) and the bottom-right (4095, 4095)', () => {
    expect(touchAt({ x: 0, y: 1 })).toEqual({ touchX: 0, touchY: 0 });
    expect(touchAt({ x: 1, y: 0 })).toEqual({ touchX: 4095, touchY: 4095 });
    expect(touchAt({ x: 0.5, y: 0.25 })).toEqual({ touchX: 2048, touchY: 3071 });
  });
});
