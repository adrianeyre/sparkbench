/** A low-voltage gate motor that stops at its limit switch (#198): a breadboard Circuit. */
import type { BoardCircuit } from '../types';

export const GATE: BoardCircuit = {
  board: {
    supply: { def: 'battery', settings: { voltage: 9 } },
    parts: [
      { id: 'limit', def: 'limit-switch', pins: { '1': '+', '2': 'hit' } },
      {
        id: 'relay',
        def: 'relay',
        pins: { coil1: 'hit', coil2: '-', com: '+', nc: 'drive', no: 'spare' },
      },
      { id: 'flyback', def: 'diode', pins: { anode: '-', cathode: 'hit' } },
      { id: 'motor', def: 'dc-motor', pins: { positive: 'drive', negative: '-' } },
    ],
  },
};
