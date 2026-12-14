import type {
  Board,
  Circuit,
  Component,
  ConnectionPointRef,
  PinSeat,
  Placement,
  Probe,
  ProgramFile,
  ProgramSource,
  SolderBridge,
  SolderJoint,
  TrackCut,
  Vec3,
  Wire,
} from '../circuit';
import type { ArenaDescription, ArenaGoal, ArenaObstacle, ArenaVec3 } from '../arena';
import type { ArenaMarking } from '../arena-markings';
import { SAVE_FORMAT } from './serialise';

/*
 * A compact, array-based form of a saved Circuit, used only inside share links
 * so that a typical Circuit fits in a short URL (ADR-0023). Object keys are
 * replaced by positions and references to Boards and Components by their index.
 *
 *   [PACK_MARKER, saveVersion, boards, components, wires, seed?, joints?, bridges?, probes?, arena?, cuts?]
 *   board:     [id, kind, x, y, z, rotation, stackedOn?]
 *     (stackedOn: a stacked Shield's board, a componentRef; version 12, #267)
 *   component: [id, definitionId, rotation, settings, placement, label?, program?, language?]
 *     (a program with no label writes the label as null; version 4, #99)
 *     (a language with no program writes the program as null; version 6, #177)
 *     (program: its text, or its files as [name, text, name, text, …]; version 8, #224)
 *     placement on a Board: [boardRef, [pinId, seat, pinId, seat, …], anchor?]  seat = "h<holeId>" | "p<padId>"
 *       (anchor: the body's Hole or Pad id once a Pin has moved off its footprint; version 5)
 *     placement on the Bench: [x, y, z]
 *   wire:      [id, end, end, [x, y, z, …bendPoints], colour]
 *     end = [0, componentRef, pinId] | [1, boardRef, holeId] | [2, boardRef, padId]
 *   joint:     [id, componentRef, pinId]                (version 2, #104)
 *   bridge:    [id, boardRef, fromPadId, toPadId]       (version 2, #104)
 *   probe:     [channel, end]                           (version 3, #62)
 *   cut:       [id, boardRef, hole]                     (version 10, #268)
 *   arena:     [grip, floorX, floorZ, startX, startZ, heading, [obstacle, …], [goal, …]?]   (version 7, #210)
 *     obstacle = [id, kind, x, y, z, sizeX, sizeY, sizeZ, rotation]
 *     goal     = [id, x, y, z, sizeX, sizeZ, rotation]   (#211, left out when there are none)
 *     then [marking, …]? and floorColour? (version 8, #236; goals written [] before them)
 *     marking  = ['straight', id, colour, width, fromX, fromZ, toX, toZ]
 *              | ['arc', id, colour, width, centreX, centreZ, radius, start, sweep]
 *              | ['freehand', id, colour, width, [x, z, x, z, …]]
 *              | ['patch', id, colour, x, z, sizeX, sizeZ, rotation]
 *   ref = index into boards/components, or the id string if it isn't found
 *
 * Trailing optional entries are left out; a missing seed, joints or bridges
 * before a later entry is written as null or an empty list.
 *
 * Versions 2 to 10 only added trailing entries or new shapes of one, so an older link (which never
 * has them) unpacks with the same code and is then migrated forward by
 * `deserialise`. When the save format changes again, keep an `unpack` for each
 * older version so old links still open.
 */

export const PACK_MARKER = 'sb';

/** A Program: its text as it is, or its files as `[name, text, name, text, …]` (version 8). */
function packProgram(program: ProgramSource): string | string[] {
  return typeof program === 'string' ? program : program.flatMap((f) => [f.name, f.text]);
}

function unpackProgram(packed: unknown): ProgramSource {
  if (!Array.isArray(packed)) return packed as string;
  const files: ProgramFile[] = [];
  for (let i = 0; i < packed.length; i += 2)
    files.push({ name: packed[i] as string, text: packed[i + 1] as string });
  return files;
}

type Packed = unknown[];

const vec = (p: Vec3) => [p.x, p.y, p.z];
const arenaVec = (p: ArenaVec3) => [p.x, p.y, p.z];

