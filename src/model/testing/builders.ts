/**
 * Test helpers for building Circuits. Not used by app code.
 */
import type {
  Board,
  Circuit,
  Component,
  ConnectionPointRef,
  SettingValue,
  SolderBridge,
  SolderJoint,
  TrackCut,
  Wire,
} from '../circuit';
import { defaultSettings } from '../definitions/params';
import { builtInDefinitions } from '../definitions';
import { sequentialIds, type IdGenerator } from '../ids';

export function breadboardAt(id = 'bb'): Board {
  return { id, kind: 'breadboard', position: { x: 0, y: 0, z: 0 }, rotation: 0 };
}

export function perfboardAt(id = 'pb', z = -120): Board {
  return { id, kind: 'perfboard', position: { x: 0, y: 0, z }, rotation: 0 };
}

export function stripboardAt(id = 'sb', z = -120): Board {
  return { id, kind: 'stripboard', position: { x: 0, y: 0, z }, rotation: 0 };
}

export const cut = (id: string, hole: string, boardId = 'sb'): TrackCut => ({ id, boardId, hole });

/** A Component on perfboard `boardId` with each listed Pin on the given Pad (unsoldered). */
export function onPads(
  id: string,
  definitionId: string,
  pads: Readonly<Record<string, string>>,
  settings: Readonly<Record<string, SettingValue>> = {},
  boardId = 'pb',
): Component {
  const component = onBoard(id, definitionId, {}, settings, boardId);
  const pins = Object.fromEntries(
    Object.entries(pads).map(([pin, padId]) => [pin, { type: 'pad' as const, padId }]),
  );
  return { ...component, placement: { type: 'board', boardId, pins } };
}

export const pad = (padId: string, boardId = 'pb'): ConnectionPointRef => ({
  type: 'pad',
  boardId,
  padId,
});

export const joint = (id: string, componentId: string, pinId: string): SolderJoint => ({
  id,
  componentId,
  pinId,
});

export const bridge = (id: string, from: string, to: string, boardId = 'pb'): SolderBridge => ({
  id,
  boardId,
  from,
  to,
});

/** A Component on board `boardId` with each listed Pin in the given Hole. */
export function onBoard(
  id: string,
  definitionId: string,
  holes: Readonly<Record<string, string>>,
  settings: Readonly<Record<string, SettingValue>> = {},
  boardId = 'bb',
): Component {
  const definition = builtInDefinitions.component(definitionId);
  if (!definition) throw new Error(`Unknown definition '${definitionId}'`);
  const pins = Object.fromEntries(
    Object.entries(holes).map(([pin, holeId]) => [pin, { type: 'hole' as const, holeId }]),
  );
  return {
    id,
    definitionId,
    placement: { type: 'board', boardId, pins },
    rotation: 0,
    settings: { ...defaultSettings(definition), ...settings },
  };
}

/** A Component lying on the Bench, connected only by Wires. */
export function onBench(
  id: string,
  definitionId: string,
  settings: Readonly<Record<string, SettingValue>> = {},
): Component {
  const definition = builtInDefinitions.component(definitionId);
  if (!definition) throw new Error(`Unknown definition '${definitionId}'`);
  return {
    id,
    definitionId,
    placement: { type: 'bench', position: { x: 0, y: 0, z: 0 } },
    rotation: 0,
    settings: { ...defaultSettings(definition), ...settings },
  };
}

export const hole = (holeId: string, boardId = 'bb'): ConnectionPointRef => ({
  type: 'hole',
  boardId,
  holeId,
});
export const pin = (componentId: string, pinId: string): ConnectionPointRef => ({
  type: 'pin',
  componentId,
  pinId,
});

export function wire(id: string, from: ConnectionPointRef, to: ConnectionPointRef): Wire {
  return { id, from, to, bendPoints: [], colour: '#cc3333' };
}

export function circuit(parts: Partial<Circuit>): Circuit {
  return {
    boards: parts.boards ?? [],
    components: parts.components ?? [],
    wires: parts.wires ?? [],
    ...(parts.joints && { joints: parts.joints }),
    ...(parts.bridges && { bridges: parts.bridges }),
    ...(parts.cuts && { cuts: parts.cuts }),
    ...(parts.arena && { arena: parts.arena }),
  };
}

/** Battery + resistor + LED on a breadboard: the first Mission's Circuit. */
export function ledCircuit(
  resistance: number | null,
  supply = 9,
  ids: IdGenerator = sequentialIds('w'),
): Circuit {
  // Battery + to the top + rail, − to the top − rail by flying leads (Wires).
  const components: Component[] = [onBench('bat', 'battery', { voltage: supply })];
  const wires: Wire[] = [
    wire(ids(), pin('bat', 'positive'), hole('tp1')),
    wire(ids(), pin('bat', 'negative'), hole('tn1')),
  ];
  if (resistance === null) {
    components.push(onBoard('led', 'led', { anode: 'a10', cathode: 'a11' }));
    wires.push(wire(ids(), hole('tp2'), hole('b10')));
  } else {
    components.push(onBoard('r1', 'resistor', { '1': 'a5', '2': 'a10' }, { resistance }));
    components.push(onBoard('led', 'led', { anode: 'b10', cathode: 'b11' }));
    wires.push(wire(ids(), hole('tp2'), hole('c5')));
  }
  wires.push(wire(ids(), hole('c11'), hole('tn2')));
  return circuit({ boards: [breadboardAt()], components, wires });
}
