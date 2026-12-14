import { describe, expect, it } from 'vitest';

import {
  currentStreak,
  DAILY_DECK,
  dailyChallenge,
  dateKey,
  NO_STREAK,
  parseStreak,
  recordDaily,
} from '../../src/learning/challenges/daily';
import { parseItem } from '../../src/learning/content/schema';
import { serialise } from '../../src/model/persistence/serialise';
import { passes, solve } from './daily-solver';

/** #117: the daily challenge, generated from the date. */

/** 365 consecutive dates from `start` (`YYYY-MM-DD`). */
function year(start: string): string[] {
  const [y, m, d] = start.split('-').map(Number) as [number, number, number];
  return Array.from({ length: 365 }, (_, i) => dateKey(new Date(y, m - 1, d + i)));
}

describe('daily challenge (#117)', () => {
  it('the same date always generates the same challenge', () => {
    for (const key of ['2026-12-08', '2027-02-28', '2030-07-01']) {
      expect(dailyChallenge(key)).toEqual(dailyChallenge(key));
      expect(JSON.stringify(dailyChallenge(key))).toBe(JSON.stringify(dailyChallenge(key)));
    }
  });

  it('different dates generate different challenges (no repeat within a year)', () => {
    const dates = year('2026-12-08');
    const puzzles = dates.map((d) => JSON.stringify(dailyChallenge(d).params));
    expect(new Set(puzzles).size).toBe(365);
    expect(DAILY_DECK.length).toBeGreaterThanOrEqual(365);
    // Circuits differ too, not just the numbers.
    expect(JSON.stringify(dailyChallenge('2026-12-08').challenge.circuit)).not.toBe(
      JSON.stringify(dailyChallenge('2026-12-09').challenge.circuit),
    );
  });

  it('every generated challenge is valid content and does not start already solved', () => {
    for (const key of year('2026-12-08')) {
      const daily = dailyChallenge(key);
      const json = {
        ...daily.challenge,
        circuit: JSON.parse(JSON.stringify(serialise(daily.challenge.circuit))),
      };
      const parsed = parseItem('challenges', json);
      expect(parsed.ok, `${key}: ${parsed.ok ? '' : parsed.errors.join('; ')}`).toBe(true);
    }
    for (const key of year('2026-12-08').slice(0, 30)) {
      const daily = dailyChallenge(key);
      expect(passes(daily, daily.challenge.circuit), key).toBe(false);
    }
  });

  it('every generated challenge has at least one valid solution (reference solver, 365 dates)', () => {
    const unsolved = year('2026-12-08').filter((key) => solve(dailyChallenge(key)) === null);
    expect(unsolved).toEqual([]);
  }, 120_000);
});

describe('daily streak (#117)', () => {
  it('counts consecutive days, keeps the best and restarts after a missed day', () => {
    let s = recordDaily(NO_STREAK, '2026-12-08');
    expect(s).toEqual({ last: '2026-12-08', count: 1, best: 1 });
    s = recordDaily(s, '2026-12-08');
    expect(s.count).toBe(1);
    s = recordDaily(s, '2026-12-09');
    s = recordDaily(s, '2026-12-10');
    expect(s).toEqual({ last: '2026-12-10', count: 3, best: 3 });
    expect(currentStreak(s, '2026-12-11')).toBe(3);
    expect(currentStreak(s, '2026-12-12')).toBe(0);
    s = recordDaily(s, '2026-12-12');
    expect(s).toEqual({ last: '2026-12-12', count: 1, best: 3 });
  });

  it('crosses month and year ends', () => {
    const s = recordDaily(recordDaily(NO_STREAK, '2026-12-31'), '2027-01-01');
    expect(s.count).toBe(2);
  });

  it('reads back what it stores and ignores rubbish', () => {
    const s = recordDaily(NO_STREAK, '2026-12-08');
    expect(parseStreak(JSON.stringify(s))).toEqual(s);
    expect(parseStreak('not json')).toEqual(NO_STREAK);
    expect(parseStreak(JSON.stringify({ last: 'yesterday', count: 4 }))).toEqual(NO_STREAK);
    expect(parseStreak(null)).toEqual(NO_STREAK);
  });
});
