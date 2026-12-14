/** Building blocks for household Circuit specs. */
import type { BenchSpec, Link, PartSpec, Settings } from '../types';

export const part = (id: string, def: string, settings?: Settings): PartSpec =>
  settings ? { id, def, settings } : { id, def };

export const mains = (settings?: Settings): PartSpec => part('mains', 'mains-supply', settings);

/** Live, neutral and earth Wires from one part's three Pins to another's. */
export const lne = (
  a: string,
  [al, an, ae]: readonly [string, string, string],
  b: string,
  [bl, bn, be]: readonly [string, string, string],
): Link[] => [
  [`${a}.${al}`, `${b}.${bl}`],
  [`${a}.${an}`, `${b}.${bn}`],
  [`${a}.${ae}`, `${b}.${be}`],
];

export const LNE = ['L', 'N', 'E'] as const;
export const OUTLET = ['outL', 'outN', 'outE'] as const;
export const PLUG_PINS = ['pinL', 'pinN', 'pinE'] as const;

/** A lamp switched by a one-way switch. */
export function switchedLamp(settings: Settings = { wattage: 60 }): BenchSpec {
  return {
    parts: [mains(), part('switch', 'one-way-switch'), part('lamp', 'lamp-holder', settings)],
    wires: [
      ['mains.L', 'switch.COM'],
      ['switch.L1', 'lamp.L'],
      ['lamp.N', 'mains.N'],
    ],
  };
}

/** Stairs: two two-way switches joined by two strappers. */
export function stairs(): BenchSpec {
  return {
    parts: [
      mains(),
      part('top', 'two-way-switch'),
      part('bottom', 'two-way-switch'),
      part('lamp', 'lamp-holder', { wattage: 60 }),
    ],
    wires: [
      ['mains.L', 'top.COM'],
      ['top.L1', 'bottom.L1'],
      ['top.L2', 'bottom.L2'],
      ['bottom.COM', 'lamp.L'],
      ['lamp.N', 'mains.N'],
    ],
  };
}

/** A corridor: two-way, intermediate, two-way. */
export function corridor(): BenchSpec {
  return {
    parts: [
      mains(),
      part('first', 'two-way-switch'),
      part('middle', 'intermediate-switch'),
      part('last', 'two-way-switch'),
      part('lamp', 'lamp-holder', { wattage: 60 }),
    ],
    wires: [
      ['mains.L', 'first.COM'],
      ['first.L1', 'middle.A1'],
      ['first.L2', 'middle.A2'],
      ['middle.B1', 'last.L2'],
      ['middle.B2', 'last.L1'],
      ['last.COM', 'lamp.L'],
      ['lamp.N', 'mains.N'],
    ],
  };
}

/** An appliance on a plug in a socket. */
export function plugged(appliance: Settings = { power: 2000 }, fuse = 13): BenchSpec {
  return {
    parts: [
      mains(),
      part('socket', 'socket'),
      part('plug', 'plug', { fuse }),
      part('kettle', 'appliance', appliance),
    ],
    wires: [
      ...lne('mains', LNE, 'socket', LNE),
      ...lne('socket', OUTLET, 'plug', PLUG_PINS),
      ...lne('plug', LNE, 'kettle', LNE),
    ],
  };
}

/** Appliances behind one MCB, each earthed. */
export function behindMcb(rating: number, appliances: readonly Settings[]): BenchSpec {
  const ids = appliances.map((_, i) => (appliances.length === 1 ? 'heater' : `heater-${i + 1}`));
  return {
    parts: [
      mains(),
      part('mcb', 'mcb', { rating }),
      ...appliances.map((s, i) => part(ids[i]!, 'appliance', s)),
    ],
    wires: [
      ['mains.L', 'mcb.in'],
      ...ids.flatMap((id): Link[] => [
        ['mcb.out', `${id}.L`],
        [`${id}.N`, 'mains.N'],
        [`${id}.E`, 'mains.E'],
      ]),
    ],
  };
}

/** One appliance behind an RCD, its case earthed. */
export function behindRcd(appliance: Settings = { power: 2000, kind: 'washer' }): BenchSpec {
  return {
    parts: [mains(), part('rcd', 'rcd'), part('washer', 'appliance', appliance)],
    wires: [
      ['mains.L', 'rcd.Lin'],
      ['mains.N', 'rcd.Nin'],
      ['rcd.Lout', 'washer.L'],
      ['rcd.Nout', 'washer.N'],
      ['washer.E', 'mains.E'],
    ],
  };
}

