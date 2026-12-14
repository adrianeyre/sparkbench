import { describe, expect, it } from 'vitest';

import type { Circuit } from '../circuit';
import type { ValueChip } from '../value-chips';
import { fixturesForVersion } from './fixtures/fixtures';
import { CURRENT_VERSION } from './migrations';
import { deserialise, serialise } from './serialise';
import { buildShareLink, decodeSharePayload, sharePayloadFromHash } from './share';
import { validateCircuit } from './schema';

/**
 * Value chips (#251, ADR-0086) are an optional field on a microcontroller
 * Board: a local save or JSON export keeps them without a version change; a
 * share link leaves them out to stay short, keeping the Program itself.
 */
const blink = fixturesForVersion(4).find((f) => f.name === 'microcontroller-blink')!.data as {
  circuit: Circuit;
};

const CHIPS: readonly ValueChip[] = [
  {
    id: 'on-time',
    kind: 'number',
    label: 'onTime',
    match: { before: 'delay(' },
    unit: 'milliseconds',
    min: 50,
    max: 2000,
    step: 50,
    componentId: 'led',
  },
];

const withChips = (valueChips: readonly ValueChip[]): Circuit => ({
  ...blink.circuit,
  components: blink.circuit.components.map((c) => (c.id === 'mcu' ? { ...c, valueChips } : c)),
});

const chipsOf = (circuit: Circuit) => circuit.components.find((c) => c.id === 'mcu')?.valueChips;

describe('value chips in the save format (#251)', () => {
  it('round-trips through a local save, with no version change', () => {
    const saved = serialise(withChips(CHIPS));
    expect(saved.version).toBe(CURRENT_VERSION);
    const loaded = deserialise(JSON.parse(JSON.stringify(saved)));
    expect(loaded.ok && chipsOf(loaded.value)).toEqual(CHIPS);
  });

  it('leaves the chips out of a share link but keeps the Program', async () => {
    const circuit = withChips(CHIPS);
    const link = await buildShareLink(circuit, 'https://example.test/');
    expect(link.ok).toBe(true);
    if (!link.ok) return;
    const loaded = await decodeSharePayload(sharePayloadFromHash(new URL(link.url).hash)!);
    expect(loaded.ok && chipsOf(loaded.value)).toBeUndefined();
    const program = blink.circuit.components.find((c) => c.id === 'mcu')?.program;
    expect(loaded.ok && loaded.value.components.find((c) => c.id === 'mcu')?.program).toBe(program);
  });

  it('rejects chips on a Component that is not a microcontroller', () => {
    const led = fixturesForVersion(4).find((f) => f.name === 'led-with-resistor')!.data as {
      circuit: Circuit;
    };
    const first = led.circuit.components[0]!;
    const circuit: Circuit = {
      ...led.circuit,
      components: [{ ...first, valueChips: CHIPS }, ...led.circuit.components.slice(1)],
    };
    expect(validateCircuit(led.circuit).ok).toBe(true);
    expect(validateCircuit(circuit).ok).toBe(false);
  });

  it('rejects malformed chips: unknown kinds or labels, a bad range, repeated ids', () => {
    const bad = (chip: unknown) => validateCircuit(withChips([chip as ValueChip])).ok;
    expect(bad({ ...CHIPS[0], kind: 'slider' })).toBe(false);
    expect(bad({ ...CHIPS[0], label: 'Say hello' })).toBe(false);
    expect(bad({ ...CHIPS[0], min: 9000 })).toBe(false);
    expect(bad({ ...CHIPS[0], extra: true })).toBe(false);
    expect(bad({ ...CHIPS[0], match: { before: '' } })).toBe(false);
    expect(validateCircuit(withChips([CHIPS[0]!, CHIPS[0]!])).ok).toBe(false);
    expect(validateCircuit(withChips(CHIPS)).ok).toBe(true);
  });
});
