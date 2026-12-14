/**
 * Stacks a Shield onto a Template's Uno- or Mega-style board (#280, ADR-0096).
 *
 * The layout lays the Template out as usual, the board on the Bench with a
 * Wire from each of its Pins on a net. This then stacks the Shield on the
 * board with its fitted parts, moves each of those Wires from the board's Pin
 * to the stacking-header socket over it (the Pin is under the Shield), and
 * joins the Shield's own Holes (motor terminals, EXT_PWR) to their nets with
 * a Wire to a free Hole on the breadboard.
 */
import type { Board, Circuit, ConnectionPointRef, Wire } from '../../src/model/circuit';
import { breadboard } from '../../src/model/definitions/breadboard';
import { shieldBoards } from '../../src/model/definitions/starter-shields';
import { fittedComponents, stackedOnto } from '../../src/model/shields';
import type { PartSpec } from './layout';

export interface TemplateShield {
  /** Its Board id in the Circuit: `shield` unless given (its fitted parts are `<id>-<key>`). */
  readonly id?: string;
  /** The Shield's Board definition id, e.g. `motor-shield`. */
  readonly kind: string;
  /** The spec id of the board it stacks on. */
  readonly on: string;
  /** Shield Holes off the headers and the nets they join (`+`, `-` or a part's net). */
  readonly wires?: readonly (readonly [hole: string, net: string])[];
}

/** The id a stacked Shield gets in a Template's Circuit unless its spec names one. */
export const TEMPLATE_SHIELD_ID = 'shield';

const COLOURS: Readonly<Record<string, string>> = { '+': '#d62828', '-': '#1d1d1d' };

export function attachShield(
  circuit: Circuit,
  parts: readonly PartSpec[],
  shield: TemplateShield,
): Circuit {
  const def = shieldBoards.find((d) => d.id === shield.kind);
  if (!def?.shield) throw new Error(`${shield.kind} is not a Shield`);
  const host = circuit.components.find((c) => c.id === shield.on);
  if (!host) throw new Error(`no board "${shield.on}" for the ${shield.kind}`);
  const board: Board = stackedOnto(
    {
      id: shield.id ?? TEMPLATE_SHIELD_ID,
      kind: def.id,
      position: { x: 0, y: 0, z: 0 },
      rotation: 0,
      stackedOn: host.id,
    },
    host,
  );
  const holeOfPin = new Map(Object.entries(def.shield.joins).map(([hole, pin]) => [pin, hole]));
  const moved = (end: ConnectionPointRef): ConnectionPointRef => {
    if (end.type !== 'pin' || end.componentId !== host.id) return end;
    const hole = holeOfPin.get(end.pinId);
    return hole ? { type: 'hole', boardId: board.id, holeId: hole } : end;
  };
  const wires: Wire[] = circuit.wires.map((w) => ({ ...w, from: moved(w.from), to: moved(w.to) }));

  // Free breadboard Holes on each net: the strips the parts' Pins are in, and the rails.
  const used = new Set<string>(['tp1', 'tn1']);
  for (const c of circuit.components)
    if (c.placement.type === 'board')
      for (const seat of Object.values(c.placement.pins))
        if (seat.type === 'hole') used.add(seat.holeId);
  for (const w of wires)
    for (const e of [w.from, w.to]) if (e.type === 'hole' && e.boardId === 'bb') used.add(e.holeId);
  const groupOf = (hole: string) => breadboard.connectionGroups.find((g) => g.includes(hole));
  const netHoles = new Map<string, string[]>([
    ['+', [...(groupOf('tp1') ?? [])]],
    ['-', [...(groupOf('tn1') ?? [])]],
  ]);
  for (const part of parts) {
    const c = circuit.components.find((x) => x.id === part.id);
    if (!c || c.placement.type !== 'board') continue;
    for (const [pin, seat] of Object.entries(c.placement.pins)) {
      const net = part.pins[pin];
      if (!net || seat.type !== 'hole') continue;
      netHoles.set(net, [...(netHoles.get(net) ?? []), ...(groupOf(seat.holeId) ?? [])]);
    }
  }
  (shield.wires ?? []).forEach(([hole, net], i) => {
    if (!def.layout.holes.some((h) => h.id === hole))
      throw new Error(`${shield.kind} has no Hole ${hole}`);
    const free = (netHoles.get(net) ?? []).find((h) => !used.has(h));
    if (!free) throw new Error(`no free Hole on net ${net} for ${shield.kind} ${hole}`);
    used.add(free);
    wires.push({
      id: `${board.id}-w${i + 1}`,
      from: { type: 'hole', boardId: board.id, holeId: hole },
      to: { type: 'hole', boardId: 'bb', holeId: free },
      bendPoints: [],
      colour: COLOURS[net] ?? '#2a9d8f',
    });
  });

  return {
    ...circuit,
    boards: [...circuit.boards, board],
    components: [...circuit.components, ...fittedComponents(def, board)],
    wires,
  };
}
