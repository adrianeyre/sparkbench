import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';

import {
  buildElectricalNetlist,
  builtInDefinitions,
  deriveNetlist,
  type Circuit,
} from '../../model';
import {
  breadboardAt,
  circuit,
  hole,
  onBench,
  onBoard,
  pin,
  wire,
} from '../../model/testing/builders';
import { m } from '../../paraglide/messages.js';
import { Run } from '../../sim/run';
import { findHardCodedText } from '../../../tests/unit/hard-coded-text';
import ExplainCard from './ExplainCard.svelte';
import cardSource from './ExplainCard.svelte?raw';
import { explainValues, formatSig } from './explain-values';

/** A 9 V bench supply across a 1 kΩ resistor. */
function supplyAndResistor(resistance = 1000): Circuit {
  return circuit({
    boards: [breadboardAt()],
    components: [
      onBench('psu', 'dc-supply', { voltage: 9 }),
      onBoard('r1', 'resistor', { 1: 'a10', 2: 'a14' }, { resistance }),
    ],
    wires: [
      wire('w+', pin('psu', 'positive'), hole('c10')),
      wire('w-', pin('psu', 'negative'), hole('c14')),
    ],
  });
}

function valuesFor(cct: Circuit, id: string) {
  const run = new Run(buildElectricalNetlist(cct, builtInDefinitions));
  const sample = run.advance(0.01).samples.at(-1)!;
  const component = cct.components.find((c) => c.id === id)!;
  const definition = builtInDefinitions.requireComponent(component.definitionId);
  return {
    component,
    definition,
    values: explainValues(component, definition, deriveNetlist(cct, builtInDefinitions), sample),
  };
}

describe('Explain mode values (#42)', () => {
  it('the resistor in a 9 V + 1 kΩ circuit: 9.00 V, 9.00 mA, 81.0 mW, 16% of its 500 mW rating', () => {
    const { values } = valuesFor(supplyAndResistor(), 'r1');
    expect(formatSig(values.voltage, 'V')).toBe('9.00 V');
    expect(formatSig(values.current, 'A')).toBe('9.00 mA');
    expect(formatSig(values.power, 'W')).toBe('81.0 mW');
    expect(values.rating).toMatchObject({ kind: 'power', limit: 0.5 });
    expect(Math.round(values.rating!.fraction * 100)).toBe(16);
  });

  it('formats with three significant figures, keeping trailing zeros', () => {
    expect(formatSig(9, 'V')).toBe('9.00 V');
    expect(formatSig(0.0811, 'W')).toBe('81.1 mW');
    expect(formatSig(0, 'A')).toBe('0.00 A');
    expect(formatSig(1500, 'Ω')).toBe('1.50 kΩ');
  });
});

describe('Explain card text (#42)', () => {
  it('all card text and units come from Paraglide messages', () => {
    const { component, definition, values } = valuesFor(supplyAndResistor(), 'r1');
    const { body } = render(ExplainCard, {
      props: { component, definition, values, faults: [], nameOf: () => 'R', onclose: () => {} },
    });
    for (const message of [
      m.explain_card_label({ name: m['component.resistor.name']() }),
      m['component.resistor.description'](),
      m.explain_voltage(),
      m.explain_current(),
      m.explain_power(),
      m.explain_rating(),
      m.explain_close(),
      `9.00 ${m.unit_volt()}`,
      `9.00 m${m.unit_amp()}`,
      `81.0 m${m.unit_watt()}`,
      m.explain_rating_value({
        percent: 16,
        rating: m.explain_max_power({ value: `500 m${m.unit_watt()}` }),
      }),
    ])
      expect(body).toContain(message.replace(/'/g, '&#39;'));

    // No text is written into the card's markup directly.
    expect(findHardCodedText(cardSource)).toEqual([]);
  });

  it('without a Run it says to press Run instead of showing values', () => {
    const { component, definition } = valuesFor(supplyAndResistor(), 'r1');
    const { body } = render(ExplainCard, {
      props: {
        component,
        definition,
        values: null,
        faults: [],
        nameOf: () => 'R',
        onclose: () => {},
      },
    });
    expect(body).toContain(m.explain_press_run());
    expect(body).not.toContain(m.explain_voltage());
  });

  it('a damaged Component shows its Fault explanation', () => {
    const { component, definition } = valuesFor(supplyAndResistor(), 'r1');
    const { body } = render(ExplainCard, {
      props: {
        component,
        definition,
        values: null,
        nameOf: () => 'Resistor',
        onclose: () => {},
        faults: [
          {
            id: 'overPower:r1',
            kind: 'overPower',
            severity: 'damage',
            components: ['r1'],
            definitionId: 'resistor',
            time: 0.1,
            values: { power: 0.81, rating: 0.5, voltage: 9, suggestedResistance: 180 },
          },
        ],
      },
    });
    expect(body).toContain(m.explain_fault());
    expect(body).toContain(m.fault_title_damaged({ name: 'Resistor' }));
  });
});
