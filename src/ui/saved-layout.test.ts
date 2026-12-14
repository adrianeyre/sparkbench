import { describe, expect, it } from 'vitest';
import { mergeLike } from './remember-layout.svelte';
import { asOpenRecord, asStringList, parseLayout } from './saved-layout.svelte';

describe('the saved layout (ADR-0060)', () => {
  it('reads a stored layout, and an empty one for anything malformed', () => {
    expect(parseLayout('{"meter.open":true}')).toEqual({ 'meter.open': true });
    expect(parseLayout(null)).toEqual({});
    expect(parseLayout('not json')).toEqual({});
    expect(parseLayout('[1,2]')).toEqual({});
    expect(parseLayout('null')).toEqual({});
    expect(parseLayout('7')).toEqual({});
  });

  it('keeps only boolean open states for accordion sections', () => {
    expect(asOpenRecord({ basics: true, resistors: false, odd: 'yes', n: 1 })).toEqual({
      basics: true,
      resistors: false,
    });
    expect(asOpenRecord(['basics'])).toEqual({});
    expect(asOpenRecord(null)).toEqual({});
  });

  it('keeps only strings in a list', () => {
    expect(asStringList(['resistor', 3, null, 'led'])).toEqual(['resistor', 'led']);
    expect(asStringList('resistor')).toEqual([]);
  });

  it('lays stored settings over the defaults, keeping only values of the same type', () => {
    const defaults = { timePerDiv: 0.001, channels: { a: true, b: false }, mode: 'auto' };
    expect(
      mergeLike(defaults, { timePerDiv: 0.01, channels: { a: false, b: 'x' }, extra: 1 }),
    ).toEqual({ timePerDiv: 0.01, channels: { a: false, b: false }, mode: 'auto' });
    expect(mergeLike(defaults, 'broken')).toEqual(defaults);
    expect(mergeLike(defaults, { timePerDiv: Number.NaN })).toEqual(defaults);
    expect(mergeLike(5, Number.POSITIVE_INFINITY)).toBe(5);
  });
});
