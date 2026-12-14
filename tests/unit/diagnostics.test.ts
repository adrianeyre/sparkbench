import { describe, expect, it } from 'vitest';
import type { Circuit } from '../../src/model';
import { builtInDefinitions as definitions } from '../../src/model/definitions';
import {
  breadboardAt,
  circuit,
  hole,
  ledCircuit,
  onBench,
  onBoard,
  pin,
  wire,
} from '../../src/model/testing/builders';
import {
  diagnose,
  type DiagnosisRule,
  type LastRun,
} from '../../src/learning/diagnostics/diagnose';
import { runCircuit } from '../../src/sim/testing/run-circuit';

const rules = (c: Circuit, lastRun: LastRun | null = null) =>
  diagnose(c, definitions, lastRun).map((d) => d.rule);

/** The Circuit with one Component changed. */
const edit = (c: Circuit, id: string, change: (x: Circuit['components'][number]) => object) => ({
  ...c,
  components: c.components.map((x) => (x.id === id ? { ...x, ...change(x) } : x)),
});

const seats = (pins: Record<string, string>) => ({
  type: 'board' as const,
  boardId: 'bb',
  pins: Object.fromEntries(Object.entries(pins).map(([p, h]) => [p, { type: 'hole', holeId: h }])),
});

/** Battery, toggle switch, resistor and LED in a loop; `on` sets the switch. */
function switched(on: boolean): Circuit {
  return circuit({
    boards: [breadboardAt()],
    components: [
      onBench('bat', 'battery', { voltage: 9 }),
      onBoard('sw', 'toggle-switch', { '1': 'a3', '2': 'a5' }, { on }),
      onBoard('r1', 'resistor', { '1': 'b5', '2': 'b10' }, { resistance: 470 }),
      onBoard('led', 'led', { anode: 'c10', cathode: 'c11' }),
    ],
    wires: [
      wire('w1', pin('bat', 'positive'), hole('tp1')),
      wire('w2', pin('bat', 'negative'), hole('tn1')),
      wire('w3', hole('tp2'), hole('b3')),
      wire('w4', hole('d11'), hole('tn2')),
    ],
  });
}

const working = ledCircuit(470);

