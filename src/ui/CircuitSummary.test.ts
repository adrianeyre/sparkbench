import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';

import { createHistory } from '../model/commands/history';
import { readCircuitFile } from '../model/persistence/file';
import { fixturesForVersion } from '../model/persistence/fixtures/fixtures';
import { createCircuitStore } from '../model/store';
import CircuitSummary from './shell/CircuitSummary.svelte';
import { CircuitState } from './circuit-state.svelte';

describe('CircuitSummary', () => {
  it('imports a <script> label as text and renders it escaped', async () => {
    const saved = structuredClone(
      fixturesForVersion(1).find((f) => f.name === 'led-with-resistor')!.data,
    ) as {
      circuit: { components: { label?: string }[] };
    };
    const label = '<script>alert("pwned")</script><img src=x onerror=alert(1)>';
    saved.circuit.components[0]!.label = label;
    const text = JSON.stringify(saved);

    const result = await readCircuitFile({ size: text.length, text: async () => text });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.components[0]?.label).toBe(label);

    const store = createCircuitStore(result.value);
    const editor = new CircuitState(store, createHistory(store));
    const { body } = render(CircuitSummary, { props: { editor } });

    expect(body).not.toContain('<script>alert');
    expect(body).not.toContain('<img src=x');
    expect(body).toContain('&lt;script>alert("pwned")&lt;/script>&lt;img src=x onerror=alert(1)>');
  });
});
