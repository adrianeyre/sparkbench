import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

import { contentReadability } from '../../scripts/readability.ts';
import { readContent } from '../../scripts/content-files.ts';
import { parseSections } from '../../src/learning/content/markdown';
import { parseItem } from '../../src/learning/content/schema';
import type { Lesson } from '../../src/learning/content/types';
import { requiredSections } from '../../src/learning/content/validate';
import { renderMarkdown } from '../../src/learning/markdown/render';
import { runCircuit } from '../../src/sim/testing/run-circuit';

/**
 * Every Lesson in the library (#58–#60, #88–#95): its live Circuit Runs
 * without a Fault unless its JSON says the Fault is the point, its words
 * resolve in English, its maths renders, and its main text reads at grade 7
 * or below. The topics' own behaviour is in `lessons-topics.test.ts`.
 */
const ROOT = resolve(import.meta.dirname, '../..');
const folders = readContent(ROOT);
const lessons = folders.flatMap((f) => {
  if (f.kind !== 'lessons') return [];
  const parsed = parseItem('lessons', f.json);
  return parsed.ok ? [parsed.value as Lesson] : [];
});
const byTopic = (topic: string) => lessons.filter((l) => l.topic === topic);
/** Topics taught in Phase 2, before the Phase 3 Components existed. */
const PHASE_2_TOPICS: readonly string[] = [
  'basics',
  'resistors',
  'leds-and-diodes',
  'switches-and-buttons',
];

describe('Lesson topics (#58, #59, #60, #89)', () => {
  it.each(PHASE_2_TOPICS)('%s has at least 3 Lessons', (topic) => {
    expect(byTopic(topic).length).toBeGreaterThanOrEqual(3);
  });

  it('every Lesson folder parses', () => {
    expect(lessons.length).toBe(folders.filter((f) => f.kind === 'lessons').length);
  });
});

describe.each(lessons.map((l) => [l.id, l] as const))("Lesson '%s'", (id, lesson) => {
  it(lesson.expectFault ? 'Runs and shows the Fault it is about' : 'Runs without a Fault', () => {
    const run = runCircuit(lesson.circuit);
    run.until(0.5);
    expect(run.run.ok).toBe(true);
    if (lesson.expectFault) expect(run.faults().length).toBeGreaterThan(0);
    else expect(run.faults()).toEqual([]);
  });

  it('every section resolves in English, with no empty text', () => {
    const folder = folders.find((f) => f.kind === 'lessons' && f.id === id)!;
    const text = parseSections(folder.markdown.en ?? '').sections;
    for (const key of requiredSections('lessons', lesson)) {
      expect(text[key], `${id}: ## ${key}`).toBeTruthy();
      expect(text[key]!.trim().length, `${id}: ## ${key}`).toBeGreaterThan(0);
    }
  });

  it.runIf(PHASE_2_TOPICS.includes(lesson.topic))('uses only Phase 1 Components', () => {
    const phase1 = [
      'battery',
      'dc-supply',
      'ground',
      'resistor',
      'capacitor',
      'potentiometer',
      'led',
      'toggle-switch',
      'push-button',
    ];
    for (const c of lesson.circuit.components) expect(phase1).toContain(c.definitionId);
  });
});

