import * as v from 'valibot';

import { isFamily } from '../families';
import { BUS_PROTOCOLS, PART_QUANTITIES, ROBOT_MOTION_QUANTITIES, type Check } from './types';

/**
 * Runtime schema for the Step check language. Every object is strict and every
 * string is a short slug (an id or a reason code), so a check can never carry
 * user-facing prose (ADR-0018). Numeric comparisons are bands only (ADR-0003).
 */

/** Lower-case words joined by hyphens: `led-series`, `too-bright`. */
export const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const slug = v.pipe(v.string(), v.maxLength(64), v.regex(SLUG));
/** Pin and Setting ids are short identifiers such as `1`, `anode`, `1b`, `resistance`. */
const key = v.pipe(v.string(), v.maxLength(32), v.regex(/^[A-Za-z0-9]+(?:[-_][A-Za-z0-9]+)*$/));
const finite = v.pipe(v.number(), v.finite());

export const bandSchema = v.pipe(
  v.strictObject({ min: v.optional(finite), max: v.optional(finite) }),
  v.check((b) => b.min !== undefined || b.max !== undefined, 'A band needs a min or a max'),
  v.check((b) => b.min === undefined || b.max === undefined || b.min <= b.max, 'min > max'),
);

const settingConstraint = v.union([
  bandSchema,
  v.strictObject({ oneOf: v.pipe(v.array(v.union([slug, v.boolean()])), v.minLength(1)) }),
]);

export const partSelectorSchema = v.union([
  v.strictObject({
    kind: slug,
    settings: v.optional(v.record(key, settingConstraint)),
    /** The kind of Board it must sit on (#268). */
    board: v.optional(slug),
  }),
  v.strictObject({
    family: v.pipe(
      slug,
      v.check(isFamily, (issue) => `${String(issue.input)} is not a Family`),
    ),
    settings: v.optional(v.record(key, settingConstraint)),
    board: v.optional(slug),
  }),
]);

export const endpointSchema = v.union([
  v.strictObject({ part: partSelectorSchema, pin: key }),
  v.strictObject({ supply: v.picklist(['+', '-']) }),
]);

const measureCommon = {
  reason: slug,
  band: bandSchema,
  tooLow: v.optional(slug),
  tooHigh: v.optional(slug),
  settle: v.optional(v.pipe(finite, v.minValue(0))),
  window: v.optional(v.pipe(finite, v.minValue(0))),
};

