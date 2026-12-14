import { arenaOf, goalsOf, inGoal, robotStart } from '../arena';
import { lineGap } from '../arena-markings';
import { lineSensorPoint } from '../line-sensors';
import type { Circuit, Component } from '../circuit';
import type { ComponentDefinition, DefinitionRegistry } from '../definitions/types';
import { deriveNetlist, pinKey, type Netlist } from '../netlist/deriveNetlist';
import { selectsKind } from './selectors';
import type {
  Band,
  Check,
  CheckResult,
  Endpoint,
  LiveMeasurement,
  MeasurementSample,
  PartSelector,
  RobotContact,
  RobotSample,
  RunOutputView,
} from './types';

/**
 * Evaluates a Step check against the derived Nets and, for measurements, the
 * samples from a Run (ADR-0017). Pure: the same Circuit and samples always
 * give the same result. It never looks at which Holes are used.
 */
export interface CheckContext {
  readonly circuit: Circuit;
  readonly definitions: DefinitionRegistry;
  /** Samples from the current Run, oldest first. Empty or absent before a Run. */
  readonly samples?: readonly MeasurementSample[];
  /** Ids of Components damaged during the current Run (ADR-0016). Absent or empty before a Run. */
  readonly damaged?: ReadonlySet<string>;
  /** Contacts between robots and obstacles in the current Arena Run, oldest first (#211). */
  readonly collisions?: readonly RobotContact[];
  /** Serial text, screens and network requests of the current Run (#184). Absent before a Run. */
  readonly output?: RunOutputView;
}

const PASS: CheckResult = Object.freeze({ pass: true });

/** Pin pairs whose direction matters: current enters the first and leaves by the second. */
const POLARISED: readonly (readonly [string, string])[] = [
  ['anode', 'cathode'],
  ['positive', 'negative'],
];

interface Scope {
  readonly circuit: Circuit;
  readonly definitions: DefinitionRegistry;
  readonly netlist: Netlist;
  readonly samples: readonly MeasurementSample[];
  readonly damaged: ReadonlySet<string>;
  readonly collisions: readonly RobotContact[];
  readonly output: RunOutputView | null;
}

const NONE: ReadonlySet<string> = new Set();

export function evaluateCheck(check: Check, context: CheckContext): CheckResult {
  const scope: Scope = {
    circuit: context.circuit,
    definitions: context.definitions,
    netlist: deriveNetlist(context.circuit, context.definitions),
    samples: context.samples ?? [],
    damaged: context.damaged ?? NONE,
    collisions: context.collisions ?? [],
    output: context.output ?? null,
  };
  return evaluate(check, scope);
}

/** True if the check contains a measurement, so it can only pass during or after a Run. */
export function checkNeedsRun(check: Check): boolean {
  switch (check.type) {
    case 'measure':
    case 'damaged':
    case 'timeToReach':
    case 'reachGoal':
    case 'noCollision':
    case 'robotMotion':
    case 'onLine':
    case 'lapTime':
    case 'serialContains':
    case 'screenShows':
    case 'ledsLit':
    case 'networkPosted':
    case 'typedContains':
    case 'decodedByte':
    case 'sdCardHolds':
      return true;
    case 'all':
    case 'any':
      return check.checks.some(checkNeedsRun);
    case 'not':
      return checkNeedsRun(check.check);
    default:
      return false;
  }
}

/** Every reason code a check can report, for content validation. */
export function checkReasons(check: Check): string[] {
  switch (check.type) {
    case 'all':
      return check.checks.flatMap(checkReasons);
    case 'any':
      return [check.reason, ...check.checks.flatMap(checkReasons)];
    case 'not':
      // A failing `not` reports its own reason only: the inner check passed, so it has none to give.
      return [check.reason];
    case 'measure':
    case 'timeToReach':
    case 'robotMotion':
    case 'lapTime':
      return [
        check.reason,
        ...(check.tooLow ? [check.tooLow] : []),
        ...(check.tooHigh ? [check.tooHigh] : []),
      ];
    default:
      return [check.reason];
  }
}

