import { describe, expect, it } from 'vitest';
import { NEC } from '../../model';
import {
  BusHub,
  I2C_BIT_TIME,
  type BusEnvironment,
  type BusTrace,
  type I2cController,
  type I2cDevice,
  type I2cProblems,
  type UartPort,
} from '../../sim/bus';
import { busLevels, dataNets, decodedOn, decodeTrace, traceSpan, type Level } from './bus-decode';
import { necBits } from '../../sim/ir';

/** The level a step waveform is at, at `time`. */
const levelAt = (levels: readonly Level[], time: number): number => {
  let v = NaN;
  for (const l of levels) if (l.time <= time + 1e-15) v = l.volts;
  return v;
};

const uart = (bytes: number[], baud = 9600): BusTrace => ({
  kind: 'uart',
  time: 0.01,
  bitTime: 1 / baud,
  bytes,
  nets: { tx: 'n-tx' },
  high: 5,
});

describe('UART decoder (#249)', () => {
  it('labels each byte over its 10 bit-times, and the waveform carries its bits lowest first', () => {
    const t = uart([0x48, 0x69]);
    const bt = 1 / 9600;
    const bytes = decodeTrace(t);
    expect(bytes.map((b) => [b.value, b.role])).toEqual([
      [0x48, 'data'],
      [0x69, 'data'],
    ]);
    expect(bytes[0]!.time).toBeCloseTo(0.01, 12);
    expect(bytes[1]!.time).toBeCloseTo(0.01 + 10 * bt, 12);
    expect(bytes[1]!.end).toBeCloseTo(0.01 + 20 * bt, 12);
    expect(bytes[0]!.nets).toEqual(['n-tx']);
    const levels = busLevels(t, 'n-tx')!;
    // Idle HIGH, a LOW start bit, then 0x48 = 0b0100_1000 lowest bit first, then a HIGH stop bit.
    expect(levelAt(levels, 0.01 - bt / 2)).toBe(5);
    expect(levelAt(levels, 0.01 + bt / 2)).toBe(0);
    const bits = [0, 1, 2, 3, 4, 5, 6, 7].map((k) =>
      levelAt(levels, 0.01 + (1.5 + k) * bt) > 0 ? 1 : 0,
    );
    expect(bits).toEqual([0, 0, 0, 1, 0, 0, 1, 0]);
    expect(levelAt(levels, 0.01 + 9.5 * bt)).toBe(5);
  });
});

describe('I2C decoder (#249)', () => {
  const write: BusTrace = {
    kind: 'i2c',
    time: 0.002,
    bitTime: I2C_BIT_TIME,
    bytes: [(0x3c << 1) | 0, 0x00, 0xaf],
    nets: { sda: 'n-sda', scl: 'n-scl' },
    high: 3.3,
  };

  it('gives the 7-bit address with write, then the acknowledged data bytes', () => {
    const bytes = decodeTrace(write);
    expect(bytes.map((b) => [b.role, b.value, b.read, b.ack])).toEqual([
      ['address', 0x3c, false, true],
      ['data', 0x00, undefined, true],
      ['data', 0xaf, undefined, true],
    ]);
    // Nine clocks a byte: 8 bits and the ACK.
    expect(bytes[1]!.time - bytes[0]!.time).toBeCloseTo(9 * I2C_BIT_TIME, 12);
    expect(bytes[0]!.nets).toEqual(['n-sda']);
  });

  it('a read ends with the controller not acknowledging the last byte; a missing device NACKs the address', () => {
    const read = decodeTrace({ ...write, bytes: [(0x48 << 1) | 1, 0x12, 0x34] });
    expect(read.map((b) => [b.value, b.read, b.ack])).toEqual([
      [0x48, true, true],
      [0x12, undefined, true],
      [0x34, undefined, false],
    ]);
    const missing = decodeTrace({ ...write, bytes: [0x50 << 1], nack: true });
    expect(missing).toMatchObject([{ role: 'address', value: 0x50, ack: false }]);
  });

  it('starts with SDA falling while SCL is HIGH and stops with SDA rising while SCL is HIGH', () => {
    const sda = busLevels(write, 'n-sda')!;
    const scl = busLevels(write, 'n-scl')!;
    const t0 = write.time;
    const bt = I2C_BIT_TIME;
    expect(levelAt(sda, t0 - bt / 2)).toBe(3.3);
    expect(levelAt(scl, t0 + bt / 4)).toBe(3.3);
    expect(levelAt(sda, t0 + bt / 4)).toBe(0);
    // The address's first bit (0x78's top bit is 0), sampled while SCL is HIGH.
    expect(levelAt(scl, t0 + bt)).toBe(3.3);
    expect(levelAt(sda, t0 + bt)).toBe(0);
    // 0x78 = 0b0111_1000: its second bit is 1.
    expect(levelAt(sda, t0 + 2 * bt)).toBe(3.3);
    const { end } = traceSpan(write);
    expect(levelAt(sda, end + 1e-9)).toBe(3.3);
    expect(levelAt(scl, end + 1e-9)).toBe(3.3);
    expect(levelAt(scl, end - bt / 4)).toBe(3.3);
    expect(levelAt(sda, end - bt / 4)).toBe(0);
  });
});

