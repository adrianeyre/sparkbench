import * as v from 'valibot';

import {
  checkSchema,
  endpointSchema,
  partSelectorSchema as partSchema,
  slug,
} from '../../model/checks/schema';
import type { Circuit } from '../../model/circuit';
import { defaultRegistry, type MigrationRegistry } from '../../model/persistence/migrations';
import { deserialise } from '../../model/persistence/serialise';
import {
  CONTENT_KINDS,
  TOPICS,
  type ContentByKind,
  type ContentKind,
  type ContentRef,
} from './types';

/*
 * Runtime schemas for each content kind's JSON (ADR-0018). Objects are strict
 * and every string is an id, a slug or a Hole/Pin id: there is nowhere to put
 * user-facing words, which belong in the Markdown. Embedded Circuits use the
 * versioned save format (#19) and go through its migrations and validation.
 */

const holeOrPin = v.pipe(
  v.string(),
  v.maxLength(32),
  v.regex(/^[A-Za-z0-9]+(?:[-_][A-Za-z0-9]+)*$/),
);
const pinRef = v.strictObject({ componentId: slug, pinId: holeOrPin });
const order = v.pipe(v.number(), v.integer(), v.minValue(0));
const ref = v.pipe(
  v.string(),
  v.regex(new RegExp(`^(${CONTENT_KINDS.join('|')})/[a-z0-9]+(?:-[a-z0-9]+)*$`)),
) as v.GenericSchema<string, ContentRef>;

const base = {
  id: slug,
  order,
  topic: v.picklist(TOPICS),
  requires: v.optional(v.array(ref), []),
};

/** A saved Circuit (`{ format, version, circuit }`); checked by `deserialise` afterwards. */
const savedCircuit = v.strictObject({
  format: v.literal('sparkbench-circuit'),
  version: v.pipe(v.number(), v.integer(), v.minValue(0)),
  circuit: v.unknown(),
});

/** A colour Stimulus's value (ADR-0088): sRGB channels 0–255 and a brightness 0–1. */
const colourChannel = v.pipe(v.number(), v.integer(), v.minValue(0), v.maxValue(255));
const colourValue = v.strictObject({
  r: colourChannel,
  g: colourChannel,
  b: colourChannel,
  brightness: v.pipe(v.number(), v.minValue(0), v.maxValue(1)),
});

const ghost = v.variant('type', [
  v.strictObject({
    type: v.literal('component'),
    definitionId: slug,
    boardId: holeOrPin,
    pins: v.record(holeOrPin, holeOrPin),
    rotation: v.picklist([0, 90, 180, 270]),
  }),
  v.strictObject({ type: v.literal('wire'), boardId: holeOrPin, from: holeOrPin, to: holeOrPin }),
  v.strictObject({
    type: v.literal('benchComponent'),
    definitionId: slug,
    x: v.number(),
    z: v.number(),
    rotation: v.picklist([0, 90, 180, 270]),
  }),
  v.strictObject({
    type: v.literal('headerWire'),
    boardId: holeOrPin,
    from: holeOrPin,
    definitionId: slug,
    pin: holeOrPin,
  }),
]);

