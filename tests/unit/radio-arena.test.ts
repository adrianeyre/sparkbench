import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { arenaOf, ROBOT_CHASSIS } from '../../src/model';
import type { Circuit } from '../../src/model';
import { builtInDefinitions } from '../../src/model/definitions';
import { buildElectricalNetlist } from '../../src/model/netlist/electrical';
import { deserialise } from '../../src/model/persistence/serialise';
import { loadArenaPhysics } from '../../src/sim/arena/loader';
import type { ArenaWorldFactory } from '../../src/sim/arena/types';
import type { DigitalMessage } from '../../src/sim/digital';
import { Run } from '../../src/sim/run';

/**
 * The Radio link (#223, ADR-0084) in an Arena Run: the nRF24L01 Template's
 * two boards still talk over the air while a Robot chassis drives in the
 * Arena, pumped every 4 ms as the page's frames pump the worker.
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

describe('Radio link in an Arena Run (#223)', () => {
  it('[unit] the nRF24L01 Template delivers its messages with a Robot chassis on the Bench', () => {
    const radio = template('nrf24-radio-link');
    const robot = template('robot-chassis').components.find(
      (c) => c.definitionId === 'robot-chassis',
    )!;
    const circuit: Circuit = { ...radio, components: [...radio.components, robot] };
    const mass = Number(robot.settings?.mass ?? ROBOT_CHASSIS.mass.default);
    const run = new Run(buildElectricalNetlist(circuit, builtInDefinitions), {
      arena: {
        spec: { arena: arenaOf(circuit), robots: [{ componentId: robot.id, mass }] },
        createWorld,
      },
      now: () => 0,
    });
    const messages: DigitalMessage[] = [];
    for (let frame = 1; frame <= 250 && run.ok; frame += 1) {
      run.advance(frame * 0.004, undefined, { exact: true });
      messages.push(...run.takeMessages().messages);
    }
    expect(run.faults).toEqual([]);
    const sent = messages.filter(
      (m): m is Extract<DigitalMessage, { type: 'radio' }> => m.type === 'radio',
    );
    expect(sent.length).toBeGreaterThan(2);
    expect(sent.every((m) => m.lost === undefined && m.to.includes('radio-b'))).toBe(true);
    run.dispose();
  }, 300_000);
});
