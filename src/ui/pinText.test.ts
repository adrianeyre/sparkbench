import { describe, expect, it } from 'vitest';
import { householdFittingComponents, switchPartComponents } from '../model';
import { hasPinName } from './pinText';

/** Every Pin of the switch parts (#289) and household fittings (#291) has a translated name. */
describe('Pin names', () => {
  it.each([...switchPartComponents, ...householdFittingComponents].map((d) => [d.id, d] as const))(
    '%s names every Pin',
    (_, def) => {
      expect(def.pins.filter((p) => !hasPinName(def.id, p.id)).map((p) => p.id)).toEqual([]);
    },
  );
});
