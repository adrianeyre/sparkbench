import type { Circuit } from '../circuit';
import { LIMITS } from './limits';
import { fail, type LoadError, type Result } from './result';
import { CURRENT_VERSION } from './migrations';
import { pack, unpack } from './pack';
import { deserialise } from './serialise';

/** Share links always point at the live site (ADR-0001: no server, data stays in the fragment). */
export const SHARE_ORIGIN = 'https://sparkbench.adrianeyre.co.uk/';
export const SHARE_PREFIX = '#c=';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const LOOKUP = new Map([...ALPHABET].map((char, i) => [char, i]));

export function toBase64Url(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const [a = 0, b = 0, c = 0] = [bytes[i], bytes[i + 1], bytes[i + 2]];
    const n = (a << 16) | (b << 8) | c;
    const chars = Math.min(4, Math.ceil(((bytes.length - i) * 8) / 6));
    for (let j = 0; j < chars; j++) out += ALPHABET[(n >> (18 - 6 * j)) & 63];
  }
  return out;
}

/** Decode unpadded base64url, or undefined if any character is outside the alphabet or the length is impossible. */
export function fromBase64Url(text: string): Uint8Array | undefined {
  if (text.length % 4 === 1) return undefined;
  const bytes = new Uint8Array(Math.floor((text.length * 6) / 8));
  let buffer = 0;
  let bits = 0;
  let out = 0;
  for (const char of text) {
    const value = LOOKUP.get(char);
    if (value === undefined) return undefined;
    buffer = (buffer << 6) | value;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      bytes[out++] = (buffer >> bits) & 0xff;
    }
  }
  return bytes;
}

async function pipeBytes(bytes: Uint8Array, transform: GenericTransformStream, maxBytes: number) {
  const stream = new Blob([bytes as Uint8Array<ArrayBuffer>]).stream().pipeThrough(transform);
  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.length;
    if (total > maxBytes) {
      await reader.cancel();
      throw new RangeError('Decompressed data is too large');
    }
    chunks.push(value);
  }
  const out = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.length;
  }
  return out;
}

/** The fragment payload for a Circuit: packed JSON (see `pack.ts`) → deflate-raw → base64url. */
export async function encodeSharePayload(circuit: Circuit): Promise<string> {
  const json = new TextEncoder().encode(JSON.stringify(pack(circuit, CURRENT_VERSION)));
  const compressed = await pipeBytes(json, new CompressionStream('deflate-raw'), Infinity);
  return toBase64Url(compressed);
}

/** Decode a fragment payload back into a validated, migrated Circuit. Never throws. */
export async function decodeSharePayload(payload: string): Promise<Result<Circuit, LoadError>> {
  const bytes = fromBase64Url(payload);
  if (!bytes || bytes.length === 0) return fail('corrupt-link', 'base64url');
  let json: string;
  try {
    const inflated = await pipeBytes(
      bytes,
      new DecompressionStream('deflate-raw'),
      LIMITS.maxDecompressedBytes,
    );
    json = new TextDecoder('utf-8', { fatal: true }).decode(inflated);
  } catch (error) {
    return fail('corrupt-link', String(error));
  }
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    // The compressed bytes survived but the JSON didn't: damaged in transit.
    return fail('corrupt-link', 'json');
  }
  const saved = unpack(data);
  return saved === undefined ? fail('corrupt-link', 'pack') : deserialise(saved);
}

export type ShareLink =
  | { readonly ok: true; readonly url: string }
  | { readonly ok: false; readonly reason: 'too-long'; readonly length: number };

/** Build the share URL, or report that it would be too long (the caller suggests JSON export instead). */
export async function buildShareLink(circuit: Circuit, origin = SHARE_ORIGIN): Promise<ShareLink> {
  const url = `${origin}${SHARE_PREFIX}${await encodeSharePayload(circuit)}`;
  return url.length > LIMITS.maxShareUrlLength
    ? { ok: false, reason: 'too-long', length: url.length }
    : { ok: true, url };
}

/** The payload in a URL fragment such as `#c=…`, if there is one. */
export function sharePayloadFromHash(hash: string): string | undefined {
  return hash.startsWith(SHARE_PREFIX) ? hash.slice(SHARE_PREFIX.length) : undefined;
}
