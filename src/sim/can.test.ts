import { describe, expect, it } from 'vitest';
import {
  CAN_ERROR_PASSIVE,
  canCrc15,
  canFrame,
  canFrameBits,
  canFrameTime,
  type CanController,
} from './can';
import { fakeHub, testCanNode } from './testing/field-bus';

const RATE = 500_000;

function bench(nodes: string[] = ['a', 'b'], terminated = true) {
  const { env, hub } = fakeHub();
  if (terminated) env.resistors.set('H|L', 60);
  const ctl = nodes.map((n) => testCanNode(hub, n));
  for (const c of ctl) c.begin(RATE, 0);
  return { env, hub, ctl };
}

describe('CAN frames on the wire (#270)', () => {
  it('a standard data frame has the real field layout and bit count', () => {
    const { bits, fields } = canFrameBits(canFrame(0x123, [0x11, 0x22]));
    const kinds = fields.map((f) => f.kind);
    expect(kinds).toEqual([
      'sof',
      'id',
      'rtr',
      'ide',
      'reserved',
      'dlc',
      'data',
      'data',
      'crc',
      'crcDelimiter',
      'ack',
      'ackDelimiter',
      'eof',
    ]);
    // 44 + 8n bits before stuffing, plus at least none stuffed.
    expect(bits.length).toBeGreaterThanOrEqual(44 + 16);
    expect(fields.find((f) => f.kind === 'id')!.value).toBe(0x123);
  });

  it('stuffs a bit of the other value after five equal bits', () => {
    // ID 0: SOF and 11 zero ID bits make a long dominant run.
    const { bits } = canFrameBits(canFrame(0, []));
    for (let i = 0; i + 5 < bits.length - 10; i++) {
      const run = bits.slice(i, i + 6);
      expect(run.every((b) => b === run[0])).toBe(false);
    }
  });

  it('CRC-15 is the standard one (0x4599): a one-bit message', () => {
    expect(canCrc15([1])).toBe(0x4599);
    expect(canCrc15([0])).toBe(0);
  });

  it('extended frames carry 29-bit IDs, with SRR and IDE recessive', () => {
    const { fields } = canFrameBits(canFrame(0x18daf110, [1], { extended: true }));
    expect(fields.find((f) => f.kind === 'srr')!.value).toBe(1);
    expect(fields.find((f) => f.kind === 'ide')!.value).toBe(1);
    const base = fields.find((f) => f.kind === 'id')!.value;
    const ext = fields.find((f) => f.kind === 'idExt')!.value;
    expect(base * 2 ** 18 + ext).toBe(0x18daf110);
  });

  it('a remote request has a length code and no data', () => {
    const f = canFrame(0x7df, [1, 2], { remote: true, dlc: 8 });
    expect(f.data).toEqual([]);
    expect(canFrameBits(f).fields.find((x) => x.kind === 'dlc')!.value).toBe(8);
  });
});

