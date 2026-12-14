import { describe, expect, it } from 'vitest';

import { builtInDefinitions } from './definitions';
import { JFET_FAMILY, MOSFET_FAMILY } from './definitions/fets';
import { FAMILIES, FAMILY_IDS, familyOf } from './families';

describe('Families (ADR-0099)', () => {
  it('every member is a Component definition', () => {
    const unknown = FAMILY_IDS.flatMap((f) =>
      FAMILIES[f].filter((id) => !builtInDefinitions.component(id)).map((id) => `${f}: ${id}`),
    );
    expect(unknown).toEqual([]);
  });

  it('each Component is in at most one Family, and each Family has two or more members', () => {
    const seen = new Map<string, string>();
    for (const f of FAMILY_IDS) {
      expect(FAMILIES[f].length, f).toBeGreaterThanOrEqual(2);
      for (const id of FAMILIES[f]) {
        expect(seen.get(id), `${id} is in ${seen.get(id)} and ${f}`).toBeUndefined();
        seen.set(id, f);
      }
    }
    expect(familyOf('bc548-transistor')).toBe('small-signal-npn');
    expect(familyOf('breadboard')).toBeUndefined();
  });

  it('the FET Families are the N-channel MOSFETs and the JFETs (#271)', () => {
    expect([...FAMILIES['n-channel-mosfets']].sort()).toEqual([...MOSFET_FAMILY].sort());
    expect([...FAMILIES.jfets].sort()).toEqual([...JFET_FAMILY].sort());
  });
});
