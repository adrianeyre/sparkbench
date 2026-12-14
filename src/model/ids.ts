/** Makes a new stable string id. Injectable so tests can be deterministic. */
export type IdGenerator = () => string;

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

/**
 * A random 12-character URL-safe id (72 bits). Shorter than a UUID so share
 * links stay short (random ids don't compress), and still far too large to
 * collide within one Circuit's few thousand ids (ADR-0023).
 */
export const randomId: IdGenerator = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => ALPHABET[b & 63]).join('');

/** Ids `prefix-1`, `prefix-2`, … for tests and fixtures. */
export function sequentialIds(prefix = 'id'): IdGenerator {
  let next = 1;
  return () => `${prefix}-${next++}`;
}
