import { describe, expect, it } from 'vitest';
import { tolerances } from './tolerances.svelte';

describe('tolerances setting (#78)', () => {
  it('is off by default', () => {
    expect(tolerances.global).toBe(false);
    expect(tolerances.enabled).toBe(false);
  });

  it('a Mission override wins over the global setting, both ways, until it is cleared', () => {
    tolerances.setGlobal(true);
    expect(tolerances.enabled).toBe(true);
    tolerances.missionOverride = false;
    expect(tolerances.enabled).toBe(false);
    tolerances.setGlobal(false);
    tolerances.missionOverride = true;
    expect(tolerances.enabled).toBe(true);
    tolerances.missionOverride = null;
    expect(tolerances.enabled).toBe(false);
  });
});
