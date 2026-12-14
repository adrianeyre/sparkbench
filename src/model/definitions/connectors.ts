import { IC_PIN_KEY } from './logic-sensors';
import type { ComponentDefinition, PinDefinition } from './types';

/**
 * Connectors (#290): the parts that change how a build is wired rather than
 * what it does. Each one only joins Nets: a screw terminal's clamp is its Pin,
 * an IC socket's contacts take a chip's Pins, a crocodile clip grips any Pin,
 * lead or Hole, and a JST-XH plug joins each lead to its header Pin. All
 * generic look-alikes, with their real pitches and pinouts.
 *
 * The power connectors (the DC barrel jack, the USB-C breakout and the 9 V
 * battery snap) bring in the supply plugged into them from off the Bench (a
 * wall adapter, a USB charger, a 9 V battery), as Settings, and are rated for
 * the current their contacts carry, so a short through one is a Fault.
 */

const pin = (
  id: string,
  name: string,
  nameKey: string,
  x: number,
  z = 0,
  optional = false,
): PinDefinition => ({ id, name, nameKey, offset: { x, z }, ...(optional && { optional }) });

const names = (key: string) => ({
  nameKey: `component.${key}.name`,
  descriptionKey: `component.${key}.description`,
});

// ---------------------------------------------------------------------------
// Screw terminal blocks (5.08 mm pitch)
// ---------------------------------------------------------------------------

/**
 * A PCB screw terminal block at 5.08 mm (0.2 in) pitch, so its Pins sit two
 * Holes apart: a rising-cage clamp on each Pin takes a stripped Wire end.
 * Two entries rather than a Setting, because the number of Pins differs.
 */
function screwTerminal(ways: 2 | 3): ComponentDefinition {
  return {
    id: `screw-terminal-${ways}`,
    ...names(`screwTerminal${ways}`),
    category: 'reference',
    group: 'connectors',
    geometry: { kind: 'screwTerminal', params: { ways } },
    pins: Array.from({ length: ways }, (_, i) => pin(String(i + 1), 'Terminal', IC_PIN_KEY, i * 2)),
    settings: {},
    electrical: [],
  };
}

export const screwTerminal2 = screwTerminal(2);
export const screwTerminal3 = screwTerminal(3);

// ---------------------------------------------------------------------------
// Power in: DC barrel jack, USB-C breakout, 9 V battery snap
// ---------------------------------------------------------------------------

/**
 * A 2.1 mm DC barrel jack (PCB mount) with a wall adapter plugged in. Its
 * three solder pins: the centre pin (tip), the sleeve, and the sleeve switch,
 * which springs away from the sleeve when a plug is in (so it joins nothing
 * here). Most adapters are centre-positive; a centre-negative one feeds the
 * circuit backwards. Rated 2 A.
 */
export const dcBarrelJack: ComponentDefinition = {
  id: 'dc-barrel-jack',
  ...names('dcBarrelJack'),
  category: 'source',
  group: 'connectors',
  geometry: { kind: 'dcBarrelJack' },
  pins: [
    // Along the plug: the centre pin at the back, the sleeve at the front; the
    // switch lug off to one side.
    pin('tip', 'Tip', 'pin.mcu.labelled', 0),
    pin('sleeve', 'Sleeve', 'pin.mcu.labelled', 2),
    pin('switch', 'Switch', 'pin.mcu.labelled', 1, 2, true),
  ],
  settings: {
    voltage: {
      type: 'number',
      unit: 'V',
      default: 9,
      min: 3,
      max: 24,
      allowed: [5, 6, 9, 12, 24],
    },
    polarity: {
      type: 'enum',
      options: ['centre-positive', 'centre-negative'],
      default: 'centre-positive',
    },
  },
  electrical: [
    {
      id: 'adapter',
      kind: 'voltageSource',
      terminals: ['tip', 'sleeve'],
      voltage: {
        product: [
          { setting: 'voltage' },
          { lookup: 'polarity', table: { 'centre-positive': 1, 'centre-negative': -1 } },
        ],
      },
      seriesResistance: 0.3,
    },
  ],
  ratings: { maxCurrent: 2, continuousCurrent: 1.5, whenDamaged: 'open' },
  referencePin: 'sleeve',
};

