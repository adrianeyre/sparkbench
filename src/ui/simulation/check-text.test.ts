import { describe, expect, it } from 'vitest';

import { builtInDefinitions } from '../../model/definitions';
import { checkConnections, type ConnectionFaultKind } from '../../model/netlist/check';
import { breadboardAt, circuit, onBench, onBoard, pin, wire } from '../../model/testing/builders';
import { m } from '../../paraglide/messages.js';
import { componentName } from '../labels';
import { pinName } from '../pinText';
import { CHECK_MESSAGES, checkText } from './check-text';

const KINDS: readonly ConnectionFaultKind[] = [
  'unconnectedPin',
  'floatingNet',
  'shortedSource',
  'missingGround',
];

describe('pre-power check wording (#37)', () => {
  it('every check kind has a Paraglide title, explanation and fix: no message is hard-coded', () => {
    const paraglide = new Set(Object.values(m as Record<string, unknown>));
    for (const kind of KINDS) {
      const messages = CHECK_MESSAGES[kind];
      for (const fn of [messages.title, messages.explanation, messages.fix])
        expect(paraglide.has(fn), `${kind}`).toBe(true);
    }
  });

  it('words a short across a battery with its name and both Pins', () => {
    const c = circuit({
      boards: [breadboardAt()],
      components: [onBench('bat', 'battery')],
      wires: [wire('w', pin('bat', 'positive'), pin('bat', 'negative'))],
    });
    const [fault] = checkConnections(c, builtInDefinitions);
    const text = checkText(
      fault!,
      () => componentName('battery'),
      (_, p) => pinName('battery', p),
    );
    expect(text.severity).toBe(m['check.severity.blocking']());
    expect(text.title).toBe('Short circuit across Battery');
    expect(text.explanation).toContain('Positive (+)');
    expect(text.explanation).toContain('Negative (−)');
    expect(text.fix.length).toBeGreaterThan(10);
  });

  it('words an unconnected LED leg', () => {
    const c = circuit({
      boards: [breadboardAt()],
      components: [onBoard('led', 'led', { anode: 'a10', cathode: 'a11' })],
    });
    const fault = checkConnections(c, builtInDefinitions).find((f) => f.kind === 'unconnectedPin');
    const text = checkText(
      fault!,
      () => 'LED',
      (_, p) => pinName('led', p),
    );
    expect(text.title).toBe("LED: Anode (long leg) isn't connected");
  });
});
