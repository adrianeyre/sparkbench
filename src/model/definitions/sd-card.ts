import type { ComponentDefinition, PinDefinition } from './types';

/**
 * The microSD card module (#248, ADR-0107): the common level-shifted 5 V
 * breakout, with a 3.3 V regulator for the card and a 74LVC125-style buffer
 * that takes 3.3 V or 5 V logic on SCK, MOSI and CS and sends MISO back at
 * 3.3 V. It talks SPI (ADR-0082), and its card holds a pretend FAT
 * filesystem that lives in the Run and is empty at Reset, as the pretend
 * network does (ADR-0064). Electrically it is its supply draw and a digital
 * block (`src/sim/sd-card.ts`) that answers the board through the bus hub.
 */

const pin = (id: string, name: string, nameKey: string, x: number): PinDefinition => ({
  id,
  name,
  nameKey,
  offset: { x, z: 0 },
});

/**
 * The module's regulator needs about 4.5 V in to give the card its 3.3 V: on
 * a 3.3 V supply the card gets too little and doesn't answer.
 */
export const SD_MODULE_MIN_SUPPLY = 4.5;

/** A microSD card module: SPI on a six-pin header, with a card that can be taken out. */
export const microsdModule: ComponentDefinition = {
  id: 'microsd-module',
  nameKey: 'component.microsdModule.name',
  descriptionKey: 'component.microsdModule.description',
  category: 'ic',
  group: 'microcontrollers',
  geometry: { kind: 'sdCardModule' },
  // The header's order on the common module: GND, VCC, MISO, MOSI, SCK, CS.
  pins: [
    pin('gnd', 'GND', 'pin.ground', 0),
    pin('vcc', 'VCC', 'pin.supply', 1),
    pin('miso', 'MISO', 'pin.mcu.labelled', 2),
    pin('mosi', 'MOSI', 'pin.mcu.labelled', 3),
    pin('sck', 'SCK', 'pin.mcu.labelled', 4),
    pin('cs', 'CS', 'pin.mcu.labelled', 5),
  ],
  settings: {},
  stimuli: {
    // The card is in its socket at the start of a Run; taking it out loses every message.
    cardInserted: { type: 'boolean', default: true },
  },
  electrical: [
    // The regulator's quiescent current and the idle card: about 6 mA at 5 V.
    { id: 'draw', kind: 'resistor', terminals: ['vcc', 'gnd'], resistance: 820 },
    {
      id: 'card',
      kind: 'digitalBlock',
      logic: 'sdCard',
      inputs: {
        sck: { terminal: 'sck' },
        mosi: { terminal: 'mosi' },
        miso: { terminal: 'miso' },
        cs: { terminal: 'cs' },
      },
      outputs: {},
      power: { vcc: 'vcc', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 50,
      params: { minSupply: SD_MODULE_MIN_SUPPLY },
    },
  ],
  // Made for 5 V (4.5–5.5 V); much more, or the supply reversed, damages the regulator and buffer.
  ratings: { maxVoltage: 7, maxReverseVoltage: 0.5, ratedPrimitive: 'draw', whenDamaged: 'open' },
  referencePin: 'gnd',
};

export const sdCardComponents: readonly ComponentDefinition[] = [microsdModule];
