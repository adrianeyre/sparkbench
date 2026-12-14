import { describe, expect, it } from 'vitest';

import { buildElectricalNetlist, builtInDefinitions, type Component, type Wire } from '../../model';
import { circuit, ledCircuit, onBench, pin, wire } from '../../model/testing/builders';
import { Run } from '../../sim/run';
import { faultText } from './fault-text';
import { formatScale, formatSi } from './format';

const ledFaultText = (supply: number) => {
  const run = new Run(buildElectricalNetlist(ledCircuit(null, supply), builtInDefinitions));
  run.advance(0.001);
  return faultText(
    run.faults.find((f) => f.components.includes('led'))!,
    () => 'LED',
  );
};

describe('fault wording', () => {
  it('explains an LED over-current with live numbers and a resistor computed from the supply voltage', () => {
    const nine = ledFaultText(9);
    expect(nine.severity).toBe('Damaged');
    expect(nine.title).toBe('LED has been damaged');
    expect(nine.explanation).toMatch(
      /^About [\d.]+ A is flowing through this LED; LEDs are designed for about 20 mA\.$/,
    );
    expect(nine.fix).toBe('Add a resistor of at least 390 Ω in series with the LED.');

    expect(ledFaultText(5).fix).toBe('Add a resistor of at least 180 Ω in series with the LED.');
    expect(ledFaultText(12).fix).toBe('Add a resistor of at least 560 Ω in series with the LED.');
  });

  it('words every kind of Fault', () => {
    const name = () => 'Battery';
    const base = { id: 'x', components: ['bat'], time: 0 } as const;
    expect(
      faultText({ ...base, kind: 'shortCircuit', severity: 'error', values: { current: 9 } }, name)
        .explanation,
    ).toBe('About 9 A is flowing out of Battery with almost nothing to slow it down.');
    expect(
      faultText(
        {
          ...base,
          kind: 'overVoltage',
          severity: 'damage',
          values: { voltage: 8.2, rating: 1, reverse: true },
        },
        name,
      ).explanation,
    ).toMatch(/wrong way round: about 8.2 V across it backwards/);
    expect(
      faultText(
        {
          ...base,
          kind: 'overPower',
          severity: 'warning',
          definitionId: 'resistor',
          values: { power: 0.45, rating: 0.5, suggestedResistance: 180 },
        },
        name,
      ),
    ).toMatchObject({
      severity: 'Warning',
      title: 'Battery is getting hot',
      fix: 'Use a resistor of at least 180 Ω.',
    });
    expect(
      faultText({ ...base, kind: 'singular', severity: 'error', values: {} }, name).title,
    ).toBe("Part of the circuit isn't connected");
    expect(
      faultText({ ...base, kind: 'couldNotSolve', severity: 'error', values: {} }, name)
        .explanation,
    ).toMatch(/^Battery pushed/);
  });

  it('formats values with SI prefixes', () => {
    expect(formatSi(0.12, 'A')).toBe('120 mA');
    expect(formatSi(4700, 'Ω')).toBe('4.7 kΩ');
    expect(formatSi(390, 'Ω')).toBe('390 Ω');
    expect(formatSi(2.3349, 'A')).toBe('2.3 A');
    expect(formatScale(0.4123)).toBe('0.4');
    expect(formatScale(0.0123)).toBe('0.012');
  });
});

