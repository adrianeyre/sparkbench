import { describe, expect, it } from 'vitest';
import machineSource from './machine.ts?raw';
import * as op from './opcodes';

describe('opcodes', () => {
  it('are unique', () => {
    const values = Object.entries(op)
      .filter(([name]) => !name.startsWith('PRINT_') && !name.startsWith('STR_'))
      .map(([, v]) => v);
    expect(new Set(values).size).toBe(values.length);
  });

  it('match the numbers written into the interpreter loop', () => {
    const uses = [...machineSource.matchAll(/\b(\d+) \/\* ([A-Z_]+) \*\//g)];
    expect(uses.length).toBeGreaterThan(50);
    const table = op as unknown as Record<string, number>;
    for (const [, value, name] of uses)
      expect([name, Number(value)]).toEqual([name, table[name ?? '']]);
  });
});
