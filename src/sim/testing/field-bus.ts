/**
 * Minimal test devices for the RS-485, CAN and I2S buses (#270): a bus hub on
 * a pretend solver, and transceivers, microphones and amplifiers that record
 * what reaches them. Not used by app code.
 */
import { BusHub, type BusEnvironment } from '../bus';
import { CanController, type CanLink } from '../can';
import type { I2sChannel, I2sDevice } from '../i2s';
import type { Rs485Node } from '../rs485';

export interface FakeEnv extends BusEnvironment {
  /** Node voltages (V); unknown Nodes are 0. */
  readonly volts: Map<string, number>;
  /** Blocks that are not powered (every other one is). */
  readonly unpowered: Set<string>;
  /** Resistors between two Nets (Ω), keyed `a|b` either way round. */
  readonly resistors: Map<string, number>;
  readonly wakes: { block: string; time: number; tag: string }[];
}

export function fakeEnv(): FakeEnv {
  const volts = new Map<string, number>();
  const unpowered = new Set<string>();
  const resistors = new Map<string, number>();
  const wakes: { block: string; time: number; tag: string }[] = [];
  return {
    volts,
    unpowered,
    resistors,
    wakes,
    voltage: (n) => volts.get(n) ?? 0,
    powered: (b) => !unpowered.has(b),
    wake: (block, time, tag) => wakes.push({ block, time, tag }),
    resistanceBetween: (a, b) =>
      resistors.get(`${a}|${b}`) ?? resistors.get(`${b}|${a}`) ?? Infinity,
  };
}

export function fakeHub(): { env: FakeEnv; hub: BusHub } {
  const env = fakeEnv();
  return { env, hub: new BusHub(env) };
}

/** A test RS-485 transceiver with its DE and /RE as plain flags, recording what it hears. */
export function testRs485Node(
  block: string,
  nets: { a?: string; b?: string; gnd?: string } = {},
): Rs485Node & {
  de: boolean;
  re: boolean;
  heard: { bytes: number[]; time: number; baud: number }[];
} {
  const node = {
    block,
    component: block,
    a: nets.a ?? 'A',
    b: nets.b ?? 'B',
    gnd: nets.gnd ?? '0',
    de: false,
    /** /RE: false is LOW, receiver enabled. */
    re: false,
    heard: [] as { bytes: number[]; time: number; baud: number }[],
    driverEnabled: () => node.de,
    receiverEnabled: () => !node.re,
    receive(bytes: readonly number[], time: number, baud: number) {
      node.heard.push({ bytes: [...bytes], time, baud });
    },
  };
  return node;
}

/** A test CAN node on the hub's bus. */
export function testCanNode(
  hub: BusHub,
  block: string,
  link: Partial<Omit<CanLink, 'block' | 'component'>> = {},
  rxCapacity?: number,
): CanController {
  return new CanController(
    hub.can,
    {
      block,
      component: block,
      canh: link.canh ?? 'H',
      canl: link.canl ?? 'L',
      gnd: link.gnd ?? '0',
    },
    rxCapacity !== undefined ? { rxCapacity } : {},
  );
}

/** A test I2S microphone hearing a steady value, or an amplifier recording what it plays. */
export function testI2sDevice(
  block: string,
  role: I2sDevice['role'],
  options: {
    bclk?: string;
    ws?: string;
    data?: string;
    gnd?: string;
    channel?: I2sChannel;
    level?: number;
    rates?: readonly [number, number];
  } = {},
): I2sDevice & { played: number[] } {
  const played: number[] = [];
  return {
    block,
    component: block,
    bclk: options.bclk ?? 'BCLK',
    ws: options.ws ?? 'WS',
    data: options.data ?? (role === 'microphone' ? 'DIN' : 'DOUT'),
    gnd: options.gnd ?? '0',
    role,
    played,
    ...(options.rates && { rates: options.rates }),
    channel: () => options.channel ?? 'left',
    capture: (count) => new Array<number>(count).fill(options.level ?? 0.5),
    play: (samples) => {
      played.push(...samples);
    },
  };
}
