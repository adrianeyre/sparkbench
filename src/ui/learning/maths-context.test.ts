import { describe, expect, it } from 'vitest';

import { listContent, loadContent } from '../../learning/content/loader';
import { renderMarkdown, renderMaths } from '../../learning/markdown/render';
import {
  evaluateTemplate,
  fillTemplates,
  formatQuantity,
  NO_VALUE,
  templateReferences,
} from '../../learning/markdown/templates';
import { buildElectricalNetlist, builtInDefinitions } from '../../model';
import type { Circuit } from '../../model/circuit';
import {
  breadboardAt,
  circuit,
  hole,
  onBench,
  onBoard,
  pin,
  wire,
} from '../../model/testing/builders';
import { Run } from '../../sim/run';
import { mathsContext } from './maths-context';

/** #96: live values in Lesson Maths. */

/** A 9 V bench supply across 1 kΩ (r1) and 2 kΩ (r2) in series: r2 gets 6 V. */
const divider = (r2 = 2000) =>
  circuit({
    boards: [breadboardAt()],
    components: [
      onBench('supply', 'dc-supply', { voltage: 9, currentLimit: 1 }),
      onBoard('r1', 'resistor', { 1: 'a10', 2: 'a14' }, { resistance: 1000 }),
      onBoard('r2', 'resistor', { 1: 'b14', 2: 'b18' }, { resistance: r2 }),
    ],
    wires: [
      wire('w+', pin('supply', 'positive'), hole('c10')),
      wire('w-', pin('supply', 'negative'), hole('c18')),
    ],
  });

/** The latest sample after a short DC Run. */
function solve(c: Circuit) {
  const run = new Run(buildElectricalNetlist(c, builtInDefinitions), { sampleInterval: 1e-3 });
  return run.advance(0.01).samples.at(-1)!;
}

describe('Maths templates (#96)', () => {
  it('substitutes the right numbers for a known divider Circuit', () => {
    const c = divider();
    const context = mathsContext(c, builtInDefinitions, solve(c));
    const text = (source: string) => evaluateTemplate(source, context).text;
    // Settings, with their units.
    expect(text('supply.voltage')).toBe('9.00 V');
    expect(text('r2.resistance')).toBe('2.00 kΩ');
    // The divider formula worked out from Settings.
    expect(text('supply.voltage * r2.resistance / (r1.resistance + r2.resistance) : V')).toBe(
      '6.00 V',
    );
    // Live values from the Run agree with it.
    expect(text('V(r2)')).toBe('6.00 V');
    expect(text('V(r1)')).toBe('3.00 V');
    expect(text('I(r1)')).toBe('3.00 mA');
    expect(text('P(r2)')).toBe('18.0 mW');
    expect(text('V(r2) / I(r2) : Ω')).toBe('2.00 kΩ');
    expect(evaluateTemplate('V(r2)', context).value).toBeCloseTo(6, 3);

    // In Markdown: plain text in prose, a ⟦value⟧ token in maths lines.
    const filled = fillTemplates(
      'R_2 gets {{ V(r2) }}.\n\n$$ V_out = {{ supply.voltage }} × {{ r2.resistance }} / {{ r1.resistance + r2.resistance : Ω }} = {{ V(r2) }} $$',
      context,
    );
    expect(filled).toContain('R_2 gets 6.00 V.');
    expect(filled).toContain('$$ V_out = ⟦9.00 V⟧ × ⟦2.00 kΩ⟧ / ⟦3.00 kΩ⟧ = ⟦6.00 V⟧ $$');
  });

  it('follows a changed Setting, and shows ? for live values without a Run', () => {
    const c = divider(7000);
    const context = mathsContext(c, builtInDefinitions, null);
    expect(evaluateTemplate('r2.resistance', context).text).toBe('7.00 kΩ');
    expect(
      evaluateTemplate(
        'supply.voltage * r2.resistance / (r1.resistance + r2.resistance) : V',
        context,
      ).text,
    ).toBe('7.88 V');
    expect(evaluateTemplate('V(r2)', context).text).toBe(NO_VALUE);
    expect(evaluateTemplate('V(r2) * 2 : V', context).value).toBeNull();
  });

  it('formats to three significant figures with SI prefixes', () => {
    expect(formatQuantity(0.0072, 'A')).toBe('7.20 mA');
    expect(formatQuantity(6.3, 'V')).toBe('6.30 V');
    expect(formatQuantity(1, 's')).toBe('1.00 s');
    expect(formatQuantity(0.000999, 'W')).toBe('999 µW');
    expect(formatQuantity(0.9996, 'V')).toBe('1.00 V');
    expect(formatQuantity(30.000000000000004, '')).toBe('30');
    expect(formatQuantity(0, 'A')).toBe('0 A');
  });

  it('lists what templates refer to, and rejects ones it cannot read', () => {
    expect(templateReferences('{{ V(led) }} and {{ r1.resistance * 2 : Ω }}')).toEqual([
      { type: 'live', quantity: 'V', componentId: 'led' },
      { type: 'setting', componentId: 'r1', settingId: 'resistance' },
    ]);
    expect(() => templateReferences('{{ V(led) + }}')).toThrow();
    expect(() => templateReferences('{{ led }}')).toThrow();
  });

  it('renders a live value as a MathML number and unit, readable as one', () => {
    expect(renderMaths('V = ⟦6.30 V⟧')).toBe(
      '<math display="block"><mrow><mi>V</mi><mo>=</mo><mrow class="live"><mn>6.30</mn><mspace width="0.2em"></mspace><mi mathvariant="normal">V</mi></mrow></mrow></math>',
    );
    expect(renderMaths('I = ⟦?⟧')).toContain('<mrow class="live"><mi>?</mi></mrow>');
    expect(renderMaths('I = ⟦<b>⟧')).toContain('&lt;b&gt;');
  });
});

describe('every Lesson’s Maths (#96)', () => {
  it('fills every template with a sensible value once its Circuit runs', async () => {
    for (const entry of listContent('lessons')) {
      const { item, text } = await loadContent('lessons', entry.id);
      const maths = text.maths ?? '';
      if (!maths.includes('{{')) continue;
      const values = solve(item.circuit);
      const filled = fillTemplates(maths, mathsContext(item.circuit, builtInDefinitions, values));
      expect(filled, entry.id).not.toContain('{{');
      expect(filled, entry.id).not.toContain(`⟦${NO_VALUE}⟧`);
      expect(filled, entry.id).not.toMatch(/⟦-/);
      // Every equation still parses (no fallback to plain code).
      expect(renderMarkdown(filled), entry.id).not.toContain('<code>');
    }
  });

  it('the voltage divider Lesson works out the wiper voltage from its Settings', async () => {
    const { item, text } = await loadContent('lessons', 'voltage-dividers');
    const filled = fillTemplates(text.maths!, mathsContext(item.circuit, builtInDefinitions, null));
    // 9 V, knob at 30 %: 3 kΩ and 7 kΩ, wiper at 9 × 7 / 10 = 6.3 V.
    expect(filled).toContain('the knob at 30 %');
    expect(filled).toContain('⟦9.00 V⟧ × ⟦7.00 kΩ⟧ / (⟦3.00 kΩ⟧ + ⟦7.00 kΩ⟧) = ⟦6.30 V⟧');
  });
});
