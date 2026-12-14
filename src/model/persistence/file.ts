import type { Circuit } from '../circuit';
import { LIMITS } from './limits';
import { fail, type LoadError, type Result } from './result';
import { parseSavedCircuit, serialise } from './serialise';

/** The JSON text of an exported Circuit file. */
export function circuitToJson(circuit: Circuit): string {
  return `${JSON.stringify(serialise(circuit), null, 2)}\n`;
}

/** `sparkbench-circuit-YYYY-MM-DD.json`, using the local date. */
export function exportFileName(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `sparkbench-circuit-${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}.json`;
}

/** Anything with a size and text, such as a browser `File` or `Blob`. */
export interface FileLike {
  readonly size: number;
  text(): Promise<string>;
}

/** Read an imported `.json` file into a Circuit. Rejects files over 2 MB before reading them. Never throws. */
export async function readCircuitFile(file: FileLike): Promise<Result<Circuit, LoadError>> {
  if (file.size > LIMITS.maxFileBytes) return fail('file-too-large', String(file.size));
  let text: string;
  try {
    text = await file.text();
  } catch (error) {
    return fail('malformed-json', String(error));
  }
  return parseSavedCircuit(text);
}