function fail(
  check: Exclude<Check, { type: 'all' }>,
  extra: { reason?: string; needsRun?: boolean; measured?: number } = {},
): CheckResult {
  return {
    pass: false,
    reason: extra.reason ?? check.reason,
    predicate: check.type,
    ...(extra.needsRun && { needsRun: true }),
    ...(extra.measured !== undefined && { measured: extra.measured }),
  };
}

function evaluate(check: Check, scope: Scope): CheckResult {
  switch (check.type) {
    case 'all': {
      for (const child of check.checks) {
        const result = evaluate(child, scope);
        if (!result.pass) return result;
      }
      return PASS;
    }
    case 'any': {
      let needsRun = false;
      for (const child of check.checks) {
        const result = evaluate(child, scope);
        if (result.pass) return PASS;
        needsRun ||= result.needsRun === true;
      }
      return fail(check, { needsRun });
    }
    case 'not':
      return evaluate(check.check, scope).pass ? fail(check) : PASS;
    case 'exists':
      return matching(scope, check.part).length >= (check.count ?? 1) ? PASS : fail(check);
    case 'sameNet': {
      const a = endpointNets(scope, check.a);
      const b = new Set(endpointNets(scope, check.b));
      return a.some((net) => b.has(net)) ? PASS : fail(check);
    }
    case 'noShort': {
      const supplies = supplyNets(scope);
      return supplies.length > 0 && supplies.every((s) => s.plus !== s.minus) ? PASS : fail(check);
    }
    case 'series':
      return series(scope, check) ? PASS : fail(check);
    case 'parallel':
      return parallel(scope, check.parts) ? PASS : fail(check);
    case 'measure':
      return measure(scope, check);
    case 'damaged': {
      if (matching(scope, check.part).some((c) => scope.damaged.has(c.id))) return PASS;
      // Damage only happens during a Run: before one, the user needs to press Run.
      return fail(check, { needsRun: scope.samples.length === 0 });
    }
    case 'timeToReach':
      return timeToReach(scope, check);
    case 'reachGoal':
      return reachGoal(scope, check);
    case 'noCollision':
      return noCollision(scope, check);
    case 'robotMotion':
      return robotMotion(scope, check);
    case 'onLine':
      return onLine(scope, check);
    case 'lapTime':
      return lapTime(scope, check);
    case 'serialContains':
    case 'screenShows':
    case 'ledsLit':
    case 'networkPosted':
    case 'typedContains':
    case 'decodedByte':
    case 'sdCardHolds':
      return runOutput(scope, check);
  }
}

/**
 * The serial, screen, LED, network and decoded-byte checks (#184, #253, #249):
 * they look at what the Run's boards produced.
 */
function runOutput(
  scope: Scope,
  check: Extract<
    Check,
    {
      type:
        | 'serialContains'
        | 'screenShows'
        | 'ledsLit'
        | 'networkPosted'
        | 'typedContains'
        | 'decodedByte'
        | 'sdCardHolds';
    }
  >,
): CheckResult {
  const output = scope.output;
  // Nothing has run yet: the user needs to press Run.
  if (!output) return fail(check, { needsRun: true });
  const ids = 'part' in check && check.part ? matching(scope, check.part).map((c) => c.id) : null;
  const pick = <T>(map: ReadonlyMap<string, T>): T[] =>
    ids === null ? [...map.values()] : ids.flatMap((id) => (map.has(id) ? [map.get(id)!] : []));
  switch (check.type) {
    case 'serialContains':
      return pick(output.serial).some((text) => text.includes(check.text)) ? PASS : fail(check);
    case 'screenShows':
      return pick(output.screens).some((screen) =>
        check.text === undefined ? screen.lit : screen.lit && screen.text.includes(check.text),
      )
        ? PASS
        : fail(check);
    case 'ledsLit':
      return pick(output.leds ?? new Map<string, readonly number[]>()).some(
        (colours) => colours.filter((c) => c !== 0).length >= (check.count ?? 1),
      )
        ? PASS
        : fail(check);
    case 'networkPosted':
      return output.requests.some(
        (r) =>
          r.method === 'POST' &&
          r.path === check.path &&
          (check.body === undefined || r.body.includes(check.body)),
      )
        ? PASS
        : fail(check);
    // #279: what a native-USB board typed into the pretend computer.
    case 'typedContains':
      return pick(output.typed ?? new Map<string, string>()).some((text) =>
        text.includes(check.text),
      )
        ? PASS
        : fail(check);
    case 'decodedByte': {
      const nets = check.on ? new Set(endpointNets(scope, check.on)) : null;
      return (output.decoded ?? []).some(
        (d) =>
          d.value === check.byte &&
          (check.protocol === undefined || d.protocol === check.protocol) &&
          (nets === null || d.nets.some((n) => nets.has(n))),
      )
        ? PASS
        : fail(check);
    }
    case 'sdCardHolds': {
      const want = pathKey(check.path);
      return pick(output.sdCards ?? new Map<string, { files: [] }>()).some((card) =>
        card.files.some(
          (f) =>
            pathKey(f.path) === want &&
            lineCount(f.data) >= (check.lines ?? 1) &&
            (check.text === undefined || f.data.includes(check.text)),
        ),
      )
        ? PASS
        : fail(check);
    }
  }
}

