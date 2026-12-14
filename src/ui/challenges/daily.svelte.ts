import type { Sections } from '../../learning/content/markdown';
import {
  currentStreak,
  dailyChallenge,
  dateKey,
  parseStreak,
  recordDaily,
  type DailyChallenge,
  type DailyStreak,
} from '../../learning/challenges/daily';
import { m } from '../../paraglide/messages.js';
import { formatSig } from '../explain/explain-values';
import { readStored, writeStored } from '../storage';
import { COLOURS } from '../settings/setting-text';
import type { OpenChallenge } from './challenge-session.svelte';

const KEY = 'sparkbench.daily';

/** Is this Challenge id a daily challenge (`daily-YYYY-MM-DD`)? */
export const isDaily = (id: string) => id.startsWith('daily-');

/**
 * The daily challenge (#117): today's puzzle, generated in the browser, and
 * the streak of days in a row it was completed, kept on this device.
 */
class Daily {
  streak = $state.raw<DailyStreak>(parseStreak(readStored(KEY)));
  /** Changes at midnight; read when the panel opens. */
  today = $state(dateKey(new Date()));

  refresh(): void {
    this.today = dateKey(new Date());
  }

  /** Days in a row, as of today. */
  get count(): number {
    return currentStreak(this.streak, this.today);
  }

  get doneToday(): boolean {
    return this.streak.last === this.today;
  }

  /** Today's title, for the list. */
  get title(): string {
    return dailyText(dailyChallenge(this.today)).title ?? '';
  }

  /** Today's challenge, with its words. */
  open(): OpenChallenge {
    this.refresh();
    const daily = dailyChallenge(this.today);
    return { id: daily.id, item: daily.challenge, text: dailyText(daily) };
  }

  /** Records completing the daily challenge for its date. */
  complete(id: string): void {
    const key = id.slice('daily-'.length);
    this.streak = recordDaily(this.streak, key);
    writeStored(KEY, JSON.stringify(this.streak));
  }
}

export const daily = new Daily();

/** The words for a generated challenge, from translated messages and its numbers. */
export function dailyText(d: DailyChallenge): Sections {
  const p = d.params;
  const unit = p.kind === 'divider' ? m.unit_volt() : m.unit_amp();
  const min = formatSig(d.band.min, unit);
  const max = formatSig(d.band.max, unit);
  const supply = formatSig(p.supply, m.unit_volt());
  const hints = {
    'hint:not-in-series': m['daily.hint.notInSeries'](),
    'hint:led-current': m['daily.hint.ledCurrent']({ min, max }),
    'hint:too-dim': m['daily.hint.tooDim'](),
    'hint:too-bright': m['daily.hint.tooBright'](),
    'hint:divider-output': m['daily.hint.divider'](),
    'hint:resistor-current': m['daily.hint.resistorCurrent']({ min, max }),
    'hint:too-little': m['daily.hint.tooLittle'](),
    'hint:too-much': m['daily.hint.tooMuch'](),
  };
  switch (p.kind) {
    case 'ledCurrent': {
      const colour = COLOURS[p.colour]?.() ?? p.colour;
      return {
        title: m['daily.led.title'](),
        summary: m['daily.led.summary']({ colour }),
        goal: m['daily.led.goal']({ min, max, colour, supply }),
        ...hints,
      };
    }
    case 'divider':
      return {
        title: m['daily.divider.title'](),
        summary: m['daily.divider.summary'](),
        goal: m['daily.divider.goal']({ min, max, supply }),
        ...hints,
      };
    case 'resistorCurrent':
      return {
        title: m['daily.resistor.title'](),
        summary: m['daily.resistor.summary'](),
        goal: m['daily.resistor.goal']({ min, max, supply }),
        ...hints,
      };
  }
}
