import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { lineGap, lineSensorPoint, type Circuit } from '../../src/model';
import { builtInDefinitions } from '../../src/model/definitions';
import { deserialise } from '../../src/model/persistence/serialise';
import { loadArenaPhysics } from '../../src/sim/arena/loader';
import type { ArenaWorldFactory } from '../../src/sim/arena/types';
import type { DigitalMessage } from '../../src/sim/digital';
import { runCircuit } from '../../src/sim/testing/run-circuit';

/**
 * The IR light sensor and line-following Templates (#235, #236) do what their
 * words say: each sample Program runs and does something visible.
 */
let createWorld: ArenaWorldFactory;
beforeAll(async () => {
  createWorld = await loadArenaPhysics();
});

function template(id: string): Circuit {
  const file = resolve(import.meta.dirname, `../../content/templates/${id}/${id}.json`);
  const stored = JSON.parse(readFileSync(file, 'utf8')) as { circuit: unknown };
  const loaded = deserialise(stored.circuit);
  if (!loaded.ok) throw new Error(`${id} does not load`);
  return loaded.value;
}

/** The current through the Template's LED (A). */
function ledCurrent(id: string, stimulus?: [string, string, number]): number {
  const circuit = template(id);
  const run = runCircuit(circuit);
  if (stimulus) run.stimulus(...stimulus);
  const samples = run.until(0.05);
  expect(run.faults()).toEqual([]);
  const led = circuit.components.find((c) => c.definitionId === 'led')!;
  return Math.abs(samples.at(-1)!.elements[`${led.id}/d`]?.current ?? 0);
}

const serial = (messages: readonly DigitalMessage[]) =>
  messages.map((m) => (m.type === 'serial' ? m.text : '')).join('');

describe('IR light sensor Templates (#235)', () => {
  it('IR light detector: the LED is off in bright IR and on in the dark', () => {
    const photo = template('ir-dark-detector').components.find(
      (c) => c.definitionId === 'ir-phototransistor',
    )!.id;
    expect(ledCurrent('ir-dark-detector')).toBeLessThan(1e-4);
    expect(ledCurrent('ir-dark-detector', [photo, 'ir', 0.01])).toBeGreaterThan(5e-3);
  });

  it('black line detector: the LED lights over black, not over white', () => {
    const sensor = template('tcrt5000-line-detector').components.find(
      (c) => c.definitionId === 'tcrt5000',
    )!.id;
    expect(ledCurrent('tcrt5000-line-detector')).toBeLessThan(1e-4);
    expect(ledCurrent('tcrt5000-line-detector', [sensor, 'reflectance', 5])).toBeGreaterThan(5e-3);
  });

  it.each([
    ['uv-meter', 'UV light level: 561'],
    ['uv-meter-python', 'UV: 561 risk: MODERATE'],
  ])('%s prints the UV reading', (id, text) => {
    const run = runCircuit(template(id));
    run.until(1.5);
    expect(run.faults()).toEqual([]);
    expect(serial(run.run.takeMessages().messages)).toContain(text);
  });
});

describe('the line-follower Template in the Arena (#236)', () => {
  it('[unit] drives round its oval with the sensors over the tape', () => {
    const circuit = template('line-follower');
    const run = runCircuit(circuit, builtInDefinitions, { createWorld });
    const samples = run.until(6);
    expect(run.faults()).toEqual([]);
    const poses = samples.flatMap((s) => (s.robots ? Object.values(s.robots) : []));
    const start = poses[0]!.position;
    const last = poses.at(-1)!;
    // It went somewhere, round at least part of the bend …
    expect(Math.hypot(last.position.x - start.x, last.position.z - start.z)).toBeGreaterThan(0.5);
    expect(Math.abs(last.heading)).toBeGreaterThan(45);
    // … and its sensors never left the line by more than a couple of centimetres.
    const worst = Math.max(...poses.map((p) => lineGap(circuit.arena!, lineSensorPoint(p))));
    expect(worst).toBeLessThan(0.02);
  }, 120_000);
});
