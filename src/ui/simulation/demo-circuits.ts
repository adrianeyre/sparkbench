import type { Circuit, Component, PinSeat, Wire } from '../../model/circuit';

/**
 * Small ready-made Circuits used to drive a Run before the Run controls (#35)
 * and Templates exist: the RC charging circuit and the classic "LED with no
 * resistor" mistake.
 */
const seat = (holeId: string): PinSeat => ({ type: 'hole', holeId });
const board = {
  id: 'bb',
  kind: 'breadboard',
  position: { x: 0, y: 0, z: 0 },
  rotation: 0,
} as const;
const battery: Component = {
  id: 'battery',
  definitionId: 'battery',
  placement: { type: 'bench', position: { x: -60, y: 0, z: 0 } },
  rotation: 0,
  settings: { voltage: 9 },
};
const wire = (id: string, from: Wire['from'], to: Wire['to'], colour: string): Wire => ({
  id,
  from,
  to,
  bendPoints: [],
  colour,
});
const leads: Wire[] = [
  wire(
    'lead-plus',
    { type: 'pin', componentId: 'battery', pinId: 'positive' },
    { type: 'hole', boardId: 'bb', holeId: 'tp1' },
    '#d62828',
  ),
  wire(
    'lead-minus',
    { type: 'pin', componentId: 'battery', pinId: 'negative' },
    { type: 'hole', boardId: 'bb', holeId: 'tn1' },
    '#1d1d1d',
  ),
];

export const demoCircuits = {
  /** 9 V charging 100 µF through 10 kΩ (τ = 1 s). */
  rc: {
    boards: [board],
    components: [
      battery,
      {
        id: 'resistor',
        definitionId: 'resistor',
        placement: { type: 'board', boardId: 'bb', pins: { '1': seat('a5'), '2': seat('a10') } },
        rotation: 0,
        settings: { resistance: 10_000 },
      },
      {
        id: 'capacitor',
        definitionId: 'capacitor',
        placement: {
          type: 'board',
          boardId: 'bb',
          pins: { positive: seat('b10'), negative: seat('b14') },
        },
        rotation: 0,
        settings: { capacitance: 100e-6 },
      },
    ],
    wires: [
      ...leads,
      wire(
        'w1',
        { type: 'hole', boardId: 'bb', holeId: 'tp2' },
        { type: 'hole', boardId: 'bb', holeId: 'c5' },
        '#d62828',
      ),
      wire(
        'w2',
        { type: 'hole', boardId: 'bb', holeId: 'c14' },
        { type: 'hole', boardId: 'bb', holeId: 'tn2' },
        '#1d1d1d',
      ),
    ],
  },
  /** A red LED straight across 9 V: burns out at once. */
  ledNoResistor: {
    boards: [board],
    components: [
      battery,
      {
        id: 'led',
        definitionId: 'led',
        placement: {
          type: 'board',
          boardId: 'bb',
          pins: { anode: seat('a10'), cathode: seat('a11') },
        },
        rotation: 0,
        settings: { colour: 'red' },
      },
    ],
    wires: [
      ...leads,
      wire(
        'w1',
        { type: 'hole', boardId: 'bb', holeId: 'tp2' },
        { type: 'hole', boardId: 'bb', holeId: 'b10' },
        '#d62828',
      ),
      wire(
        'w2',
        { type: 'hole', boardId: 'bb', holeId: 'b11' },
        { type: 'hole', boardId: 'bb', holeId: 'tn2' },
        '#1d1d1d',
      ),
    ],
  },
} satisfies Record<string, Circuit>;

export type DemoCircuitName = keyof typeof demoCircuits;
