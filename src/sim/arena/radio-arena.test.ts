import { beforeAll, describe, expect, it } from 'vitest';
import { DEFAULT_ARENA, hc05, microcontroller, robotChassis } from '../../model';
import { Run } from '../run';
import { partsNetlist, type Part } from '../testing/parts';
import { loadArenaPhysics } from './loader';
import type { ArenaWorldFactory } from './types';

/**
 * The Radio link in an Arena Run (#223, ADR-0084): the robot's board talks to
 * a board on the bench over HC-05 modules just as it does on the Bench, and
 * Reset starts the radio air afresh.
 */
let createWorld: ArenaWorldFactory;
beforeAll(async () => {
  createWorld = await loadArenaPhysics();
});

const SEND = `void setup() {
  Serial.begin(9600);
}
void loop() {
  Serial.print("go");
  delay(100);
}
`;

const nano = (id: string, program: string): Part => ({
  id,
  definition: microcontroller,
  pins: { GND: '0', GND2: '0', '5V': `${id}5v`, D1: `${id}tx`, D0: `${id}rx` },
  program,
});
const bt = (id: string, board: string, role: string): Part => ({
  id,
  definition: hc05,
  pins: { gnd: '0', vcc: `${board}5v`, rxd: `${board}tx`, txd: `${board}rx` },
  settings: { role, pairName: 'ROBOT' },
});

function arenaRun(): Run {
  const netlist = partsNetlist([
    {
      id: 'robot',
      definition: robotChassis,
      pins: {
        leftPlus: '0',
        leftMinus: '0',
        rightPlus: '0',
        rightMinus: '0',
        bumpLeftCom: '0',
        bumpLeftNo: '0',
        bumpRightCom: '0',
        bumpRightNo: '0',
      },
      settings: { mass: 600, motors: 'tt' },
    },
    nano('A', SEND),
    bt('H1', 'A', 'master'),
    nano('B', 'void setup() { Serial.begin(9600); } void loop() {}'),
    bt('H2', 'B', 'slave'),
  ]);
  return new Run(netlist, {
    arena: {
      spec: { arena: DEFAULT_ARENA, robots: [{ componentId: 'robot', mass: 600, motors: 'tt' }] },
      createWorld,
    },
  });
}

describe('Radio link in an Arena Run (#223)', () => {
  it('[unit] carries messages as on the Bench, and Reset starts the air afresh', () => {
    const run = arenaRun();
    run.advance(0.6, undefined, { exact: true });
    const radio = () => run.takeMessages().messages.filter((m) => m.type === 'radio');
    const first = radio();
    expect(first.length).toBeGreaterThan(0);
    expect(first.find((m) => m.type === 'radio' && !m.lost)).toMatchObject({
      link: 'bluetooth',
      from: 'H1',
      to: ['H2'],
    });

    run.reset();
    run.advance(0.3, undefined, { exact: true });
    const again = radio();
    expect(again.length).toBeGreaterThan(0);
    // Nothing from before Reset: the air started again at t = 0.
    expect(Math.max(...again.map((m) => m.time ?? 0))).toBeLessThan(0.31);
    run.dispose();
  });
});
