import type { Check } from '../../model/checks/types';
import type { Circuit, Component, Wire } from '../../model/circuit';
import { createPrng } from '../../model/prng';
import type { Challenge } from '../content/types';

/**
 * The daily challenge (#117, PRD §6.8): a fresh target Challenge every day,
 * generated in the browser from the date with no server (ADR-0001).
 *
 * Every possible puzzle (a kind and its numbers) is listed, then shuffled once
 * with a fixed-seed PRNG into a deck; the date picks a card by day number, so
 * any 365 days in a row get different puzzles and the same date always gets the
 * same one. Layout details (which breadboard columns, wire colours) come from
 * a PRNG seeded by the date. All randomness is seeded (ADR-0003): never
 * `Math.random`. Verification is by tolerance bands, as for every Challenge.
 */

export type DailyKind = 'ledCurrent' | 'divider' | 'resistorCurrent';

/** The numbers a daily puzzle is made of; the UI words its title and goal from them. */
export type DailyParams =
  | {
      readonly kind: 'ledCurrent';
      readonly supply: number;
      readonly colour: 'red' | 'yellow' | 'green' | 'blue';
      /** Target LED current (A); the band is ±15%. */
      readonly current: number;
    }
  | {
      readonly kind: 'divider';
      readonly supply: number;
      /** Target output voltage (V); the band is ±3%. */
      readonly voltage: number;
    }
  | {
      readonly kind: 'resistorCurrent';
      readonly supply: number;
      /** Target current through the resistor (A); the band is ±10%. */
      readonly current: number;
    };

export interface DailyChallenge {
  /** `daily-YYYY-MM-DD`. */
  readonly id: string;
  readonly date: string;
  readonly params: DailyParams;
  /** The band the check accepts, for the goal text. */
  readonly band: { readonly min: number; readonly max: number };
  readonly challenge: Challenge;
}

const LED_SUPPLIES = [4.5, 5, 6, 9, 12] as const;
const LED_COLOURS = ['red', 'yellow', 'green', 'blue'] as const;
const LED_CURRENTS_MA = [3, 4, 5, 6, 7, 8, 10, 12, 14, 15, 16, 18] as const;
const SUPPLIES = [3, 4.5, 5, 6, 9, 12] as const;
const DIVIDER_FRACTIONS = [0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.55, 0.6, 0.65, 0.7, 0.75, 0.8];
const RESISTOR_CURRENTS_MA = [0.5, 1, 1.5, 2, 3, 4, 5, 6, 8, 10, 12, 15] as const;

/** Band half-widths, as a fraction of the target. */
export const DAILY_TOLERANCE: Readonly<Record<DailyKind, number>> = {
  ledCurrent: 0.15,
  divider: 0.03,
  resistorCurrent: 0.1,
};

/** Fixed: changing it reshuffles every future day's puzzle. */
const DECK_SEED = 0x5ba7c4e1;
/** Day 0 of the deck. */
const EPOCH = Date.UTC(2026, 0, 1);

const round = (value: number, digits = 4) => Number(value.toPrecision(digits));

/** Every puzzle, in a fixed order. */
function allPuzzles(): DailyParams[] {
  const out: DailyParams[] = [];
  for (const supply of LED_SUPPLIES)
    for (const colour of LED_COLOURS)
      for (const mA of LED_CURRENTS_MA)
        out.push({ kind: 'ledCurrent', supply, colour, current: mA / 1000 });
  for (const supply of SUPPLIES)
    for (const f of DIVIDER_FRACTIONS)
      out.push({ kind: 'divider', supply, voltage: round(supply * f, 3) });
  for (const supply of SUPPLIES)
    for (const mA of RESISTOR_CURRENTS_MA)
      out.push({ kind: 'resistorCurrent', supply, current: mA / 1000 });
  return out;
}

/** The shuffled deck (Fisher–Yates with the seeded PRNG). */
export const DAILY_DECK: readonly DailyParams[] = (() => {
  const deck = allPuzzles();
  const random = createPrng(DECK_SEED);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = random.nextUint32() % (i + 1);
    [deck[i], deck[j]] = [deck[j]!, deck[i]!];
  }
  return deck;
})();

