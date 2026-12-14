import type { BandColour } from '../../model';

/**
 * Paint colours for drawing resistor bands in the colour-band decoder (#79).
 * These are physical colours, not theme colours, so they don't change with the
 * theme; the decoder always names each band in words too.
 */
export const BAND_SWATCHES: Readonly<Record<BandColour, string>> = {
  black: '#111111',
  brown: '#7a4a1f',
  red: '#d32f2f',
  orange: '#f57c00',
  yellow: '#fbc02d',
  green: '#2e7d32',
  blue: '#1565c0',
  violet: '#7b1fa2',
  grey: '#8a8a8a',
  white: '#f5f5f5',
  gold: '#c9a227',
  silver: '#b8b8b8',
};
