import { E12_RESISTANCES, resistorColourBands, type BandColour } from '../../model/definitions/e12';
import { createPrng } from '../../model/prng';

/**
 * Resistor colour-band Quiz (#54): 4-band resistors with E12 values from
 * 10 Ω to 1 MΩ, generated from a seed so a seed always gives the same Quiz.
 */
export const QUIZ_MIN_OHMS = 10;
export const QUIZ_MAX_OHMS = 1_000_000;

/** Every value the Quiz can ask about. */
export const QUIZ_VALUES: readonly number[] = E12_RESISTANCES.filter(
  (r) => r >= QUIZ_MIN_OHMS && r <= QUIZ_MAX_OHMS,
);

const DIGIT_COLOURS: readonly BandColour[] = [
  'black',
  'brown',
  'red',
  'orange',
  'yellow',
  'green',
  'blue',
  'violet',
  'grey',
  'white',
];

export type Bands = readonly [BandColour, BandColour, BandColour, BandColour];

/** The four bands for a value: digit, digit, multiplier, tolerance (gold, 5%). */
export function encodeBands(ohms: number): Bands {
  return resistorColourBands(ohms);
}

/** What one band means, for the feedback that explains a value. */
export type BandMeaning =
  | { readonly role: 'digit'; readonly colour: BandColour; readonly digit: number }
  | { readonly role: 'multiplier'; readonly colour: BandColour; readonly multiplier: number }
  | { readonly role: 'tolerance'; readonly colour: BandColour; readonly percent: number };

export function explainBands(bands: Bands): BandMeaning[] {
  const digit = (colour: BandColour): number => {
    const d = DIGIT_COLOURS.indexOf(colour);
    if (d < 0) throw new Error(`${colour} is not a digit band`);
    return d;
  };
  const multiplier =
    bands[2] === 'gold' ? 0.1 : bands[2] === 'silver' ? 0.01 : 10 ** digit(bands[2]);
  return [
    { role: 'digit', colour: bands[0], digit: digit(bands[0]) },
    { role: 'digit', colour: bands[1], digit: digit(bands[1]) },
    { role: 'multiplier', colour: bands[2], multiplier },
    { role: 'tolerance', colour: bands[3], percent: bands[3] === 'silver' ? 10 : 5 },
  ];
}

/** Reads the value back from the bands. */
export function decodeBands(bands: Bands): number {
  const [a, b, m] = explainBands(bands) as [
    Extract<BandMeaning, { role: 'digit' }>,
    Extract<BandMeaning, { role: 'digit' }>,
    Extract<BandMeaning, { role: 'multiplier' }>,
  ];
  return Number(((a.digit * 10 + b.digit) * m.multiplier).toPrecision(3));
}

const MULTIPLIERS: Readonly<Record<string, number>> = { R: 1, k: 1e3, K: 1e3, M: 1e6 };

/**
 * Parses a typed resistance: "4.7k", "4k7", "4700", "4.7 kΩ", "470R", "1M5",
 * "10 ohms". Returns null for anything ambiguous: a lower-case "m" (milli or
 * mega?), a comma (decimal or thousands?), two prefixes, or a decimal point
 * together with an infix prefix ("4.7k7").
 */
export function parseResistance(input: string): number | null {
  const text = input
    .trim()
    .replace(/\s*(Ω|ohms?)$/i, '')
    .replace(/\s+/g, '');
  if (text === '' || text.length > 12) return null;
  // 4k7, 1M5, 4R7: the prefix is the decimal point.
  let match = /^(\d+)([RkKM])(\d+)$/.exec(text);
  if (match) {
    const value = Number(`${match[1]}.${match[3]}`) * MULTIPLIERS[match[2]!]!;
    return finite(value);
  }
  // 4.7k, 4700, 4.7M, 470R
  match = /^(\d+(?:\.\d+)?|\.\d+)([RkKM])?$/.exec(text);
  if (match) return finite(Number(match[1]) * (match[2] ? MULTIPLIERS[match[2]]! : 1));
  return null;
}

function finite(value: number): number | null {
  if (!Number.isFinite(value) || value <= 0) return null;
  return Number(value.toPrecision(6));
}

/** Whether a typed answer is the value (to three significant figures). */
export function answerMatches(input: string, ohms: number): boolean {
  const value = parseResistance(input);
  return value !== null && Math.abs(value - ohms) <= ohms * 1e-6;
}

/** `count` question values from `seed`. The same seed always gives the same list. */
export function generateQuestions(seed: number, count: number): number[] {
  const random = createPrng(seed);
  const out: number[] = [];
  for (let i = 0; i < count; i += 1) {
    let value: number;
    // Avoid asking the same value twice in a row.
    do value = QUIZ_VALUES[Math.floor(random.next() * QUIZ_VALUES.length)]!;
    while (value === out.at(-1) && QUIZ_VALUES.length > 1);
    out.push(value);
  }
  return out;
}
