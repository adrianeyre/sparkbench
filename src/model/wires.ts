import type { Circuit, ConnectionPointRef } from './circuit';
import { MAINS_WIRE_COLOURS, householdComponents } from './definitions/household';

const HOUSEHOLD_IDS = new Set(householdComponents.map((d) => d.id));

/**
 * A non-colour cue drawn along a Wire so Wires can be told apart without
 * colour (PRD §7): rings, dashes or a spiral stripe in a contrasting shade.
 */
export type WirePattern =
  'solid' | 'dash' | 'dot' | 'longDash' | 'double' | 'spiral' | 'dashDot' | 'band';

export interface WireColour {
  readonly id: string;
  readonly hex: string;
  /** Paraglide message key for the colour's name. */
  readonly nameKey: string;
  readonly pattern: WirePattern;
}

/**
 * The Wire palette (#28): eight colours that stay distinguishable with
 * deuteranopia, protanopia and tritanopia (minimum pairwise CIEDE2000 ΔE ≥ 20
 * under each simulation; see `wires.test.ts`), each with its own pattern.
 */
export const WIRE_PALETTE: readonly WireColour[] = [
  { id: 'red', hex: '#d62828', nameKey: 'wire.colour.red', pattern: 'solid' },
  { id: 'black', hex: '#1a1a1a', nameKey: 'wire.colour.black', pattern: 'dash' },
  { id: 'white', hex: '#f0f0f0', nameKey: 'wire.colour.white', pattern: 'dot' },
  { id: 'blue', hex: '#4433ee', nameKey: 'wire.colour.blue', pattern: 'longDash' },
  { id: 'green', hex: '#88ee22', nameKey: 'wire.colour.green', pattern: 'double' },
  { id: 'purple', hex: '#665566', nameKey: 'wire.colour.purple', pattern: 'spiral' },
  { id: 'grey', hex: '#889988', nameKey: 'wire.colour.grey', pattern: 'dashDot' },
  { id: 'pink', hex: '#ff99ff', nameKey: 'wire.colour.pink', pattern: 'band' },
];

export const WIRE_RED = WIRE_PALETTE[0]!.hex;
export const WIRE_BLACK = WIRE_PALETTE[1]!.hex;

/**
 * Household wiring colours (#192): brown live, blue neutral and
 * green-and-yellow earth, keyed as `MAINS_WIRE_COLOURS` names them. Blue is
 * the palette's blue; brown and green-and-yellow are kept apart from the
 * eight-colour palette, whose colour-vision limits they would break, but
 * they still have names and patterns.
 */
export const MAINS_WIRE_PALETTE: readonly WireColour[] = [
  { id: 'brown', hex: '#6b3a14', nameKey: 'wire.colour.brown', pattern: 'solid' },
  WIRE_PALETTE[3]!,
  { id: 'greenYellow', hex: '#9acd32', nameKey: 'wire.colour.greenYellow', pattern: 'spiral' },
];

/** The hex colour of a mains Wire colour id (`brown`, `blue`, `greenYellow`). */
export function mainsWireHex(id: 'brown' | 'blue' | 'greenYellow'): string {
  return MAINS_WIRE_PALETTE.find((c) => c.id === id)!.hex;
}

/** The palette entry for a hex colour (case-insensitive), if it is one of ours. */
export function wireColour(hex: string): WireColour | undefined {
  const lower = hex.toLowerCase();
  return (
    WIRE_PALETTE.find((c) => c.hex === lower) ?? MAINS_WIRE_PALETTE.find((c) => c.hex === lower)
  );
}

/** Which mains conductor a household Component's Pin carries, from its id (L, N, E and variants). */
export function mainsRole(
  circuit: Circuit,
  ref: ConnectionPointRef,
): 'live' | 'neutral' | 'earth' | null {
  if (ref.type !== 'pin') return null;
  const component = circuit.components.find((c) => c.id === ref.componentId);
  if (!component || !HOUSEHOLD_IDS.has(component.definitionId)) return null;
  const tail = ref.pinId.replace(/^(pin|out\d?)/, '').replace(/\d+$/, '');
  if (/^L(in|out)?$/.test(tail)) return 'live';
  if (/^N(in|out)?$/.test(tail)) return 'neutral';
  if (tail === 'E') return 'earth';
  return null;
}

/** Breadboard rail Hole ids: `tp…`/`bp…` are + rails, `tn…`/`bn…` are − rails. */
function railSign(ref: ConnectionPointRef): '+' | '-' | null {
  if (ref.type !== 'hole') return null;
  if (/^(tp|bp)\d+$/.test(ref.holeId)) return '+';
  if (/^(tn|bn)\d+$/.test(ref.holeId)) return '-';
  return null;
}

/**
 * The suggested colour for a new Wire (#28): red when it touches a + rail,
 * black for a − rail, otherwise the next palette colour after red and black,
 * cycling with the number of Wires already on the Bench.
 */
export function suggestWireColour(
  circuit: Circuit,
  from: ConnectionPointRef,
  to: ConnectionPointRef,
): string {
  // Household wiring (#192): brown live, blue neutral, green-and-yellow earth.
  for (const ref of [from, to]) {
    const role = mainsRole(circuit, ref);
    if (role) return mainsWireHex(MAINS_WIRE_COLOURS[role]);
  }
  const signs = [railSign(from), railSign(to)];
  if (signs.includes('+')) return WIRE_RED;
  if (signs.includes('-')) return WIRE_BLACK;
  const others = WIRE_PALETTE.slice(2);
  return others[circuit.wires.length % others.length]!.hex;
}
