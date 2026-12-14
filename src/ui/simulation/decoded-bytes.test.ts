import * as v from 'valibot';
import { describe, expect, it } from 'vitest';
import { microcontroller } from '../../model';
import { builtInDefinitions as definitions } from '../../model/definitions';
import { checkNeedsRun, checkReasons, evaluateCheck } from '../../model/checks/evaluate';
import { checkSchema } from '../../model/checks/schema';
import type { Check, RunOutputView } from '../../model/checks/types';
import { circuit, ledCircuit, onBench } from '../../model/testing/builders';
import { connectionPointKey, deriveNetlist } from '../../model/netlist/deriveNetlist';
import { partsNetlist, type Part } from '../../sim/testing/parts';
import { TransientSimulation } from '../../sim/transient';
import { RunOutputLog } from './run-output';

/**
 * The decoded-byte Step check (#249, ADR-0102): the logic analyser's
 * decoders run over the Run's bus messages as they reach the page, and a
 * Step can ask that a byte appeared, on a bus and on a Net.
 */

const output = (decoded: RunOutputView['decoded']): RunOutputView => ({
  serial: new Map(),
  screens: new Map(),
  requests: [],
  ...(decoded && { decoded }),
});

describe('the decodedByte Step check (#249)', () => {
  const sawA: Check = { type: 'decodedByte', reason: 'no-a', byte: 0x41 };
  const context = { circuit: circuit({}), definitions };

  it('passes once the byte was decoded, on the named bus if one is given', () => {
    expect(evaluateCheck(sawA, context)).toMatchObject({ pass: false, needsRun: true });
    expect(evaluateCheck(sawA, { ...context, output: output([]) }).pass).toBe(false);
    const decoded = [{ protocol: 'uart', value: 0x41, nets: ['n1'] }];
    expect(evaluateCheck(sawA, { ...context, output: output(decoded) }).pass).toBe(true);
    const onI2c: Check = { ...sawA, protocol: 'i2c' };
    expect(evaluateCheck(onI2c, { ...context, output: output(decoded) })).toMatchObject({
      pass: false,
      reason: 'no-a',
      predicate: 'decodedByte',
    });
  });

  it('with `on`, only a byte whose data was on that Pin’s Net counts', () => {
    const c = ledCircuit(220);
    const net = deriveNetlist(c, definitions).netOf.get(
      connectionPointKey({ type: 'pin', componentId: 'led', pinId: 'anode' }),
    )!;
    const check: Check = { ...sawA, on: { part: { kind: 'led' }, pin: 'anode' } };
    const elsewhere = output([{ protocol: 'uart', value: 0x41, nets: ['other'] }]);
    const there = output([{ protocol: 'uart', value: 0x41, nets: [net] }]);
    expect(evaluateCheck(check, { circuit: c, definitions, output: elsewhere }).pass).toBe(false);
    expect(evaluateCheck(check, { circuit: c, definitions, output: there }).pass).toBe(true);
  });

  it('is valid content: a byte 0–255, a known bus, and it needs a Run', () => {
    const check: Check = {
      type: 'decodedByte',
      reason: 'no-command',
      byte: 0x45,
      protocol: 'nec',
      on: { part: { kind: 'ir-receiver' }, pin: 'out' },
    };
    expect(v.safeParse(checkSchema, check).success).toBe(true);
    expect(v.safeParse(checkSchema, { ...check, byte: 256 }).success).toBe(false);
    expect(v.safeParse(checkSchema, { ...check, protocol: 'can' }).success).toBe(false);
    expect(checkNeedsRun(check)).toBe(true);
    expect(checkReasons(check)).toEqual(['no-command']);
  });
});

describe('decoded bytes from a real Run (#249)', () => {
  it('a board’s serial bytes are decoded on its TX Net, and the check passes', () => {
    const program = `void setup() {
  Serial.begin(9600);
  delay(100);
  Serial.print("OK");
}
void loop() {}
`;
    const parts: Part[] = [
      {
        id: 'B',
        definition: microcontroller,
        pins: { GND: '0', GND2: '0', '5V': 'B:5v', D1: 'tx' },
        program,
      },
    ];
    const sim = new TransientSimulation(partsNetlist(parts), { sampleInterval: 1e-3 });
    const log = new RunOutputLog();
    const check: Check = { type: 'decodedByte', reason: 'no-k', byte: 0x4b, protocol: 'uart' };
    const c = circuit({ components: [onBench('B', 'microcontroller')] });
    sim.advance(0.05);
    log.append(sim.takeMessages().messages);
    expect(evaluateCheck(check, { circuit: c, definitions, output: log }).pass).toBe(false);
    sim.advance(0.3);
    log.append(sim.takeMessages().messages);
    expect(log.decoded.map((d) => [d.protocol, d.value])).toEqual([
      ['uart', 0x4f],
      ['uart', 0x4b],
    ]);
    expect(log.decoded[0]!.nets).toEqual(['tx']);
    expect(evaluateCheck(check, { circuit: c, definitions, output: log }).pass).toBe(true);
    log.clear();
    expect(log.decoded).toEqual([]);
  });
});