/** A card path as FAT matches it: no leading or doubled slashes, any case. */
const pathKey = (path: string) => path.split('/').filter(Boolean).join('/').toLowerCase();

/** A file's lines; a last line without its line ending counts too. */
function lineCount(data: string): number {
  if (data === '') return 0;
  const lines = data.split('\n');
  return lines.at(-1) === '' ? lines.length - 1 : lines.length;
}

// ---- selectors --------------------------------------------------------------

function inBand(value: number, band: Band): boolean {
  return (
    (band.min === undefined || value >= band.min) && (band.max === undefined || value <= band.max)
  );
}

function matches(
  component: Component,
  selector: PartSelector,
  boards: Circuit['boards'] = [],
): boolean {
  if (!selectsKind(selector, component.definitionId)) return false;
  if (selector.board !== undefined) {
    const placement = component.placement;
    if (placement.type !== 'board') return false;
    if (boards.find((b) => b.id === placement.boardId)?.kind !== selector.board) return false;
  }
  for (const [setting, constraint] of Object.entries(selector.settings ?? {})) {
    const value = component.settings[setting];
    if (value === undefined) return false;
    if ('oneOf' in constraint) {
      if (!constraint.oneOf.includes(value as string | boolean)) return false;
    } else if (typeof value !== 'number' || !inBand(value, constraint)) {
      return false;
    }
  }
  return true;
}

function matching(scope: Scope, selector: PartSelector): Component[] {
  return scope.circuit.components.filter((c) => matches(c, selector, scope.circuit.boards));
}

function netOfPin(scope: Scope, componentId: string, pinId: string): string | undefined {
  return scope.netlist.pinNet.get(pinKey(componentId, pinId));
}

/**
 * The + and − Nets of every supply (battery or DC supply) in the Circuit. A
 * Mains supply's live counts as + and its neutral as − (#192), as do an AC
 * source's live and neutral (a generator or an inverter, ADR-0069).
 */
function supplyNets(scope: Scope): { plus: string; minus: string }[] {
  const out: { plus: string; minus: string }[] = [];
  for (const component of scope.circuit.components) {
    const definition = scope.definitions.component(component.definitionId);
    if (definition?.category !== 'source') continue;
    const mains = definition.mains?.supply;
    const plus = mains
      ? netOfPin(scope, component.id, mains.live)
      : (netOfPin(scope, component.id, 'positive') ?? netOfPin(scope, component.id, 'live'));
    const minus = mains
      ? netOfPin(scope, component.id, mains.neutral)
      : (netOfPin(scope, component.id, 'negative') ?? netOfPin(scope, component.id, 'neutral'));
    if (plus !== undefined && minus !== undefined) out.push({ plus, minus });
  }
  return out;
}

/** Every Net an endpoint could refer to (one per matching Component). */
function endpointNets(scope: Scope, endpoint: Endpoint): string[] {
  if ('supply' in endpoint) {
    return supplyNets(scope).map((s) => (endpoint.supply === '+' ? s.plus : s.minus));
  }
  return matching(scope, endpoint.part)
    .map((c) => netOfPin(scope, c.id, endpoint.pin))
    .filter((net): net is string => net !== undefined);
}

// ---- series and parallel ---------------------------------------------------

/** Distinct Components with a Pin in a Net. */
function componentsOnNet(scope: Scope, netId: string): Set<string> {
  const net = scope.netlist.nets.find((n) => n.id === netId);
  return new Set(net?.pins.map((p) => p.componentId) ?? []);
}

