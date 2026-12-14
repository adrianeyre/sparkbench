import type { WirePattern } from '../../model/wires';

/**
 * How a Wire's pattern is drawn on its picture in the Parts list (#152): a dash
 * array along the jumper, in a shade that contrasts with the Wire's colour.
 * `double` (a thin centre line) and `band` (wide bands) are drawn differently.
 */
export const SWATCH_DASHES: Readonly<Record<WirePattern, string | null>> = {
  solid: null,
  dash: '5 4',
  dot: '0.1 4',
  longDash: '11 4',
  double: null,
  spiral: '2 2.5',
  dashDot: '7 3 0.1 3',
  band: '2.5 9',
};

/** The pattern's shade on a Wire of this colour: near-black on light colours, white on dark ones. */
export function patternShade(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const channel = (c: number) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  const luminance =
    0.2126 * channel((n >> 16) & 255) +
    0.7152 * channel((n >> 8) & 255) +
    0.0722 * channel(n & 255);
  return luminance > 0.3 ? '#111111' : '#ffffff';
}