/** Trailing entries left out while they are empty lists or null. */
function trimmed(entries: unknown[]): unknown[] {
  const out = [...entries];
  while (out.length > 0) {
    const last = out.at(-1);
    if (last === null || (Array.isArray(last) && last.length === 0)) out.pop();
    else break;
  }
  return out;
}

/** A Floor marking as a row (version 8, #236). */
function packMarking(m: ArenaMarking): unknown[] {
  switch (m.kind) {
    case 'straight':
      return [m.kind, m.id, m.colour, m.width, m.from.x, m.from.z, m.to.x, m.to.z];
    case 'arc':
      return [m.kind, m.id, m.colour, m.width, m.centre.x, m.centre.z, m.radius, m.start, m.sweep];
    case 'freehand':
      return [m.kind, m.id, m.colour, m.width, m.points.flatMap((p) => [p.x, p.z])];
    case 'patch':
      return [m.kind, m.id, m.colour, m.position.x, m.position.z, m.size.x, m.size.z, m.rotation];
  }
}

/** A row back into a Floor marking; `deserialise` validates it. */
function unpackMarking(row: unknown[]): ArenaMarking {
  const [kind, id, colour, ...n] = row;
  const base = { id, colour };
  switch (kind) {
    case 'straight':
      return {
        ...base,
        kind,
        width: n[0],
        from: { x: n[1], z: n[2] },
        to: { x: n[3], z: n[4] },
      } as ArenaMarking;
    case 'arc':
      return {
        ...base,
        kind,
        width: n[0],
        centre: { x: n[1], z: n[2] },
        radius: n[3],
        start: n[4],
        sweep: n[5],
      } as ArenaMarking;
    case 'freehand': {
      const flat = Array.isArray(n[1]) ? (n[1] as unknown[]) : [];
      const points = [];
      for (let i = 0; i + 1 < flat.length; i += 2) points.push({ x: flat[i], z: flat[i + 1] });
      return { ...base, kind, width: n[0], points } as ArenaMarking;
    }
    default:
      return {
        ...base,
        kind,
        position: { x: n[0], z: n[1] },
        size: { x: n[2], z: n[3] },
        rotation: n[4],
      } as ArenaMarking;
  }
}

export function pack(circuit: Circuit, version: number): Packed {
  const boardIndex = new Map(circuit.boards.map((b, i) => [b.id, i]));
  const componentIndex = new Map(circuit.components.map((c, i) => [c.id, i]));
  const boardRef = (id: string) => boardIndex.get(id) ?? id;

  const seat = (s: PinSeat) => (s.type === 'hole' ? `h${s.holeId}` : `p${s.padId}`);
  const placement = (p: Placement) =>
    p.type === 'bench'
      ? vec(p.position)
      : [
          boardRef(p.boardId),
          Object.entries(p.pins).flatMap(([pin, s]) => [pin, seat(s)]),
          ...(p.anchor === undefined ? [] : [p.anchor]),
        ];
  const end = (e: ConnectionPointRef) =>
    e.type === 'pin'
      ? [0, componentIndex.get(e.componentId) ?? e.componentId, e.pinId]
      : e.type === 'hole'
        ? [1, boardRef(e.boardId), e.holeId]
        : [2, boardRef(e.boardId), e.padId];

  const packed: Packed = [
    PACK_MARKER,
    version,
    circuit.boards.map((b) => [
      b.id,
      b.kind,
      ...vec(b.position),
      b.rotation,
      ...(b.stackedOn === undefined ? [] : [componentIndex.get(b.stackedOn) ?? b.stackedOn]),
    ]),
    circuit.components.map((c) => {
      const row: unknown[] = [c.id, c.definitionId, c.rotation, c.settings, placement(c.placement)];
      const program = c.program === undefined ? null : packProgram(c.program);
      if (c.programLanguage !== undefined)
        return [...row, c.label ?? null, program, c.programLanguage];
      if (program !== null) return [...row, c.label ?? null, program];
      return c.label === undefined ? row : [...row, c.label];
    }),
    circuit.wires.map((w) => [w.id, end(w.from), end(w.to), w.bendPoints.flatMap(vec), w.colour]),
  ];
  const joints = (circuit.joints ?? []).map((j) => [
    j.id,
    componentIndex.get(j.componentId) ?? j.componentId,
    j.pinId,
  ]);
  const bridges = (circuit.bridges ?? []).map((b) => [b.id, boardRef(b.boardId), b.from, b.to]);
  const probes = (circuit.probes ?? []).map((p) => [p.channel, end(p.at)]);
  const arena = circuit.arena
    ? [
        circuit.arena.floor.grip,
        circuit.arena.floor.size.x,
        circuit.arena.floor.size.z,
        circuit.arena.start.x,
        circuit.arena.start.z,
        circuit.arena.start.heading,
        circuit.arena.obstacles.map((o) => [
          o.id,
          o.kind,
          ...arenaVec(o.position),
          ...arenaVec(o.size),
          o.rotation,
        ]),
        ...trimmed([
          (circuit.arena.goals ?? []).map((g) => [
            g.id,
            ...arenaVec(g.position),
            g.size.x,
            g.size.z,
            g.rotation,
          ]),
          (circuit.arena.markings ?? []).map(packMarking),
          circuit.arena.floor.colour ?? null,
        ]),
      ]
    : null;
  const cuts = (circuit.cuts ?? []).map((c) => [c.id, boardRef(c.boardId), c.hole]);
  const tail: unknown[] = [circuit.seed ?? null, joints, bridges, probes, arena, cuts];
  while (tail.length > 0) {
    const last = tail.at(-1);
    if (last === null || (Array.isArray(last) && last.length === 0)) tail.pop();
    else break;
  }
  return [...packed, ...tail];
}