export const checkSchema: v.GenericSchema<Check> = v.lazy(() =>
  v.variant('type', [
    v.strictObject({
      type: v.literal('exists'),
      reason: slug,
      part: partSelectorSchema,
      count: v.optional(v.pipe(v.number(), v.integer(), v.minValue(1))),
    }),
    v.strictObject({
      type: v.literal('sameNet'),
      reason: slug,
      a: endpointSchema,
      b: endpointSchema,
    }),
    v.strictObject({
      type: v.literal('series'),
      reason: slug,
      parts: v.pipe(v.array(partSelectorSchema), v.minLength(1)),
      from: v.optional(endpointSchema),
      to: v.optional(endpointSchema),
    }),
    v.strictObject({
      type: v.literal('parallel'),
      reason: slug,
      parts: v.pipe(v.array(partSelectorSchema), v.minLength(2)),
    }),
    v.strictObject({ type: v.literal('noShort'), reason: slug }),
    v.strictObject({ type: v.literal('damaged'), reason: slug, part: partSelectorSchema }),
    v.variant('quantity', [
      v.strictObject({
        type: v.literal('measure'),
        quantity: v.picklist(PART_QUANTITIES),
        part: partSelectorSchema,
        ...measureCommon,
      }),
      v.strictObject({
        type: v.literal('measure'),
        quantity: v.literal('netVoltage'),
        at: endpointSchema,
        ...measureCommon,
      }),
    ]),
    v.strictObject({
      type: v.literal('timeToReach'),
      reason: slug,
      quantity: v.picklist(PART_QUANTITIES),
      part: partSelectorSchema,
      threshold: finite,
      band: bandSchema,
      tooLow: v.optional(slug),
      tooHigh: v.optional(slug),
    }),
    v.strictObject({
      type: v.literal('reachGoal'),
      reason: slug,
      goal: v.optional(slug),
      within: v.optional(v.pipe(finite, v.minValue(0))),
    }),
    v.strictObject({
      type: v.literal('noCollision'),
      reason: slug,
      duration: v.optional(v.pipe(finite, v.minValue(0))),
    }),
    v.strictObject({
      type: v.literal('robotMotion'),
      reason: slug,
      quantity: v.picklist(ROBOT_MOTION_QUANTITIES),
      band: bandSchema,
      tooLow: v.optional(slug),
      tooHigh: v.optional(slug),
      within: v.optional(v.pipe(finite, v.minValue(0))),
    }),
    v.strictObject({
      type: v.literal('onLine'),
      reason: slug,
      tolerance: v.optional(v.pipe(finite, v.minValue(0))),
      duration: v.optional(v.pipe(finite, v.minValue(0))),
      grace: v.optional(v.pipe(finite, v.minValue(0))),
    }),
    v.strictObject({
      type: v.literal('lapTime'),
      reason: slug,
      band: bandSchema,
      leave: v.optional(v.pipe(finite, v.minValue(0.05))),
      tooLow: v.optional(slug),
      tooHigh: v.optional(slug),
    }),
    v.strictObject({
      type: v.literal('serialContains'),
      reason: slug,
      text: v.pipe(v.string(), v.minLength(1)),
      part: v.optional(partSelectorSchema),
    }),
    v.strictObject({
      type: v.literal('screenShows'),
      reason: slug,
      text: v.optional(v.pipe(v.string(), v.minLength(1))),
      part: v.optional(partSelectorSchema),
    }),
    v.strictObject({
      type: v.literal('ledsLit'),
      reason: slug,
      count: v.optional(v.pipe(v.number(), v.integer(), v.minValue(1))),
      part: v.optional(partSelectorSchema),
    }),
    v.strictObject({
      type: v.literal('networkPosted'),
      reason: slug,
      path: v.pipe(v.string(), v.startsWith('/')),
      body: v.optional(v.string()),
    }),
    // #279 microcontroller boards
    v.strictObject({
      type: v.literal('typedContains'),
      reason: slug,
      text: v.pipe(v.string(), v.minLength(1)),
      part: v.optional(partSelectorSchema),
    }),
    v.strictObject({
      type: v.literal('decodedByte'),
      reason: slug,
      value: v.pipe(v.number(), v.integer(), v.minValue(0), v.maxValue(0xffff)),
      protocol: v.optional(v.pipe(v.string(), v.regex(/^[a-z][a-z0-9-]*$/))),
    }),
    v.strictObject({
      type: v.literal('decodedByte'),
      reason: slug,
      byte: v.pipe(v.number(), v.integer(), v.minValue(0), v.maxValue(255)),
      protocol: v.optional(v.picklist(BUS_PROTOCOLS)),
      on: v.optional(endpointSchema),
    }),
    v.strictObject({
      type: v.literal('sdCardHolds'),
      reason: slug,
      path: v.pipe(v.string(), v.minLength(1)),
      lines: v.optional(v.pipe(v.number(), v.integer(), v.minValue(1))),
      text: v.optional(v.pipe(v.string(), v.minLength(1))),
      part: v.optional(partSelectorSchema),
    }),
    v.strictObject({
      type: v.literal('all'),
      checks: v.pipe(v.array(checkSchema), v.minLength(1)),
    }),
    v.strictObject({
      type: v.literal('any'),
      reason: slug,
      checks: v.pipe(v.array(checkSchema), v.minLength(1)),
    }),
    v.strictObject({ type: v.literal('not'), reason: slug, check: checkSchema }),
  ]),
) as v.GenericSchema<Check>;
