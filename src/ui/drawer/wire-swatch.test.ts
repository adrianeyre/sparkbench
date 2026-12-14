import { describe, expect, it } from 'vitest';
import { WIRE_PALETTE } from '../../model/wires';
import { SWATCH_DASHES, patternShade } from './wire-swatch';

describe('Wire pictures in the Parts list', () => {
  it('draws the pattern dark on light Wires and light on dark ones', () => {
    expect(patternShade('#f0f0f0')).toBe('#111111');
    expect(patternShade('#1a1a1a')).toBe('#ffffff');
  });

  it('every Wire but the solid and double ones has a dash pattern', () => {
    for (const colour of WIRE_PALETTE) {
      const plain = colour.pattern === 'solid' || colour.pattern === 'double';
      expect(SWATCH_DASHES[colour.pattern] === null).toBe(plain);
    }
  });
});
