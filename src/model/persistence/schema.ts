import * as v from 'valibot';

import { ARENA_LIMITS, arenaProblem, FLOOR_GRIPS, OBSTACLE_KINDS } from '../arena';
import { FLOOR_COLOURS, MARKING_COLOURS, MARKING_LIMITS } from '../arena-markings';
import {
  PROBE_CHANNELS,
  type Circuit,
  type ConnectionPointRef,
  type ProgramFile,
} from '../circuit';
import { boardDefinitions, componentDefinitions } from '../definitions/catalogue';
import { padsAdjacent } from '../definitions/perfboard';
import { entryFileName, fileNameProblem } from '../definitions/program-files';
import { PROGRAM_LANGUAGES, type BoardLayout, type ProgramLanguage } from '../definitions/types';
import {
  chipSpecProblems,
  VALUE_CHIP_KINDS,
  VALUE_CHIP_LABELS,
  VALUE_CHIP_UNITS,
} from '../value-chips';
import { shieldFitsPins } from '../shields';
import { LIMITS } from './limits';
import { fail, ok, type LoadError, type Result } from './result';

/*
 * The shape of a current-version Circuit. Objects are strict (unknown keys are
 * rejected), every string is length-limited and every number is finite and
 * range-checked. Rules that need the Component catalogue or cross-references
 * are checked afterwards in `checkCircuit`.
 */

const text = v.pipe(v.string(), v.maxLength(LIMITS.maxStringLength));
const id = v.pipe(text, v.minLength(1));
const coordinate = v.pipe(
  v.number(),
  v.finite(),
  v.minValue(-LIMITS.maxCoordinate),
  v.maxValue(LIMITS.maxCoordinate),
);
const vec3 = v.strictObject({ x: coordinate, y: coordinate, z: coordinate });
const rotation = v.pipe(v.number(), v.finite(), v.minValue(0), v.maxValue(359.999_999));

const programText = v.pipe(v.string(), v.maxLength(LIMITS.maxProgramLength));

const settingValue = v.union([v.pipe(v.number(), v.finite()), text, v.boolean()]);

const pinSeat = v.variant('type', [
  v.strictObject({ type: v.literal('hole'), holeId: id }),
  v.strictObject({ type: v.literal('pad'), padId: id }),
]);

const placement = v.variant('type', [
  v.strictObject({
    type: v.literal('board'),
    boardId: id,
    pins: v.pipe(
      v.record(id, pinSeat),
      v.check((r) => Object.keys(r).length <= LIMITS.maxPinsPerPlacement),
    ),
    /** Where the body is once a Pin has been moved off its footprint (version 5). */
    anchor: v.optional(id),
  }),
  v.strictObject({ type: v.literal('bench'), position: vec3 }),
]);

const finite = v.pipe(v.number(), v.finite());

/** A value chip (#251): where its value is in the Program, and how it can change. */
const valueChip = v.strictObject({
  id,
  kind: v.picklist(VALUE_CHIP_KINDS),
  label: v.picklist(VALUE_CHIP_LABELS),
  match: v.strictObject({
    before: v.pipe(v.string(), v.minLength(1), v.maxLength(80)),
    occurrence: v.optional(v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(100))),
  }),
  unit: v.optional(v.picklist(VALUE_CHIP_UNITS)),
  min: v.optional(finite),
  max: v.optional(finite),
  step: v.optional(finite),
  options: v.optional(v.pipe(v.array(v.pipe(v.string(), v.maxLength(40))), v.maxLength(12))),
  componentId: v.optional(id),
});

