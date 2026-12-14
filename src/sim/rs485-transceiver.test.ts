import { describe, expect, it } from 'vitest';
import { unoBoard, type ComponentDefinition } from '../model';
import type { DigitalMessage } from './digital';
import { R } from './testing/elements';
import { partsNetlist, type Part } from './testing/parts';
import { Run } from './run';

/**
 * The generic RS-485 transceiver block (#270) between two boards: a board
 * sends with its serial port and a DE Pin, as with a MAX485 module.
 */

/** A minimal MAX485-style module for tests: the block, a supply draw, no 3D model. */
const transceiver = {
  id: 'test-rs485',
  nameKey: 'component.test.name',
  descriptionKey: 'component.test.description',
  category: 'ic',
  group: 'ics',
  geometry: { kind: 'chip', params: {} },
  pins: ['vcc', 'gnd', 'di', 'de', 're', 'ro', 'a', 'b'].map((id, i) => ({
    id,
    name: id.toUpperCase(),
    nameKey: 'pin.supply',
    offset: { x: i, z: 0 },
  })),
  settings: {},
  electrical: [
    { id: 'draw', kind: 'resistor', terminals: ['vcc', 'gnd'], resistance: 10_000 },
    {
      id: 'chip',
      kind: 'digitalBlock',
      logic: 'rs485Transceiver',
      inputs: {
        di: { terminal: 'di' },
        de: { terminal: 'de' },
        re: { terminal: 're' },
        ro: { terminal: 'ro' },
        a: { terminal: 'a' },
        b: { terminal: 'b' },
      },
      outputs: { ro: { terminal: 'ro' } },
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 1e-7,
      outputResistance: 50,
    },
  ],
  referencePin: 'gnd',
} as unknown as ComponentDefinition;

const sketch = (setup: string, loop = '') =>
  `void setup() {\n${setup}\n}\nvoid loop() {\n${loop}\n}\n`;

/** Sends '1' then '0' every 300 ms, raising DE (D2) around each. */
const sender = (flush: boolean) =>
  sketch(
    'Serial.begin(9600);\npinMode(2, OUTPUT);\ndigitalWrite(2, LOW);\ndelay(20);',
    ['1', '0']
      .map(
        (c) =>
          `digitalWrite(2, HIGH);\nSerial.print("${c}");\n${flush ? 'Serial.flush();\n' : ''}digitalWrite(2, LOW);\ndelay(300);`,
      )
      .join('\n'),
  );
const LISTENER = sketch(
  'Serial.begin(9600);\npinMode(LED_BUILTIN, OUTPUT);',
  "if (Serial.available() > 0) {\n  int c = Serial.read();\n  if (c == '1') digitalWrite(LED_BUILTIN, HIGH);\n  if (c == '0') digitalWrite(LED_BUILTIN, LOW);\n}",
);

const ground = { GND: '0', GND_2: '0', GND_3: '0' };

function bench(options: { flush?: boolean; swapped?: boolean; terminated?: boolean } = {}) {
  const parts: Part[] = [
    {
      id: 'tx',
      definition: unoBoard,
      pins: { ...ground, D1: 'di1', D2: 'de1', '5V': 'vcc1' },
      program: sender(options.flush ?? true),
    },
    {
      id: 't1',
      definition: transceiver,
      pins: { vcc: 'vcc1', gnd: '0', di: 'di1', de: 'de1', re: 'de1', ro: 'ro1', a: 'A', b: 'B' },
    },
    {
      id: 't2',
      definition: transceiver,
      pins: {
        vcc: 'vcc2',
        gnd: '0',
        di: 'di2',
        de: '0',
        re: '0',
        ro: 'ro2',
        a: options.swapped ? 'B' : 'A',
        b: options.swapped ? 'A' : 'B',
      },
    },
    {
      id: 'rx',
      definition: unoBoard,
      pins: { ...ground, D0: 'ro2', '5V': 'vcc2' },
      program: LISTENER,
    },
  ];
  const extra = options.terminated === false ? [] : [R('term', 'A', 'B', 120)];
  return new Run(partsNetlist(parts, extra), { sampleInterval: 0.01 });
}

/** Each Run's latest sample's digital reports. */
const reports = new WeakMap<Run, Readonly<Record<string, Readonly<Record<string, unknown>>>>>();
const lit = (run: Run, t: number) => {
  const { samples } = run.advance(t);
  const digital = samples.at(-1)?.digital;
  if (digital) reports.set(run, digital);
  return Math.abs(run.values().elements['rx/ledL']?.current ?? 0) > 1e-3;
};
const report = (run: Run, id: string) => reports.get(run)?.[id] ?? {};
const frames = (run: Run) =>
  run
    .takeMessages()
    .messages.flatMap((m: DigitalMessage) => (m.type === 'busFrame' ? [m.frame] : []));

describe('RS-485 transceivers between two boards (#270)', () => {
  it("one board's serial port, through two transceivers and the A/B pair, lights the other's LED", () => {
    const run = bench();
    expect(lit(run, 0.15)).toBe(true);
    expect(lit(run, 0.45)).toBe(false);
    expect(lit(run, 0.75)).toBe(true);
    expect(run.faults).toEqual([]);
    expect(report(run, 't1')).not.toHaveProperty('rs485DriverOff');
    const sent = frames(run);
    expect(sent.length).toBeGreaterThan(0);
    expect(sent[0]).toMatchObject({ bus: 'rs485', component: 't1', lost: null, receivers: 1 });
  });

  it('dropping DE before the bytes are out (no Serial.flush) loses them', () => {
    const run = bench({ flush: false });
    expect(lit(run, 0.2)).toBe(false);
    expect(report(run, 't1').rs485DriverOff).toBe(true);
  });

  it('A and B swapped at one end: nothing arrives, and both transceivers report it', () => {
    const run = bench({ swapped: true });
    expect(lit(run, 0.2)).toBe(false);
    expect(report(run, 't1').rs485Swapped).toBe(true);
    expect(report(run, 't2').rs485Swapped).toBe(true);
  });

  it('with no terminator it still works on the bench, flagged for a Diagnosis', () => {
    const run = bench({ terminated: false });
    expect(lit(run, 0.15)).toBe(true);
    expect(report(run, 't1').rs485NoTermination).toBe(true);
  });
});