/**
 * A USB-C breakout board: a USB-C socket on a small PCB with its pins brought
 * out at 2.54 mm. With a USB cable from a charger plugged in, VBUS is 5 V; the
 * two 5.1 kΩ resistors from CC1 and CC2 to ground are what tell a charger to
 * turn it on. D+ and D− are the data pair. Rated 3 A (a USB-C cable's limit).
 */
export const usbCBreakout: ComponentDefinition = {
  id: 'usb-c-breakout',
  ...names('usbCBreakout'),
  category: 'source',
  group: 'connectors',
  geometry: { kind: 'usbCBreakout' },
  pins: [
    pin('vbus', 'VBUS', 'pin.mcu.labelled', 0),
    pin('gnd', 'GND', 'pin.ground', 1),
    pin('cc1', 'CC1', 'pin.mcu.labelled', 2, 0, true),
    pin('cc2', 'CC2', 'pin.mcu.labelled', 3, 0, true),
    pin('dp', 'D+', 'pin.mcu.labelled', 4, 0, true),
    pin('dm', 'D−', 'pin.mcu.labelled', 5, 0, true),
  ],
  settings: { cable: { type: 'boolean', default: true } },
  electrical: [
    {
      id: 'vbus',
      kind: 'voltageSource',
      terminals: ['vbus', 'gnd'],
      voltage: { product: [5, { flag: 'cable' }] },
      seriesResistance: 0.1,
    },
    { id: 'rd1', kind: 'resistor', terminals: ['cc1', 'gnd'], resistance: 5100 },
    { id: 'rd2', kind: 'resistor', terminals: ['cc2', 'gnd'], resistance: 5100 },
  ],
  ratings: { maxCurrent: 3, continuousCurrent: 3, ratedPrimitive: 'vbus', whenDamaged: 'open' },
  referencePin: 'gnd',
};

/**
 * A 9 V battery snap: a press-stud clip with a red and a black lead, the leads'
 * tinned ends in the Board. With a 9 V battery clipped on (the Setting), the
 * leads carry its 9 V. The thin leads are rated 1 A, so a short is a Fault.
 */
export const batterySnap: ComponentDefinition = {
  id: 'battery-snap-9v',
  ...names('batterySnap9v'),
  category: 'source',
  group: 'connectors',
  geometry: { kind: 'batterySnap' },
  pins: [pin('positive', '+', 'pin.positive', 0), pin('negative', '−', 'pin.negative', 0, 1)],
  settings: { battery: { type: 'boolean', default: true } },
  electrical: [
    {
      id: 'battery',
      kind: 'voltageSource',
      terminals: ['positive', 'negative'],
      voltage: { product: [9, { flag: 'battery' }] },
      seriesResistance: 1.5,
    },
  ],
  ratings: { maxCurrent: 1, continuousCurrent: 0.5, whenDamaged: 'open' },
  referencePin: 'negative',
};

// ---------------------------------------------------------------------------
// Joining: DIP IC socket, crocodile clip lead, JST-XH leads, banana sockets
// ---------------------------------------------------------------------------

/**
 * A 16-pin DIP IC socket (0.3 in wide, 2.54 mm pitch, dual-wipe contacts). A
 * chip sits in it: the chip's Pins go in the socket's contacts, so it can be
 * pulled out and swapped without desoldering. An 8- or 14-pin chip fits at
 * the pin-1 end. Its notch marks pin 1, like a chip's.
 */
export const dipIcSocket: ComponentDefinition = {
  id: 'dip-ic-socket',
  ...names('dipIcSocket'),
  category: 'reference',
  group: 'connectors',
  geometry: { kind: 'dipSocket', params: { pins: 16 } },
  pins: Array.from({ length: 16 }, (_, i) => {
    const number = i + 1;
    return pin(
      String(number),
      'Contact',
      IC_PIN_KEY,
      number <= 8 ? i : 16 - number,
      number <= 8 ? 0 : -3,
    );
  }),
  settings: {},
  electrical: [],
  socket: true,
};