describe('fault wording for semiconductors and displays (#65, #66, #69, #77)', () => {
  const W = (n: string, a: string, b: string) => {
    const [x, xp] = a.split('.') as [string, string];
    const [y, yp] = b.split('.') as [string, string];
    return wire(n, pin(x, xp), pin(y, yp));
  };
  const runFaults = (components: Component[], wires: Wire[]) => {
    const run = new Run(buildElectricalNetlist(circuit({ components, wires }), builtInDefinitions));
    run.advance(0.002);
    return run.faults;
  };

  it('explains a diode over-current in plain English', () => {
    const [fault] = runFaults(
      [onBench('bat', 'battery'), onBench('d', 'diode')],
      [W('1', 'bat.positive', 'd.anode'), W('2', 'd.cathode', 'bat.negative')],
    ).filter((f) => f.components.includes('d'));
    const text = faultText(fault!, () => 'Diode');
    expect(text.title).toBe('Diode has been damaged');
    expect(text.explanation).toMatch(
      /^About [\d.]+ A is flowing through Diode; it is rated for 300 mA\.$/,
    );
    expect(text.fix).toBe('Add resistance in series to reduce the current.');
  });

  it('explains transistor over-power with a transistor-specific fix', () => {
    const [fault] = runFaults(
      [
        onBench('bat', 'battery'),
        onBench('rb', 'resistor', { resistance: 4700 }),
        onBench('q', 'npn-transistor'),
      ],
      [
        W('1', 'bat.positive', 'rb.1'),
        W('2', 'bat.positive', 'q.collector'),
        W('3', 'rb.2', 'q.base'),
        W('4', 'q.emitter', 'bat.negative'),
      ],
    ).filter((f) => f.components.includes('q'));
    const text = faultText(fault!, () => 'NPN transistor');
    expect(text.explanation).toMatch(
      /^NPN transistor is turning about [\d.]+ W into heat; it is rated for 630 mW\.$/,
    );
    expect(text.fix).toMatch(/resistor in series with the load/);
  });

  it('names the segment or channel that burnt out and suggests its resistor', () => {
    const faults = runFaults(
      [onBench('bat', 'battery'), onBench('rgb', 'rgb-led-cc')],
      [W('1', 'bat.positive', 'rgb.green'), W('2', 'rgb.common', 'bat.negative')],
    );
    expect(faults).toHaveLength(1);
    const text = faultText(faults[0]!, () => 'RGB LED');
    expect(text.title).toBe('RGB LED, green channel has been damaged');
    expect(text.explanation).toMatch(
      /through the green channel; each LED in it is designed for about 20 mA/,
    );
    expect(text.fix).toMatch(
      /^Add a resistor of at least \d+ Ω in series with the green channel\.$/,
    );

    const [segment] = runFaults(
      [onBench('bat', 'battery'), onBench('disp', 'seven-segment-cc')],
      [W('1', 'bat.positive', 'disp.a'), W('2', 'disp.com1', 'bat.negative')],
    );
    expect(faultText(segment!, () => 'Display').title).toBe('Display, Segment a has been damaged');
  });
});

describe('over-voltage on a board Pin (#164)', () => {
  it('names the Pin, says the Logic voltage and suggests a level shifter or divider', () => {
    const words = faultText(
      {
        id: 'overVoltage:b:pD2',
        kind: 'overVoltage',
        severity: 'damage',
        components: ['b'],
        definitionId: 'microcontroller',
        channel: 'pD2',
        time: 0,
        values: { voltage: 5, rating: 3.6, pin: 'D2', logicVoltage: 3.3 },
      },
      () => 'Board',
    );
    expect(words.title).toBe('Board, pin D2 has been damaged');
    expect(words.explanation).toContain('work at 3.3 V');
    expect(words.fix).toMatch(/level shifter, or a voltage divider/);
  });
});

describe('household wiring Fault wording (#195, #196)', () => {
  it('an overloaded extension lead names the lead and its rating in plain words', () => {
    const t = faultText(
      {
        id: 'x',
        kind: 'overCurrent',
        severity: 'damage',
        components: ['lead'],
        definitionId: 'extension-lead',
        values: { current: 26, rating: 13 },
      } as never,
      () => 'Extension lead',
    );
    expect(t.title).toBe('Extension lead overloaded');
    expect(t.explanation).toContain('more than its 13');
    expect(t.explanation).toContain('A rating');
    expect(t.fix).toContain('Unplug some appliances');
  });
});
