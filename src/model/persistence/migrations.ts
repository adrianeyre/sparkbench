/**
 * Moves an older saved Circuit forward one version at a time (ADR-0009).
 *
 * To change the save format:
 * 1. Bump `CURRENT_VERSION`.
 * 2. Add a migration `{ from: N - 1, migrate }` to `migrations` below. It gets
 *    the old `circuit` payload (untrusted, unvalidated) and returns the new
 *    one; the result is validated against the current schema afterwards.
 * 3. Add at least one fixture for the old version under `fixtures/v<N-1>/`.
 */

export const CURRENT_VERSION = 13;

export interface Migration {
  /** The version this migration reads. It produces version `from + 1`. */
  readonly from: number;
  readonly migrate: (circuit: unknown) => unknown;
}

export interface MigrationRegistry {
  readonly currentVersion: number;
  readonly migrations: readonly Migration[];
}

/**
 * Version 1 → 2 (#104, ADR-0029): solder. In version 1 a Pin seated on a Pad was
 * joined to it straight away; from version 2 it is joined only by a Solder joint.
 * So that an old Circuit keeps the same Nets, every Pin on a Pad gets a joint.
 * (No version-1 Board had Pads, so in practice this adds nothing.) Anything that
 * isn't the expected shape is passed through for validation to reject.
 */
export function migrateV1ToV2(old: unknown): unknown {
  if (typeof old !== 'object' || old === null || Array.isArray(old)) return old;
  const circuit = old as Record<string, unknown>;
  const components = Array.isArray(circuit.components) ? circuit.components : [];
  const taken = new Set<string>();
  for (const key of ['boards', 'components', 'wires'] as const) {
    const items = circuit[key];
    if (!Array.isArray(items)) continue;
    for (const item of items as { id?: unknown }[])
      if (typeof item?.id === 'string') taken.add(item.id);
  }
  let next = 1;
  const newId = () => {
    while (taken.has(`joint-${next}`)) next += 1;
    const id = `joint-${next}`;
    taken.add(id);
    return id;
  };
  const joints: { id: string; componentId: string; pinId: string }[] = [];
  for (const component of components as {
    id?: unknown;
    placement?: { type?: unknown; pins?: unknown };
  }[]) {
    const pins = component?.placement?.pins;
    if (typeof component?.id !== 'string' || typeof pins !== 'object' || pins === null) continue;
    for (const [pinId, seat] of Object.entries(pins as Record<string, { type?: unknown }>)) {
      if (seat?.type === 'pad') joints.push({ id: newId(), componentId: component.id, pinId });
    }
  }
  return joints.length > 0 ? { ...circuit, joints } : { ...circuit };
}

/**
 * Version 2 → 3 (#62): the optional oscilloscope `probes` list. A version-2
 * Circuit is a valid version-3 Circuit with no probes, so nothing changes.
 */
/*
 * Version 3 → 4 (#99): a microcontroller Board's optional `program`. A
 * version-3 Circuit has no microcontroller, so nothing changes.
 */
/*
 * Version 4 → 5: a placement's optional `anchor`, set once a Pin's lead has been
 * moved to another Hole. A version-4 Circuit has every Pin on its footprint, so
 * nothing changes.
 */
/*
 * Version 5 → 6 (#177, ADR-0061): a board's optional `programLanguage`. Every
 * version-5 board took C only, and an absent language is the board's first
 * (C on those boards), so nothing changes.
 */
/**
 * Version 6 → 7 (#210, ADR-0075): the optional `arena`, the floor, obstacles
 * and start a Robot chassis drives among. A version-6 Circuit has no arena,
 * which means the empty arena, so nothing changes.
 */
export function migrateV6ToV7(old: unknown): unknown {
  return old;
}

/**
 * Version 7 → 8 (#224, ADR-0083): a Program may hold several files. A
 * version-7 Program is one text, which version 8 reads as the entry file
 * alone (`main.py` or `main.cpp`), the compact shape a one-file Program is
 * still saved in, so nothing changes.
 */
export function migrateV7ToV8(old: unknown): unknown {
  return old;
}

/**
 * Version 8 → 9 (#236, ADR-0089): the arena's optional floor `colour` and
 * `markings`. Version 8 was deployed with a strict schema, so an app that
 * reads only version 8 would call a Circuit with Floor markings damaged; the
 * step tells it the file is newer instead. A version-8 arena has a light floor
 * and no markings, which is what leaving them out means, so nothing changes.
 */
export function migrateV8ToV9(old: unknown): unknown {
  return old;
}

/**
 * Version 9 → 10 (#268, ADR-0097): stripboard Track `cuts`, and the
 * stripboard, half-size and mini breadboards. Version 9 was deployed with a
 * strict schema, so an app that reads only version 9 would call a Circuit
 * with Track cuts damaged; the step tells it the file is newer instead. A
 * version-9 Circuit has no stripboard and so no cuts, so nothing changes.
 */
export function migrateV9ToV10(old: unknown): unknown {
  return old;
}

/**
 * Version 10 → 11 (#249, ADR-0102): the logic analyser's probes, channels
 * `d0`–`d7` in the `probes` list. Version 10 was deployed with a strict
 * schema, so an app that reads only version 10 would call a Circuit with a
 * logic probe damaged; the step tells it the file is newer instead. A
 * version-10 Circuit has no logic probes, so nothing changes.
 */
export function migrateV10ToV11(old: unknown): unknown {
  return old;
}

