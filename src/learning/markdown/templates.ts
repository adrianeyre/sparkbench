/**
 * Live values in Lesson Maths (#96). Content writes `{{ expression }}` or
 * `{{ expression : unit }}` anywhere in a Maths section; each is replaced by
 * the value worked out from the Lesson's own Circuit, formatted with an SI
 * prefix and three significant figures (`6.30 V`, `7.20 mA`).
 *
 * An expression is numbers and quantities joined by `+ − × * /` and brackets:
 *
 * - `resistor.resistance` — a Component's Setting (its unit comes from the
 *   Setting, e.g. Ω);
 * - `V(resistor)`, `I(led)`, `P(resistor)` — the voltage across, current
 *   through and power of a Component in the latest Run sample, the same
 *   numbers Explain mode shows. Without a Run these have no value.
 *
 * A bare quantity takes its own unit; anything else names its unit after a
 * colon (`{{ V(resistor) / I(resistor) : Ω }}`) or is a plain number
 * (`{{ pot.wiper * 100 }}`).
 *
 * This module is pure: the Lesson supplies Settings and live values through a
 * `TemplateContext`, so it never imports the UI or the solver's runtime.
 */

export type LiveQuantity = 'V' | 'I' | 'P';

/** SI units of the live quantities. */
export const LIVE_UNITS: Readonly<Record<LiveQuantity, string>> = { V: 'V', I: 'A', P: 'W' };

export interface TemplateContext {
  /** A Component's numeric Setting and its unit, or null if there is no such Setting. */
  setting(componentId: string, settingId: string): { value: number; unit: string } | null;
  /** A live value, or null when there is no Run (or no such Component). */
  live(quantity: LiveQuantity, componentId: string): number | null;
}

/** Something a template refers to, for checking content without a Circuit. */
export type TemplateReference =
  | { readonly type: 'setting'; readonly componentId: string; readonly settingId: string }
  | { readonly type: 'live'; readonly quantity: LiveQuantity; readonly componentId: string };

/** A worked-out template: its value (null without a Run) and display text. */
export interface TemplateValue {
  readonly value: number | null;
  readonly unit: string;
  readonly text: string;
}

const TEMPLATE = /\{\{([^{}]+)\}\}/g;

// ---- parsing ---------------------------------------------------------------

type Node =
  | { readonly type: 'number'; readonly value: number }
  | { readonly type: 'ref'; readonly ref: TemplateReference }
  | { readonly type: 'neg'; readonly operand: Node }
  | {
      readonly type: 'binary';
      readonly op: '+' | '-' | '*' | '/';
      readonly left: Node;
      readonly right: Node;
    };

interface Parsed {
  readonly node: Node;
  /** The unit named after `:`, or undefined to use a bare quantity's own. */
  readonly unit: string | undefined;
}

const TOKEN =
  /\s*(?:(\d+(?:\.\d+)?(?:e[-+]?\d+)?)|([VIP])\(\s*([A-Za-z0-9_-]+)\s*\)|([A-Za-z0-9_-]+)\.([A-Za-z0-9_]+)|([-+−×*/()]))/y;

type Token =
  | { readonly type: 'number'; readonly value: number }
  | { readonly type: 'ref'; readonly ref: TemplateReference }
  | { readonly type: 'op'; readonly op: string };

function tokenise(source: string): Token[] {
  const tokens: Token[] = [];
  let index = 0;
  while (index < source.length) {
    if (/^\s*$/.test(source.slice(index))) break;
    TOKEN.lastIndex = index;
    const m = TOKEN.exec(source);
    if (!m) throw new Error(`Can't read the template at "${source.slice(index)}"`);
    index = TOKEN.lastIndex;
    if (m[1] !== undefined) tokens.push({ type: 'number', value: Number(m[1]) });
    else if (m[2] !== undefined)
      tokens.push({
        type: 'ref',
        ref: { type: 'live', quantity: m[2] as LiveQuantity, componentId: m[3]! },
      });
    else if (m[4] !== undefined)
      tokens.push({
        type: 'ref',
        ref: { type: 'setting', componentId: m[4], settingId: m[5]! },
      });
    else {
      const op = m[6]!;
      tokens.push({ type: 'op', op: op === '−' ? '-' : op === '×' ? '*' : op });
    }
  }
  return tokens;
}