describe("'Why isn't it working?' diagnostics (#86)", () => {
  it('a working Circuit has no problems', () => {
    expect(rules(working)).toEqual([]);
    expect(rules(switched(true))).toEqual([]);
    const run = runCircuit(working);
    run.until(0.01);
    expect(rules(working, { sample: run.samples.at(-1)!, faults: run.faults() })).toEqual([]);
  });

  const cases: { rule: DiagnosisRule; fires: () => Circuit; quiet: () => Circuit }[] = [
    {
      rule: 'reversedPolarity',
      fires: () =>
        edit(working, 'led', () => ({ placement: seats({ anode: 'b11', cathode: 'b10' }) })),
      quiet: () => working,
    },
    {
      rule: 'unconnectedPin',
      fires: () => ({ ...working, wires: working.wires.slice(0, -1) }),
      quiet: () => working,
    },
    {
      rule: 'ledWithoutResistor',
      fires: () => ledCircuit(null),
      quiet: () => working,
    },
    {
      rule: 'missingGround',
      fires: () =>
        circuit({
          boards: [breadboardAt()],
          components: [onBoard('r1', 'resistor', { '1': 'a5', '2': 'a10' })],
          wires: [wire('w1', hole('b5'), hole('b10'))],
        }),
      quiet: () => working,
    },
    {
      rule: 'sameStrip',
      fires: () =>
        edit(working, 'led', () => ({ placement: seats({ anode: 'b10', cathode: 'd10' }) })),
      quiet: () => working,
    },
    {
      rule: 'openSwitch',
      fires: () => switched(false),
      quiet: () => switched(true),
    },
  ];

  for (const { rule, fires, quiet } of cases) {
    it(`${rule}: fires on its test Circuit and not on a working one`, () => {
      expect(rules(fires())).toContain(rule);
      expect(rules(quiet())).not.toContain(rule);
    });
  }

  it('names the Components and Pins to highlight', () => {
    const [d] = diagnose(
      edit(working, 'led', () => ({ placement: seats({ anode: 'b10', cathode: 'd10' }) })),
      definitions,
    );
    expect(d).toMatchObject({
      rule: 'sameStrip',
      components: ['led'],
      pins: [
        { componentId: 'led', pinId: 'anode' },
        { componentId: 'led', pinId: 'cathode' },
      ],
    });
  });

  it('spots a reversed LED from the last Run even when the supply is not next to it', () => {
    // The LED faces backwards between the resistor and the − rail.
    const reversed = edit(working, 'led', () => ({
      placement: seats({ anode: 'b11', cathode: 'b10' }),
    }));
    const run = runCircuit(reversed);
    run.until(0.01);
    const found = diagnose(reversed, definitions, {
      sample: run.samples.at(-1)!,
      faults: run.faults(),
    });
    expect(found.map((d) => d.rule)).toContain('reversedPolarity');
  });

  it('a burnt-out LED in the last Run is explained as missing its resistor', () => {
    const bare = ledCircuit(null);
    const run = runCircuit(bare);
    run.until(0.05);
    expect(run.damaged().has('led')).toBe(true);
    expect(rules(bare, { sample: run.samples.at(-1)!, faults: run.faults() })[0]).toBe(
      'ledWithoutResistor',
    );
  });

  it('does not flag a Zener diode for being reverse-biased', () => {
    const zener = circuit({
      boards: [breadboardAt()],
      components: [
        onBench('bat', 'battery', { voltage: 9 }),
        onBoard('r1', 'resistor', { '1': 'a5', '2': 'a10' }, { resistance: 1000 }),
        onBoard('z', 'zener-diode', { cathode: 'b10', anode: 'b16' }),
      ],
      wires: [
        wire('w1', pin('bat', 'positive'), hole('tp1')),
        wire('w2', pin('bat', 'negative'), hole('tn1')),
        wire('w3', hole('tp2'), hole('c5')),
        wire('w4', hole('c16'), hole('tn2')),
      ],
    });
    expect(rules(zener)).not.toContain('reversedPolarity');
  });
});

describe('a Robot chassis on a lead (#206)', () => {
  /** A Robot chassis's left motor driven straight from a supply on the Bench. */
  const robotOn = (supply: string) =>
    circuit({
      boards: [breadboardAt()],
      components: [onBench('power', supply), onBench('robot', 'robot-chassis')],
      wires: [
        wire('w1', pin('power', 'positive'), hole('tp1')),
        wire('w2', pin('power', 'negative'), hole('tn1')),
        wire('w3', hole('tp2'), pin('robot', 'leftPlus')),
        wire('w4', hole('tn2'), pin('robot', 'leftMinus')),
      ],
    });

  it.each(['dc-supply', 'usb-supply'])('powered from a %s: the robot needs a battery', (id) => {
    const found = diagnose(robotOn(id), definitions).filter((d) => d.rule === 'robotNeedsBattery');
    expect(found).toHaveLength(1);
    expect(found[0]!.components).toEqual(['robot', 'power']);
  });

  it.each(['battery-pack-4aa', 'aa-battery', 'lipo-battery'])(
    'powered from a %s: no such Diagnosis',
    (id) => {
      expect(rules(robotOn(id))).not.toContain('robotNeedsBattery');
    },
  );
});

