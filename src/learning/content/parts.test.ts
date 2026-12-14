import { describe, expect, it } from 'vitest';
import { loadPartAbout } from './parts';

describe('part descriptions (ADR-0081)', () => {
  it('loads a description in its own language, falling back to English', async () => {
    const english = await loadPartAbout('resistor');
    expect(english).toMatch(/resistor/i);
    // Every shipped language has its own descriptions (#219).
    const french = await loadPartAbout('resistor', 'fr');
    expect(french).toMatch(/résistance/i);
    expect(french).not.toBe(english);
    // A language with no file shows English.
    expect(await loadPartAbout('resistor', 'xx')).toBe(english);
    expect(await loadPartAbout('no-such-part')).toBeNull();
  });
});