/**
 * Version 11 → 12 (#267, ADR-0096): a Board's optional `stackedOn`, the
 * Microcontroller board a Shield stacks on. Version 11 was deployed with a
 * strict schema, so an app that reads only version 11 would call a Circuit
 * with a stacked Shield damaged; the step tells it the file is newer instead.
 * A version-11 Circuit has no Shields, so nothing changes.
 */
export function migrateV11ToV12(old: unknown): unknown {
  return old;
}

/** The retired Catalogue entry (#317, ADR-0117) and the RCWL-0516 entry that replaces it. */
export const RETIRED_RADAR = 'microwave-radar-sensor';
export const RCWL0516 = 'rcwl0516';
/** The retired entry's three Pins, each joined to the RCWL-0516 Pin that does its job. */
const RADAR_PINS: Readonly<Record<string, string>> = { vcc: 'vin', gnd: 'gnd', out: 'out' };

type Json = Record<string, unknown>;
const isRecord = (v: unknown): v is Json =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

/**
 * Version 12 → 13 (#317, ADR-0117): the three-pin `microwave-radar-sensor` is
 * retired in favour of `rcwl0516`, the real module's five Pins (3V3, GND, OUT,
 * VIN, CDS). Each old radar becomes an RCWL-0516 with the same id, rotation and
 * place, and keeps every connection it had:
 *
 * - its VCC, GND and OUT become VIN, GND and OUT, in the same Holes or Pads. GND
 *   and OUT sit where the RCWL-0516's footprint puts them; VIN's lead is moved
 *   to the old VCC Hole, and the body stays put through an `anchor` on that Hole
 *   (where the old body was). 3V3 and CDS are left unseated, so nothing new is
 *   joined: CDS is pulled up inside the module and 3V3 is an output;
 * - Wires, Solder joints and anything else that names one of its Pins is
 *   renamed the same way;
 * - its Settings are dropped (it had none; the RCWL-0516 has none). Its
 *   Obstacle distance was a Stimulus, never saved.
 *
 * Anything that isn't the expected shape is passed through for validation to reject.
 */
export function migrateV12ToV13(old: unknown): unknown {
  if (!isRecord(old) || !Array.isArray(old.components)) return old;
  const radars = new Set<string>();
  const components = old.components.map((c: unknown) => {
    if (!isRecord(c) || c.definitionId !== RETIRED_RADAR) return c;
    if (typeof c.id === 'string') radars.add(c.id);
    const placement = c.placement;
    let moved: unknown = placement;
    if (isRecord(placement) && placement.type === 'board' && isRecord(placement.pins)) {
      const pins: Json = {};
      for (const [pin, seat] of Object.entries(placement.pins)) pins[RADAR_PINS[pin] ?? pin] = seat;
      const vcc = placement.pins.vcc;
      const anchor =
        placement.anchor ??
        (isRecord(vcc) ? (vcc.type === 'hole' ? vcc.holeId : vcc.padId) : undefined);
      moved = { ...placement, pins, ...(anchor !== undefined && { anchor }) };
    }
    return { ...c, definitionId: RCWL0516, placement: moved, settings: {} };
  });
  if (radars.size === 0) return old;
  // Rename every reference to one of the radars' Pins: Wire ends, Solder joints, probes.
  const rename = (value: unknown): unknown => {
    if (Array.isArray(value)) return value.map(rename);
    if (!isRecord(value)) return value;
    const out: Json = {};
    for (const [k, v] of Object.entries(value)) out[k] = rename(v);
    if (
      typeof value.componentId === 'string' &&
      radars.has(value.componentId) &&
      typeof value.pinId === 'string'
    )
      out.pinId = RADAR_PINS[value.pinId] ?? value.pinId;
    return out;
  };
  const { components: _old, ...rest } = old;
  return { ...(rename(rest) as Json), components };
}

export const migrations: readonly Migration[] = [
  { from: 1, migrate: migrateV1ToV2 },
  { from: 2, migrate: (circuit) => circuit },
  { from: 3, migrate: (circuit) => circuit },
  { from: 4, migrate: (circuit) => circuit },
  { from: 5, migrate: (circuit) => circuit },
  { from: 6, migrate: migrateV6ToV7 },
  { from: 7, migrate: migrateV7ToV8 },
  { from: 8, migrate: migrateV8ToV9 },
  { from: 9, migrate: migrateV9ToV10 },
  { from: 10, migrate: migrateV10ToV11 },
  { from: 11, migrate: migrateV11ToV12 },
  { from: 12, migrate: migrateV12ToV13 },
];

export const defaultRegistry: MigrationRegistry = {
  currentVersion: CURRENT_VERSION,
  migrations,
};

/** Build a registry, checking that the steps form an unbroken chain. Used by tests too. */
export function createMigrationRegistry(
  currentVersion: number,
  steps: readonly Migration[],
): MigrationRegistry {
  const sorted = [...steps].sort((a, b) => a.from - b.from);
  sorted.forEach((step, i) => {
    const next = sorted[i + 1];
    if (next && next.from !== step.from + 1) {
      throw new Error(`Migration chain has a gap after version ${step.from + 1}`);
    }
  });
  const last = sorted.at(-1);
  if (last && last.from + 1 !== currentVersion) {
    throw new Error(`Last migration produces v${last.from + 1}, not v${currentVersion}`);
  }
  return { currentVersion, migrations: sorted };
}

/** The ordered steps that take `version` to the current version, or undefined if there is a gap. */
export function migrationPath(
  registry: MigrationRegistry,
  version: number,
): readonly Migration[] | undefined {
  const path: Migration[] = [];
  for (let from = version; from < registry.currentVersion; from++) {
    const step = registry.migrations.find((m) => m.from === from);
    if (!step) return undefined;
    path.push(step);
  }
  return path;
}
