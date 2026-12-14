/**
 * More household fittings (#291): what the specs in this folder share. Like
 * the heat and solar specs, they name each Circuit as parts on nets, and
 * `bench()` (from `../heat-solar/parts`) turns that into Wires, terminal to
 * terminal. Pins here are the parts' own (`L`, `N`, `E`, `Lout`).
 */
import type { BenchSpec, Settings } from '../../types';
import { bench, part, type NetPart } from '../heat-solar/parts';

export { bench, part, type NetPart };

/**
 * A Bench Circuit that remembers its parts on nets, so a Mission can chain
 * each net's Wires in the order its Steps add the parts; `extra` is anything
 * on the breadboard, wired as given.
 */
export interface NetBench extends BenchSpec {
  readonly nets: readonly NetPart[];
  readonly extra?: BenchSpec;
}

const benchOf = (nets: NetPart[]): NetBench => ({ ...bench(nets), nets });

/** The Mains supply on the `live`, `neutral` and (when `earthed`) `earth` nets. */
export const mains = (earthed = false, settings: Settings = {}): NetPart =>
  part(
    'mains',
    'mains-supply',
    { L: 'live', N: 'neutral', ...(earthed && { E: 'earth' }) },
    settings,
  );

/** A lamp holder between two nets. */
export const lamp = (id: string, live: string, neutral: string, settings?: Settings): NetPart =>
  part(id, 'lamp-holder', { L: live, N: neutral }, settings);

/** Two mains smoke alarms with their interlinks joined. */
export const smokeAlarms = (): NetBench =>
  benchOf([
    mains(),
    part('hall', 'smoke-alarm', { L: 'live', N: 'neutral', IC: 'interlink' }),
    part('landing', 'smoke-alarm', { L: 'live', N: 'neutral', IC: 'interlink' }),
  ]);

/** A fused spur feeding a towel rail (an appliance). */
export const spur = (fuse: number, power: number): NetBench =>
  benchOf([
    mains(true),
    part(
      'spur',
      'fused-spur',
      {
        Lin: 'live',
        Nin: 'neutral',
        E: 'earth',
        Lout: 'live-rail',
        Nout: 'neutral-rail',
        Eout: 'earth-rail',
      },
      { fuse },
    ),
    part(
      'rail',
      'appliance',
      { L: 'live-rail', N: 'neutral-rail', E: 'earth-rail' },
      { power, kind: 'heater' },
    ),
  ]);

/** A loop-in ceiling rose: the live loops to a switch and back, then down to the lamp. */
export const roseLamp = (): NetBench =>
  benchOf([
    mains(true),
    part('rose', 'ceiling-rose', {
      L1: 'live',
      L2: 'live-switch',
      N1: 'neutral',
      N2: 'neutral-lamp',
      SL1: 'switched',
      SL2: 'switched-lamp',
      E1: 'earth',
    }),
    part('switch', 'one-way-switch', { COM: 'live-switch', L1: 'switched' }),
    lamp('lamp', 'switched-lamp', 'neutral-lamp'),
  ]);

/** A contactor whose coil a one-way switch works, switching a heater on its first pole. */
export const contactorHeater = (coilVoltage = '230'): NetBench =>
  benchOf([
    mains(),
    part('switch', 'one-way-switch', { COM: 'live', L1: 'coil' }),
    part(
      'contactor',
      'contactor',
      { A1: 'coil', A2: 'neutral', l1: 'live', t1: 'live-heater' },
      { coilVoltage },
    ),
    part(
      'heater',
      'appliance',
      { L: 'live-heater', N: 'neutral' },
      { power: 3000, kind: 'heater' },
    ),
  ]);

/** An immersion heater with its sheath earthed. */
export const immersion = (settings: Settings = {}): NetBench =>
  benchOf([
    mains(true),
    part(
      'immersion',
      'immersion-heater',
      { L: 'live', N: 'neutral', E: 'earth' },
      { warmUpTime: 10, ...settings },
    ),
  ]);

/** A shaver socket lighting a mirror lamp from its isolated outlet. */
export const shaverLamp = (bulb = 'led'): NetBench =>
  benchOf([
    mains(true),
    part('shaver', 'shaver-socket', {
      L: 'live',
      N: 'neutral',
      E: 'earth',
      S1: 'outlet-1',
      S2: 'outlet-2',
    }),
    lamp('mirror', 'outlet-1', 'outlet-2', { power: 60, bulb }),
  ]);

/**
 * A USB wall socket whose 5 V port lights an LED on the breadboard through a
 * 220 Ω resistor: the port's 5 V and GND reach the board by Wires.
 */
export const usbLed = (): NetBench => {
  const socket = benchOf([mains(), part('socket', 'usb-wall-socket', { L: 'live', N: 'neutral' })]);
  const extra: BenchSpec = {
    parts: [
      {
        id: 'resistor',
        def: 'resistor',
        settings: { resistance: 220 },
        holes: { '1': 'e26', '2': 'e30' },
      },
      {
        id: 'led',
        def: 'led',
        settings: { colour: 'green' },
        holes: { anode: 'b30', cathode: 'b31' },
      },
    ],
    wires: [
      ['socket.usb5v', 'bb:a26'],
      ['bb:a31', 'socket.usbGnd'],
    ],
  };
  return {
    ...socket,
    parts: [...socket.parts, ...extra.parts],
    wires: [...socket.wires, ...extra.wires],
    extra,
  };
};

/** A ceiling rose whose wall control is a dimmer, turned full up. */
export const roseDimmer = (): NetBench =>
  benchOf([
    mains(true),
    part('rose', 'ceiling-rose', {
      L1: 'live',
      L2: 'live-switch',
      N1: 'neutral',
      N2: 'neutral-lamp',
      SL1: 'switched',
      SL2: 'switched-lamp',
      E1: 'earth',
    }),
    part('dimmer', 'dimmer', { L: 'live-switch', Lout: 'switched' }, { level: 100 }),
    lamp('lamp', 'switched-lamp', 'neutral-lamp'),
  ]);

/** A contactor whose coil is always on, switching a heater. */
export const contactorOn = (coilVoltage = '230'): NetBench =>
  benchOf([
    mains(),
    part(
      'contactor',
      'contactor',
      { A1: 'live', A2: 'neutral', l1: 'live', t1: 'live-heater' },
      { coilVoltage },
    ),
    part(
      'heater',
      'appliance',
      { L: 'live-heater', N: 'neutral' },
      { power: 2000, kind: 'heater' },
    ),
  ]);