/** The ways current can pass through a Component: (entry Pin, exit Pin) pairs, honouring polarity. */
function passages(definition: ComponentDefinition): [string, string][] {
  const ids = definition.pins.map((p) => p.id);
  for (const [first, second] of POLARISED) {
    if (ids.includes(first) && ids.includes(second) && definition.category !== 'source')
      return [[first, second]];
  }
  const out: [string, string][] = [];
  for (const a of ids) for (const b of ids) if (a !== b) out.push([a, b]);
  return out;
}

function series(scope: Scope, check: Extract<Check, { type: 'series' }>): boolean {
  const starts = endpointNets(scope, check.from ?? { supply: '+' });
  const ends = new Set(endpointNets(scope, check.to ?? { supply: '-' }));
  const used = new Set<string>();

  const walk = (
    net: string,
    remaining: readonly PartSelector[],
    previous: string | null,
  ): boolean => {
    if (remaining.length === 0) return ends.has(net);
    // Between two parts of the chain the Net must join exactly those two Components (no branch).
    if (previous !== null && componentsOnNet(scope, net).size !== 2) return false;
    for (let i = 0; i < remaining.length; i += 1) {
      const selector = remaining[i]!;
      const rest = [...remaining.slice(0, i), ...remaining.slice(i + 1)];
      for (const component of matching(scope, selector)) {
        if (used.has(component.id)) continue;
        const definition = scope.definitions.component(component.definitionId);
        if (!definition) continue;
        for (const [entry, exit] of passages(definition)) {
          if (netOfPin(scope, component.id, entry) !== net) continue;
          const next = netOfPin(scope, component.id, exit);
          if (next === undefined || next === net) continue;
          used.add(component.id);
          if (walk(next, rest, component.id)) return true;
          used.delete(component.id);
        }
      }
    }
    return false;
  };

  return starts.some((start) => walk(start, check.parts, null));
}

function parallel(scope: Scope, parts: readonly PartSelector[]): boolean {
  const pairsFor = (selector: PartSelector) =>
    matching(scope, selector).flatMap((component) => {
      const definition = scope.definitions.component(component.definitionId);
      if (definition?.pins.length !== 2) return [];
      const nets = definition.pins.map((p) => netOfPin(scope, component.id, p.id));
      if (nets.some((n) => n === undefined) || nets[0] === nets[1]) return [];
      return [{ id: component.id, key: [...(nets as string[])].sort().join('|') }];
    });
  const options = parts.map(pairsFor);
  const first = options[0] ?? [];
  // Some choice of distinct Components, one per selector, all across the same two Nets.
  return first.some(({ key }) => {
    const taken = new Set<string>();
    return options.every((candidates) => {
      const pick = candidates.find((c) => c.key === key && !taken.has(c.id));
      if (pick) taken.add(pick.id);
      return pick !== undefined;
    });
  });
}

// ---- measurements -----------------------------------------------------------

function measure(scope: Scope, check: Extract<Check, { type: 'measure' }>): CheckResult {
  const settle = check.settle ?? 0;
  const samples = scope.samples.filter((s) => s.time >= settle);
  const latest = samples.at(-1);
  if (!latest) return fail(check, { needsRun: true });
  const window =
    check.window === undefined
      ? [latest]
      : samples.filter((s) => s.time >= latest.time - check.window!);

  const readings = readers(scope, check);

  // A window passes only once the Run has covered all of it (after `settle`).
  const covered = check.window === undefined || latest.time - settle >= check.window - 1e-9;

  let closest: number | undefined;
  for (const read of readings) {
    const values = window.map(read);
    if (covered && values.every((v): v is number => v !== undefined && inBand(v, check.band)))
      return PASS;
    const last = values.at(-1);
    if (last !== undefined && closest === undefined) closest = last;
  }
  if (closest === undefined) return fail(check);
  const low = check.band.min !== undefined && closest < check.band.min;
  const reason = low ? check.tooLow : check.tooHigh;
  return fail(check, { measured: closest, ...(reason !== undefined && { reason }) });
}

type Reader = (sample: MeasurementSample) => number | undefined;

