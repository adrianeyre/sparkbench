import { describe, expect, it } from 'vitest';

import { randomId, sequentialIds } from './ids';

describe('ids', () => {
  it('makes 12-character URL-safe random ids', () => {
    const ids = new Set(Array.from({ length: 1000 }, randomId));
    expect(ids.size).toBe(1000);
    for (const id of ids) expect(id).toMatch(/^[A-Za-z0-9_-]{12}$/);
  });

  it('makes predictable ids for tests', () => {
    const next = sequentialIds('c');
    expect([next(), next()]).toEqual(['c-1', 'c-2']);
  });
});
