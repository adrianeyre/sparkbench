/**
 * Why loading a saved Circuit failed. The UI turns each code into a translated
 * message, so the model stays free of user-facing strings.
 */
export type LoadErrorCode =
  /** The text is not valid JSON. */
  | 'malformed-json'
  /** JSON, but not a Sparkbench Circuit (wrong `format`, no `version`, …). */
  | 'not-a-circuit'
  /** Made with a newer version of Sparkbench than this one. */
  | 'newer-version'
  /** An older version with no migration path. */
  | 'unsupported-version'
  /** A migration step failed. */
  | 'migration-failed'
  /** Fields are missing, have the wrong type, are out of range or too long. */
  | 'invalid-data'
  /** Contains `__proto__`, `constructor` or `prototype` keys. */
  | 'unsafe-key'
  /** A Component definition id this version doesn't know. */
  | 'unknown-component'
  /** A Board kind this version doesn't know. */
  | 'unknown-board'
  /** More Components, Wires or Boards than allowed. */
  | 'too-many-items'
  /** A Wire or placement points at something that isn't in the Circuit. */
  | 'broken-reference'
  /** The file is over the size limit. */
  | 'file-too-large'
  /** A share link that is truncated, tampered with or not decodable. */
  | 'corrupt-link';

export interface LoadError {
  readonly code: LoadErrorCode;
  /** Where in the data the problem is, for developers (not shown as UI text). */
  readonly detail?: string;
}

export type Result<T, E> =
  { readonly ok: true; readonly value: T } | { readonly ok: false; readonly error: E };

export const ok = <T>(value: T): Result<T, never> => ({ ok: true, value });
export const fail = (code: LoadErrorCode, detail?: string): Result<never, LoadError> => ({
  ok: false,
  error: detail === undefined ? { code } : { code, detail },
});
