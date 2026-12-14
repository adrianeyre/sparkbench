import type { WireColour } from '../model';
import { m } from '../paraglide/messages.js';

/** Translated Wire colour names, by palette id. A static table keeps Paraglide's tree-shaking. */
const NAMES: Readonly<Record<string, () => string>> = {
  red: m['wire.colour.red'],
  black: m['wire.colour.black'],
  white: m['wire.colour.white'],
  blue: m['wire.colour.blue'],
  green: m['wire.colour.green'],
  purple: m['wire.colour.purple'],
  grey: m['wire.colour.grey'],
  pink: m['wire.colour.pink'],
  brown: m['wire.colour.brown'],
  greenYellow: m['wire.colour.greenYellow'],
};

export function colourName(colour: WireColour): string {
  return NAMES[colour.id]?.() ?? colour.hex;
}