describe('CAN bus (#270)', () => {
  it('a frame reaches the other nodes, ACKed, at its end time', () => {
    const { ctl } = bench(['a', 'b', 'c']);
    const [a, b, c] = ctl as [CanController, CanController, CanController];
    const frame = canFrame(0x100, [1, 2, 3]);
    expect(a.send(frame, 0.01)).toBe(true);
    expect(b.available(0.01)).toBe(0);
    const end = 0.01 + canFrameTime(frame, RATE);
    expect(a.txStatus(end)).toBe('sent');
    expect(b.read(end)).toEqual(frame);
    expect(c.read(end)).toEqual(frame);
    expect(a.read(end)).toBeNull();
    expect(a.errors(end)).toEqual({ tec: 0, rec: 0, state: 'active' });
  });

  it('arbitration: frames asked for together go out lowest ID first', () => {
    const { ctl } = bench(['a', 'b', 'c']);
    const [a, b, c] = ctl as [CanController, CanController, CanController];
    a.send(canFrame(0x300, [3]), 0.01);
    b.send(canFrame(0x100, [1]), 0.01);
    const got: number[] = [];
    for (let t = 0.01; t < 0.02; t += 0.0001) {
      for (let f = c.read(t); f !== null; f = c.read(t)) got.push(f.id);
    }
    expect(got).toEqual([0x100, 0x300]);
  });

  it('a frame asked for while the bus is busy waits, then wins arbitration over a later one', () => {
    const { ctl } = bench(['a', 'b', 'c', 'd']);
    const [a, b, c, d] = ctl as [CanController, CanController, CanController, CanController];
    a.send(canFrame(0x700, [0]), 0);
    // Both ask while 0x700 is on the bus: the lower ID goes next.
    b.send(canFrame(0x200, [0]), 0.00005);
    c.send(canFrame(0x050, [0]), 0.0001);
    const got: number[] = [];
    for (let t = 0; t < 0.01; t += 0.00005) {
      for (let f = d.read(t); f !== null; f = d.read(t)) got.push(f.id);
    }
    expect(got).toEqual([0x700, 0x050, 0x200]);
  });

  it('a standard frame beats an extended one with the same base ID', () => {
    const { ctl } = bench(['a', 'b', 'c']);
    const [a, b, c] = ctl as [CanController, CanController, CanController];
    a.send(canFrame(0x123 * 2 ** 18, [0], { extended: true }), 0);
    b.send(canFrame(0x123, [0]), 0);
    const got: boolean[] = [];
    for (let t = 0; t < 0.01; t += 0.0001) {
      for (let f = c.read(t); f !== null; f = c.read(t)) got.push(f.extended);
    }
    expect(got).toEqual([false, true]);
  });

  it('a node alone on the bus gets no ACK: its TEC rises to error-passive, as on real hardware', () => {
    const { ctl, hub } = bench(['a']);
    const [a] = ctl as [CanController];
    a.send(canFrame(0x10, [1]), 0);
    expect(a.txStatus(1)).toBe('failed');
    expect(a.txError(1)).toBe('noAck');
    const e = a.errors(1);
    expect(e.tec).toBe(CAN_ERROR_PASSIVE);
    expect(e.state).toBe('passive');
    expect(a.report()).toMatchObject({ canNoAck: true, canTec: 128 });
    // Error-passive: further ACK errors don't raise it, so it never goes bus-off.
    a.send(canFrame(0x10, [1]), 1);
    expect(a.errors(2).tec).toBe(CAN_ERROR_PASSIVE);
    expect(hub.takeFrames().map((f) => f.lost)).toEqual(['noAck', 'noAck']);
  });

  it('a listen-only node hears frames but does not ACK them', () => {
    const { ctl } = bench(['a', 'b']);
    const [a, b] = ctl as [CanController, CanController];
    b.setMode('listenOnly', 0);
    a.send(canFrame(0x10, [1]), 0);
    expect(a.txError(1)).toBe('noAck');
    expect(b.send(canFrame(0x20), 1)).toBe(false);
  });

  it('with no 120 Ω terminator, frames fail and the sender goes bus-off', () => {
    const { ctl } = bench(['a', 'b'], false);
    const [a, b] = ctl as [CanController, CanController];
    a.send(canFrame(0x10, [1]), 0);
    expect(a.txError(1)).toBe('noTermination');
    expect(a.errors(1).state).toBe('busOff');
    expect(b.available(1)).toBe(0);
    expect(b.errors(1).rec).toBeGreaterThan(0);
    expect(a.report()).toMatchObject({ canNoTermination: true, canBusOff: true });
    expect(b.report().canNoTermination).toBe(true);
    // Bus-off: it can't send until it begins again.
    expect(a.send(canFrame(0x10), 1)).toBe(false);
  });

  it('a node at another bit rate wrecks frames', () => {
    const { ctl } = bench(['a', 'b']);
    const [a, b] = ctl as [CanController, CanController];
    b.begin(250_000, 0);
    a.send(canFrame(0x10, [1]), 0);
    expect(a.txError(1)).toBe('bitrate');
    expect(b.report().canBitrateMismatch).toBe(true);
  });

  it('a node with CANH and CANL swapped hears nothing and ACKs nothing', () => {
    const { env, hub } = fakeHub();
    env.resistors.set('H|L', 120);
    const a = testCanNode(hub, 'a');
    const b = testCanNode(hub, 'b', { canh: 'L', canl: 'H' });
    a.begin(RATE, 0);
    b.begin(RATE, 0);
    a.send(canFrame(0x10, [1]), 0);
    expect(a.txError(1)).toBe('swapped');
    expect(b.available(1)).toBe(0);
    expect(b.report().canSwapped).toBe(true);
  });

  it('acceptance filters choose what is kept, but every node still ACKs', () => {
    const { ctl } = bench(['a', 'b']);
    const [a, b] = ctl as [CanController, CanController];
    b.setFilters([{ id: 0x200, mask: 0x7f0 }]);
    a.send(canFrame(0x100), 0);
    expect(a.txStatus(1)).toBe('sent');
    expect(b.available(1)).toBe(0);
    a.send(canFrame(0x205), 1);
    expect(b.read(2)?.id).toBe(0x205);
  });

  it('a full receive queue loses the newest frame', () => {
    const { ctl } = bench(['a', 'b']);
    const [a, b] = ctl as [CanController, CanController];
    for (let i = 0; i < 3; i++) a.send(canFrame(0x100 + i), i * 0.01);
    expect(b.available(1)).toBe(2);
    expect(b.report().canRxOverflow).toBe(true);
    expect(b.read(1)?.id).toBe(0x100);
  });

  it('loopback mode sends only to itself', () => {
    const { ctl } = bench(['a', 'b']);
    const [a, b] = ctl as [CanController, CanController];
    a.setMode('loopback', 0);
    a.send(canFrame(0x42, [9]), 0);
    expect(a.read(1)?.data).toEqual([9]);
    expect(b.available(1)).toBe(0);
  });

  it('calls onFrame when a frame arrives (an MCP2515 pulling INT LOW), and wakes blocks that ask', () => {
    const { env, hub } = fakeHub();
    env.resistors.set('H|L', 120);
    const a = testCanNode(hub, 'a');
    const b = new (a.constructor as typeof CanController)(hub.can, {
      block: 'b',
      component: 'b',
      canh: 'H',
      canl: 'L',
      gnd: '0',
      wake: true,
    });
    a.begin(RATE, 0);
    b.begin(RATE, 0);
    const arrived: number[] = [];
    b.onFrame = (_frame, t) => arrived.push(t);
    const frame = canFrame(0x10, [1]);
    a.send(frame, 0);
    expect(env.wakes.at(-1)).toMatchObject({ block: 'b', tag: 'can' });
    expect(env.wakes.at(-1)!.time).toBeCloseTo(canFrameTime(frame, RATE));
    b.available(1);
    expect(arrived).toHaveLength(1);
  });

  it('traces each frame and lists it for the Network monitor', () => {
    const { ctl, hub } = bench(['a', 'b']);
    const [a, b] = ctl as [CanController, CanController];
    a.send(canFrame(0x7e8, [0x41, 0x0c]), 0.2);
    b.available(1);
    const [trace] = hub.takeTraces();
    expect(trace).toMatchObject({
      kind: 'can',
      time: 0.2,
      bytes: [0x41, 0x0c],
      nets: { canh: 'H', canl: 'L' },
      can: { id: 0x7e8, extended: false, remote: false, ack: true },
    });
    expect(hub.takeFrames()).toEqual([
      {
        bus: 'can',
        time: 0.2,
        component: 'a',
        bytes: [0x41, 0x0c],
        id: 0x7e8,
        extended: false,
        remote: false,
        receivers: 1,
        lost: null,
      },
    ]);
  });
});

describe('separate CAN buses (#270)', () => {
  it('a frame on one bus never waits for a frame on another', () => {
    const { env, hub } = fakeHub();
    env.resistors.set('H|L', 120);
    env.resistors.set('H2|L2', 120);
    const a = testCanNode(hub, 'a');
    const b = testCanNode(hub, 'b');
    const c = testCanNode(hub, 'c', { canh: 'H2', canl: 'L2' });
    const d = testCanNode(hub, 'd', { canh: 'H2', canl: 'L2' });
    for (const n of [a, b]) n.begin(125_000, 0);
    for (const n of [c, d]) n.begin(1_000_000, 0);
    a.send(canFrame(0x10, [1, 2, 3, 4, 5, 6, 7, 8]), 0);
    c.send(canFrame(0x10, [1]), 0);
    const short = canFrameTime(canFrame(0x10, [1]), 1_000_000);
    expect(d.available(short)).toBe(1);
    expect(b.available(short)).toBe(0);
  });
});
