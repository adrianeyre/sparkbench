/**
 * Favourite Components in the parts drawer (#80), kept in localStorage as a
 * JSON array of definition ids. Framework-free and pure; reading and writing
 * storage is left to the caller (`ui/storage.ts`, which never throws).
 */

export const FAVOURITES_KEY = 'sparkbench.drawer.favourites';

/** Reads stored favourites, dropping anything malformed or no longer known. */
export function parseFavourites(raw: string | null, known: ReadonlySet<string>): readonly string[] {
  if (raw === null) return [];
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(data)) return [];
  const ids = data.filter((id): id is string => typeof id === 'string' && known.has(id));
  return [...new Set(ids)];
}

export function serialiseFavourites(ids: readonly string[]): string {
  return JSON.stringify(ids);
}

/** Adds the id if it isn't a favourite, removes it if it is. */
export function toggleFavourite(ids: readonly string[], id: string): readonly string[] {
  return ids.includes(id) ? ids.filter((f) => f !== id) : [...ids, id];
}
