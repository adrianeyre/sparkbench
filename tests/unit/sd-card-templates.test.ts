import { describe, expect, it } from 'vitest';

import { readContent } from '../../scripts/content-files.ts';
import { parseItem } from '../../src/learning/content/schema';
import type { Template } from '../../src/learning/content/types';
import { dht22, microsdModule, picoBoard } from '../../src/model';
import { partsNetlist } from '../../src/sim/testing/parts';
import type { CircuitRun } from '../../src/sim/testing/run-circuit';
import { TransientSimulation } from '../../src/sim/transient';
import { runCircuit } from '../../src/sim/testing/run-circuit';
import type { Sample } from '../../src/sim/transient';
import { resolve } from 'node:path';

/**
 * The microSD card Templates (#248): each sample Program, in C and in
 * Python, logs the knob to log.csv every 2 seconds and blinks its LED; and
 * the Mission "Log the temperature every 10 seconds" in both languages.
 */

const ROOT = resolve(import.meta.dirname, '../..');
const folders = readContent(ROOT).filter((f) => f.kind === 'templates');

function template(id: string): Template {
  const parsed = parseItem('templates', folders.find((f) => f.id === id)?.json);
  if (!parsed.ok) throw new Error(`${id}: ${parsed.errors.join('; ')}`);
  return parsed.value;
}

const lit = (samples: readonly Sample[]) =>
  samples.some((s) => Math.abs(s.elements['led/d']?.current ?? 0) > 0.002);

function logFile(run: CircuitRun): string | undefined {
  const cards = run.run.takeMessages().messages.filter((m) => m.type === 'sdCard');
  const last = cards.at(-1);
  return last?.type === 'sdCard' ? last.files.find((f) => f.path === 'log.csv')?.data : undefined;
}

describe('microSD card Templates (#248)', () => {
  it.each(['sd-card-logger', 'pico-sd-card-logger'])(
    '%s adds a line to log.csv every 2 seconds and blinks its LED',
    (id) => {
      const run = runCircuit(template(id).circuit);
      const samples = run.until(5);
      expect(lit(samples)).toBe(true);
      const lines = logFile(run)?.trim().split(/\r?\n/) ?? [];
      expect(lines[0]).toBe('seconds,knob');
      expect(lines.length).toBe(4);
      expect(lines[1]).toMatch(/^0,\d+$/);
      expect(lines[3]).toMatch(/^4,\d+$/);
      expect(run.faults()).toEqual([]);
    },
    60_000,
  );
});

describe('Log the temperature every 10 seconds (#248)', () => {
  const mission = readContent(ROOT).find(
    (f) => f.kind === 'missions' && f.id === 'log-the-temperature',
  )?.json as { programs: { pico: { python: string; c: string } } };

  it.each(['python', 'c'] as const)(
    'its %s Program adds a temperature line every 10 seconds',
    (language) => {
      const sim = new TransientSimulation(
        partsNetlist([
          {
            id: 'pico',
            definition: picoBoard,
            pins: {
              GND: '0',
              '3V3': '3v3',
              VBUS: '5v',
              GP15: 'data',
              GP18: 'sck',
              GP19: 'mosi',
              GP16: 'miso',
              GP17: 'cs',
            },
            program: mission.programs.pico[language],
            programLanguage: language,
          },
          {
            id: 'card',
            definition: microsdModule,
            pins: { gnd: '0', vcc: '5v', sck: 'sck', mosi: 'mosi', miso: 'miso', cs: 'cs' },
          },
          {
            id: 'sensor',
            definition: dht22,
            pins: { gnd: '0', vcc: '3v3', data: 'data' },
            stimuli: { temperature: 30 },
          },
        ]),
        { sampleInterval: 0.01 },
      );
      sim.advance(21);
      const messages = sim.takeMessages().messages;
      expect(messages.filter((m) => m.type === 'error')).toEqual([]);
      const last = messages.filter((m) => m.type === 'sdCard').at(-1);
      const data = last?.type === 'sdCard' ? last.files[0]?.data : '';
      expect(data?.split(/\r?\n/).filter(Boolean)).toEqual([
        'seconds,celsius',
        '0,30.0',
        '10,30.0',
        '20,30.0',
      ]);
    },
    60_000,
  );
});
