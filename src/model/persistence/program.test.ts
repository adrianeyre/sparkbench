import { describe, expect, it } from 'vitest';

import type { Circuit } from '../circuit';
import { fixturesForVersion } from './fixtures/fixtures';
import { circuitToJson, readCircuitFile } from './file';
import { LIMITS } from './limits';
import { CURRENT_VERSION } from './migrations';
import { deserialise, serialise } from './serialise';
import { buildShareLink, decodeSharePayload, sharePayloadFromHash } from './share';
import { validateCircuit } from './schema';

/**
 * A microcontroller Board's program is part of the Circuit (#99, ADR-0009):
 * a local save, a JSON export and a share link all bring it back unchanged.
 */
const blink = fixturesForVersion(4).find((f) => f.name === 'microcontroller-blink')!.data as {
  circuit: Circuit;
};

/** Every character a learner might type, including ones URL encoding cares about. */
const tricky = `// Ünïcode, emoji 💡, quotes "x" 'y', back\\slash, tabs\tand #hash &amp; ?q=1
void setup() {
  Serial.begin(9600);
  Serial.println("100% = done\\n");
}

void loop() {}
`;

const withProgram = (program: string): Circuit => ({
  ...blink.circuit,
  components: blink.circuit.components.map((c) => (c.id === 'mcu' ? { ...c, program } : c)),
});

const programOf = (circuit: Circuit, id = 'mcu') =>
  circuit.components.find((c) => c.id === id)?.program;

describe('microcontroller program in the save format (#99)', () => {
  it('round-trips through a local save (serialise / deserialise)', () => {
    const circuit = withProgram(tricky);
    const loaded = deserialise(JSON.parse(JSON.stringify(serialise(circuit))));
    expect(loaded.ok && programOf(loaded.value)).toBe(tricky);
  });

  it('round-trips through a JSON export and import', async () => {
    const circuit = withProgram(tricky);
    const json = circuitToJson(circuit);
    const loaded = await readCircuitFile({
      size: json.length,
      text: async () => json,
    });
    expect(loaded.ok && loaded.value).toEqual(circuit);
  });

  it('round-trips through a share link', async () => {
    const circuit = withProgram(tricky);
    const link = await buildShareLink(circuit, 'https://example.test/');
    expect(link.ok).toBe(true);
    if (!link.ok) return;
    const payload = sharePayloadFromHash(new URL(link.url).hash)!;
    const loaded = await decodeSharePayload(payload);
    expect(loaded.ok && loaded.value).toEqual(circuit);
    expect(loaded.ok && programOf(loaded.value)).toBe(tricky);
  });

  it('keeps a Board with no program (the default) without one, and its label', async () => {
    const link = await buildShareLink(blink.circuit, 'https://example.test/');
    if (!link.ok) throw new Error('no link');
    const loaded = await decodeSharePayload(sharePayloadFromHash(new URL(link.url).hash)!);
    expect(loaded.ok && loaded.value).toEqual(blink.circuit);
    expect(loaded.ok && programOf(loaded.value, 'board2')).toBeUndefined();
  });

  it('rejects a program on a Component that is not a microcontroller', () => {
    const circuit: Circuit = {
      boards: [],
      components: [
        {
          id: 'r',
          definitionId: 'resistor',
          placement: { type: 'bench', position: { x: 0, y: 0, z: 0 } },
          rotation: 0,
          settings: {},
          program: 'void setup() {}',
        },
      ],
      wires: [],
    };
    expect(validateCircuit(circuit).ok).toBe(false);
  });

  it('rejects a program longer than the limit', () => {
    const long = withProgram('x'.repeat(LIMITS.maxProgramLength + 1));
    expect(validateCircuit(long).ok).toBe(false);
  });
});

/**
 * A Program records its language (#177, save format version 6): a Pico-style
 * board's MicroPython Program comes back as Python with the same text, and a
 * version-5 save (no language) still opens, as C.
 */
describe('Program language in the save format (#177)', () => {
  const pico = fixturesForVersion(6).find((f) => f.name === 'pico-python')!.data as {
    circuit: Circuit;
  };
  const pythonText = `from machine import Pin, ADC
import time

# Ünïcode in a comment, a "quote" and a #hash
adc = ADC(26)
while True:
    print(f"{adc.read_u16():>5}")
    time.sleep_ms(250)
`;
  const withPython: Circuit = {
    ...pico.circuit,
    components: pico.circuit.components.map((c) =>
      c.id === 'pico' ? { ...c, program: pythonText, programLanguage: 'python' } : c,
    ),
  };
  const component = (circuit: Circuit, id = 'pico') => circuit.components.find((c) => c.id === id);

  it('a save with a Python Program reopens with the same language and text (acceptance)', () => {
    const saved = serialise(withPython);
    expect(saved.version).toBe(CURRENT_VERSION);
    const loaded = deserialise(JSON.parse(JSON.stringify(saved)));
    expect(loaded.ok).toBe(true);
    if (!loaded.ok) return;
    expect(component(loaded.value)?.programLanguage).toBe('python');
    expect(component(loaded.value)?.program).toBe(pythonText);
    expect(loaded.value).toEqual(withPython);
  });

  it('keeps the language through a JSON export and a share link', async () => {
    const json = circuitToJson(withPython);
    const file = await readCircuitFile({ size: json.length, text: async () => json });
    expect(file.ok && file.value).toEqual(withPython);
    const link = await buildShareLink(withPython, 'https://example.test/');
    if (!link.ok) throw new Error('no link');
    const shared = await decodeSharePayload(sharePayloadFromHash(new URL(link.url).hash)!);
    expect(shared.ok && component(shared.value)?.programLanguage).toBe('python');
    expect(shared.ok && component(shared.value)?.program).toBe(pythonText);
  });

  it('keeps a chosen language with no Program text (the default Program in it)', () => {
    const loaded = deserialise(JSON.parse(JSON.stringify(serialise(pico.circuit))));
    expect(loaded.ok && component(loaded.value, 'pico-c')?.programLanguage).toBe('c');
    expect(loaded.ok && component(loaded.value, 'pico-c')?.program).toBeUndefined();
  });

  it('opens a version-4 save unchanged, its Program with no language', () => {
    const loaded = deserialise(
      JSON.parse(JSON.stringify({ ...blink, format: 'sparkbench-circuit', version: 4 })),
    );
    expect(loaded.ok).toBe(true);
    expect(loaded.ok && component(loaded.value, 'mcu')?.programLanguage).toBeUndefined();
  });

  it('rejects a language the board does not run', () => {
    const circuit: Circuit = {
      ...blink.circuit,
      components: blink.circuit.components.map((c) =>
        c.id === 'mcu' ? { ...c, programLanguage: 'python' } : c,
      ),
    };
    expect(validateCircuit(circuit).ok).toBe(false);
  });
});
