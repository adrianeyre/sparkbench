import { describe, expect, it } from 'vitest';
import { TOOLTIP_GAP, placeTooltip } from './tooltip';

const viewport = { width: 800, height: 600 };
const size = { width: 100, height: 24 };

describe('placeTooltip', () => {
  it('centres the tooltip below the control', () => {
    const place = placeTooltip({ left: 300, top: 100, width: 32, height: 32 }, size, viewport);
    expect(place).toEqual({ left: 266, top: 132 + TOOLTIP_GAP, side: 'below' });
  });

  it('goes above a control near the bottom of the viewport', () => {
    const place = placeTooltip({ left: 300, top: 570, width: 32, height: 24 }, size, viewport);
    expect(place.side).toBe('above');
    expect(place.top).toBe(570 - TOOLTIP_GAP - size.height);
  });

  it('stays inside the viewport at the left and right edges', () => {
    expect(placeTooltip({ left: 0, top: 10, width: 32, height: 32 }, size, viewport).left).toBe(
      TOOLTIP_GAP,
    );
    expect(placeTooltip({ left: 790, top: 10, width: 10, height: 32 }, size, viewport).left).toBe(
      viewport.width - TOOLTIP_GAP - size.width,
    );
  });
});