/**
 * A crocodile clip lead: a flexible insulated lead with a spring clip at each
 * end, lying on the Bench. Each clip grips one thing, any Pin, lead or Hole,
 * by a Wire from the clip's end (drawn as the lead, with the clip on what it
 * grips), and the lead joins the two.
 */
export const crocodileClipLeads: ComponentDefinition = {
  id: 'crocodile-clip-leads',
  ...names('crocodileClipLeads'),
  category: 'reference',
  group: 'connectors',
  mount: 'bench',
  geometry: { kind: 'crocodileLead' },
  pins: [pin('end1', 'A', 'pin.end1', 0), pin('end2', 'B', 'pin.end2', 12)],
  settings: {
    colour: {
      type: 'enum',
      options: ['red', 'black', 'green', 'yellow', 'white', 'blue'],
      default: 'red',
    },
  },
  electrical: [],
  internalShorts: [['end1', 'end2']],
  clips: true,
};

/**
 * JST-XH leads: a 2-pin JST-XH-style header (2.50 mm pitch) in the Board, with
 * the mating plug in it and two leads whose tinned ends go in the Board too.
 * Each lead joins its header Pin through the plug. Pin 1 is marked on the
 * housing.
 */
export const jstXhLeads: ComponentDefinition = {
  id: 'jst-xh-leads',
  ...names('jstXhLeads'),
  category: 'reference',
  group: 'connectors',
  geometry: { kind: 'jstXhLeads' },
  pins: [
    pin('1', 'Header', IC_PIN_KEY, 0),
    pin('2', 'Header', IC_PIN_KEY, 1),
    pin('lead1', 'Lead 1', 'pin.lead1', 0, -4),
    pin('lead2', 'Lead 2', 'pin.lead2', 1, -4),
  ],
  settings: {},
  electrical: [],
  internalShorts: [
    ['1', 'lead1'],
    ['2', 'lead2'],
  ],
};

/**
 * A pair of 4 mm banana sockets (binding posts), red and black, on a small
 * bracket whose solder tags go in the Board 20.32 mm apart. A test lead from a
 * bench supply or a meter plugs in on top.
 */
export const bananaSockets: ComponentDefinition = {
  id: 'banana-sockets',
  ...names('bananaSockets'),
  category: 'reference',
  group: 'connectors',
  geometry: { kind: 'bananaSockets' },
  pins: [pin('red', 'Red', 'pin.positive', 0), pin('black', 'Black', 'pin.negative', 8)],
  settings: {},
  electrical: [],
};

/** In parts-drawer order. */
export const connectorComponents: readonly ComponentDefinition[] = [
  screwTerminal2,
  screwTerminal3,
  dcBarrelJack,
  usbCBreakout,
  batterySnap,
  dipIcSocket,
  crocodileClipLeads,
  jstXhLeads,
  bananaSockets,
];

/** How each is drawn on the schematic (as in `LIBRARY_SCHEMATIC`). */
export const CONNECTOR_SCHEMATIC: Readonly<
  Record<
    string,
    {
      readonly symbol?: string;
      readonly block?: { readonly name: string; readonly dip: boolean };
      readonly prefix: string;
    }
  >
> = {
  'screw-terminal-2': { block: { name: 'TERMINAL', dip: false }, prefix: 'J' },
  'screw-terminal-3': { block: { name: 'TERMINAL', dip: false }, prefix: 'J' },
  'dc-barrel-jack': { block: { name: 'DC JACK', dip: false }, prefix: 'J' },
  'usb-c-breakout': { block: { name: 'USB-C', dip: false }, prefix: 'J' },
  'battery-snap-9v': { symbol: 'battery', prefix: 'BT' },
  'dip-ic-socket': { block: { name: 'SOCKET', dip: true }, prefix: 'XU' },
  'crocodile-clip-leads': { block: { name: 'CLIP LEAD', dip: false }, prefix: 'W' },
  'jst-xh-leads': { block: { name: 'JST-XH', dip: false }, prefix: 'J' },
  'banana-sockets': { block: { name: '4 mm', dip: false }, prefix: 'J' },
};
