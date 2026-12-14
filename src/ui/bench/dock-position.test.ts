import { describe, expect, it } from 'vitest';
import { clampDock, dockCorners, isDockOffset, nextCorner } from './dock-position';

const bench = { width: 1000, height: 600 };
const dock = { width: 300, height: 50 };

describe('view-controls dock position', () => {
  it('accepts only two finite numbers as a stored offset', () => {
    expect(isDockOffset({ right: 12, bottom: 40 })).toBe(true);
    expect(isDockOffset({ right: '12', bottom: 40 })).toBe(false);
    expect(isDockOffset({ right: Number.NaN, bottom: 40 })).toBe(false);
    expect(isDockOffset(null)).toBe(false);
  });

  it('keeps the dock inside the Bench', () => {
    expect(clampDock({ right: -50, bottom: 9000 }, bench, dock, 12)).toEqual({
      right: 12,
      bottom: 538,
    });
    expect(clampDock({ right: 200, bottom: 100 }, bench, dock, 12)).toEqual({
      right: 200,
      bottom: 100,
    });
  });

  it('keeps to the bottom-right corner when the Bench is smaller than the dock', () => {
    expect(clampDock({ right: 80, bottom: 80 }, { width: 200, height: 40 }, dock, 12)).toEqual({
      right: 12,
      bottom: 12,
    });
  });

  it('goes round the four corners, starting from the bottom right', () => {
    const corners = dockCorners(bench, dock, 12);
    expect(corners[0]).toEqual({ right: 12, bottom: 12 });
    let at = corners[0]!;
    for (let i = 1; i <= 4; i++) {
      at = nextCorner(at, bench, dock, 12);
      expect(at).toEqual(corners[i % 4]);
    }
  });

  it('moves on from the corner nearest a dragged position', () => {
    expect(nextCorner({ right: 650, bottom: 30 }, bench, dock, 12)).toEqual({
      right: 688,
      bottom: 538,
    });
  });

  it('still moves when the dock is as wide as the Bench (two corners are the same place)', () => {
    const wide = { width: 990, height: 50 };
    const start = { right: 12, bottom: 12 };
    const next = nextCorner(start, bench, wide, 12);
    expect(next).toEqual({ right: 12, bottom: 538 });
    expect(nextCorner(next, bench, wide, 12)).toEqual(start);
  });
});