/** One reader per candidate the measurement could mean (each matching Component or Net). */
function readers(
  scope: Scope,
  check: Extract<Check, { type: 'measure' | 'timeToReach' }>,
): Reader[] {
  const out: Reader[] = [];
  if (check.type === 'measure' && check.quantity === 'netVoltage') {
    const minus = endpointNets(scope, { supply: '-' })[0];
    for (const net of endpointNets(scope, check.at)) {
      out.push((s) => {
        const v = s.nodeVoltages[net];
        const ref = minus === undefined ? 0 : (s.nodeVoltages[minus] ?? 0);
        return v === undefined ? undefined : v - ref;
      });
    }
    return out;
  }
  const { quantity, part } = check;
  for (const component of matching(scope, part)) {
    const definition = scope.definitions.component(component.definitionId);
    const primitive = definition?.ratings?.ratedPrimitive ?? definition?.electrical[0]?.id;
    if (primitive === undefined) continue;
    const key = `${component.id}/${primitive}`;
    if (quantity === 'temperature' || quantity === 'brightness') {
      // A mains lamp reports its level over a cycle (#193), which its bulb sets (#291),
      // though its filament warms too; another heated part its glow (ADR-0069).
      const fields = quantity === 'temperature' ? ['temperature'] : ['level', 'glow'];
      out.push((s) => {
        const state = s.digital?.[component.id];
        for (const field of fields) {
          const value = state?.[field];
          if (typeof value === 'number') return value;
        }
        return undefined;
      });
      continue;
    }
    out.push((s) => {
      // On mains (#192) a reading is the RMS value over the last cycle, as a meter shows.
      const values = s.rms?.[key] ?? s.elements[key];
      if (!values) return undefined;
      return Math.abs(quantity === 'current' ? values.current : values.voltage);
    });
  }
  return out;
}

/** The first time a reading reaches `threshold`, interpolated between samples, or null. */
function reachTime(
  read: Reader,
  threshold: number,
  samples: readonly MeasurementSample[],
): number | null {
  let previous: { time: number; value: number } | null = null;
  for (const sample of samples) {
    const value = read(sample);
    if (value === undefined) continue;
    if (value >= threshold) {
      if (!previous || value === previous.value) return sample.time;
      const f = (threshold - previous.value) / (value - previous.value);
      return previous.time + f * (sample.time - previous.time);
    }
    previous = { time: sample.time, value };
  }
  return null;
}

function timeToReach(scope: Scope, check: Extract<Check, { type: 'timeToReach' }>): CheckResult {
  const latest = scope.samples.at(-1);
  if (!latest) return fail(check, { needsRun: true });
  let closest: number | null = null;
  for (const read of readers(scope, check)) {
    const time = reachTime(read, check.threshold, scope.samples);
    if (time !== null && inBand(time, check.band)) return PASS;
    if (time !== null && closest === null) closest = time;
  }
  if (closest !== null) {
    const soon = check.band.min !== undefined && closest < check.band.min;
    const reason = soon ? check.tooLow : check.tooHigh;
    return fail(check, { measured: closest, ...(reason !== undefined && { reason }) });
  }
  // Not reached yet: too late once the band has passed, otherwise keep running.
  if (check.band.max !== undefined && latest.time > check.band.max)
    return fail(check, { ...(check.tooHigh !== undefined && { reason: check.tooHigh }) });
  return fail(check, { needsRun: true });
}

// ---- the Arena (#211, ADR-0078) ----------------------------------------------

/** Samples from an Arena Run: those with robot poses. A Bench Run has none. */
function arenaSamples(scope: Scope): MeasurementSample[] {
  return scope.samples.filter((s) => s.robots !== undefined && Object.keys(s.robots).length > 0);
}

function reachGoal(scope: Scope, check: Extract<Check, { type: 'reachGoal' }>): CheckResult {
  const samples = arenaSamples(scope);
  const latest = samples.at(-1);
  if (!latest) return fail(check, { needsRun: true });
  const goals = goalsOf(arenaOf(scope.circuit)).filter(
    (g) => check.goal === undefined || g.id === check.goal,
  );
  for (const sample of samples)
    for (const pose of Object.values(sample.robots!))
      if (goals.some((g) => inGoal(g, pose.position))) return PASS;
  if (goals.length === 0 || (check.within !== undefined && latest.time >= check.within))
    return fail(check);
  return fail(check, { needsRun: true });
}

