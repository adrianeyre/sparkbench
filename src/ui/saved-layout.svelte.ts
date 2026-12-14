/**
 * The layout the learner left the app in: which panels and Instruments are
 * open or minimised, which accordion sections are open, which Bench view is
 * showing and the Instruments' display settings. Kept in localStorage under
 * one key as a JSON object of name → value, so it all survives a reload
 * (ADR-0060). Side panel widths and collapsing keep their own keys
 * (`shell/side-panels.svelte.ts`), as do the parts drawer and Bench list
 * sections (`drawer/drawer-sections.ts`).
 *
 * Reading never throws: anything malformed is ignored and the default used.
 */
import { readStored, writeStored } from './storage';

export const LAYOUT_KEY = 'sparkbench.layout';

export type LayoutState = Readonly<Record<string, unknown>>;

/** The stored layout, or an empty one if there is none or it is malformed. */
export function parseLayout(raw: string | null): LayoutState {
  if (raw === null) return {};
  try {
    const data: unknown = JSON.parse(raw);
    return typeof data === 'object' && data !== null && !Array.isArray(data)
      ? (data as LayoutState)
      : {};
  } catch {
    return {};
  }
}

export const isBoolean = (value: unknown): value is boolean => typeof value === 'boolean';
export const isString = (value: unknown): value is string => typeof value === 'string';

/** A record of section id → open, ignoring anything that isn't a boolean. */
export function asOpenRecord(value: unknown): Readonly<Record<string, boolean>> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return {};
  return Object.fromEntries(
    Object.entries(value).filter((entry): entry is [string, boolean] => isBoolean(entry[1])),
  );
}

/** A list of strings, ignoring anything else. */
export function asStringList(value: unknown): readonly string[] {
  return Array.isArray(value) ? value.filter(isString) : [];
}

class Layout {
  #values = $state.raw<LayoutState>(parseLayout(readStored(LAYOUT_KEY)));

  /** The stored value for `name` if `valid` accepts it, otherwise `fallback`. */
  get<T>(name: string, fallback: T, valid: (value: unknown) => value is T): T {
    const value = this.#values[name];
    return valid(value) ? value : fallback;
  }

  /** The raw stored value for `name` (undefined if none). */
  raw(name: string): unknown {
    return this.#values[name];
  }

  set(name: string, value: unknown): void {
    if (JSON.stringify(this.#values[name]) === JSON.stringify(value)) return;
    this.#values = { ...this.#values, [name]: value };
    writeStored(LAYOUT_KEY, JSON.stringify(this.#values));
  }

  /** Whether an accordion section is open: the learner's choice, or `fallback`. */
  isOpen(group: string, id: string, fallback: boolean): boolean {
    return asOpenRecord(this.#values[group])[id] ?? fallback;
  }

  setOpen(group: string, id: string, open: boolean): void {
    this.set(group, { ...asOpenRecord(this.#values[group]), [id]: open });
  }
}

/** The one layout store for the app. */
export const savedLayout = new Layout();