/** Thrown inside `unpack` for any shape problem; caught and reported as a corrupt link. */
class PackError extends Error {}

const arr = (value: unknown): unknown[] => {
  if (!Array.isArray(value)) throw new PackError('expected an array');
  return value;
};

/**
 * Turn a packed array back into the `{ format, version, circuit }` wrapper.
 * Only the array shape is checked here; `deserialise` validates the result.
 * Returns undefined for anything that isn't a well-formed pack.
 */
export function unpack(data: unknown): unknown {
  try {
    const [marker, version, boards, components, wires, seed, joints, bridges, probes, arena, cuts] =
      arr(data);
    if (marker !== PACK_MARKER) return undefined;

    const boardList = arr(boards);
    const componentList = arr(components);
    const at = (list: unknown[], ref: unknown, kind: string) => {
      if (typeof ref === 'string') return ref;
      const row = typeof ref === 'number' ? list[ref] : undefined;
      if (!Array.isArray(row)) throw new PackError(`bad ${kind} reference`);
      return row[0];
    };
    const toVec = (values: unknown[], i = 0): Vec3 => ({
      x: values[i] as number,
      y: values[i + 1] as number,
      z: values[i + 2] as number,
    });
    const toSeat = (value: unknown): PinSeat => {
      if (typeof value !== 'string') throw new PackError('bad seat');
      if (value.startsWith('h')) return { type: 'hole', holeId: value.slice(1) };
      if (value.startsWith('p')) return { type: 'pad', padId: value.slice(1) };
      throw new PackError('bad seat');
    };
    const toPlacement = (value: unknown): Placement => {
      const p = arr(value);
      // A Bench position is three numbers; a Board placement has its seats list second.
      if (p.length === 3 && !Array.isArray(p[1])) return { type: 'bench', position: toVec(p) };
      const [ref, seats, anchor] = p;
      const flat = arr(seats);
      const pins: [string, PinSeat][] = [];
      for (let i = 0; i < flat.length; i += 2) pins.push([String(flat[i]), toSeat(flat[i + 1])]);
      return {
        type: 'board',
        boardId: at(boardList, ref, 'board') as string,
        pins: Object.fromEntries(pins),
        ...(typeof anchor === 'string' ? { anchor } : {}),
      };
    };
    const toEnd = (value: unknown): ConnectionPointRef => {
      const [type, ref, point] = arr(value);
      if (type === 0) {
        return {
          type: 'pin',
          componentId: at(componentList, ref, 'component') as string,
          pinId: point as string,
        };
      }
      const boardId = at(boardList, ref, 'board') as string;
      if (type === 1) return { type: 'hole', boardId, holeId: point as string };
      if (type === 2) return { type: 'pad', boardId, padId: point as string };
      throw new PackError('bad wire end');
    };

    let circuit: Circuit = {
      boards: boardList.map((row): Board => {
        const [id, kind, x, y, z, rotation, stackedOn] = arr(row);
        return {
          id,
          kind,
          position: toVec([x, y, z]),
          rotation,
          ...(stackedOn !== undefined && {
            stackedOn: at(componentList, stackedOn, 'component'),
          }),
        } as Board;
      }),
      components: componentList.map((row): Component => {
        const r = arr(row);
        const [id, definitionId, rotation, settings, placement] = r;
        const component = {
          id,
          definitionId,
          placement: toPlacement(placement),
          rotation,
          settings,
        } as Component;
        const label = r.length > 5 && r[5] !== null ? { label: r[5] as string } : {};
        const program = r.length > 6 && r[6] !== null ? { program: unpackProgram(r[6]) } : {};
        const language =
          r.length > 7 ? { programLanguage: r[7] as Component['programLanguage'] } : {};
        return { ...component, ...label, ...program, ...language };
      }),
      wires: arr(wires).map((row): Wire => {
        const [id, from, to, bends, colour] = arr(row);
        const flat = arr(bends);
        const bendPoints: Vec3[] = [];
        for (let i = 0; i < flat.length; i += 3) bendPoints.push(toVec(flat, i));
        return { id, from: toEnd(from), to: toEnd(to), bendPoints, colour } as Wire;
      }),
      ...(seed !== undefined && seed !== null && { seed: seed as number }),
    };
    const jointList =
      joints === undefined
        ? []
        : arr(joints).map((row): SolderJoint => {
            const [id, ref, pinId] = arr(row);
            return {
              id,
              componentId: at(componentList, ref, 'component'),
              pinId,
            } as SolderJoint;
          });
    const bridgeList =
      bridges === undefined
        ? []
        : arr(bridges).map((row): SolderBridge => {
            const [id, ref, from, to] = arr(row);
            return { id, boardId: at(boardList, ref, 'board'), from, to } as SolderBridge;
          });
    const cutList =
      cuts === undefined
        ? []
        : arr(cuts).map((row): TrackCut => {
            const [id, ref, hole] = arr(row);
            return { id, boardId: at(boardList, ref, 'board'), hole } as TrackCut;
          });
    if (jointList.length > 0) circuit = { ...circuit, joints: jointList };
    if (bridgeList.length > 0) circuit = { ...circuit, bridges: bridgeList };
    if (cutList.length > 0) circuit = { ...circuit, cuts: cutList };
    if (probes !== undefined) {
      const list = arr(probes).map((row): Probe => {
        const [channel, at] = arr(row);
        return { channel, at: toEnd(at) } as Probe;
      });
      if (list.length > 0) circuit = { ...circuit, probes: list };
    }
    if (arena !== undefined && arena !== null) {
      const [grip, floorX, floorZ, startX, startZ, heading, obstacles, goals, markings, colour] =
        arr(arena);
      const markingList =
        markings === undefined ? [] : arr(markings).map((r) => unpackMarking(arr(r)));
      const unpacked: ArenaDescription = {
        floor: {
          grip,
          size: { x: floorX, z: floorZ },
          ...(colour !== undefined && colour !== null && { colour }),
        },
        obstacles: arr(obstacles).map((row): ArenaObstacle => {
          const [id, kind, ...numbers] = arr(row);
          return {
            id,
            kind,
            position: toVec(numbers, 0),
            size: toVec(numbers, 3),
            rotation: numbers[6],
          } as ArenaObstacle;
        }),
        start: { x: startX, z: startZ, heading },
        ...(markingList.length > 0 && { markings: markingList }),
        ...(goals !== undefined &&
          arr(goals).length > 0 && {
            goals: arr(goals).map((row): ArenaGoal => {
              const [id, ...numbers] = arr(row);
              return {
                id,
                position: toVec(numbers, 0),
                size: { x: numbers[3], z: numbers[4] },
                rotation: numbers[5],
              } as ArenaGoal;
            }),
          }),
      } as ArenaDescription;
      circuit = { ...circuit, arena: unpacked };
    }
    return { format: SAVE_FORMAT, version, circuit };
  } catch {
    return undefined;
  }
}
