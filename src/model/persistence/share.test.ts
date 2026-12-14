import { describe, expect, it } from 'vitest';

import type { Circuit, Component, Wire } from '../circuit';
import { componentDefinitions } from '../definitions/catalogue';
import { randomId } from '../ids';
import { fixturesForVersion } from './fixtures/fixtures';
import {
  buildShareLink,
  decodeSharePayload,
  encodeSharePayload,
  fromBase64Url,
  SHARE_ORIGIN,
  sharePayloadFromHash,
  toBase64Url,
} from './share';

const led = fixturesForVersion(1).find((f) => f.name === 'led-with-resistor')!.data as {
  circuit: Circuit;
};

/**
 * A typical Circuit: one breadboard, 10 Components with every Pin seated in a
 * Hole, and 10 Wires, using the app's real random id generator.
 */
function typicalCircuit(): Circuit {
  const boardId = randomId();
  const definitions: [string, Record<string, number | string | boolean>][] = [
    ['battery', { voltage: 9 }],
    ['resistor', { resistance: 220 }],
    ['resistor', { resistance: 4700 }],
    ['led', { colour: 'red' }],
    ['led', { colour: 'green' }],
    ['toggle-switch', { on: true }],
    ['push-button', {}],
    ['capacitor', { capacitance: 0.0001 }],
    ['potentiometer', { resistance: 10000, wiper: 0.5 }],
    ['ground', {}],
  ];
  let column = 1;
  const components: Component[] = definitions.map(([definitionId, settings]) => {
    const pins = componentDefinitions.get(definitionId)!.pins;
    return {
      id: randomId(),
      definitionId,
      placement: {
        type: 'board',
        boardId,
        pins: Object.fromEntries(
          pins.map((pin) => [pin, { type: 'hole', holeId: `e${column++}` }]),
        ),
      },
      rotation: 0,
      settings,
    };
  });
  const wires: Wire[] = components.map((_, i) => ({
    id: randomId(),
    from: { type: 'hole', boardId, holeId: `a${i * 3 + 1}` },
    to: { type: 'hole', boardId, holeId: `j${i * 3 + 2}` },
    bendPoints: i % 3 === 0 ? [{ x: i * 2.54, y: 8, z: 12.7 }] : [],
    colour: ['#d62828', '#1d3557', '#2a9d8f'][i % 3]!,
  }));
  return {
    boards: [{ id: boardId, kind: 'breadboard', position: { x: 0, y: 0, z: 0 }, rotation: 0 }],
    components,
    wires,
  };
}

describe('base64url', () => {
  it.each([0, 1, 2, 3, 4, 5, 255, 256, 1000])('round-trips %i bytes', (length) => {
    const bytes = Uint8Array.from({ length }, (_, i) => (i * 37) & 0xff);
    const text = toBase64Url(bytes);
    expect(text).toMatch(/^[A-Za-z0-9_-]*$/);
    expect(fromBase64Url(text)).toEqual(bytes);
  });

  it('matches the standard encoding', () => {
    const bytes = new Uint8Array([0xfb, 0xff, 0xbf, 0x01]);
    const standard = btoa(String.fromCharCode(...bytes));
    expect(toBase64Url(bytes)).toBe(
      standard.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''),
    );
  });

  it('rejects characters outside the alphabet', () => {
    expect(fromBase64Url('ab+/')).toBeUndefined();
  });
});

describe('share links', () => {
  it('round-trips a Circuit to a deep-equal model', async () => {
    const payload = await encodeSharePayload(led.circuit);
    expect(await decodeSharePayload(payload)).toEqual({ ok: true, value: led.circuit });
  });

  it('round-trips the typical Circuit', async () => {
    const circuit = typicalCircuit();
    expect(await decodeSharePayload(await encodeSharePayload(circuit))).toEqual({
      ok: true,
      value: circuit,
    });
  });

  it('encodes a typical 10-Component, 10-Wire Circuit in under 1,000 characters', async () => {
    const link = await buildShareLink(typicalCircuit());
    expect(link.ok).toBe(true);
    if (!link.ok) return;
    const payload = sharePayloadFromHash(new URL(link.url).hash)!;
    expect(payload.length).toBeLessThan(1000);
    expect(link.url.startsWith(`${SHARE_ORIGIN}#c=`)).toBe(true);
  });

  it('reports a link over 8,000 characters as too long', async () => {
    // Random labels don't compress, so ~60 Components with 200-character labels overflow.
    const base = typicalCircuit();
    const randomText = () =>
      Array.from(crypto.getRandomValues(new Uint8Array(150)), (b) => b.toString(36))
        .join('')
        .slice(0, 200);
    const components = Array.from({ length: 60 }, () => ({
      ...base.components[1]!,
      id: randomId(),
      label: randomText(),
    }));
    const link = await buildShareLink({ ...base, components, wires: [] });
    expect(link).toMatchObject({ ok: false, reason: 'too-long' });
  });

  describe('rejects tampered or truncated payloads with a specific error, never throwing', () => {
    it.each([
      ['empty', async () => ''],
      ['not base64url', async () => 'not*valid*base64!'],
      ['truncated', async (p: string) => p.slice(0, Math.floor(p.length / 2))],
      ['one character too short', async (p: string) => p.slice(0, -1)],
      [
        'tampered in the middle',
        async (p: string) => {
          const i = Math.floor(p.length / 2);
          return p.slice(0, i) + (p[i] === 'A' ? 'B' : 'A') + p.slice(i + 1);
        },
      ],
      ['random bytes', async () => toBase64Url(crypto.getRandomValues(new Uint8Array(64)))],
    ])('%s', async (_, tamper) => {
      const payload = await tamper(await encodeSharePayload(led.circuit));
      const result = await decodeSharePayload(payload);
      expect(result.ok).toBe(false);
      if (!result.ok)
        expect([
          'corrupt-link',
          'invalid-data',
          'broken-reference',
          'unknown-component',
          'not-a-circuit',
        ]).toContain(result.error.code);
    });

    it('reports a truncated payload as corrupt-link', async () => {
      const payload = await encodeSharePayload(led.circuit);
      const result = await decodeSharePayload(payload.slice(0, 40));
      expect(result).toMatchObject({ ok: false, error: { code: 'corrupt-link' } });
    });

    it('refuses a decompression bomb', async () => {
      const zeros = new Uint8Array(3 * 1024 * 1024);
      const stream = new Blob([zeros]).stream().pipeThrough(new CompressionStream('deflate-raw'));
      const bomb = new Uint8Array(await new Response(stream).arrayBuffer());
      const result = await decodeSharePayload(toBase64Url(bomb));
      expect(result).toMatchObject({ ok: false, error: { code: 'corrupt-link' } });
    });
  });

  it('reads the payload from a #c= fragment only', () => {
    expect(sharePayloadFromHash('#c=abc')).toBe('abc');
    expect(sharePayloadFromHash('#other')).toBeUndefined();
    expect(sharePayloadFromHash('')).toBeUndefined();
  });
});