function noCollision(scope: Scope, check: Extract<Check, { type: 'noCollision' }>): CheckResult {
  const latest = arenaSamples(scope).at(-1);
  if (!latest) return fail(check, { needsRun: true });
  if (scope.collisions.some((c) => c.started)) return fail(check);
  if (check.duration !== undefined && latest.time < check.duration - 1e-9)
    return fail(check, { needsRun: true });
  return PASS;
}

/** A turn in −180…180°, so crossing ±180 doesn't count as a whole turn back. */
const wrap = (degrees: number) => ((((degrees + 180) % 360) + 360) % 360) - 180;

/** One robot's `turn`, `drift` or `headSweep` over the samples (oldest first). */
function motionOf(
  poses: readonly RobotSample[],
  quantity: Extract<Check, { type: 'robotMotion' }>['quantity'],
): number {
  const first = poses[0]!;
  switch (quantity) {
    case 'turn': {
      let total = 0;
      for (let i = 1; i < poses.length; i += 1)
        total += Math.abs(wrap(poses[i]!.heading - poses[i - 1]!.heading));
      return total;
    }
    case 'drift':
      return Math.max(
        ...poses.map((p) =>
          Math.hypot(p.position.x - first.position.x, p.position.z - first.position.z),
        ),
      );
    case 'headSweep': {
      const angles = poses.flatMap((p) => (p.headAngle === undefined ? [] : [p.headAngle]));
      return angles.length === 0 ? 0 : Math.max(...angles) - Math.min(...angles);
    }
  }
}

function robotMotion(scope: Scope, check: Extract<Check, { type: 'robotMotion' }>): CheckResult {
  const samples = arenaSamples(scope);
  const latest = samples.at(-1);
  if (!latest) return fail(check, { needsRun: true });
  // Any robot will do: the one closest to the band.
  let closest: number | null = null;
  for (const id of Object.keys(latest.robots!)) {
    const poses = samples.flatMap((s) => (s.robots![id] ? [s.robots![id]!] : []));
    const value = motionOf(poses, check.quantity);
    if (inBand(value, check.band)) return PASS;
    if (distanceFromBand(value, check.band) < distanceFromBand(closest, check.band))
      closest = value;
  }
  const measured = closest ?? 0;
  if (check.band.max !== undefined && measured > check.band.max)
    return fail(check, { measured, ...(check.tooHigh !== undefined && { reason: check.tooHigh }) });
  // Too little so far: it may still turn, unless its time is up.
  if (check.within !== undefined && latest.time >= check.within)
    return fail(check, { measured, ...(check.tooLow !== undefined && { reason: check.tooLow }) });
  return fail(check, { measured, needsRun: true });
}

function onLine(scope: Scope, check: Extract<Check, { type: 'onLine' }>): CheckResult {
  const samples = arenaSamples(scope);
  const latest = samples.at(-1);
  if (!latest) return fail(check, { needsRun: true });
  const arena = arenaOf(scope.circuit);
  const tolerance = check.tolerance ?? 0.02;
  const grace = check.grace ?? 0;
  for (const sample of samples) {
    if (sample.time < grace - 1e-9) continue;
    for (const pose of Object.values(sample.robots!)) {
      const gap = lineGap(arena, lineSensorPoint(pose));
      if (gap > tolerance) return fail(check, Number.isFinite(gap) ? { measured: gap } : {});
    }
  }
  if (check.duration !== undefined && latest.time < check.duration - 1e-9)
    return fail(check, { needsRun: true });
  return PASS;
}

/** The headings' difference in degrees, 0…180. */
const turnBetween = (a: number, b: number) => Math.abs(wrap(a - b));

/**
 * When (simulated s) a robot that started at `start` first finished a lap in
 * these samples, or null. The start is the Arena's, not the first sample's:
 * the app keeps only the last few seconds of a Run for its checks, so a lap
 * counts once it went `leave` away and came back within the samples there are.
 */
