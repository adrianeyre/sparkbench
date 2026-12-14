import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

import { readContent } from '../../scripts/content-files.ts';
import { parseItem } from '../../src/learning/content/schema';
import type { Template } from '../../src/learning/content/types';
import { CURRENT_VERSION } from '../../src/model/persistence/migrations';
import { deserialise, serialise } from '../../src/model/persistence/serialise';
import { runCircuit } from '../../src/sim/testing/run-circuit';
import { layoutClashes } from './template-layout';

/**
 * The Templates (#97) and the checks every one of them must pass, shared by
 * `templates-content.test.ts` and the `templates-each-*.test.ts` parts the
 * per-Template checks are split into so CI can run them on separate machines.
 */
export const ROOT = resolve(import.meta.dirname, '../..');
export const folders = readContent(ROOT).filter((f) => f.kind === 'templates');
export const IDS = folders.map((f) => f.id);

/**
 * Templates whose second of Run needs longer than the usual 20 s on a loaded
 * machine (ms). The Pico's geared stepper runs Python that switches four coils
 * every 3 ms for the whole second, each switch a landing for the solver: about
 * a second on an idle machine, but it has taken over 35 s with the other test
 * files running beside it. The check itself is the same second of Run.
 */
const RUN_TIMEOUT: Readonly<Record<string, number>> = {
  'pico-geared-stepper': 90_000,
  // Every Hall encoder edge of an N20 gear motor is a solver landing too (#243).
  'n20-encoder-c': 90_000,
  'n20-encoder-tb6612': 90_000,
  'robot-chassis-n20-encoders': 90_000,
  // #280 Shields: two L293D chips and a latch chip behind the motor, all solver landings.
  'motor-shield-dc-motor': 90_000,
  // Two motors on a DRV8833's PWM bridges: about 10 s idle, over 20 s on a loaded machine.
  'drv8833-two-motors': 90_000,
  // Every edge of a 32.768 kHz Pierce oscillator is simulated (#274).
  'pierce-watch-crystal': 90_000,
};

export function template(id: string): Template {
  const folder = folders.find((f) => f.id === id);
  const parsed = parseItem('templates', folder?.json);
  if (!parsed.ok) throw new Error(`${id}: ${parsed.errors.join('; ')}`);
  return parsed.value;
}

/** The Template's JSON as stored: `{ format, version, circuit }`. */
export const saved = (id: string) =>
  (folders.find((f) => f.id === id)!.json as { circuit: Record<string, unknown> }).circuit;

/** Every word the app shows in a language: control names a Template may bold in that language. */
const uiWords = (locale: string) =>
  Object.values(
    JSON.parse(readFileSync(resolve(ROOT, `messages/${locale}.json`), 'utf8')) as Record<
      string,
      unknown
    >,
  )
    .filter((v): v is string => typeof v === 'string')
    .map((v) => {
      const escaped = v.replace(/[.*+?^$()|[\]\\]/g, '\\$&');
      return new RegExp(`^${escaped.replace(/\\?\{\w+\\?\}/g, '.+')}$`);
    });
const UI_WORDS = new Map<string, RegExp[]>();
export const shownInApp = (words: string, locale = 'en') => {
  if (!UI_WORDS.has(locale)) UI_WORDS.set(locale, uiWords(locale));
  return UI_WORDS.get(locale)!.some((pattern) => pattern.test(words));
};

/** Every `parts`-th Template's own checks, so the slow Runs spread across the parts. */
export function describeEachTemplate(part: number, parts: number): void {
  describe.each(IDS.filter((_, i) => i % parts === part - 1))('%s', (id) => {
    it('validates against the current save format and round-trips through it', () => {
      const stored = saved(id);
      expect(stored.format).toBe('sparkbench-circuit');
      expect(stored.version).toBe(CURRENT_VERSION);
      const loaded = deserialise(stored);
      expect(loaded.ok).toBe(true);
      const circuit = template(id).circuit;
      expect(deserialise(JSON.parse(JSON.stringify(serialise(circuit))))).toEqual({
        ok: true,
        value: circuit,
      });
    });

    // A second of a motor, relay or big capacitor Circuit can take a few seconds.
    it('Runs without a Fault', { timeout: RUN_TIMEOUT[id] ?? 20_000 }, () => {
      const run = runCircuit(template(id).circuit);
      run.until(1);
      expect(run.faults()).toEqual([]);
    });

    it('lays out with no body over another body or another Component’s Pins', () => {
      expect(layoutClashes(template(id).circuit)).toEqual([]);
    });

    it('names in bold only controls the app shows, in each language', () => {
      const { markdown } = folders.find((f) => f.id === id)!;
      const unknown = Object.entries(markdown).flatMap(([locale, text]) =>
        [...text.matchAll(/\*\*([^*]+)\*\*/g)]
          .map((b) => b[1]!)
          .filter((b) => !shownInApp(b, locale))
          .map((b) => `${locale}: ${b}`),
      );
      expect(unknown).toEqual([]);
    });
  });
}