/** Appliances on an extension lead plugged into a socket. */
export function onLead(appliances: readonly Settings[], rating = 13): BenchSpec {
  const ids = appliances.map((_, i) => `appliance-${i + 1}`);
  return {
    parts: [
      mains(),
      part('socket', 'socket'),
      part('lead', 'extension-lead', { rating }),
      ...appliances.map((s, i) => part(ids[i]!, 'appliance', s)),
    ],
    wires: [
      ...lne('mains', LNE, 'socket', LNE),
      ...lne('socket', OUTLET, 'lead', PLUG_PINS),
      ...ids.flatMap((id, i) =>
        lne('lead', [`out${i + 1}L`, `out${i + 1}N`, `out${i + 1}E`], id, LNE),
      ),
    ],
  };
}

/** A Mains supply feeding an electricity meter, and a load after it. */
export function metered(appliance: Settings = { power: 1000, kind: 'heater' }): BenchSpec {
  return {
    parts: [mains(), part('meter', 'electricity-meter'), part('heater', 'appliance', appliance)],
    wires: [
      ['mains.L', 'meter.Lin'],
      ['mains.N', 'meter.Nin'],
      ['meter.Lout', 'heater.L'],
      ['meter.Nout', 'heater.N'],
      ['heater.E', 'mains.E'],
    ],
  };
}

/** A transformer's primary on the mains. */
export const primary: Link[] = [
  ['mains.L', 'transformer.P1'],
  ['mains.N', 'transformer.P2'],
];

/** A doorbell: a transformer, a push button on the breadboard and an electromagnet. */
export function doorbell(): BenchSpec {
  return {
    parts: [
      mains(),
      part('transformer', 'transformer', { primaryTurns: 230, secondaryTurns: 12 }),
      {
        id: 'button',
        def: 'push-button',
        holes: { '1': 'e30', '2': 'e32', '1b': 'f30', '2b': 'f32' },
      },
      part('bell', 'electromagnet'),
    ],
    wires: [
      ...primary,
      ['transformer.S1', 'bb:a30'],
      ['bb:a32', 'bell.A'],
      ['bell.B', 'transformer.S2'],
    ],
  };
}

/** A pump (a mains motor) that runs until a float switch sees the tank full. */
export function tank(): BenchSpec {
  return {
    parts: [mains(), part('float', 'float-switch'), part('pump', 'fan-motor', { speed: '3' })],
    wires: [
      ['mains.L', 'float.COM'],
      ['float.NC', 'pump.L'],
      ['pump.N', 'mains.N'],
    ],
  };
}

/** A consumer unit with a lamp on circuit 1, a socket and plug-in appliance on 2, and a cooker on 3. */
export function consumerUnit(): BenchSpec {
  return {
    parts: [
      mains(),
      part('consumer-unit', 'consumer-unit'),
      part('lamp', 'lamp-holder', { wattage: 60 }),
      part('socket', 'socket'),
      part('plug', 'plug', { fuse: 13 }),
      part('kettle', 'appliance', { power: 2000, kind: 'kettle' }),
      part('cooker', 'appliance', { power: 3000, kind: 'heater' }),
    ],
    rows: [
      ['mains', 'consumer-unit', 'lamp'],
      ['socket', 'plug', 'kettle', 'cooker'],
    ],
    wires: [
      ...lne('mains', LNE, 'consumer-unit', LNE),
      ['consumer-unit.L1', 'lamp.L'],
      ['consumer-unit.N1', 'lamp.N'],
      ...lne('consumer-unit', ['L2', 'N2', 'E2'], 'socket', LNE),
      ...lne('socket', OUTLET, 'plug', PLUG_PINS),
      ...lne('plug', LNE, 'kettle', LNE),
      ...lne('consumer-unit', ['L3', 'N3', 'E3'], 'cooker', LNE),
    ],
  };
}

/** Every Lesson's safety note, at the start of its overview (#192, #197). */
export const SAFETY_NOTE = 'Never work on real mains: this is a simulation.';
