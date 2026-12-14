import { describe, expect, it } from 'vitest';
import type { Component, ComponentDefinition } from '../../model';
import { mcp23017, pcf8574 } from '../../model/definitions/expanders';
import type { Sample } from '../../sim/transient';
import { expanderDiagnoses } from './expander-diagnose';

const known = (id: string, definition: ComponentDefinition) => ({
  component: {
    id,
    definitionId: definition.id,
    placement: { type: 'bench', position: { x: 0, y: 0, z: 0 } },
    rotation: 0,
    settings: {},
  } as unknown as Component,
  definition,
});

const nets =
  (map: Record<string, string>) =>
  (componentId: string, pinId: string): string | undefined =>
    map[`${componentId}:${pinId}`];

describe('I/O expander Diagnoses (#245)', () => {
  const parts = [known('U1', mcp23017), known('U2', pcf8574)];

  it('an MCP23017 with RESET on VDD is no Diagnosis', () => {
    const netOf = nets({ 'U1:reset': 'vcc', 'U1:vcc': 'vcc', 'U1:gnd': 'gnd' });
    expect(expanderDiagnoses(parts, netOf, null)).toEqual([]);
  });

  it('RESET wired to ground holds the chip in reset', () => {
    const netOf = nets({ 'U1:reset': 'gnd', 'U1:vcc': 'vcc', 'U1:gnd': 'gnd' });
    const found = expanderDiagnoses(parts, netOf, null);
    expect(found.map((d) => d.rule)).toEqual(['expanderInReset']);
    expect(found[0]!.components).toEqual(['U1']);
    expect(found[0]!.pins).toEqual([{ type: 'pin', componentId: 'U1', pinId: 'reset' }]);
  });

  it('RESET left unwired is found too', () => {
    const netOf = nets({ 'U1:vcc': 'vcc', 'U1:gnd': 'gnd' });
    expect(expanderDiagnoses(parts, netOf, null).map((d) => d.id)).toEqual(['expanderInReset:U1']);
  });

  it('the last Run reporting the chip in reset is found (RESET on a Pin driven LOW)', () => {
    const netOf = nets({ 'U1:reset': 'd7', 'U1:vcc': 'vcc', 'U1:gnd': 'gnd' });
    const sample = { digital: { U1: { inReset: true } } } as unknown as Sample;
    expect(expanderDiagnoses(parts, netOf, sample).map((d) => d.rule)).toEqual(['expanderInReset']);
    const running = { digital: { U1: { inReset: false } } } as unknown as Sample;
    expect(expanderDiagnoses(parts, netOf, running)).toEqual([]);
  });
});