describe('household wiring Diagnoses (#195, #196)', () => {
  const ref = (end: string) => {
    const [c, p] = end.split('.') as [string, string];
    return pin(c, p);
  };
  const mainsCircuit = (
    parts: [string, string, Record<string, string | number>?][],
    links: [string, string][],
  ): Circuit =>
    circuit({
      components: parts.map(([id, def, settings]) => onBench(id, def, settings ?? {})),
      wires: links.map(([a, b], i) => wire(`w${i}`, ref(a), ref(b))),
    });

  const lamp = (switchSide: 'live' | 'neutral') =>
    mainsCircuit(
      [
        ['mains', 'mains-supply'],
        ['sw', 'one-way-switch'],
        ['lamp', 'lamp-holder'],
      ],
      switchSide === 'live'
        ? [
            ['mains.L', 'sw.COM'],
            ['sw.L1', 'lamp.L'],
            ['lamp.N', 'mains.N'],
          ]
        : [
            ['mains.L', 'lamp.L'],
            ['lamp.N', 'sw.L1'],
            ['sw.COM', 'mains.N'],
          ],
    );

  it('raises the Diagnosis for a switch in the neutral, and not for one in the live', () => {
    expect(rules(lamp('neutral'))).toContain('switchedNeutral' satisfies DiagnosisRule);
    const d = diagnose(lamp('neutral'), definitions).find((x) => x.rule === 'switchedNeutral');
    expect(d?.components).toEqual(['sw']);
    expect(rules(lamp('live'))).not.toContain('switchedNeutral');
  });

  it('raises it for a fuse (an MCB) in the neutral too', () => {
    const c = mainsCircuit(
      [
        ['mains', 'mains-supply'],
        ['cb', 'mcb'],
        ['heater', 'appliance'],
      ],
      [
        ['mains.L', 'heater.L'],
        ['heater.N', 'cb.out'],
        ['cb.in', 'mains.N'],
        ['heater.E', 'mains.E'],
      ],
    );
    expect(rules(c)).toContain('switchedNeutral');
  });

  /** A kettle on a plug in a socket, with the plug's live and neutral swapped or not. */
  const plugged = (swapped: boolean) =>
    mainsCircuit(
      [
        ['mains', 'mains-supply'],
        ['socket', 'socket'],
        ['plug', 'plug'],
        ['kettle', 'appliance'],
      ],
      [
        ['mains.L', 'socket.L'],
        ['mains.N', 'socket.N'],
        ['mains.E', 'socket.E'],
        ['socket.outL', 'plug.pinL'],
        ['socket.outN', 'plug.pinN'],
        ['socket.outE', 'plug.pinE'],
        ['plug.L', swapped ? 'kettle.N' : 'kettle.L'],
        ['plug.N', swapped ? 'kettle.L' : 'kettle.N'],
        ['plug.E', 'kettle.E'],
      ],
    );

  it('shows a plug wired with live and neutral swapped', () => {
    const d = diagnose(plugged(true), definitions).find((x) => x.rule === 'swappedLiveNeutral');
    expect(d?.components).toEqual(['kettle']);
    expect(d?.wires.length).toBeGreaterThan(0);
    expect(rules(plugged(false))).not.toContain('swappedLiveNeutral');
  });
});

describe('an analog sensor on a board with no analog inputs (#227)', () => {
  /** An LDR from the supply to a board's Pin, perhaps with a capacitor to ground. */
  const ldrOn = (boardId: string, gpio: string, capacitor: boolean): Circuit =>
    circuit({
      boards: [breadboardAt()],
      components: [
        onBench('board', boardId),
        onBoard('ldr', 'ldr', { '1': 'a10', '2': 'a12' }),
        ...(capacitor ? [onBoard('cap', 'capacitor', { positive: 'b12', negative: 'b14' })] : []),
      ],
      wires: [
        wire('w1', pin('board', gpio), hole('c12')),
        wire('w2', pin('board', boardId === 'pi-board' ? '3V3' : '5V'), hole('c10')),
        wire('w3', pin('board', 'GND'), hole('c14')),
      ],
    });

  it('an LDR straight to a Pi GPIO Pin is a Diagnosis naming both, pointing to an ADC', () => {
    const found = diagnose(ldrOn('pi-board', 'GPIO17', false), definitions).find(
      (d) => d.rule === 'noAnalogInputs',
    );
    expect(found?.components).toEqual(['board', 'ldr']);
    expect(found?.pins).toContainEqual({ type: 'pin', componentId: 'board', pinId: 'GPIO17' });
    expect(found?.wires).toContain('w1');
  });

  it('not with a capacitor on the Pin (gpiozero LightSensor), nor on a board with an ADC', () => {
    expect(rules(ldrOn('pi-board', 'GPIO17', true))).not.toContain('noAnalogInputs');
    expect(rules(ldrOn('microcontroller', 'A0', false))).not.toContain('noAnalogInputs');
  });
});