function lapOf(
  samples: readonly MeasurementSample[],
  id: string,
  start: { readonly x: number; readonly z: number; readonly heading: number },
  leave: number,
): number | null {
  let left = false;
  for (const sample of samples) {
    const pose = sample.robots![id];
    if (!pose) continue;
    const away = Math.hypot(pose.position.x - start.x, pose.position.z - start.z);
    if (!left) left = away > leave;
    else if (away <= leave / 2 && turnBetween(pose.heading, start.heading) <= 45)
      return sample.time;
  }
  return null;
}

function lapTime(scope: Scope, check: Extract<Check, { type: 'lapTime' }>): CheckResult {
  const samples = arenaSamples(scope);
  const latest = samples.at(-1);
  if (!latest) return fail(check, { needsRun: true });
  const leave = check.leave ?? 0.3;
  const { start } = arenaOf(scope.circuit);
  // The robots start side by side in Circuit order (`robotStart`).
  const robots = scope.circuit.components
    .filter((c) => scope.definitions.component(c.definitionId)?.robot !== undefined)
    .map((c) => c.id);
  // Any robot will do: the first lap any of them finished.
  const laps = Object.keys(latest.robots!).flatMap((id) => {
    const time = lapOf(samples, id, robotStart(start, Math.max(0, robots.indexOf(id))), leave);
    return time === null ? [] : [time];
  });
  const tooHigh = check.tooHigh !== undefined ? { reason: check.tooHigh } : {};
  if (laps.length === 0) {
    if (check.band.max !== undefined && latest.time > check.band.max) return fail(check, tooHigh);
    return fail(check, { needsRun: true });
  }
  const measured = Math.min(...laps);
  if (inBand(measured, check.band)) return PASS;
  if (check.band.min !== undefined && measured < check.band.min)
    return fail(check, { measured, ...(check.tooLow !== undefined && { reason: check.tooLow }) });
  return fail(check, { measured, ...tooHigh });
}

function distanceFromBand(value: number | null, band: Band): number {
  if (value === null) return Infinity;
  if (band.min !== undefined && value < band.min) return band.min - value;
  if (band.max !== undefined && value > band.max) return value - band.max;
  return 0;
}

/** The first measurement in a check, depth first. */
function firstMeasurement(
  check: Check,
): Extract<Check, { type: 'measure' | 'timeToReach' }> | null {
  switch (check.type) {
    case 'measure':
    case 'timeToReach':
      return check;
    case 'all':
    case 'any':
      for (const child of check.checks) {
        const found = firstMeasurement(child);
        if (found) return found;
      }
      return null;
    case 'not':
      return firstMeasurement(check.check);
    default:
      return null;
  }
}

/**
 * The check's first measurement as a live reading (the candidate closest to
 * its band), or null if the check measures nothing. Pure, like `evaluateCheck`.
 */
export function liveMeasurement(check: Check, context: CheckContext): LiveMeasurement | null {
  const target = firstMeasurement(check);
  if (!target) return null;
  const scope: Scope = {
    circuit: context.circuit,
    definitions: context.definitions,
    netlist: deriveNetlist(context.circuit, context.definitions),
    samples: context.samples ?? [],
    damaged: context.damaged ?? NONE,
    collisions: context.collisions ?? [],
    output: context.output ?? null,
  };
  const { band } = target;
  const latest = scope.samples.at(-1);
  const within = (value: number | null) => value !== null && inBand(value, band);

  if (target.type === 'measure') {
    const settled = latest && latest.time >= (target.settle ?? 0) ? latest : undefined;
    let best: number | null = null;
    if (settled)
      for (const read of readers(scope, target)) {
        const value = read(settled) ?? null;
        if (distanceFromBand(value, band) < distanceFromBand(best, band)) best = value;
      }
    return { quantity: target.quantity, value: best, band, inBand: within(best) };
  }

  let time: number | null = null;
  let level: number | null = null;
  for (const read of readers(scope, target)) {
    const reached = reachTime(read, target.threshold, scope.samples);
    const now = latest ? (read(latest) ?? null) : null;
    if (distanceFromBand(reached, band) < distanceFromBand(time, band)) {
      time = reached;
      level = now;
    } else if (time === null && now !== null && (level === null || now > level)) {
      level = now;
    }
  }
  return {
    quantity: 'time',
    value: time,
    band,
    inBand: within(time),
    level: { value: level, threshold: target.threshold },
  };
}
