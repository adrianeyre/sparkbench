import { describe, expect, it } from 'vitest';

import type { Circuit } from '../circuit';
import { circuitToJson, exportFileName, readCircuitFile } from './file';
import { fixturesForVersion } from './fixtures/fixtures';
import { CURRENT_VERSION } from './migrations';

const led = fixturesForVersion(1).find((f) => f.name === 'led-with-resistor')!.data as {
  circuit: Circuit;
};

const file = (text: string, size = new TextEncoder().encode(text).length) => ({
  size,
  text: async () => text,
});

const codeOf = async (text: string, size?: number) => {
  const result = await readCircuitFile(file(text, size));
  return result.ok ? 'ok' : result.error.code;
};

describe('JSON file export and import', () => {
  it('names the export by local date', () => {
    expect(exportFileName(new Date(2026, 0, 5))).toBe('sparkbench-circuit-2026-01-05.json');
  });

  it('round-trips a Circuit through the exported file', async () => {
    const result = await readCircuitFile(file(circuitToJson(led.circuit)));
    expect(result).toEqual({ ok: true, value: led.circuit });
  });

  it('reports malformed JSON', async () => {
    expect(await codeOf('{ not json')).toBe('malformed-json');
  });

  it('reports missing fields', async () => {
    const saved = JSON.parse(circuitToJson(led.circuit));
    delete saved.circuit.components[0].placement;
    expect(await codeOf(JSON.stringify(saved))).toBe('invalid-data');
  });

  it('reports unknown Component types', async () => {
    const saved = JSON.parse(circuitToJson(led.circuit));
    saved.circuit.components[0].definitionId = 'tardis';
    expect(await codeOf(JSON.stringify(saved))).toBe('unknown-component');
  });

  it('reports a future version', async () => {
    const saved = JSON.parse(circuitToJson(led.circuit));
    saved.version = CURRENT_VERSION + 1;
    expect(await codeOf(JSON.stringify(saved))).toBe('newer-version');
  });

  it('rejects files over 2 MB without reading them', async () => {
    let read = false;
    const big = {
      size: 2 * 1024 * 1024 + 1,
      text: async () => {
        read = true;
        return '';
      },
    };
    const result = await readCircuitFile(big);
    expect(result.ok ? 'ok' : result.error.code).toBe('file-too-large');
    expect(read).toBe(false);
  });

  it('keeps a <script> label as plain text data', async () => {
    const label = '<script>alert(1)</script>';
    const saved = JSON.parse(circuitToJson(led.circuit));
    saved.circuit.components[0].label = label;
    const result = await readCircuitFile(file(JSON.stringify(saved)));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.components[0]?.label).toBe(label);
  });
});
