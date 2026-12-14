import type { Board, Circuit, Component, Placement } from './circuit';
import type { DefinitionRegistry } from './definitions/types';
import { deriveNetlist } from './netlist/deriveNetlist';
import { liftedPosition } from './shields';

/**
 * Assembly (#83, PRD §6.8): a Circuit's Components are taken out to a tray and
 * the learner puts each back and solders it. A Component is back in place when
 * every Pin sits in the same Net as before, worked out from the Boards and
 * Wires alone (ADR-0017: topology, not exact Holes). One Hole along the same
 * strip is fine; a reversed LED is not.
 */

/** Where the tray is on the Bench: a row in front of the Board (mm). */
export const TRAY_Z = 72;
export const TRAY_START_X = -84;
export const TRAY_SPACING = 24;

/** Components that go to the tray: the ones mounted on a Board. */
export function trayComponents(circuit: Circuit): Component[] {
  return circuit.components.filter((c) => c.placement.type === 'board');
}

/** Shields stacked on a board (#267): Assembly takes each off before its board. */
export function stackedShields(circuit: Circuit): Board[] {
  return circuit.boards.filter((b) => b.stackedOn !== undefined);
}

/**
 * The Circuit taken apart: every stacked Shield is taken off its board first
 * and lies on the Bench in front of it (#267), then every Board-mounted
 * Component lies in the tray on the Bench, in order; Wires and loose
 * Components (a battery, a board) stay put. Wires to a tray Component's Pins
 * are dropped (they come back with the Circuit).
 */
export function disassemble(circuit: Circuit): Circuit {
  const tray = new Set(trayComponents(circuit).map((c) => c.id));
  let slot = 0;
  return {
    ...circuit,
    boards: circuit.boards.map((b) => {
      if (b.stackedOn === undefined) return b;
      const { stackedOn, ...rest } = b;
      const host = circuit.components.find((c) => c.id === stackedOn);
      return { ...rest, position: host ? liftedPosition(host) : { ...b.position, y: 0 } };
    }),
    components: circuit.components.map((c) =>
      tray.has(c.id)
        ? {
            ...c,
            rotation: 0,
            placement: {
              type: 'bench',
              position: { x: TRAY_START_X + TRAY_SPACING * slot++, y: 0, z: TRAY_Z },
            },
          }
        : c,
    ),
    wires: circuit.wires.filter(
      (w) => ![w.from, w.to].some((end) => end.type === 'pin' && tray.has(end.componentId)),
    ),
    // A Component lifted off its Pads leaves its solder behind (#104).
    ...(circuit.joints ? { joints: circuit.joints.filter((j) => !tray.has(j.componentId)) } : {}),
  };
}

/** Pin pairs whose direction matters (an LED, an electrolytic capacitor, a battery). */
const POLARISED: readonly (readonly [string, string])[] = [
  ['anode', 'cathode'],
  ['positive', 'negative'],
];

export type PlacementVerdict =
  | { readonly ok: true }
  /** Each Pin landed where the other one should be: a polarised part the wrong way round. */
  | { readonly ok: false; readonly reason: 'reversed'; readonly pins: readonly [string, string] }
  /** A Pin isn't joined to what it was joined to. */
  | { readonly ok: false; readonly reason: 'wrongPlace'; readonly pins: readonly string[] };

/**
 * Net of each Hole or Pad from the Boards, Wires and loose Components only, so
 * the answer doesn't depend on which tray Components are already back.
 */
export class AssemblyTarget {
  readonly circuit: Circuit;
  readonly #definitions: DefinitionRegistry;
  readonly #netOf: ReadonlyMap<string, string>;

  constructor(circuit: Circuit, definitions: DefinitionRegistry) {
    this.circuit = circuit;
    this.#definitions = definitions;
    // Taken apart, with the tray Components (and their Wires and solder) left out,
    // and each Shield back on its board (#267): it goes back on after its board.
    const apart = disassemble(circuit);
    const skeleton: Circuit = {
      ...apart,
      boards: circuit.boards,
      components: circuit.components.filter((c) => c.placement.type !== 'board'),
    };
    this.#netOf = deriveNetlist(skeleton, definitions).netOf;
  }

  /** The Component as it was before Assembly started. */
  original(componentId: string): Component | undefined {
    return this.circuit.components.find((c) => c.id === componentId);
  }

  #seatNet(placement: Placement, pinId: string): string | undefined {
    if (placement.type !== 'board') return undefined;
    const seat = placement.pins[pinId];
    if (!seat) return undefined;
    const key =
      seat.type === 'hole'
        ? `hole:${placement.boardId}:${seat.holeId}`
        : `pad:${placement.boardId}:${seat.padId}`;
    return this.#netOf.get(key) ?? key;
  }

  /** Whether putting `componentId` at `placement` restores its connections. */
  check(componentId: string, placement: Placement): PlacementVerdict {
    const original = this.original(componentId);
    const definition = original && this.#definitions.component(original.definitionId);
    if (!original || !definition || original.placement.type !== 'board')
      return { ok: false, reason: 'wrongPlace', pins: [] };
    const pins = definition.pins.map((p) => p.id);
    const want = (pin: string) => this.#seatNet(original.placement, pin);
    const got = (pin: string) => this.#seatNet(placement, pin);
    const wrong = pins.filter((pin) => want(pin) === undefined || want(pin) !== got(pin));
    if (wrong.length === 0) return { ok: true };

    if (pins.length === 2) {
      const [a, b] = pins as [string, string];
      const swapped = want(a) === got(b) && want(b) === got(a);
      if (swapped) {
        const polarised = POLARISED.some(([x, y]) => pins.includes(x) && pins.includes(y));
        // A resistor or a switch works either way round.
        if (!polarised) return { ok: true };
        return { ok: false, reason: 'reversed', pins: [a, b] };
      }
    }
    return { ok: false, reason: 'wrongPlace', pins: wrong };
  }
}

/** One Assembly's progress: Shields back on their boards, Components back in place, and Pins soldered. */
export interface AssemblyProgress {
  /** Shields stacked back on the board they came off (#267), of `shields`. */
  readonly stacked: number;
  readonly shields: number;
  readonly placed: number;
  readonly components: number;
  readonly soldered: number;
  readonly pins: number;
  readonly complete: boolean;
}

export function assemblyProgress(
  target: AssemblyTarget,
  current: Circuit,
  definitions: DefinitionRegistry,
  soldered: ReadonlySet<string>,
): AssemblyProgress {
  const items = trayComponents(target.circuit);
  const shields = stackedShields(target.circuit);
  const stacked = shields.filter((s) =>
    current.boards.some((b) => b.id === s.id && b.stackedOn === s.stackedOn),
  ).length;
  let placed = 0;
  let pins = 0;
  let done = 0;
  for (const item of items) {
    const definition = definitions.component(item.definitionId);
    const count = definition?.pins.length ?? 0;
    pins += count;
    const now = current.components.find((c) => c.id === item.id);
    if (now && now.placement.type === 'board' && target.check(item.id, now.placement).ok) {
      placed += 1;
      for (const pin of definition?.pins ?? [])
        if (soldered.has(solderKey(item.id, pin.id))) done += 1;
    }
  }
  return {
    stacked,
    shields: shields.length,
    placed,
    components: items.length,
    soldered: done,
    pins,
    complete:
      items.length > 0 && stacked === shields.length && placed === items.length && done === pins,
  };
}

export const solderKey = (componentId: string, pinId: string) => `${componentId}:${pinId}`;
