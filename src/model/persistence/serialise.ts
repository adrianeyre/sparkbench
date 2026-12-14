import type { Circuit } from '../circuit';
import {
  CURRENT_VERSION,
  defaultRegistry,
  migrationPath,
  type MigrationRegistry,
} from './migrations';
import { fail, type LoadError, type Result } from './result';
import { validateCircuit } from './schema';

export const SAVE_FORMAT = 'sparkbench-circuit';

/** The versioned wrapper written to share links, JSON exports and local saves. */
export interface SavedCircuit {
  readonly format: typeof SAVE_FORMAT;
  readonly version: number;
  readonly circuit: Circuit;
}

export function serialise(circuit: Circuit): SavedCircuit {
  return { format: SAVE_FORMAT, version: CURRENT_VERSION, circuit };
}

const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

/** Find a prototype-pollution key anywhere in parsed JSON. Iterative, so deep nesting can't overflow the stack. */
function findUnsafeKey(data: unknown): string | undefined {
  const stack: unknown[] = [data];
  while (stack.length > 0) {
    const value = stack.pop();
    if (typeof value !== 'object' || value === null) continue;
    for (const key of Object.keys(value)) {
      if (UNSAFE_KEYS.has(key)) return key;
      stack.push((value as Record<string, unknown>)[key]);
    }
  }
  return undefined;
}

/**
 * Turn untrusted data (parsed JSON from a file, link or save) into a Circuit:
 * check the wrapper, migrate older versions forward, then validate.
 * Never throws; every problem is a typed `LoadError`.
 */
export function deserialise(
  data: unknown,
  registry: MigrationRegistry = defaultRegistry,
): Result<Circuit, LoadError> {
  try {
    const unsafe = findUnsafeKey(data);
    if (unsafe !== undefined) return fail('unsafe-key', unsafe);

    if (typeof data !== 'object' || data === null || Array.isArray(data))
      return fail('not-a-circuit');
    const saved = data as Record<string, unknown>;
    if (saved.format !== SAVE_FORMAT) return fail('not-a-circuit', 'format');
    const version = saved.version;
    if (typeof version !== 'number' || !Number.isInteger(version) || version < 0) {
      return fail('not-a-circuit', 'version');
    }
    if (version > registry.currentVersion) return fail('newer-version', String(version));

    const path = migrationPath(registry, version);
    if (!path) return fail('unsupported-version', String(version));

    let circuit: unknown = saved.circuit;
    for (const step of path) {
      try {
        circuit = step.migrate(circuit);
      } catch (error) {
        return fail('migration-failed', `v${step.from}: ${String(error)}`);
      }
    }
    return validateCircuit(circuit);
  } catch (error) {
    // Belt and braces: validation is written not to throw, but untrusted input must never crash loading.
    return fail('invalid-data', String(error));
  }
}

/** Parse JSON text (from a file or a share link) and deserialise it. Never throws. */
export function parseSavedCircuit(
  json: string,
  registry: MigrationRegistry = defaultRegistry,
): Result<Circuit, LoadError> {
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    return fail('malformed-json');
  }
  return deserialise(data, registry);
}
