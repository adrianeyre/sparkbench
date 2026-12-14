import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { HeldValue, HIGHLIGHT_HOLD_MS } from './held';

describe('the Flow chart highlight is held (#189)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows the first change at once, then holds each value at least 150 ms', () => {
    const seen: (string | null)[] = [];
    const held = new HeldValue<string | null>(null, (v) => seen.push(v));
    expect(HIGHLIGHT_HOLD_MS).toBe(150);
    held.set('a');
    expect(seen).toEqual(['a']);
    // Two quick changes: only the latest is shown, when the hold ends.
    vi.advanceTimersByTime(20);
    held.set('b');
    vi.advanceTimersByTime(20);
    held.set('c');
    expect(seen).toEqual(['a']);
    vi.advanceTimersByTime(109);
    expect(seen).toEqual(['a']);
    vi.advanceTimersByTime(1);
    expect(seen).toEqual(['a', 'c']);
    expect(held.shown).toBe('c');
    // After the hold, a change shows at once.
    vi.advanceTimersByTime(200);
    held.set('d');
    expect(seen).toEqual(['a', 'c', 'd']);
  });

  it('a change back to the shown value cancels the wait', () => {
    const seen: string[] = [];
    const held = new HeldValue('a', (v) => seen.push(v));
    held.set('b');
    held.set('c');
    held.set('b');
    vi.advanceTimersByTime(500);
    expect(seen).toEqual(['b']);
    held.set('c');
    held.dispose();
    vi.advanceTimersByTime(500);
    expect(seen).toEqual(['b', 'c']);
  });
});