/** `YYYY-MM-DD` for a date in the user's own time zone. */
export function dateKey(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Whole days from 2026-01-01 to a `YYYY-MM-DD` date (negative before it). */
export function dayNumber(key: string): number {
  const [y, m, d] = key.split('-').map(Number) as [number, number, number];
  return Math.round((Date.UTC(y, m - 1, d) - EPOCH) / 86_400_000);
}

/** FNV-1a over the date key, as the layout PRNG's seed. */
function seedOf(key: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
}

/** Rail Hole number nearest a breadboard column (rails have 50 Holes in groups of five). */
const railNear = (column: number) =>
  Math.min(50, Math.max(1, Math.round(((column - 2) * 5) / 6) + 1));

/** Palette colours (#28), so every Wire has a name and a pattern. */
const WIRE_COLOURS = { plus: '#d62828', minus: '#1a1a1a' };
const JUMPERS = ['#4433ee', '#88ee22', '#f0f0f0', '#ff99ff'];

/** Builds today's challenge. Pure: the same date always gives the same Challenge. */
export function dailyChallenge(key: string): DailyChallenge {
  const n = DAILY_DECK.length;
  const params = DAILY_DECK[((dayNumber(key) % n) + n) % n]!;
  const random = createPrng(seedOf(key));
  const column = 10 + (random.nextUint32() % 30);
  const jumper = JUMPERS[random.nextUint32() % JUMPERS.length]!;

  const hole = (holeId: string) => ({ type: 'hole' as const, boardId: 'bb', holeId });
  const seat = (pins: Record<string, string>) => ({
    type: 'board' as const,
    boardId: 'bb',
    pins: Object.fromEntries(
      Object.entries(pins).map(([p, h]) => [p, { type: 'hole' as const, holeId: h }]),
    ),
  });
  const wire = (id: string, from: Wire['from'], to: Wire['to'], colour = jumper): Wire => ({
    id,
    from,
    to,
    bendPoints: [],
    colour,
  });
  const battery: Component = {
    id: 'battery',
    definitionId: 'battery',
    placement: { type: 'bench', position: { x: -60, y: 0, z: 30 } },
    rotation: 0,
    settings: { voltage: params.supply },
  };
  const leads = [
    wire(
      'lead-plus',
      { type: 'pin', componentId: 'battery', pinId: 'positive' },
      hole('tp1'),
      WIRE_COLOURS.plus,
    ),
    wire(
      'lead-minus',
      { type: 'pin', componentId: 'battery', pinId: 'negative' },
      hole('tn1'),
      WIRE_COLOURS.minus,
    ),
  ];
  const c = column;
  const resistor = (id: string, a: string, b: string, resistance: number): Component => ({
    id,
    definitionId: 'resistor',
    placement: seat({ '1': a, '2': b }),
    rotation: 0,
    settings: { resistance },
  });

  let components: Component[];
  let wires: Wire[];
  let check: Check;
  const tolerance = DAILY_TOLERANCE[params.kind];
  let target: number;

  switch (params.kind) {
    case 'ledCurrent': {
      target = params.current;
      components = [
        battery,
        resistor('resistor', `a${c}`, `a${c + 4}`, 47_000),
        {
          id: 'led',
          definitionId: 'led',
          placement: seat({ anode: `b${c + 4}`, cathode: `b${c + 5}` }),
          rotation: 0,
          settings: { colour: params.colour },
        },
      ];
      wires = [
        ...leads,
        wire('w1', hole(`tp${railNear(c)}`), hole(`e${c}`)),
        wire('w2', hole(`e${c + 5}`), hole(`tn${railNear(c + 5)}`)),
      ];
      check = {
        type: 'all',
        checks: [
          {
            type: 'series',
            reason: 'not-in-series',
            parts: [{ kind: 'resistor' }, { kind: 'led' }],
          },
          {
            type: 'measure',
            quantity: 'current',
            part: { kind: 'led' },
            band: band(target, tolerance),
            reason: 'led-current',
            tooLow: 'too-dim',
            tooHigh: 'too-bright',
            settle: 0.005,
          },
        ],
      };
      break;
    }
    case 'divider': {
      target = params.voltage;
      components = [
        battery,
        resistor('r-top', `a${c}`, `a${c + 4}`, 1000),
        resistor('r-bottom', `b${c + 4}`, `b${c + 8}`, 1000),
      ];
      wires = [
        ...leads,
        wire('w1', hole(`tp${railNear(c)}`), hole(`e${c}`)),
        wire('w2', hole(`e${c + 8}`), hole(`tn${railNear(c + 8)}`)),
      ];
      const at = (pin: string): Check => ({
        type: 'measure',
        quantity: 'netVoltage',
        at: { part: { kind: 'resistor' }, pin },
        band: band(target, tolerance),
        reason: 'divider-output',
        settle: 0.01,
      });
      check = { type: 'any', reason: 'divider-output', checks: [at('1'), at('2')] };
      break;
    }
    case 'resistorCurrent': {
      target = params.current;
      components = [battery, resistor('resistor', `a${c}`, `a${c + 4}`, 100_000)];
      wires = [
        ...leads,
        wire('w1', hole(`tp${railNear(c)}`), hole(`e${c}`)),
        wire('w2', hole(`e${c + 4}`), hole(`tn${railNear(c + 4)}`)),
      ];
      check = {
        type: 'measure',
        quantity: 'current',
        part: { kind: 'resistor' },
        band: band(target, tolerance),
        reason: 'resistor-current',
        tooLow: 'too-little',
        tooHigh: 'too-much',
        settle: 0.005,
      };
      break;
    }
  }

  const circuit: Circuit = {
    boards: [{ id: 'bb', kind: 'breadboard', position: { x: 0, y: 0, z: 0 }, rotation: 0 }],
    components,
    wires,
  };
  const id = `daily-${key}`;
  return {
    id,
    date: key,
    params,
    band: band(target, tolerance),
    challenge: {
      id,
      order: 0,
      topic: params.kind === 'ledCurrent' ? 'leds-and-diodes' : 'resistors',
      requires: [],
      type: 'target',
      allowedComponents: ['resistor'],
      circuit,
      check,
    },
  };
}

function band(target: number, tolerance: number): { min: number; max: number } {
  return { min: round(target * (1 - tolerance)), max: round(target * (1 + tolerance)) };
}

/** The hint reasons a daily challenge's check can report, for its words. */
export const DAILY_REASONS = [
  'not-in-series',
  'led-current',
  'too-dim',
  'too-bright',
  'divider-output',
  'resistor-current',
  'too-little',
  'too-much',
] as const;

// ---- streak -------------------------------------------------------------------

/** The local streak of daily challenges completed on consecutive days. */
export interface DailyStreak {
  /** The last date a daily challenge was completed (`YYYY-MM-DD`). */
  readonly last: string | null;
  /** Days in a row, ending on `last`. */
  readonly count: number;
  readonly best: number;
}

export const NO_STREAK: DailyStreak = { last: null, count: 0, best: 0 };

/** Records completing the challenge for `key`. Completing it again the same day changes nothing. */
export function recordDaily(streak: DailyStreak, key: string): DailyStreak {
  if (streak.last === key) return streak;
  const consecutive = streak.last !== null && dayNumber(key) - dayNumber(streak.last) === 1;
  const count = consecutive ? streak.count + 1 : 1;
  return { last: key, count, best: Math.max(streak.best, count) };
}

/** The streak as it stands on `key`: broken (0) if yesterday was missed. */
export function currentStreak(streak: DailyStreak, key: string): number {
  if (streak.last === null) return 0;
  const gap = dayNumber(key) - dayNumber(streak.last);
  return gap === 0 || gap === 1 ? streak.count : 0;
}

/** Reads a stored streak, tolerating anything unreadable. */
export function parseStreak(text: string | null): DailyStreak {
  if (!text) return NO_STREAK;
  try {
    const data = JSON.parse(text) as Partial<DailyStreak>;
    const last =
      typeof data.last === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(data.last) ? data.last : null;
    const count = Number.isInteger(data.count) && data.count! > 0 ? data.count! : 0;
    const best = Number.isInteger(data.best) && data.best! >= count ? data.best! : count;
    return last ? { last, count, best } : NO_STREAK;
  } catch {
    return NO_STREAK;
  }
}
