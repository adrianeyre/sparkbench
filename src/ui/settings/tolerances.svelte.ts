import { readStored, writeStored } from '../storage';

const KEY = 'sparkbench.tolerances';

/**
 * Component tolerances on or off (#78). A global preference, off by default,
 * which the open Mission can override (its `tolerances` field). A small
 * setting, so localStorage (ADR-0009).
 */
class Tolerances {
  /** The global preference. */
  global = $state(readStored(KEY) === 'on');
  /** Set while a Mission that decides tolerances itself is open. */
  missionOverride = $state<boolean | null>(null);

  /** Whether tolerances apply now. */
  get enabled(): boolean {
    return this.missionOverride ?? this.global;
  }

  setGlobal(on: boolean): void {
    this.global = on;
    writeStored(KEY, on ? 'on' : 'off');
  }
}

export const tolerances = new Tolerances();