const schemas = {
  missions: v.strictObject({
    ...base,
    circuit: savedCircuit,
    /** Overrides the global Component tolerances setting while the Mission is open (#78). */
    tolerances: v.optional(v.boolean()),
    /**
     * Starting Programs by board Component id and language (#253): choosing a
     * board's other language during the Mission starts from this one, not the
     * board's default.
     */
    programs: v.optional(
      v.record(
        slug,
        v.strictObject({
          c: v.optional(v.pipe(v.string(), v.minLength(1))),
          python: v.optional(v.pipe(v.string(), v.minLength(1))),
        }),
      ),
    ),
    steps: v.pipe(
      v.array(
        v.strictObject({
          id: slug,
          check: checkSchema,
          ghost: v.optional(v.array(ghost), []),
          /** Switches Pin callouts on for this Step (#252). */
          pinCallouts: v.optional(v.boolean()),
        }),
      ),
      v.minLength(1),
    ),
    deeper: v.optional(v.array(slug), []),
  }),
  lessons: v.strictObject({
    ...base,
    circuit: savedCircuit,
    deeper: v.optional(v.array(slug), []),
    related: v.optional(v.array(ref), []),
    expectFault: v.optional(v.boolean(), false),
    /** Switches Pin callouts on for the Lesson's Bench (#252). */
    pinCallouts: v.optional(v.boolean()),
  }),
  quizzes: v.variant('type', [
    v.strictObject({
      ...base,
      type: v.literal('find-the-part'),
      circuit: savedCircuit,
      questions: v.pipe(v.array(v.strictObject({ id: slug, answer: holeOrPin })), v.minLength(1)),
    }),
    v.strictObject({ ...base, type: v.literal('find-the-feature'), board: slug }),
    v.strictObject({ ...base, type: v.literal('rebuild-board'), board: slug }),
    v.strictObject({
      ...base,
      type: v.literal('colour-bands'),
      questionCount: v.pipe(v.number(), v.integer(), v.minValue(1), v.maxValue(50)),
    }),
    v.strictObject({
      ...base,
      type: v.literal('spot-the-fault'),
      questions: v.pipe(
        v.array(
          v.strictObject({
            id: slug,
            circuit: savedCircuit,
            answer: v.strictObject({ type: v.picklist(['component', 'wire']), id: holeOrPin }),
            fix: v.variant('type', [
              v.strictObject({ type: v.literal('removeWire') }),
              v.strictObject({
                type: v.literal('moveWire'),
                from: v.optional(holeOrPin),
                to: v.optional(holeOrPin),
                // A Wire between Components on the Bench moves to another Pin (#197).
                fromPin: v.optional(pinRef),
                toPin: v.optional(pinRef),
              }),
              v.strictObject({ type: v.literal('reverse') }),
              v.strictObject({
                type: v.literal('setting'),
                setting: holeOrPin,
                value: v.union([v.number(), v.boolean(), holeOrPin]),
              }),
              v.strictObject({ type: v.literal('movePins'), pins: v.record(holeOrPin, holeOrPin) }),
            ]),
          }),
        ),
        v.minLength(1),
      ),
    }),
    v.strictObject({
      ...base,
      type: v.literal('predict-output'),
      questions: v.pipe(
        v.array(
          v.strictObject({
            id: slug,
            circuit: savedCircuit,
            // No answer field: the solver works the answer out (#85, ADR-0003).
            target: v.variant('quantity', [
              v.strictObject({ quantity: v.picklist(['voltage', 'current']), part: partSchema }),
              v.strictObject({ quantity: v.literal('netVoltage'), at: endpointSchema }),
            ]),
            tolerance: v.pipe(v.number(), v.minValue(0.01), v.maxValue(0.5)),
          }),
        ),
        v.minLength(1),
      ),
    }),
  ]),
  challenges: v.strictObject({
    ...base,
    /** A target to reach (#55) or a faulty layout to fix (#56). */
    type: v.optional(v.picklist(['target', 'debug']), 'target'),
    /** Components the parts drawer offers while it is open (empty: all of them). */
    allowedComponents: v.optional(v.array(slug), []),
    circuit: savedCircuit,
    /**
     * Starting Stimuli by Component id, e.g. `{ "ldr": { "light": 50 } }` (ADR-0022),
     * or a colour: `{ "sensor": { "colour": { "r": 216, "g": 52, "b": 31, "brightness": 1 } } }` (ADR-0088).
     */
    stimuli: v.optional(
      v.record(v.string(), v.record(v.string(), v.union([v.boolean(), v.number(), colourValue]))),
    ),
    check: checkSchema,
  }),
  badges: v.strictObject({
    id: slug,
    order,
    condition: v.strictObject({
      kind: v.picklist(['missions', 'lessons', 'quizzes', 'challenges']),
      count: v.optional(v.pipe(v.number(), v.integer(), v.minValue(1))),
      ids: v.optional(v.array(slug)),
      exam: v.optional(v.boolean()),
    }),
  }),
  /** A ready-made Circuit for the Sandbox (#97), in the versioned save format. */
  templates: v.strictObject({ ...base, circuit: savedCircuit }),
} satisfies Record<ContentKind, v.GenericSchema>;

export type ParseResult<T> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly errors: readonly string[] };

function issuePath(issue: v.BaseIssue<unknown>): string {
  const path = issue.path?.map((p) => String(p.key)).join('.') ?? '';
  return path ? `${path}: ${issue.message}` : issue.message;
}

/**
 * Validates one item's JSON and loads any embedded Circuit through the save
 * format's migrations (#19). Never throws.
 */
export function parseItem<K extends ContentKind>(
  kind: K,
  json: unknown,
  registry: MigrationRegistry = defaultRegistry,
): ParseResult<ContentByKind[K]> {
  const parsed = v.safeParse(schemas[kind] as v.GenericSchema, json);
  if (!parsed.success) return { ok: false, errors: parsed.issues.map(issuePath) };
  const item = parsed.output as Record<string, unknown>;
  if (Array.isArray(item.questions) && !('circuit' in item)) {
    // Spot-the-fault and predict-the-output Quizzes carry a Circuit per question.
    const questions: unknown[] = [];
    for (const [i, q] of (item.questions as Record<string, unknown>[]).entries()) {
      if (!('circuit' in q)) {
        questions.push(q);
        continue;
      }
      const loaded = loadCircuit(q.circuit, registry);
      if (!loaded.ok) return { ok: false, errors: [`questions.${i}.${loaded.error}`] };
      questions.push({ ...q, circuit: loaded.circuit });
    }
    return { ok: true, value: { ...item, questions } as unknown as ContentByKind[K] };
  }
  if (!('circuit' in item)) return { ok: true, value: item as unknown as ContentByKind[K] };
  const loaded = loadCircuit(item.circuit, registry);
  if (!loaded.ok) return { ok: false, errors: [loaded.error] };
  return { ok: true, value: { ...item, circuit: loaded.circuit } as unknown as ContentByKind[K] };
}

/** A content Circuit through the save format's migrations; content may not label Components. */
function loadCircuit(
  saved: unknown,
  registry: MigrationRegistry,
): { ok: true; circuit: Circuit } | { ok: false; error: string } {
  const loaded = deserialise(saved, registry);
  if (!loaded.ok) {
    const { code, detail } = loaded.error;
    return { ok: false, error: `circuit: ${code}${detail ? ` (${detail})` : ''}` };
  }
  const circuit: Circuit = loaded.value;
  // A Component label is user-facing text, so content Circuits may not carry one.
  const labelled = circuit.components.find((c) => c.label !== undefined);
  if (labelled) return { ok: false, error: `circuit: component '${labelled.id}' has a label` };
  return { ok: true, circuit };
}
