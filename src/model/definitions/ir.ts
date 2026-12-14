import type { ComponentDefinition, DigitalBlockPrimitive } from './types';

/**
 * The IR half of ADR-0084 (#234): an IR receiver and a handheld IR remote.
 * IR messages reach receivers by Settings, not geometry: every IR receiver
 * that is powered and not covered hears every IR message sent on the Bench.
 * The light itself is carried as its on/off envelope, with the 38 kHz carrier
 * implied (ADR-0091); see `src/sim/ir.ts`.
 */

/** NEC timing (s): a 9 ms leader mark, a 4.5 ms space, then 32 bits of 562.5 µs marks. */
export const NEC = {
  leaderMark: 9e-3,
  leaderSpace: 4.5e-3,
  /** The space before a repeat code's mark. */
  repeatSpace: 2.25e-3,
  bitMark: 562.5e-6,
  zeroSpace: 562.5e-6,
  oneSpace: 1687.5e-6,
  /** A frame, and each repeat code after it, starts this long after the one before (s). */
  period: 108e-3,
} as const;

/**
 * The IR remote's 21 keys, in rows of three from the top. The commands are
 * those the common 21-key kit remote sends from the same place (its digits
 * 1–9 especially), so Programs written for that remote work. Each key has a
 * keyboard shortcut (ADR-0049) the Bench doesn't use for anything else.
 */
export const IR_REMOTE_KEYS = [
  { id: 'power', command: 0x45, shortcut: 'O' },
  { id: 'mode', command: 0x46, shortcut: 'N' },
  { id: 'mute', command: 0x47, shortcut: 'X' },
  { id: 'volumeDown', command: 0x44, shortcut: '[' },
  { id: 'up', command: 0x40, shortcut: 'U' },
  { id: 'volumeUp', command: 0x43, shortcut: ']' },
  { id: 'left', command: 0x07, shortcut: 'J' },
  { id: 'ok', command: 0x15, shortcut: 'K' },
  { id: 'right', command: 0x09, shortcut: 'L' },
  { id: 'digit0', command: 0x16, shortcut: '0' },
  { id: 'down', command: 0x19, shortcut: ',' },
  { id: 'back', command: 0x0d, shortcut: 'Z' },
  { id: 'digit1', command: 0x0c, shortcut: '1' },
  { id: 'digit2', command: 0x18, shortcut: '2' },
  { id: 'digit3', command: 0x5e, shortcut: '3' },
  { id: 'digit4', command: 0x08, shortcut: '4' },
  { id: 'digit5', command: 0x1c, shortcut: '5' },
  { id: 'digit6', command: 0x5a, shortcut: '6' },
  { id: 'digit7', command: 0x42, shortcut: '7' },
  { id: 'digit8', command: 0x52, shortcut: '8' },
  { id: 'digit9', command: 0x4a, shortcut: '9' },
] as const;

export type IrRemoteKey = (typeof IR_REMOTE_KEYS)[number]['id'];

/** The IR remote's Stimulus: the index of the key held down in `IR_REMOTE_KEYS`, or −1. */
export const IR_REMOTE_STIMULUS = 'key';

/** The command a key sends, by its index, or null for none. */
export function irRemoteCommand(index: number): number | null {
  return IR_REMOTE_KEYS[index]?.command ?? null;
}

/** The index of the key a keyboard key presses (`'5'`, `'k'`, `'['`), or −1. */
export function irRemoteKeyFor(key: string): number {
  const k = key.length === 1 ? key.toUpperCase() : key;
  return IR_REMOTE_KEYS.findIndex((entry) => entry.shortcut === k);
}

/**
 * Added to the infrared LED (#234): a block that sees whether the LED is lit
 * (about 1 mA or more through it). While it is lit and a board's IR sender is
 * in a mark, its light is an IR message (ADR-0091).
 */
export const IR_LED_EMITTER: DigitalBlockPrimitive = {
  id: 'emitter',
  kind: 'digitalBlock',
  logic: 'irLed',
  inputs: {},
  outputs: {},
  power: { vcc: 'anode', gnd: 'cathode' },
  propagationDelay: 1e-6,
  outputResistance: 50,
  params: { powerOn: 1.05, powerOff: 1 },
};