describe('SPI decoder (#249)', () => {
  it('labels the MOSI bytes eight clocks each, over MOSI only', () => {
    const t: BusTrace = {
      kind: 'spi',
      time: 0,
      bitTime: 1e-6,
      bytes: [0xa5, 0x01],
      nets: { sck: 's', mosi: 'm', cs: 'c' },
      high: 5,
      mode: 0,
    };
    expect(decodeTrace(t).map((b) => [b.value, b.time, b.end])).toEqual([
      [0xa5, 0, 8e-6],
      [0x01, 8e-6, 16e-6],
    ]);
    expect(dataNets(t)).toEqual(['m']);
    expect(decodedOn([t], 's')).toEqual([]);
    expect(decodedOn([t], 'm')).toHaveLength(2);
  });
});

describe('NEC IR decoder (#249)', () => {
  const frame = (address: number, command: number): BusTrace => {
    const bits = necBits(address, command);
    return {
      kind: 'nec',
      time: 1,
      bitTime: NEC.bitMark,
      bytes: [0, 8, 16, 24].map((s) => (bits >>> s) & 0xff),
      nets: { out: 'n-out', pin: 'n-led' },
      high: 5,
    };
  };

  it('gives the address, its inverse, the command and its inverse', () => {
    const bytes = decodeTrace(frame(0x00, 0x45));
    expect(bytes.map((b) => [b.role, b.value])).toEqual([
      ['address', 0x00],
      ['inverse', 0xff],
      ['command', 0x45],
      ['inverse', 0xba],
    ]);
    // After the 9 ms leader and 4.5 ms space.
    expect(bytes[0]!.time).toBeCloseTo(1 + NEC.leaderMark + NEC.leaderSpace, 9);
    expect(bytes[0]!.nets).toEqual(['n-out', 'n-led']);
  });

  it('an extended address has two address bytes; a repeat code has no bytes', () => {
    expect(decodeTrace(frame(0x1234, 0x07)).map((b) => b.role)).toEqual([
      'address',
      'address',
      'command',
      'inverse',
    ]);
    const repeat = decodeTrace({ ...frame(0, 0), bytes: [] });
    expect(repeat).toMatchObject([{ role: 'repeat', value: null }]);
  });

  it('a receiver’s OUT is LOW in each mark; a sender’s Pin is HIGH', () => {
    const t = frame(0, 0x45);
    const out = busLevels(t, 'n-out')!;
    const pin = busLevels(t, 'n-led')!;
    expect(levelAt(out, 1 - 1e-4)).toBe(5);
    expect(levelAt(out, 1.001)).toBe(0);
    expect(levelAt(pin, 1.001)).toBe(5);
    expect(levelAt(out, 1 + NEC.leaderMark + 1e-4)).toBe(5);
    // The command's lowest bit (0x45 is odd) is a one: a long space after its mark.
    const command = decodeTrace(t)[2]!;
    expect(levelAt(out, command.time + NEC.bitMark + NEC.zeroSpace + 1e-5)).toBe(5);
    expect(levelAt(pin, command.time + NEC.bitMark / 2)).toBe(5);
  });
});

describe('1-Wire decoder (#249), on the cross-lane trace shape', () => {
  // One reset-delimited transaction: Skip ROM, Read Scratchpad, then two bytes back.
  const t: BusTrace = {
    kind: 'onewire',
    time: 0.5,
    bitTime: 60e-6,
    bytes: [0xcc, 0xbe, 0x50, 0x05],
    nets: { DQ: 'n-dq' },
    high: 5,
  };

  it('marks the reset, then the ROM command, then the data, lowest bit first', () => {
    const bytes = decodeTrace(t);
    expect(bytes.map((b) => [b.role, b.value])).toEqual([
      ['reset', null],
      ['command', 0xcc],
      ['data', 0xbe],
      ['data', 0x50],
      ['data', 0x05],
    ]);
    expect(bytes[0]!.nets).toEqual(['n-dq']);
    expect(decodedOn([t], 'n-dq')).toHaveLength(5);
  });

  it('draws the reset pulse, a presence pulse and a slot a bit: short LOW for 1, long for 0', () => {
    const levels = busLevels(t, 'n-dq')!;
    expect(levelAt(levels, 0.5 + 100e-6)).toBe(0);
    expect(levelAt(levels, 0.5 + 490e-6)).toBe(5);
    expect(levelAt(levels, 0.5 + 600e-6)).toBe(0);
    const command = decodeTrace(t)[1]!;
    const slot = (command.end - command.time) / 8;
    // 0xCC = 0b1100_1100: bit 0 is 0 (LOW all slot), bit 2 is 1 (LOW only briefly).
    expect(levelAt(levels, command.time + 30e-6)).toBe(0);
    expect(levelAt(levels, command.time + 2 * slot + 30e-6)).toBe(5);
    expect(levelAt(levels, command.time + 2 * slot + 2e-6)).toBe(0);
  });
});

