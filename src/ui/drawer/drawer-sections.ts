/**
 * Which parts drawer categories are open (the drawer is an accordion). Kept in
 * localStorage as a JSON object of section id → open, so each viewer's choice
 * survives a reload. Framework-free and pure; reading and writing storage is
 * left to the caller (`ui/storage.ts`, which never throws).
 */

export const DRAWER_SECTIONS_KEY = 'sparkbench.drawer.sections';

/**
 * Open until the viewer closes them: the sections the first-run tour and the
 * first Missions point into (battery, Wires, resistor, LED), and favourites.
 */
export const OPEN_BY_DEFAULT: ReadonlySet<string> = new Set([
  'favourites',
  'power',
  'wires',
  'passives',
  'indicators',
]);

export type SectionState = Readonly<Record<string, boolean>>;

/** Reads the stored open/closed choices, ignoring anything malformed. */
export function parseSections(raw: string | null): SectionState {
  if (raw === null) return {};
  try {
    const data: unknown = JSON.parse(raw);
    if (typeof data !== 'object' || data === null || Array.isArray(data)) return {};
    return Object.fromEntries(
      Object.entries(data).filter(
        (entry): entry is [string, boolean] => typeof entry[1] === 'boolean',
      ),
    );
  } catch {
    return {};
  }
}

/** Whether a section is open: the viewer's choice, or the default. */
export function isSectionOpen(
  state: SectionState,
  id: string,
  defaults: ReadonlySet<string> = OPEN_BY_DEFAULT,
): boolean {
  return state[id] ?? defaults.has(id);
}

/** Which categories of the Bench list (Properties panel) are open; all start open. */
export const BENCH_SECTIONS_KEY = 'sparkbench.bench.sections';
export const BENCH_SECTIONS: ReadonlySet<string> = new Set(['boards', 'components', 'wires']);

/** The state with one section opened or closed. */
export function setSection(state: SectionState, id: string, open: boolean): SectionState {
  return { ...state, [id]: open };
}