describe('Switches and buttons Lessons can be switched on and changed (#89)', () => {
  const ledCurrent = (run: ReturnType<typeof runCircuit>, ledId: string) =>
    Math.abs(run.samples.at(-1)!.elements[`${ledId}/d`]!.current);
  const lesson = (id: string) => lessons.find((l) => l.id === id)!;

  it('toggle switch: the LED lights when the switch is turned on', () => {
    const run = runCircuit(lesson('toggle-switches').circuit);
    run.until(0.05);
    expect(ledCurrent(run, 'led')).toBeLessThan(1e-4);
    run.setSetting('switch', 'on', true);
    run.until(0.1);
    expect(ledCurrent(run, 'led')).toBeGreaterThan(0.01);
    expect(run.faults()).toEqual([]);
  });

  it('push button: the LED lights only while the button is held', () => {
    const run = runCircuit(lesson('push-buttons').circuit);
    run.until(0.05);
    expect(ledCurrent(run, 'led')).toBeLessThan(1e-4);
    run.stimulus('button', 'pressed', true);
    run.until(0.1);
    expect(ledCurrent(run, 'led')).toBeGreaterThan(0.01);
    run.stimulus('button', 'pressed', false);
    run.until(0.15);
    expect(ledCurrent(run, 'led')).toBeLessThan(1e-4);
  });

  it('AND lights only with both switches on; OR with either', () => {
    const run = runCircuit(lesson('and-or-switches').circuit);
    run.until(0.05);
    expect(ledCurrent(run, 'and-led')).toBeLessThan(1e-4);
    expect(ledCurrent(run, 'or-led')).toBeGreaterThan(0.01);
    run.setSetting('and-b', 'on', true);
    run.setSetting('or-a', 'on', false);
    run.until(0.1);
    expect(ledCurrent(run, 'and-led')).toBeGreaterThan(0.01);
    expect(ledCurrent(run, 'or-led')).toBeLessThan(1e-4);
    expect(run.faults()).toEqual([]);
  });
});

describe('Lesson maths matches the simulated Circuit', () => {
  const current = (id: string, ledId = 'led') => {
    const run = runCircuit(lessons.find((l) => l.id === id)!.circuit);
    run.until(0.05);
    return Math.abs(run.samples.at(-1)!.elements[`${ledId}/d`]!.current);
  };

  it.each([
    ['what-is-electricity', 'led', 0.015],
    ['what-resistors-do', 'led', 0.0072],
    ['forward-voltage', 'led', 0.006],
    ['choosing-a-resistor', 'led', 0.015],
    ['series-and-parallel', 'series-led', 0.0036],
    ['series-and-parallel', 'parallel-led', 0.014],
  ] as const)('%s: %s current is about %s A', (id, led, expected) => {
    // The hand calculations treat the forward voltage as fixed, so allow 10%.
    expect(current(id, led)).toBeGreaterThan(expected * 0.9);
    expect(current(id, led)).toBeLessThan(expected * 1.1);
  });

  it('power rating: 180 Ω across 9 V warns that the resistor is getting hot', () => {
    const run = runCircuit(lessons.find((l) => l.id === 'power-rating')!.circuit);
    run.until(0.05);
    expect(run.faults().map((f) => [f.kind, f.severity])).toEqual([['overPower', 'warning']]);
  });
});

describe('learning content text', () => {
  it('every display equation renders as MathML', () => {
    for (const folder of folders) {
      for (const [lang, md] of Object.entries(folder.markdown)) {
        for (const [key, body] of Object.entries(parseSections(md).sections)) {
          for (const line of body.split('\n').filter((l) => /^\s*\$\$/.test(l))) {
            // A live value (#96) is filled in from the Lesson's Circuit; any value will do here.
            const filled = line.replace(/\{\{[^{}]*\}\}/g, '⟦1.00 V⟧');
            expect(renderMarkdown(filled), `${folder.dir}/${lang}.md ## ${key}: ${line}`).toContain(
              '<math',
            );
          }
        }
      }
    }
  });

  it('has no inline $…$ maths, which the renderer does not support', () => {
    for (const folder of folders) {
      for (const md of Object.values(folder.markdown)) {
        const inline = md
          .split('\n')
          .filter((l) => !/^\s*\$\$.*\$\$\s*$/.test(l) && l.includes('$'));
        expect(inline, folder.dir).toEqual([]);
      }
    }
  });

  it('Lessons and Missions read at Flesch-Kincaid grade 7 or below (reading age about 12)', () => {
    for (const { item, result } of contentReadability(ROOT))
      expect(result.grade, `${item}: grade ${result.grade.toFixed(1)}`).toBeLessThanOrEqual(7);
  });
});