const component = v.strictObject({
  id,
  definitionId: id,
  placement,
  rotation,
  settings: v.pipe(
    v.record(id, settingValue),
    v.check((r) => Object.keys(r).length <= LIMITS.maxSettings),
  ),
  label: v.optional(text),
  /**
   * A microcontroller Board's program (#99, version 4): the entry file's text,
   * or, from version 8, every file, the entry file first (ADR-0083).
   */
  program: v.optional(
    v.union([
      programText,
      v.pipe(
        v.array(
          v.strictObject({
            name: v.pipe(v.string(), v.minLength(1), v.maxLength(LIMITS.maxProgramFileName)),
            text: programText,
          }),
        ),
        v.minLength(1),
        v.maxLength(LIMITS.maxProgramFiles),
      ),
    ]),
  ),
  /** The Program's language, on a board that takes more than one (#177, version 6). */
  programLanguage: v.optional(v.picklist(PROGRAM_LANGUAGES)),
  /** Value chips in the Program (#251): optional, so no version change. */
  valueChips: v.optional(v.pipe(v.array(valueChip), v.maxLength(LIMITS.maxValueChips))),
});

const connectionPoint = v.variant('type', [
  v.strictObject({ type: v.literal('pin'), componentId: id, pinId: id }),
  v.strictObject({ type: v.literal('hole'), boardId: id, holeId: id }),
  v.strictObject({ type: v.literal('pad'), boardId: id, padId: id }),
]);

