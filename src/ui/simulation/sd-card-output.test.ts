import { describe, expect, it } from 'vitest';
import { microcontroller, microsdModule } from '../../model';
import { builtInDefinitions as definitions } from '../../model/definitions';
import { evaluateCheck } from '../../model/checks/evaluate';
import type { Check } from '../../model/checks/types';
import { circuit, onBench } from '../../model/testing/builders';
import { partsNetlist, type Part } from '../../sim/testing/parts';
import { TransientSimulation } from '../../sim/transient';
import { RunOutputLog } from './run-output';

/**
 * The SD card's files on the page (#248): `sdCard` messages go into the
 * page's `RunOutputLog` for the panel, and the `sdCardHolds` check reads
 * them, as a Mission does.
 */

const PROGRAM = `#include <SPI.h>
#include <SD.h>
void setup() {
  SD.begin(4);
  for (int i = 0; i < 3; i++) {
    File f = SD.open("Logs.CSV", FILE_WRITE);
    f.print("t,");
    f.println(i);
    f.close();
    delay(400);
  }
}
void loop() {}
`;

const parts: Part[] = [
  {
    id: 'B',
    definition: microcontroller,
    pins: { GND: '0', '5V': '5v', D13: 'sck', D11: 'mosi', D12: 'miso', D4: 'cs' },
    program: PROGRAM,
  },
  {
    id: 'SD1',
    definition: microsdModule,
    pins: { gnd: '0', vcc: '5v', sck: 'sck', mosi: 'mosi', miso: 'miso', cs: 'cs' },
  },
];

function steps(check: Check, times: readonly number[]) {
  const sim = new TransientSimulation(partsNetlist(parts), { sampleInterval: 1e-3 });
  const log = new RunOutputLog();
  const c = circuit({ components: parts.map((p) => onBench(p.id, p.definition.id)) });
  return {
    log,
    passes: times.map((t) => {
      sim.advance(t);
      log.append(sim.takeMessages().messages);
      return evaluateCheck(check, { circuit: c, definitions, output: log }).pass;
    }),
  };
}

describe('the SD card on the page (#248)', () => {
  it('the log keeps each card’s latest files', () => {
    const { log } = steps({ type: 'sdCardHolds', reason: 'x', path: 'logs.csv' }, [1.5]);
    const card = log.sdCards.get('SD1');
    expect(card?.inserted).toBe(true);
    expect(card?.files).toEqual([{ path: 'Logs.CSV', data: 't,0\r\nt,1\r\nt,2\r\n' }]);
    log.clear();
    expect(log.sdCards.size).toBe(0);
  });

  it('sdCardHolds passes once the file has enough lines, matching the path without case', () => {
    const check: Check = {
      type: 'sdCardHolds',
      reason: 'short',
      path: '/logs.csv',
      lines: 3,
      part: { kind: 'microsd-module' },
    };
    expect(steps(check, [0.1, 0.5, 1.2]).passes).toEqual([false, false, true]);
    const text: Check = { type: 'sdCardHolds', reason: 'short', path: 'logs.csv', text: 't,1' };
    expect(steps(text, [0.1, 0.6]).passes).toEqual([false, true]);
    const other: Check = { type: 'sdCardHolds', reason: 'short', path: 'other.csv' };
    expect(steps(other, [1.2]).passes).toEqual([false]);
  });

  it('before a Run it asks for one', () => {
    const result = evaluateCheck(
      { type: 'sdCardHolds', reason: 'short', path: 'log.csv' },
      { circuit: circuit({}), definitions },
    );
    expect(result).toMatchObject({ pass: false, needsRun: true });
  });
});