/**
 * A VS1838B-style 38 kHz IR receiver module: OUT, GND, VCC in that order.
 * It works from 2.7 to 5.5 V and is damaged above 6 V. OUT idles HIGH and
 * goes LOW while it hears a burst of modulated IR (active low), so an NEC
 * message comes out as its demodulated pulse train. Its **Covered** Setting
 * puts a hand over it: it then hears nothing.
 */
export const irReceiver: ComponentDefinition = {
  id: 'ir-receiver',
  nameKey: 'component.irReceiver.name',
  descriptionKey: 'component.irReceiver.description',
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'irReceiver' },
  pins: [
    { id: 'out', name: 'OUT', nameKey: 'pin.output', offset: { x: 0, z: 0 } },
    { id: 'gnd', name: 'GND', nameKey: 'pin.ground', offset: { x: 1, z: 0 } },
    { id: 'vcc', name: 'VCC', nameKey: 'pin.supply', offset: { x: 2, z: 0 } },
  ],
  settings: {
    covered: { type: 'boolean', default: false },
  },
  electrical: [
    // About 1.5 mA at 5 V.
    { id: 'draw', kind: 'resistor', terminals: ['vcc', 'gnd'], resistance: 3300 },
    {
      id: 'receiver',
      kind: 'digitalBlock',
      logic: 'irReceiver',
      // OUT is also read back, only so the receiver knows its Net for the logic analyser (#249).
      inputs: { out: { terminal: 'out' } },
      outputs: { out: { terminal: 'out' } },
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 1e-6,
      // The module's OUT has a pull-up and a transistor to ground; about 1 kΩ either way.
      outputResistance: 1000,
      params: { covered: { flag: 'covered' } },
    },
  ],
  ratings: {
    // Rated a little above its 5 V supply so a 5 V board doesn't warn (80 % of 6.5 V is 5.2 V).
    maxVoltage: 6.5,
    maxReverseVoltage: 0.5,
    ratedPrimitive: 'draw',
    whenDamaged: 'open',
  },
  referencePin: 'gnd',
};

/**
 * A handheld 21-key IR remote (a Bench-mount Component with no Pins): a coin
 * cell inside powers it. Holding a key during a Run sends that key's NEC
 * message from the remote's `irAddress` Setting, then a repeat code every
 * 108 ms until the key is let go.
 */
export const irRemote: ComponentDefinition = {
  id: 'ir-remote',
  nameKey: 'component.irRemote.name',
  descriptionKey: 'component.irRemote.description',
  category: 'switch',
  group: 'switches',
  mount: 'bench',
  geometry: { kind: 'irRemote' },
  pins: [],
  settings: {
    irAddress: { type: 'number', unit: '', default: 0, min: 0, max: 255 },
  },
  stimuli: {
    [IR_REMOTE_STIMULUS]: {
      type: 'keys',
      keys: IR_REMOTE_KEYS.map((k) => k.id),
      default: -1,
    },
  },
  electrical: [
    // The CR2025 coin cell inside, with a little load so its Nodes are never floating.
    {
      id: 'cell',
      kind: 'voltageSource',
      terminals: ['#vcc', '#gnd'],
      voltage: 3,
      seriesResistance: 10,
    },
    { id: 'load', kind: 'resistor', terminals: ['#vcc', '#gnd'], resistance: 1e6 },
    {
      id: 'encoder',
      kind: 'digitalBlock',
      logic: 'irRemote',
      inputs: {},
      outputs: {},
      power: { vcc: '#vcc', gnd: '#gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: { address: { setting: 'irAddress' } },
    },
  ],
};

export const irComponents: readonly ComponentDefinition[] = [irReceiver, irRemote];

/**
 * The IR remote's floor outline on the Bench (mm, from its origin at the
 * middle of its body): it has no Pins to work one out from.
 */
export const IR_REMOTE_OUTLINE = { centre: { x: 0, z: 0 }, size: { x: 40, z: 86 } } as const;
