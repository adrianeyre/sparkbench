import type { Circuit } from './circuit';
import type { DefinitionRegistry } from './definitions/types';
import { connectionPointKey, deriveNetlist, pinKey } from './netlist/deriveNetlist';

/**
 * Auto-wire assist (#115, PRD WB-9): suggests the next likely Wire, such as
 * an LED's free cathode to the nearest − rail. A suggestion is only data: the
 * Bench draws it as a Ghost Wire, and accepting it adds the Wire through a
 * command like any other edit.
 */
export interface WireSuggestion {
  /** Stable for the same suggestion, so a dismissed one stays dismissed. */
  readonly key: string;
  readonly componentId: string;
  readonly pinId: string;
  readonly boardId: string;
  /** A free Hole in the Pin's strip. */
  readonly from: string;
  /** A free Hole on the nearest rail of the right sign. */
  readonly to: string;
  readonly rail: '+' | '-';
  /**
   * Instead of a rail, a free header Pin of a board on the Bench (#166): its
   * GND, or its Logic voltage supply. `to` is then empty.
   */
  readonly toPin?: { readonly componentId: string; readonly pinId: string };
}

/** A free header Pin of a board on the Bench for a rail of that sign, or null (#166). */
function benchHeaderFor(
  circuit: Circuit,
  definitions: DefinitionRegistry,
  rail: '+' | '-',
): { componentId: string; pinId: string } | null {
  const taken = new Set(
    circuit.wires.flatMap((w) =>
      [w.from, w.to].flatMap((r) => (r.type === 'pin' ? [`${r.componentId}:${r.pinId}`] : [])),
    ),
  );
  for (const c of circuit.components) {
    const def = definitions.component(c.definitionId);
    if (!def || def.mount !== 'bench' || !def.board) continue;
    const supply = def.board.logicVoltage >= 4.5 ? '5V' : '3V3';
    const wanted = (id: string) => (rail === '-' ? /^GND(_\d+)?$/.test(id) : id === supply);
    const pin = def.pins.find((p) => wanted(p.id) && !taken.has(`${c.id}:${p.id}`));
    if (pin) return { componentId: c.id, pinId: pin.id };
  }
  return null;
}

/**
 * Pins that usually go to 0 V, and those that usually go to the + supply. An
 * LED's anode is left out on purpose: straight to + would leave it without a
 * resistor.
 */
const TO_MINUS = new Set(['cathode', 'negative', 'gnd', 'emitter']);
const TO_PLUS = new Set(['positive', 'vcc']);
const RAIL_PREFIXES = ['tp', 'tn', 'bp', 'bn'];
const isRail = (strip: readonly string[], prefixes = RAIL_PREFIXES) =>
  prefixes.some((p) => strip[0]?.startsWith(p) && /^\d+$/.test(strip[0].slice(p.length)));

/**
 * The first Pin on a Board that is joined to nothing else and usually goes to
 * a supply rail, with the Wire that would join it; null if there is none.
 * `skip` lists suggestion keys the user dismissed.
 */
export function suggestNextWire(
  circuit: Circuit,
  definitions: DefinitionRegistry,
  skip: ReadonlySet<string> = new Set(),
): WireSuggestion | null {
  const netlist = deriveNetlist(circuit, definitions);
  const nets = new Map(netlist.nets.map((n) => [n.id, n]));
  // Holes already holding a Pin or a Wire end.
  const used = new Set<string>();
  for (const c of circuit.components) {
    if (c.placement.type !== 'board') continue;
    for (const seat of Object.values(c.placement.pins))
      used.add(`${c.placement.boardId}:${seat.type === 'hole' ? seat.holeId : seat.padId}`);
  }
  for (const w of circuit.wires)
    for (const end of [w.from, w.to])
      if (end.type !== 'pin')
        used.add(`${end.boardId}:${end.type === 'hole' ? end.holeId : end.padId}`);

  for (const component of circuit.components) {
    if (component.placement.type !== 'board') continue;
    const definition = definitions.component(component.definitionId);
    const board = circuit.boards.find(
      (b) => component.placement.type === 'board' && b.id === component.placement.boardId,
    );
    const boardDef = board && definitions.board(board.kind);
    if (!definition || !board || !boardDef) continue;
    const position = new Map(boardDef.layout.holes.map((h) => [h.id, h]));
    for (const pin of definition.pins) {
      const rail = TO_MINUS.has(pin.id) ? '-' : TO_PLUS.has(pin.id) ? '+' : null;
      if (!rail || pin.optional) continue;
      const net = nets.get(netlist.pinNet.get(pinKey(component.id, pin.id)) ?? '');
      if (net?.pins.some((p) => p.componentId !== component.id) ?? true) continue;
      const seat = component.placement.pins[pin.id];
      if (!seat || seat.type !== 'hole') continue;
      const key = `${component.id}:${pin.id}`;
      if (skip.has(key)) continue;
      const at = position.get(seat.holeId);
      const strip = boardDef.connectionGroups.find((g) => g.includes(seat.holeId));
      // Already on a rail: nothing to suggest.
      if (!at || !strip || isRail(strip)) continue;
      // Rails are the strips whose Holes are named for their sign (`tn…`, `bn…`, `tp…`, `bp…`).
      const prefixes = rail === '-' ? ['tn', 'bn'] : ['tp', 'bp'];
      const rails = boardDef.connectionGroups.filter((g) => isRail(g, prefixes));
      const netOfHole = (id: string) =>
        netlist.netOf.get(connectionPointKey({ type: 'hole', boardId: board.id, holeId: id }));
      // Already joined to a rail of that sign (through Wires): nothing to suggest.
      const pinNetId = netlist.pinNet.get(pinKey(component.id, pin.id));
      if (rails.some((g) => g.some((id) => netOfHole(id) === pinNetId))) continue;
      // A rail already joined to another Component (the supply) beats a nearer empty one.
      const powered = (g: readonly string[]) =>
        nets.get(netOfHole(g[0]!) ?? '')?.pins.some((p) => p.componentId !== component.id) ?? false;
      const free = (id: string) => !used.has(`${board.id}:${id}`);
      const distance = (id: string) => {
        const p = position.get(id);
        return p ? Math.hypot(p.x - at.x, p.z - at.z) : Infinity;
      };
      const candidates = rails.flatMap((g) =>
        g.filter(free).map((id) => ({ id, powered: powered(g), d: distance(id) })),
      );
      const best = candidates.sort((a, b) => Number(b.powered) - Number(a.powered) || a.d - b.d)[0];
      // No powered rail, but a board on the Bench: its header is the supply (#166).
      const header = best?.powered ? null : benchHeaderFor(circuit, definitions, rail);
      if (header) {
        const from = strip.find((id) => id !== seat.holeId && free(id));
        if (from)
          return {
            key,
            componentId: component.id,
            pinId: pin.id,
            boardId: board.id,
            from,
            to: '',
            rail,
            toPin: header,
          };
      }
      const to = best?.id;
      if (!to) continue;
      // Start from the free Hole in the Pin's strip nearest that rail.
      const toPosition = position.get(to)!;
      const from = strip
        .filter((id) => id !== seat.holeId && free(id))
        .sort((a, b) => {
          const pa = position.get(a)!;
          const pb = position.get(b)!;
          return Math.abs(pa.z - toPosition.z) - Math.abs(pb.z - toPosition.z);
        })[0];
      if (!from) continue;
      return { key, componentId: component.id, pinId: pin.id, boardId: board.id, from, to, rail };
    }
  }
  return null;
}
