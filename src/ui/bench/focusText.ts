/**
 * Words for what has keyboard focus on the Bench (#105), read out by screen
 * readers from an off-screen live region: "Hole E12", "Hole B14: LED, Anode".
 */
import type { Circuit } from '../../model/circuit';
import { definitions } from '../../model';
import type { BenchFocus, PlacementStatus } from '../../scene';
import { BENCH_PINS } from '../../scene/bench-pin';
import { m } from '../../paraglide/messages.js';
import { text } from '../componentText';
import { componentName } from '../labels';
import { pinName } from '../pinText';
import { featureName, featurePurpose } from '../featureText';

const RAILS: Readonly<Record<string, () => string>> = {
  tp: m['bench.focus.rail.tp'],
  tn: m['bench.focus.rail.tn'],
  bp: m['bench.focus.rail.bp'],
  bn: m['bench.focus.rail.bn'],
};

/** A Hole by its row and column ("Hole E12") or its place on a rail ("Hole 5 on the top + rail"). */
export function holeText(circuit: Circuit, boardId: string, holeId: string): string {
  if (boardId === BENCH_PINS) {
    // A terminal of a Component standing on the Bench (a household Component's
    // screw terminal, a Robot chassis's): it has no Hole. "Robot chassis, terminal Left motor +".
    const [componentId = '', pinId = ''] = holeId.split(':');
    const c = circuit.components.find((x) => x.id === componentId);
    return m['bench.focus.terminal']({
      component: nameOf(circuit, componentId),
      pin: c ? pinName(c.definitionId, pinId) : pinId,
    });
  }
  // A header Pin of a board on the Bench (#166): its "Board" is `@<componentId>`.
  if (boardId.startsWith('@')) {
    const c = circuit.components.find((x) => x.id === boardId.slice(1));
    return m['bench.focus.header']({ name: c ? (c.label ?? componentName(c.definitionId)) : '' });
  }
  const board = circuit.boards.find((b) => b.id === boardId);
  const def = board ? definitions.board(board.kind) : undefined;
  if (def?.layout.pads.some((p) => p.id === holeId)) return m['bench.focus.pad']({ pad: holeId });
  const rail = /^(tp|tn|bp|bn)(\d+)$/.exec(holeId);
  if (rail) return m['bench.focus.railHole']({ n: rail[2]!, rail: RAILS[rail[1]!]!() });
  const terminal = /^([a-z])(\d+)$/.exec(holeId);
  return m['bench.focus.hole']({
    hole: terminal ? `${terminal[1]!.toUpperCase()}${terminal[2]}` : holeId,
  });
}

function nameOf(circuit: Circuit, componentId: string): string {
  const c = circuit.components.find((x) => x.id === componentId);
  return c ? (c.label ?? componentName(c.definitionId)) : componentId;
}

/** "Hole E12", "Hole B14: LED, Anode", "Breadboard, Board 1 of 2…". */
export function focusText(circuit: Circuit, focus: BenchFocus): string {
  if (focus.type === 'board') {
    const board = circuit.boards.find((b) => b.id === focus.boardId);
    const def = board ? definitions.board(board.kind) : undefined;
    return m['bench.focus.board']({
      name: def ? text(def.nameKey) : focus.boardId,
      index: focus.index + 1,
      count: focus.count,
    });
  }
  if (focus.type === 'feature') {
    const c = circuit.components.find((x) => x.id === focus.componentId);
    const feature = c
      ? definitions
          .component(c.definitionId)
          ?.boardBody?.features.find((f) => f.id === focus.featureId)
      : undefined;
    return feature
      ? m['bench.focus.feature']({
          feature: featureName(feature),
          purpose: featurePurpose(feature),
        })
      : focus.featureId;
  }
  const where = holeText(circuit, focus.boardId, focus.holeId);
  if (focus.boardId === BENCH_PINS) return where;
  if (focus.pin) {
    const c = circuit.components.find((x) => x.id === focus.pin!.componentId);
    return m['bench.focus.pin']({
      where,
      component: nameOf(circuit, focus.pin.componentId),
      pin: c ? pinName(c.definitionId, focus.pin.pinId) : focus.pin.pinId,
    });
  }
  return focus.free ? where : m['bench.focus.taken']({ where });
}

/** Each Pin and its Hole: "Anode in Hole B14, Cathode in Hole B15". */
function pinsText(
  circuit: Circuit,
  definitionId: string,
  boardId: string,
  pins: Readonly<Record<string, string | null>>,
): string | null {
  const parts: string[] = [];
  for (const [pinId, hole] of Object.entries(pins)) {
    if (!hole) return null;
    parts.push(
      m['bench.focus.pinIn']({
        pin: pinName(definitionId, pinId),
        where: holeText(circuit, boardId, hole),
      }),
    );
  }
  return parts.join(', ');
}

/** Where a selected Component sits: "LED: Anode in Hole B14, Cathode in Hole B15". */
export function componentText(circuit: Circuit, componentId: string): string | null {
  const c = circuit.components.find((x) => x.id === componentId);
  if (!c) return null;
  const name = nameOf(circuit, componentId);
  if (c.placement.type !== 'board')
    return definitions.component(c.definitionId)?.mount === 'bench'
      ? m['bench.focus.onBench']({ name })
      : m['bench.focus.offBoard']({ name });
  const holes = Object.fromEntries(
    Object.entries(c.placement.pins).map(([pin, seat]) => [
      pin,
      seat.type === 'hole' ? seat.holeId : seat.padId,
    ]),
  );
  const pins = pinsText(circuit, c.definitionId, c.placement.boardId, holes);
  return pins ? m['bench.focus.component']({ name, pins }) : name;
}

/** Where a Component being placed would go: "LED: Anode in Hole B14, Cathode in Hole B15". */
export function placementText(circuit: Circuit, placement: PlacementStatus): string {
  const name = componentName(placement.definitionId);
  if (placement.bench)
    return placement.valid
      ? m['bench.focus.benchPlacing']({ name })
      : m['bench.focus.benchBlocked']({ name });
  const pins =
    placement.pins && placement.boardId
      ? pinsText(circuit, placement.definitionId, placement.boardId, placement.pins)
      : null;
  if (!pins) return m['bench.focus.offBoard']({ name });
  return placement.valid
    ? m['bench.focus.placing']({ name, pins })
    : m['bench.focus.placingTaken']({ name, pins });
}
