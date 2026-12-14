import { describe, expect, it } from 'vitest';
import { fakeHub, testRs485Node } from './testing/field-bus';

/** RS-485 on the bus hub (#270, ADR-0100): a differential pair, half duplex. */
describe('RS-485 bus (#270)', () => {
  function bench(terminated = true) {
    const { env, hub } = fakeHub();
    if (terminated) env.resistors.set('A|B', 120);
    const a = testRs485Node('a');
    const b = testRs485Node('b');
    const c = testRs485Node('c');
    for (const n of [a, b, c]) hub.rs485.add(n);
    return { env, hub, a, b, c };
  }

  it('a message reaches every transceiver on the pair whose receiver is enabled', () => {
    const { hub, a, b, c } = bench();
    a.de = true;
    a.re = true; // DE and /RE tied: the sender doesn't hear itself.
    expect(hub.rs485.send(a, [0x48, 0x69], 9600, 0.1)).toBe(2);
    expect(b.heard).toEqual([{ bytes: [0x48, 0x69], time: 0.1, baud: 9600 }]);
    expect(c.heard).toHaveLength(1);
    expect(a.heard).toEqual([]);
    expect(hub.rs485.report('a')).toEqual({});
  });

  it('a sender with /RE LOW hears its own message (echo), as the real chip does', () => {
    const { hub, a } = bench();
    a.de = true;
    hub.rs485.send(a, [1], 9600, 0);
    expect(a.heard).toHaveLength(1);
  });

  it('a receiver with /RE HIGH hears nothing', () => {
    const { hub, a, b } = bench();
    a.de = true;
    b.re = true;
    hub.rs485.send(a, [1], 9600, 0);
    expect(b.heard).toEqual([]);
  });

  it('is lost when the sender never raised DE (driverOff)', () => {
    const { hub, a, b } = bench();
    expect(hub.rs485.send(a, [1], 9600, 0)).toBe(0);
    expect(b.heard).toEqual([]);
    expect(hub.rs485.report('a')).toEqual({ rs485DriverOff: true });
    expect(hub.takeFrames().at(-1)).toMatchObject({ bus: 'rs485', lost: 'driverOff' });
  });

  it('two drivers enabled at once collide: half duplex', () => {
    const { hub, a, b, c } = bench();
    a.de = true;
    b.de = true;
    expect(hub.rs485.send(a, [1], 9600, 0)).toBe(0);
    expect(c.heard).toEqual([]);
    expect(hub.rs485.report('a').rs485Collision).toBe(true);
    expect(hub.rs485.report('b').rs485Collision).toBe(true);
  });

  it('a transceiver with A and B swapped reads nothing, and both ends are told', () => {
    const { env, hub } = fakeHub();
    env.resistors.set('A|B', 120);
    const a = testRs485Node('a');
    const b = testRs485Node('b', { a: 'B', b: 'A' });
    hub.rs485.add(a);
    hub.rs485.add(b);
    a.de = true;
    a.re = true;
    expect(hub.rs485.send(a, [1], 9600, 0)).toBe(0);
    expect(b.heard).toEqual([]);
    expect(hub.rs485.report('a').rs485Swapped).toBe(true);
    expect(hub.rs485.report('b').rs485Swapped).toBe(true);
    expect(hub.takeFrames().at(-1)!.lost).toBe('swapped');
  });

  it('works without a terminator on a short bench, but is flagged', () => {
    const { hub, a, b } = bench(false);
    a.de = true;
    expect(hub.rs485.send(a, [1], 9600, 0)).toBe(2);
    expect(b.heard).toHaveLength(1);
    expect(hub.rs485.report('a').rs485NoTermination).toBe(true);
  });

  it('two 120 Ω terminators (60 Ω) count as terminated', () => {
    const { env, hub, a } = bench(false);
    env.resistors.set('A|B', 60);
    a.de = true;
    hub.rs485.send(a, [1], 9600, 0);
    expect(hub.rs485.report('a').rs485NoTermination).toBeUndefined();
  });

  it('needs a common ground', () => {
    const { env, hub } = fakeHub();
    env.resistors.set('A|B', 120);
    const a = testRs485Node('a');
    const b = testRs485Node('b', { gnd: 'other' });
    hub.rs485.add(a);
    hub.rs485.add(b);
    a.de = true;
    a.re = true;
    expect(hub.rs485.send(a, [1], 9600, 0)).toBe(0);
    expect(hub.rs485.report('b').rs485NoGround).toBe(true);
  });

  it('an unpowered transceiver hears nothing', () => {
    const { env, hub, a, b } = bench();
    env.unpowered.add('b');
    a.de = true;
    hub.rs485.send(a, [1], 9600, 0);
    expect(b.heard).toEqual([]);
  });

  it('traces each message for the oscilloscope and lists it for the Network monitor', () => {
    const { hub, a } = bench();
    a.de = true;
    a.re = true;
    hub.rs485.send(a, [0x41], 19200, 0.5);
    const [trace] = hub.takeTraces();
    expect(trace).toMatchObject({
      kind: 'rs485',
      time: 0.5,
      bytes: [0x41],
      nets: { a: 'A', b: 'B' },
    });
    expect(trace!.bitTime).toBeCloseTo(1 / 19200);
    expect(hub.takeFrames()).toEqual([
      { bus: 'rs485', time: 0.5, component: 'a', bytes: [0x41], receivers: 2, lost: null },
    ]);
  });
});