/** Parses the inside of `{{ … }}`. Throws with a readable message if it can't. */
export function parseTemplate(source: string): Parsed {
  const colon = source.lastIndexOf(':');
  const expressionText = colon >= 0 ? source.slice(0, colon) : source;
  const unit = colon >= 0 ? source.slice(colon + 1).trim() : undefined;
  const tokens = tokenise(expressionText);
  let i = 0;
  const peekOp = () => {
    const t = tokens[i];
    return t?.type === 'op' ? t.op : undefined;
  };
  const atom = (): Node => {
    const t = tokens[i++];
    if (!t) throw new Error('The template ends too soon');
    if (t.type === 'number') return { type: 'number', value: t.value };
    if (t.type === 'ref') return { type: 'ref', ref: t.ref };
    if (t.op === '-') return { type: 'neg', operand: atom() };
    if (t.op === '(') {
      const inner = sum();
      if (peekOp() !== ')') throw new Error('Missing )');
      i += 1;
      return inner;
    }
    throw new Error(`Unexpected "${t.op}"`);
  };
  const product = (): Node => {
    let left = atom();
    for (let op = peekOp(); op === '*' || op === '/'; op = peekOp()) {
      i += 1;
      left = { type: 'binary', op, left, right: atom() };
    }
    return left;
  };
  const sum = (): Node => {
    let left = product();
    for (let op = peekOp(); op === '+' || op === '-'; op = peekOp()) {
      i += 1;
      left = { type: 'binary', op, left, right: product() };
    }
    return left;
  };
  const node = sum();
  if (i < tokens.length) throw new Error('Unexpected text after the expression');
  return { node, unit };
}

/** Every quantity the templates in a piece of Markdown refer to (throws if one can't be read). */
export function templateReferences(markdown: string): TemplateReference[] {
  const refs: TemplateReference[] = [];
  const walk = (node: Node) => {
    if (node.type === 'ref') refs.push(node.ref);
    else if (node.type === 'neg') walk(node.operand);
    else if (node.type === 'binary') {
      walk(node.left);
      walk(node.right);
    }
  };
  for (const match of markdown.matchAll(TEMPLATE)) walk(parseTemplate(match[1]!).node);
  return refs;
}

// ---- evaluating ------------------------------------------------------------

function evaluate(node: Node, context: TemplateContext): { value: number | null; unit: string } {
  switch (node.type) {
    case 'number':
      return { value: node.value, unit: '' };
    case 'ref': {
      const { ref } = node;
      if (ref.type === 'setting') {
        const s = context.setting(ref.componentId, ref.settingId);
        if (!s) throw new Error(`No Setting ${ref.componentId}.${ref.settingId}`);
        return s;
      }
      return { value: context.live(ref.quantity, ref.componentId), unit: LIVE_UNITS[ref.quantity] };
    }
    case 'neg': {
      const { value } = evaluate(node.operand, context);
      return { value: value === null ? null : -value, unit: '' };
    }
    case 'binary': {
      const a = evaluate(node.left, context).value;
      const b = evaluate(node.right, context).value;
      if (a === null || b === null) return { value: null, unit: '' };
      const value =
        node.op === '+' ? a + b : node.op === '-' ? a - b : node.op === '*' ? a * b : a / b;
      return { value: Number.isFinite(value) ? value : null, unit: '' };
    }
  }
}

const PREFIXES: readonly (readonly [number, string])[] = [
  [1e6, 'M'],
  [1e3, 'k'],
  [1, ''],
  [1e-3, 'm'],
  [1e-6, 'µ'],
  [1e-9, 'n'],
  [1e-12, 'p'],
];

/**
 * Three significant figures with an SI prefix, keeping trailing zeros:
 * 6.3 V → "6.30 V", 0.0072 A → "7.20 mA". A plain number (no unit) gets no prefix.
 */
export function formatQuantity(value: number, unit: string): string {
  if (unit === '') return String(Number(value.toPrecision(3)));
  const rounded = Number(value.toPrecision(3));
  const magnitude = Math.abs(rounded);
  if (magnitude === 0) return `0 ${unit}`;
  const [scale, prefix] = PREFIXES.find(([s]) => magnitude >= s * 0.9995) ?? PREFIXES.at(-1)!;
  return `${(rounded / scale).toPrecision(3)} ${prefix}${unit}`;
}

/** What a template shows while it has no value (no Run yet). */
export const NO_VALUE = '?';

/** Works out one template (the text inside `{{ … }}`). */
export function evaluateTemplate(source: string, context: TemplateContext): TemplateValue {
  const { node, unit: named } = parseTemplate(source);
  const result = evaluate(node, context);
  const unit = named ?? result.unit;
  return {
    value: result.value,
    unit,
    text: result.value === null ? NO_VALUE : formatQuantity(result.value, unit),
  };
}

/**
 * Replaces every `{{ … }}` in Markdown with its value. Inside a `$$ … $$`
 * line the value is wrapped in `⟦ ⟧`, which the maths renderer draws as a
 * number with its unit; elsewhere it is plain text. A template that can't be
 * read or names a missing Setting shows `?` (content checks catch those).
 */
export function fillTemplates(markdown: string, context: TemplateContext): string {
  return markdown
    .split('\n')
    .map((line) => {
      const maths = /^\s*\$\$.*\$\$\s*$/.test(line);
      return line.replace(TEMPLATE, (_, source: string) => {
        let text = NO_VALUE;
        try {
          text = evaluateTemplate(source, context).text;
        } catch {
          // Shown as unknown; `pnpm content:check` reports the template.
        }
        return maths ? `⟦${text}⟧` : text;
      });
    })
    .join('\n');
}
