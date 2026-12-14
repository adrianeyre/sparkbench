import type { Circuit, Component, ConnectionPointRef, Placement, Wire } from '../../model/circuit';
import { evaluateCheck } from '../../model/checks/evaluate';
import type { MeasurementSample } from '../../model/checks/types';
import { occupiedSeats, type Command } from '../../model/commands/commands';
import type { DefinitionRegistry } from '../../model/definitions/types';
import { withDefaults } from '../../model/definitions/values';
import { suggestWireColour } from '../../model/wires';
import type { Ghost, MissionStep } from '../content/types';

/**
 * "Do this Step" (#188): what pressing it would do to the Circuit.
 *
 * - `none`: nothing to do. The Step has no Ghost hint, the Circuit already
 *   meets its check, or everything the Ghost shows is already there.
 * - `blocked`: a Hole the Ghost hint uses already holds another Pin or Wire.
 * - `command`: one `buildStep` command adding what is missing.
 */
export type DoStepPlan =
  | { readonly type: 'none' }
  | { readonly type: 'blocked' }
  | { readonly type: 'command'; readonly command: Command };

export interface DoStepOptions {
  readonly circuit: Circuit;
  readonly step: MissionStep;
  readonly definitions: DefinitionRegistry;
  /** New Component and Wire ids. */
  readonly ids: () => string;
  /** The current Run's samples, for the Step's check. */
  readonly samples?: readonly MeasurementSample[];
  readonly damaged?: ReadonlySet<string>;
}

const NONE: DoStepPlan = Object.freeze({ type: 'none' });

/** Plans the Step's Ghost hint as one undoable command. Never changes the Circuit itself. */
export function planDoStep(options: DoStepOptions): DoStepPlan {
  const { circuit, step, definitions } = options;
  if (step.ghost.length === 0) return NONE;
  const meets = evaluateCheck(step.check, {
    circuit,
    definitions,
    samples: options.samples ?? [],
    ...(options.damaged && { damaged: options.damaged }),
  });
  if (meets.pass) return NONE;

  const components: Component[] = [];
  const wires: Wire[] = [];
  /** Holes the new Components and Wires take, per Board. */
  const taking: { boardId: string; key: string }[] = [];
  let working = circuit;
  /** A Ghost on a pad-only Board (a stripboard, #268) seats its Pins on Pads. */
  const padIds = (boardId: string): ReadonlySet<string> => {
    const kind = circuit.boards.find((b) => b.id === boardId)?.kind;
    const def = kind ? definitions.board(kind) : undefined;
    return new Set(def?.pads ?? []);
  };
  for (const ghost of step.ghost) {
    if (ghost.type === 'component') {
      if (hasComponent(working, ghost)) continue;
      const definition = definitions.component(ghost.definitionId);
      if (!definition) return { type: 'blocked' };
      const pads = padIds(ghost.boardId);
      const placement: Placement = {
        type: 'board',
        boardId: ghost.boardId,
        pins: Object.fromEntries(
          Object.entries(ghost.pins).map(([pin, id]) => [
            pin,
            pads.has(id) ? { type: 'pad', padId: id } : { type: 'hole', holeId: id },
          ]),
        ),
      };
      const component: Component = {
        id: options.ids(),
        definitionId: ghost.definitionId,
        placement,
        rotation: ghost.rotation,
        settings: withDefaults(definition),
      };
      components.push(component);
      for (const id of Object.values(ghost.pins))
        taking.push({ boardId: ghost.boardId, key: `${pads.has(id) ? 'Pad' : 'Hole'} ${id}` });
      working = { ...working, components: [...working.components, component] };
    } else if (ghost.type === 'wire') {
      if (hasWire(working, ghost)) continue;
      const pads = padIds(ghost.boardId);
      const end = (id: string): ConnectionPointRef =>
        pads.has(id)
          ? { type: 'pad', boardId: ghost.boardId, padId: id }
          : { type: 'hole', boardId: ghost.boardId, holeId: id };
      const from = end(ghost.from);
      const to = end(ghost.to);
      const wire: Wire = {
        id: options.ids(),
        from,
        to,
        bendPoints: [],
        colour: suggestWireColour(working, from, to),
      };
      wires.push(wire);
      taking.push(
        { boardId: ghost.boardId, key: `${pads.has(ghost.from) ? 'Pad' : 'Hole'} ${ghost.from}` },
        { boardId: ghost.boardId, key: `${pads.has(ghost.to) ? 'Pad' : 'Hole'} ${ghost.to}` },
      );
      working = { ...working, wires: [...working.wires, wire] };
    } else {
      // A board on the Bench or a Wire to its header (#166): the learner
      // places those, so "Do this Step" leaves the Step to them.
      return NONE;
    }
  }
  if (components.length === 0 && wires.length === 0) return NONE;

  // Every Hole the Ghost uses must be free in the Circuit and used only once by the Ghost.
  const seen = new Set<string>();
  for (const { boardId, key } of taking) {
    if (!circuit.boards.some((b) => b.id === boardId)) return { type: 'blocked' };
    const id = `${boardId}\u0000${key}`;
    if (seen.has(id) || occupiedSeats(circuit, boardId).has(key)) return { type: 'blocked' };
    seen.add(id);
  }
  return { type: 'command', command: { type: 'buildStep', components, wires } };
}

/** A Component of the Ghost's kind already sits with its Pins in exactly the Ghost's Holes. */
function hasComponent(circuit: Circuit, ghost: Extract<Ghost, { type: 'component' }>): boolean {
  const pins = Object.entries(ghost.pins);
  return circuit.components.some((c) => {
    const p = c.placement;
    if (c.definitionId !== ghost.definitionId || p.type !== 'board' || p.boardId !== ghost.boardId)
      return false;
    return pins.every(([pin, holeId]) => {
      const seat = p.pins[pin];
      return (
        (seat?.type === 'hole' && seat.holeId === holeId) ||
        (seat?.type === 'pad' && seat.padId === holeId)
      );
    });
  });
}

/** A Wire already joins the Ghost's two Holes, either way round. */
function hasWire(circuit: Circuit, ghost: Extract<Ghost, { type: 'wire' }>): boolean {
  const at = (ref: ConnectionPointRef, holeId: string) =>
    (ref.type === 'hole' && ref.boardId === ghost.boardId && ref.holeId === holeId) ||
    (ref.type === 'pad' && ref.boardId === ghost.boardId && ref.padId === holeId);
  return circuit.wires.some(
    (w) =>
      (at(w.from, ghost.from) && at(w.to, ghost.to)) ||
      (at(w.from, ghost.to) && at(w.to, ghost.from)),
  );
}