// ---- the hub emits traces ---------------------------------------------------------

function hub(volts: Record<string, number> = {}) {
  const env: BusEnvironment = {
    voltage: (n) => volts[n] ?? 0,
    powered: () => true,
    wake: () => {},
    outputNet: (block, output) => (block === 'rx1' && output === 'out' ? 'n-out' : undefined),
  };
  return new BusHub(env);
}

const port = (over: Partial<UartPort> = {}): UartPort => ({
  block: 'b1',
  component: 'board-1',
  port: 0,
  tx: 'n-tx',
  rx: 'n-rx',
  gnd: 'gnd',
  highAt: 3,
  baud: () => 9600,
  rxDamaged: () => false,
  receive: () => {},
  ...over,
});

describe('the bus hub sends traces for the logic analyser (#249)', () => {
  it('a serial send is traced on TX, even with nothing listening', () => {
    const h = hub({ 'n-tx': 5 });
    h.addPort(port());
    h.send(port(), 'Hi', 0.1);
    const [trace] = h.takeTraces();
    expect(trace).toMatchObject({ kind: 'uart', time: 0.1, bytes: [0x48, 0x69], high: 5 });
    expect(trace!.nets).toEqual({ tx: 'n-tx' });
    expect(trace!.bitTime).toBeCloseTo(1 / 9600, 12);
  });

  it('I2C writes and reads are traced with their address byte; a missing device is a NACK', () => {
    const h = hub({ sda: 5, scl: 5 });
    const c: I2cController = { block: 'b1', sda: 'sda', scl: 'scl', gnd: 'gnd', highAt: 3 };
    const device: I2cDevice = {
      block: 'd1',
      component: 'sensor-1',
      sda: 'sda',
      scl: 'scl',
      gnd: 'gnd',
      address: () => 0x23,
      write: () => {},
      read: (count) => [0x12, 0x34].slice(0, count),
    };
    h.addDevice(device);
    const problems: I2cProblems = {
      missing: new Set(),
      noPullups: false,
      swapped: false,
      duplicate: false,
    };
    h.i2cWrite(c, 0x23, [0x10], 0.2, problems);
    h.i2cRead(c, 0x23, 2, 0.3, problems);
    h.i2cWrite(c, 0x50, [1, 2], 0.4, problems);
    const traces = h.takeTraces();
    expect(traces.map((t) => [t.kind, t.bytes, t.nack ?? false])).toEqual([
      ['i2c', [0x46, 0x10], false],
      ['i2c', [0x47, 0x12, 0x34], false],
      ['i2c', [0xa0], true],
    ]);
  });

  it('nothing is traced on I2C lines that are not pulled up', () => {
    const h = hub();
    const c: I2cController = { block: 'b1', sda: 'sda', scl: 'scl', gnd: 'gnd', highAt: 3 };
    const problems: I2cProblems = {
      missing: new Set(),
      noPullups: false,
      swapped: false,
      duplicate: false,
    };
    h.i2cWrite(c, 0x23, [0x10], 0.2, problems);
    expect(h.takeTraces()).toEqual([]);
  });

  it('an IR message is traced on the OUT of each receiver that hears it and on the sender’s Pin', () => {
    const h = hub();
    let covered = false;
    h.ir.addReceiver({
      block: 'rx1',
      component: 'ir-receiver-1',
      covered: () => covered,
      out: () => h.outputNet('rx1', 'out'),
    });
    h.ir.record({
      time: 1,
      component: 'board-1',
      address: 0,
      command: 0x45,
      repeat: false,
      pin: 'n-led',
      high: 3.3,
    });
    covered = true;
    h.ir.record({ time: 2, component: 'remote-1', address: 0, command: 0x45, repeat: true });
    const traces = h.takeTraces();
    expect(traces).toHaveLength(1);
    expect(traces[0]).toMatchObject({
      kind: 'nec',
      bytes: [0x00, 0xff, 0x45, 0xba],
      nets: { out: 'n-out', pin: 'n-led' },
      high: 3.3,
    });
  });
});
