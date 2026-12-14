/** Shorthand for the Components Template specs use most (ADR-0052). */
import type { PartSpec, Settings } from '../layout';

export const res = (id: string, a: string, b: string, resistance: number): PartSpec => ({
  id,
  def: 'resistor',
  pins: { '1': a, '2': b },
  settings: { resistance },
});

export const led = (id: string, anode: string, cathode: string, colour = 'red'): PartSpec => ({
  id,
  def: 'led',
  pins: { anode, cathode },
  settings: { colour },
});

/** An LED with its series resistor, from `from` to `to`. */
export const ledWithResistor = (
  id: string,
  from: string,
  to = '-',
  colour = 'red',
  resistance = 470,
): PartSpec[] => [
  res(`${id}-resistor`, from, `${id}-a`, resistance),
  led(id, `${id}-a`, to, colour),
];

export const cap = (
  id: string,
  positive: string,
  negative: string,
  capacitance: number,
): PartSpec => ({
  id,
  def: 'capacitor',
  pins: { positive, negative },
  settings: { capacitance },
});

export const ceramic = (id: string, a: string, b: string, capacitance: number): PartSpec => ({
  id,
  def: 'ceramic-capacitor',
  pins: { '1': a, '2': b },
  settings: { capacitance },
});

export const npn = (id: string, collector: string, base: string, emitter = '-'): PartSpec => ({
  id,
  def: 'npn-transistor',
  pins: { collector, base, emitter },
});

export const pnp = (id: string, collector: string, base: string, emitter = '+'): PartSpec => ({
  id,
  def: 'pnp-transistor',
  pins: { collector, base, emitter },
});

export const diode = (id: string, anode: string, cathode: string, def = 'diode'): PartSpec => ({
  id,
  def,
  pins: { anode, cathode },
});

export const pot = (
  id: string,
  a: string,
  wiper: string,
  b: string,
  resistance = 10000,
  def = 'potentiometer',
): PartSpec => ({
  id,
  def,
  pins: { '1': a, wiper, '2': b },
  settings: { resistance, wiper: 0.5 },
});

export const button = (id: string, a: string, b: string): PartSpec => ({
  id,
  def: 'push-button',
  pins: { '1': a, '2': b },
});

export const toggle = (id: string, a: string, b: string, on = false): PartSpec => ({
  id,
  def: 'toggle-switch',
  pins: { '1': a, '2': b },
  settings: { on },
});

export const part = (
  id: string,
  def: string,
  pins: Record<string, string>,
  settings?: Settings,
): PartSpec => (settings ? { id, def, pins, settings } : { id, def, pins });

/** A 555 timer as an astable: R1 from + to discharge, R2 to the timing capacitor. */
export const astable555 = (
  id: string,
  out: string,
  r1: number,
  r2: number,
  c: number,
  opts: { reset?: string; ceramicCap?: boolean } = {},
): PartSpec[] => [
  part(id, 'timer-555', {
    '1': '-',
    '2': `${id}-thr`,
    '3': out,
    '4': opts.reset ?? '+',
    '6': `${id}-thr`,
    '7': `${id}-dis`,
    '8': '+',
  }),
  res(`${id}-r1`, '+', `${id}-dis`, r1),
  res(`${id}-r2`, `${id}-dis`, `${id}-thr`, r2),
  opts.ceramicCap ? ceramic(`${id}-c`, `${id}-thr`, '-', c) : cap(`${id}-c`, `${id}-thr`, '-', c),
];

/** The 74HC08/32/00/86 (and CD40xx) gate pins: [A, B, Y] for each of the four gates. */
export const QUAD_GATE_PINS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['9', '10', '8'],
  ['12', '13', '11'],
] as const;
export const CD40_GATE_PINS = [
  ['1', '2', '3'],
  ['5', '6', '4'],
  ['8', '9', '10'],
  ['12', '13', '11'],
] as const;
/** The 74HC02's [A, B, Y]. */
export const NOR_GATE_PINS = [
  ['2', '3', '1'],
  ['5', '6', '4'],
  ['8', '9', '10'],
  ['11', '12', '13'],
] as const;
/** The 74HC04/74HC14/CD4069's [A, Y]. */
export const HEX_PINS = [
  ['1', '2'],
  ['3', '4'],
  ['5', '6'],
  ['9', '8'],
  ['11', '10'],
  ['13', '12'],
] as const;

/**
 * A 14-Pin gate chip with power on 14 and 7. `gates` gives each used gate's
 * nets as [A, B, Y]. Unused gates are left unconnected, as the simulated
 * chips read a floating input as low; a Wire for each would clutter the Board.
 */
export function quadGate(
  id: string,
  def: string,
  gates: readonly (readonly [string, string, string] | null)[],
  layout: readonly (readonly [string, string, string])[] = QUAD_GATE_PINS,
): PartSpec {
  const pins: Record<string, string> = { '14': '+', '7': '-' };
  layout.forEach(([a, b, y], i) => {
    const g = gates[i];
    if (!g) return;
    pins[a] = g[0];
    pins[b] = g[1];
    pins[y] = g[2];
  });
  return part(id, def, pins);
}

/** A hex inverter: `gates` gives each used inverter's [A, Y]. */
export function hex(
  id: string,
  def: string,
  gates: readonly (readonly [string, string] | null)[],
): PartSpec {
  const pins: Record<string, string> = { '14': '+', '7': '-' };
  HEX_PINS.forEach(([a, y], i) => {
    const g = gates[i];
    if (!g) return;
    pins[a] = g[0];
    pins[y] = g[1];
  });
  return part(id, def, pins);
}
