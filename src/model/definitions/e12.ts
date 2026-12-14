/** E12 preferred values from 1 Ω to 10 MΩ. */
const MANTISSAS = [1.0, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2];

export const E12_RESISTANCES: readonly number[] = (() => {
  const values: number[] = [];
  for (let decade = 0; decade <= 6; decade++) {
    for (const m of MANTISSAS) values.push(round(m * 10 ** decade));
  }
  values.push(10_000_000);
  return values;
})();

function round(value: number): number {
  return Number(value.toPrecision(3));
}

export type BandColour =
  | 'black'
  | 'brown'
  | 'red'
  | 'orange'
  | 'yellow'
  | 'green'
  | 'blue'
  | 'violet'
  | 'grey'
  | 'white'
  | 'gold'
  | 'silver';

const DIGITS: readonly BandColour[] = [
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

/** The four colour bands for a resistor value: two digits, multiplier, 5% tolerance (gold). */
export function resistorColourBands(
  ohms: number,
): [BandColour, BandColour, BandColour, BandColour] {
  if (!(ohms > 0)) throw new Error(`Resistance must be positive, got ${ohms}`);
  // Two significant figures: ohms = d1d2 × 10^exp
  let exponent = Math.floor(Math.log10(ohms)) - 1;
  let significant = Math.round(ohms / 10 ** exponent);
  if (significant >= 100) {
    significant = Math.round(significant / 10);
    exponent += 1;
  }
  const first = DIGITS[Math.floor(significant / 10)];
  const second = DIGITS[significant % 10];
  const multiplier: BandColour | undefined =
    exponent === -2 ? 'silver' : exponent === -1 ? 'gold' : DIGITS[exponent];
  if (!first || !second || !multiplier) throw new Error(`Cannot show ${ohms} Ω with four bands`);
  return [first, second, multiplier, 'gold'];
}
