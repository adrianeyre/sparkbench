import type { SettingValue } from '../../model/circuit';
import type { Command } from '../../model/commands/commands';
import type { ApplyOptions } from '../../model/commands/history';
import { randomId } from '../../model/ids';
import type { SettingSchema } from '../../model/definitions/types';

type Apply = (command: Command, options?: ApplyOptions) => void;

/**
 * Turns Settings controls into `changeSetting` commands (ADR-0007, ADR-0022).
 * A one-off change (a list choice, a checkbox) is one undo step. A continuous
 * change (dragging a slider or a knob) is one undo step however long it lasts:
 * every `update` until `end` shares an interaction id, which the history
 * coalesces.
 */
export class SettingEditor {
  readonly #apply: Apply;
  readonly #newId: () => string;
  #interaction: string | null = null;

  constructor(apply: Apply, newId: () => string = randomId) {
    this.#apply = apply;
    this.#newId = newId;
  }

  /** A single change, its own undo step. */
  set(componentId: string, settingId: string, value: SettingValue): void {
    this.end();
    this.#apply({ type: 'changeSetting', componentId, settingId, value });
  }

  /** One step of a continuous change; all steps until `end()` undo together. */
  update(componentId: string, settingId: string, value: SettingValue): void {
    this.#interaction ??= this.#newId();
    this.#apply(
      { type: 'changeSetting', componentId, settingId, value },
      { interaction: this.#interaction },
    );
  }

  /** The drag or key press finished: the next change starts a new undo step. */
  end(): void {
    this.#interaction = null;
  }
}

type NumberSchema = Extract<SettingSchema, { type: 'number' }>;

const E6 = [1.0, 1.5, 2.2, 3.3, 4.7, 6.8];

/**
 * The values a number Setting offers in a list: its `allowed` values, or for
 * capacitance (which spans six decades) the E6 series within its range. Null
 * means a continuous slider suits it better.
 */
export function listedValues(
  settingId: string,
  schema: NumberSchema,
  current?: number,
): number[] | null {
  let values: number[] | null = schema.allowed ? [...schema.allowed] : null;
  if (!values && settingId === 'capacitance') {
    values = [];
    for (let exponent = -12; exponent <= 0; exponent++) {
      for (const base of E6) {
        const value = Number((base * 10 ** exponent).toPrecision(3));
        if (value >= schema.min * (1 - 1e-9) && value <= schema.max * (1 + 1e-9))
          values.push(value);
      }
    }
  }
  if (!values) return null;
  // A value from an imported file that isn't in the list is still shown.
  if (current !== undefined && !values.some((v) => Math.abs(v - current) <= current * 1e-9)) {
    values.push(current);
    values.sort((a, b) => a - b);
  }
  return values;
}

/** A slider step about a hundredth of the range, rounded to a power of ten. */
export function sliderStep(schema: NumberSchema): number {
  const range = schema.max - schema.min;
  return range > 0 ? 10 ** (Math.floor(Math.log10(range)) - 2) : 1;
}
