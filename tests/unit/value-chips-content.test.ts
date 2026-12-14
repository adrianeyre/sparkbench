import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

import { readContent } from '../../scripts/content-files.ts';
import { parseItem } from '../../src/learning/content/schema';
import { valueChipProblems } from '../../src/learning/content/validate';
import type { Circuit } from '../../src/model/circuit';
import { builtInDefinitions as definitions } from '../../src/model/definitions';
import { programTextOf } from '../../src/model/definitions/program';
import { resolveChips, textOf } from '../../src/model/value-chips';

/**
 * Value chips in sample Programs (#251, ADR-0086): at least five beginner
 * Templates and a beginner Mission's starting Program mark values as chips,
 * and every chip in content finds its value in its Program.
 */
const ROOT = resolve(import.meta.dirname, '../..');
const items = readContent(ROOT);

function circuitOf(kind: 'templates' | 'missions', id: string): Circuit {
  const raw = items.find((f) => f.kind === kind && f.id === id)!;
  const parsed = parseItem(kind, raw.json);
  if (!parsed.ok) throw new Error(parsed.errors.join('\n'));
  return parsed.value.circuit;
}

/** Every chip found in a Circuit's Programs, as `component/chip=text`. */
function chipsIn(circuit: Circuit): string[] {
  return circuit.components.flatMap((c) => {
    const definition = definitions.component(c.definitionId);
    if (!c.valueChips || !definition) return [];
    return resolveChips(textOf(programTextOf(c, definition)), c.valueChips).map(
      (p) => `${c.id}/${p.chip.id}=${p.text}`,
    );
  });
}

describe('value chips in content (#251)', () => {
  it.each([
    ['uno-blink', ['uno/on-time=500', 'uno/off-time=500']],
    ['esp32-blink', ['board/on-time=500', 'board/off-time=500']],
    ['nodemcu-blink', ['board/board-led=LOW', 'board/on-time=500', 'board/off-time=500']],
    ['knob-dimmer', ['node/divider=4', 'node/pause=20']],
    ['servo-follows-knob', ['pico/end-angle=180']],
    ['blue-pill-night-light', ['pill/threshold=1500']],
    ['parking-sensor-board', ['mega/distance=30']],
    ['robot-chassis', ['board/head-angle=45']],
  ])('Template %s has its chips', (id, expected) => {
    const circuit = circuitOf('templates', id);
    expect(chipsIn(circuit)).toEqual(expected);
    expect(valueChipProblems(circuit, definitions, true)).toEqual([]);
  });

  it("a beginner Mission's starting Program has chips", () => {
    expect(chipsIn(circuitOf('missions', 'uno-blink'))).toEqual([
      'uno/on-time=500',
      'uno/off-time=500',
    ]);
  });

  it('reports a chip that finds no value, or links to a missing Component', () => {
    const circuit = circuitOf('templates', 'uno-blink');
    const broken: Circuit = {
      ...circuit,
      components: circuit.components.map((c) =>
        c.valueChips
          ? {
              ...c,
              valueChips: [
                { ...c.valueChips[0]!, match: { before: 'wait(' } },
                { ...c.valueChips[1]!, componentId: 'nowhere' },
              ],
            }
          : c,
      ),
    };
    const problems = valueChipProblems(broken, definitions, true);
    expect(problems).toHaveLength(2);
    expect(problems[0]).toMatch(/on-time.*finds no number/);
    expect(problems[1]).toMatch(/off-time.*"nowhere"/);
    // A Mission's chip may link to a Component the learner hasn't placed yet.
    expect(valueChipProblems(broken, definitions, false)).toHaveLength(1);
  });
});
