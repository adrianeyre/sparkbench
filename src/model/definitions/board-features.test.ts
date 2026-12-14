import { describe, expect, it } from 'vitest';
import { builtInComponents, definitions, featureAt, featureCentre } from './index';
import { box } from './board-features';

/**
 * Board features (#180): every board names its chip, power regulator and
 * headers, and a point on a feature's geometry finds that feature.
 */
// Microcontroller chips (#269) carry a profile too, but are Components, not Boards.
const boards = builtInComponents.filter((d) => d.board && !d.board.bareChip);

describe('Board features (#180)', () => {
  it('there are the boards in the family', () => {
    expect(boards.map((d) => d.id).sort()).toEqual(
      [
        'blue-pill-board',
        'esp32-board',
        'esp32-s3-board',
        'mega-board',
        'microcontroller',
        'nodemcu-board',
        'pi-board',
        'pico-board',
        'pico-w-board',
        'uno-board',
        // #279 microcontroller boards
        'pro-mini-board',
        'pro-micro-board',
        'due-board',
        'xiao-board',
        'black-pill-board',
        'digispark-board',
        // #279 wireless and other boards.
        'esp01-board',
        'd1-mini-board',
        'esp32-c3-board',
        'pico2-board',
        'microbit-board',
        'esp32-cam-board',
        'pi-zero-board',
      ].sort(),
    );
  });

  for (const def of boards) {
    it(`${def.id} has at least its chip, power regulator and headers`, () => {
      const features = def.boardBody?.features ?? [];
      const ids = features.map((f) => f.id);
      expect(ids).toContain('chip');
      // #279: the ESP-01 has no regulator: it takes 3.3 V straight.
      if (def.id !== 'esp01-board') expect(ids).toContain('regulator');
      expect(features.some((f) => f.kind === 'header')).toBe(true);
      // Ids are unique, and each feature has geometry.
      expect(new Set(ids).size).toBe(ids.length);
      for (const f of features) expect(f.boxes.length, f.id).toBeGreaterThan(0);
    });

    it(`${def.id}: picking the centre of each feature returns that feature`, () => {
      const body = def.boardBody!;
      for (const f of body.features) {
        // Headers are picked on their rows; everything else at its centre.
        const at = featureCentre(f);
        expect(featureAt(body, at.x, at.z)?.id, f.id).toBe(f.id);
      }
    });

    it(`${def.id}: Board features are not Pins, Settings or Components`, () => {
      const pinIds = new Set(def.pins.map((p) => p.id));
      for (const f of def.boardBody!.features) expect(pinIds.has(f.id)).toBe(false);
      expect(definitions.component(`${def.id}:chip`)).toBeUndefined();
    });
  }

  it('picks nothing off the board, and the tallest box where two overlap', () => {
    const uno = definitions.requireComponent('uno-board').boardBody!;
    expect(featureAt(uno, 500, 500)).toBeNull();
    const body = {
      ...uno,
      features: [
        { ...uno.features[0]!, id: 'low', boxes: [box(0, 0, 10, 10, 1)] },
        { ...uno.features[0]!, id: 'high', boxes: [box(0, 0, 2, 2, 5)] },
      ],
    };
    expect(featureAt(body, 0, 0)?.id).toBe('high');
    expect(featureAt(body, 4, 4)?.id).toBe('low');
  });

  it('picks a chip set at 45° only inside its turned outline', () => {
    const body = definitions.requireComponent('microcontroller').boardBody!;
    const chip = body.features.find((f) => f.id === 'chip')!;
    const c = featureCentre(chip);
    // A 7 mm square turned 45° reaches 4.9 mm along x from its centre, but not its corner at (3.4, 3.4).
    expect(featureAt(body, c.x + 4.5, c.z)?.id).toBe('chip');
    expect(featureAt(body, c.x + 3.4, c.z + 3.4)?.id).not.toBe('chip');
  });
});