const wire = v.strictObject({
  id,
  from: connectionPoint,
  to: connectionPoint,
  bendPoints: v.pipe(v.array(vec3), v.maxLength(LIMITS.maxBendPoints)),
  colour: v.pipe(v.string(), v.regex(/^#[0-9a-fA-F]{6}$/)),
});

/** A Board; a stacked Shield names its board (#267, version 10). */
const board = v.strictObject({
  id,
  kind: id,
  position: vec3,
  rotation,
  stackedOn: v.optional(id),
});

const joint = v.strictObject({ id, componentId: id, pinId: id });

const bridge = v.strictObject({ id, boardId: id, from: id, to: id });

const cut = v.strictObject({ id, boardId: id, hole: id });

const probe = v.strictObject({ channel: v.picklist(PROBE_CHANNELS), at: connectionPoint });

/** A finite number of metres or degrees; the ranges are checked by `arenaProblem`. */
const real = v.pipe(v.number(), v.finite());
const arenaVec = v.strictObject({ x: real, y: real, z: real });

const floorPoint = v.strictObject({ x: real, z: real });
const markingColour = v.picklist(MARKING_COLOURS);
/** A Floor marking (#236): its sizes and places are checked by `arenaProblem`. */
const marking = v.variant('kind', [
  v.strictObject({
    id,
    kind: v.literal('straight'),
    colour: markingColour,
    width: real,
    from: floorPoint,
    to: floorPoint,
  }),
  v.strictObject({
    id,
    kind: v.literal('arc'),
    colour: markingColour,
    width: real,
    centre: floorPoint,
    radius: real,
    start: real,
    sweep: real,
  }),
  v.strictObject({
    id,
    kind: v.literal('freehand'),
    colour: markingColour,
    width: real,
    points: v.pipe(v.array(floorPoint), v.maxLength(MARKING_LIMITS.points.max)),
  }),
  v.strictObject({
    id,
    kind: v.literal('patch'),
    colour: markingColour,
    position: floorPoint,
    size: floorPoint,
    rotation: real,
  }),
]);

/** The Arena (#210, version 7; Floor markings version 8): plain data in metres and degrees. */
const arena = v.strictObject({
  floor: v.strictObject({
    grip: v.picklist(FLOOR_GRIPS),
    size: v.strictObject({ x: real, z: real }),
    /** The floor's colour (#236, version 8): left out for a light floor. */
    colour: v.optional(v.picklist(FLOOR_COLOURS)),
  }),
  obstacles: v.pipe(
    v.array(
      v.strictObject({
        id,
        kind: v.picklist(OBSTACLE_KINDS),
        position: arenaVec,
        size: arenaVec,
        rotation: real,
      }),
    ),
    v.maxLength(ARENA_LIMITS.maxObstacles),
  ),
  start: v.strictObject({ x: real, z: real, heading: real }),
  /** Goal zones (#211, still version 7, ADR-0077): optional, left out when there are none. */
  goals: v.optional(
    v.pipe(
      v.array(
        v.strictObject({
          id,
          position: arenaVec,
          size: v.strictObject({ x: real, z: real }),
          rotation: real,
        }),
      ),
      v.maxLength(ARENA_LIMITS.maxGoals),
    ),
  ),
  /** Floor markings (#236, version 8, ADR-0089): optional, left out when there are none. */
  markings: v.optional(v.pipe(v.array(marking), v.maxLength(MARKING_LIMITS.maxMarkings))),
});

/**
 * Version 2 added solder `joints` and `bridges` (#104); version 3 the
 * oscilloscope `probes` (#62); version 4 a microcontroller's `program` (#99);
 * version 5 a placement's `anchor`, once a Pin has been moved off its footprint;
 * version 6 a board's `programLanguage` (#177); version 7 the `arena` (#210);
 * version 8 a Program of several files (ADR-0083, #224); version 9 the
 * arena's floor colour and Floor markings (#236); version 10 stripboard
 * Track `cuts` (#268, ADR-0097); version 11 the logic analyser's probes (#249);
 * version 12 a Shield's `stackedOn` (#267, ADR-0096); version 13 retired the
 * `microwave-radar-sensor` for `rcwl0516` (#317, ADR-0117), with no new fields.
 */
export const circuitSchema = v.strictObject({
  boards: v.pipe(v.array(board), v.maxLength(LIMITS.maxBoards)),
  components: v.pipe(v.array(component), v.maxLength(LIMITS.maxComponents)),
  wires: v.pipe(v.array(wire), v.maxLength(LIMITS.maxWires)),
  /** Solder joints (#104, version 2): optional, left out when there are none. */
  joints: v.optional(v.pipe(v.array(joint), v.maxLength(LIMITS.maxJoints))),
  /** Solder bridges (#104, version 2): optional, left out when there are none. */
  bridges: v.optional(v.pipe(v.array(bridge), v.maxLength(LIMITS.maxBridges))),
  /** Track cuts (#268, version 10): optional, left out when there are none. */
  cuts: v.optional(v.pipe(v.array(cut), v.maxLength(LIMITS.maxCuts))),
  /** Tolerance seed (#78): optional. */
  seed: v.optional(v.pipe(v.number(), v.integer(), v.minValue(0), v.maxValue(0xffff_ffff))),
  probes: v.optional(v.pipe(v.array(probe), v.maxLength(PROBE_CHANNELS.length))),
  /** The Arena (#210, version 7): optional, absent for the empty arena. */
  arena: v.optional(arena),
});

/** Validate data that claims to be a current-version Circuit. Never throws. */
export function validateCircuit(data: unknown): Result<Circuit, LoadError> {
  const tooMany = countCheck(data);
  if (tooMany) return fail('too-many-items', tooMany);

  const parsed = v.safeParse(circuitSchema, data);
  if (!parsed.success) {
    const issue = parsed.issues[0];
    return fail(
      'invalid-data',
      issue ? `${v.getDotPath(issue) ?? '(root)'}: ${issue.message}` : undefined,
    );
  }
  return checkCircuit(parsed.output);
}

/** Report oversized arrays before parsing them, so we don't validate 100,000 items. */
function countCheck(data: unknown): string | undefined {
  if (typeof data !== 'object' || data === null) return undefined;
  const record = data as Record<string, unknown>;
  const limits = {
    boards: LIMITS.maxBoards,
    components: LIMITS.maxComponents,
    wires: LIMITS.maxWires,
    joints: LIMITS.maxJoints,
    bridges: LIMITS.maxBridges,
    cuts: LIMITS.maxCuts,
  };
  for (const [key, max] of Object.entries(limits)) {
    const value = record[key];
    if (Array.isArray(value) && value.length > max) return `${key}: ${value.length} > ${max}`;
  }
  return undefined;
}

/**
 * What is wrong with a Program's files (ADR-0083), or undefined: the entry file
 * must come first under its name, every other name must be a valid file name
 * for the language, and no two may be the same.
 */
function programFilesProblem(
  files: readonly ProgramFile[],
  language: ProgramLanguage,
): string | undefined {
  if (files[0]?.name !== entryFileName(language))
    return `the first file must be ${entryFileName(language)}`;
  const names = new Set<string>();
  for (const [i, file] of files.entries()) {
    if (names.has(file.name)) return `two files are called ${file.name}`;
    names.add(file.name);
    if (i > 0 && fileNameProblem(file.name, language, []) !== null)
      return `${file.name} isn't a valid file name`;
  }
  return undefined;
}

/** Rules the schema can't express: known definitions, Setting ranges, unique ids, references. */
function checkCircuit(circuit: Circuit): Result<Circuit, LoadError> {
  const ids = new Set<string>();
  const unique = (value: string) => {
    if (ids.has(value)) return false;
    ids.add(value);
    return true;
  };

  const boardIds = new Set<string>();
  const layouts = new Map<string, BoardLayout>();
  const cuttable = new Set<string>();
  for (const b of circuit.boards) {
    const board = boardDefinitions.get(b.kind);
    if (!board) return fail('unknown-board', b.kind);
    if (!unique(b.id)) return fail('invalid-data', `duplicate id ${b.id}`);
    boardIds.add(b.id);
    layouts.set(b.id, board.layout);
    if (board.trackCuts) cuttable.add(b.id);
  }

  const pinsByComponent = new Map<string, readonly string[]>();
  const padSeats = new Set<string>();
  for (const c of circuit.components) {
    const definition = componentDefinitions.get(c.definitionId);
    if (!definition) return fail('unknown-component', c.definitionId);
    if (!unique(c.id)) return fail('invalid-data', `duplicate id ${c.id}`);
    pinsByComponent.set(c.id, definition.pins);
    if (c.program !== undefined && !definition.program)
      return fail('invalid-data', `${c.id}: only a microcontroller has a program`);
    if (c.programLanguage !== undefined && !definition.languages.includes(c.programLanguage))
      return fail('invalid-data', `${c.id}: this board can't take ${c.programLanguage}`);
    if (c.valueChips !== undefined) {
      if (!definition.program)
        return fail('invalid-data', `${c.id}: only a microcontroller has value chips`);
      const chipIds = new Set(c.valueChips.map((chip) => chip.id));
      if (chipIds.size !== c.valueChips.length)
        return fail('invalid-data', `${c.id}: value chip ids repeat`);
      const problem = c.valueChips.flatMap(chipSpecProblems)[0];
      if (problem) return fail('invalid-data', `${c.id}: ${problem}`);
    }
    if (Array.isArray(c.program)) {
      const problem = programFilesProblem(
        c.program as readonly ProgramFile[],
        c.programLanguage ?? definition.languages[0] ?? 'c',
      );
      if (problem) return fail('invalid-data', `${c.id}: ${problem}`);
    }

    for (const [key, value] of Object.entries(c.settings)) {
      const schema = definition.settings[key];
      if (!schema) return fail('invalid-data', `${c.id}: unknown Setting ${key}`);
      const valid =
        schema.type === 'number'
          ? typeof value === 'number' && value >= schema.min && value <= schema.max
          : schema.type === 'enum'
            ? typeof value === 'string' && schema.options.includes(value)
            : typeof value === 'boolean';
      if (!valid) return fail('invalid-data', `${c.id}: Setting ${key} out of range`);
    }

    if (c.placement.type === 'board') {
      if (!boardIds.has(c.placement.boardId)) return fail('broken-reference', c.id);
      const anchor = c.placement.anchor;
      const layout = layouts.get(c.placement.boardId);
      if (
        anchor !== undefined &&
        !layout?.holes.some((h) => h.id === anchor) &&
        !layout?.pads.some((p) => p.id === anchor)
      )
        return fail('invalid-data', `${c.id}: anchor ${anchor} isn't on the Board`);
      for (const [pin, seat] of Object.entries(c.placement.pins)) {
        if (!definition.pins.includes(pin))
          return fail('invalid-data', `${c.id}: unknown Pin ${pin}`);
        if (seat.type === 'pad') padSeats.add(`${c.id}\u0000${pin}`);
      }
    }
  }

  // A Shield stacks on a board on the Bench that has every Pin its headers plug into, one per board (#267).
  const carrying = new Set<string>();
  for (const b of circuit.boards) {
    if (b.stackedOn === undefined) continue;
    const shield = boardDefinitions.get(b.kind)?.shield;
    if (!shield) return fail('invalid-data', `${b.id}: only a Shield stacks on a board`);
    const host = circuit.components.find((c) => c.id === b.stackedOn);
    if (!host) return fail('broken-reference', b.id);
    if (
      host.placement.type !== 'bench' ||
      !shieldFitsPins(shield, pinsByComponent.get(host.id) ?? [])
    )
      return fail('invalid-data', `${b.id}: doesn't fit ${host.id}`);
    if (carrying.has(host.id)) return fail('invalid-data', `${host.id}: two Shields`);
    carrying.add(host.id);
  }

  const resolves = (ref: ConnectionPointRef) =>
    ref.type === 'pin'
      ? (pinsByComponent.get(ref.componentId)?.includes(ref.pinId) ?? false)
      : boardIds.has(ref.boardId);
  for (const w of circuit.wires) {
    if (!unique(w.id)) return fail('invalid-data', `duplicate id ${w.id}`);
    if (!resolves(w.from) || !resolves(w.to)) return fail('broken-reference', w.id);
  }

  // A Solder joint is on a Pin seated on a Pad, at most one per Pin (#104).
  const soldered = new Set<string>();
  for (const j of circuit.joints ?? []) {
    if (!unique(j.id)) return fail('invalid-data', `duplicate id ${j.id}`);
    const key = `${j.componentId}\u0000${j.pinId}`;
    if (!padSeats.has(key)) return fail('broken-reference', j.id);
    if (soldered.has(key)) return fail('invalid-data', `${j.id}: Pin soldered twice`);
    soldered.add(key);
  }

  // A Solder bridge joins two neighbouring Pads of one Board, at most once (#104).
  const bridged = new Set<string>();
  for (const b of circuit.bridges ?? []) {
    if (!unique(b.id)) return fail('invalid-data', `duplicate id ${b.id}`);
    const layout = layouts.get(b.boardId);
    if (!layout) return fail('broken-reference', b.id);
    if (!padsAdjacent(layout, b.from, b.to))
      return fail('invalid-data', `${b.id}: Pads aren't neighbours`);
    const key = [b.from, b.to].sort().join('\u0000');
    if (bridged.has(`${b.boardId}\u0000${key}`))
      return fail('invalid-data', `${b.id}: Pads bridged twice`);
    bridged.add(`${b.boardId}\u0000${key}`);
  }

  // A Track cut is at a Hole of a stripboard's strip, at most once per Hole (#268).
  const cutHoles = new Set<string>();
  for (const c of circuit.cuts ?? []) {
    if (!unique(c.id)) return fail('invalid-data', `duplicate id ${c.id}`);
    const layout = layouts.get(c.boardId);
    if (!layout) return fail('broken-reference', c.id);
    if (!cuttable.has(c.boardId) || !layout.pads.some((p) => p.id === c.hole))
      return fail('invalid-data', `${c.id}: not a stripboard Hole`);
    const key = `${c.boardId}\u0000${c.hole}`;
    if (cutHoles.has(key)) return fail('invalid-data', `${c.id}: Hole cut twice`);
    cutHoles.add(key);
  }

  if (circuit.arena) {
    const problem = arenaProblem(circuit.arena);
    if (problem) return fail('invalid-data', `arena: ${problem}`);
  }

  const channels = new Set<string>();
  for (const p of circuit.probes ?? []) {
    if (channels.has(p.channel)) return fail('invalid-data', `two probes on ${p.channel}`);
    channels.add(p.channel);
    if (!resolves(p.at)) return fail('broken-reference', `probe ${p.channel}`);
  }
  // An empty list is the same as none: keep one form so equal Circuits compare equal.
  if (circuit.probes && circuit.probes.length === 0) {
    const { probes: _none, ...rest } = circuit;
    return ok(rest);
  }

  return ok(circuit);
}
