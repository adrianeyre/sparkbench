import {
  LED_EMISSION_COEFFICIENT,
  LED_SATURATION_CURRENT,
  LED_SERIES_RESISTANCE,
} from './components';
import type {
  BoardBody,
  BoardProfile,
  ComponentDefinition,
  DigitalBlockPrimitive,
  GeometryRecipe,
  LightDefinition,
  PinDefinition,
  PrimitiveDefinition,
  RatedChannel,
} from './types';

/**
 * Builds a Microcontroller board or Single-board computer definition from its
 * profile and header layout (ADR-0065). Every board is the same electrical
 * shape (ADR-0005, ADR-0014): one digital block running the board's Program
 * plus ordinary primitives.
 *
 * - The board is powered from USB: each supply rail is a voltage source to GND.
 * - Every I/O Pin is a block input (read against the Logic voltage rail's
 *   thresholds, or by the ADC) and a block output. The output drives an
 *   internal Node through the block's 1 Ω driver, then a 24 Ω resistor to the
 *   Pin: 25 Ω in all. That resistor carries exactly the Pin's current, so it is
 *   the rated channel: too much current is an over-current Fault naming the
 *   Pin, and the Pin goes dead for the Run. Too much voltage on it is an
 *   over-voltage Fault (#164).
 * - The on-board LED sits on its Pin through 1 kΩ (from the Logic voltage rail
 *   when LOW lights it), and a power LED on the Logic voltage rail.
 */

/** Total output resistance of an I/O Pin (Ω): the 1 Ω driver plus the 24 Ω Pin resistor. */
export const BOARD_DRIVER_RESISTANCE = 1;
export const BOARD_PIN_RESISTANCE = 24;
/** The internal pull-up for INPUT_PULLUP (Ω). */
export const BOARD_PULLUP_RESISTANCE = 35_000;
/** How far above its Logic voltage a Pin can go before it is damaged (V), as on datasheets. */
export const OVER_VOLTAGE_MARGIN = 0.3;
/** A 5 V-tolerant Pin is rated to 5 V plus the margin. */
export const FIVE_VOLT_TOLERANT = 5;

/** Internal Node a Pin's output driver sits on, before its Pin resistor. */
export const driverNode = (pin: string): string => `#o${pin.replace(/^#/, '')}`;
/** The Pin resistor primitive (the rated channel) for an I/O Pin. */
export const pinResistor = (pin: string): string => `p${pin.replace(/^#/, '')}`;

/** A row of header Pins: ids in order along the row (null for a gap), at row offset `z`. */
export interface HeaderRow {
  readonly z: number;
  readonly pins: readonly (string | null)[];
  /** First column (default 0). */
  readonly x?: number;
  /** Direction along the row: 1 (default) or −1. */
  readonly step?: number;
  /** Runs across the board (along z) instead, from (x, z). */
  readonly across?: boolean;
}

export interface SupplyRail {
  readonly pin: string;
  readonly volts: number;
  readonly seriesResistance: number;
}

export interface BoardSpec {
  readonly id: string;
  readonly nameKey: string;
  readonly descriptionKey: string;
  readonly geometry: GeometryRecipe;
  readonly profile: BoardProfile;
  readonly rows: readonly HeaderRow[];
  /** The rail the Logic voltage comes from (the block's supply). */
  readonly logicRail: string;
  readonly rails: readonly SupplyRail[];
  /** Ground Pins; all but the first are joined to it inside the board. */
  readonly grounds: readonly string[];
  /** Pins joined inside the board to an I/O Pin (a Uno's SDA and A4). */
  readonly joined?: readonly (readonly [string, string])[];
  /** Pins with no function in a Run, each loaded lightly to ground so they never float. */
  readonly passive?: readonly string[];
  /** Pin id → shown name, where it differs from the id (GND2 → GND). */
  readonly names?: Readonly<Record<string, string>>;
  /** Pin id → name key, where `pinKey` would get it wrong. */
  readonly nameKeys?: Readonly<Record<string, string>>;
  /** Rated-channel name keys by Pin; default `channel.pin.named:<name>`. */
  readonly channelKey?: (pin: string, name: string) => string;
  /** Whether the board has a power LED (default true; the Pico has none). */
  readonly powerLed?: boolean;
  /** The on-board LED's series resistor (Ω, default 1 kΩ; less for a blue LED at 3.3 V). */
  readonly ledResistance?: number;
  /** Colour of the on-board LED. */
  readonly ledColour?: 'yellow' | 'green' | 'red' | 'blue' | 'white';
  readonly program: NonNullable<ComponentDefinition['program']>;
  readonly propagationDelay?: number;
  /** The printed circuit board and its Board features (#180). */
  readonly body?: BoardBody;
  /** Sits on the Bench beside the breadboard with header sockets or pins (#166), not in its Holes. */
  readonly bench?: { readonly headers: 'sockets' | 'pins' };
}

/** The Pin's user-facing name. */
export function boardPinName(spec: Pick<BoardSpec, 'names'>, id: string): string {
  return spec.names?.[id] ?? id.replace(/_\d+$/, '');
}

function defaultPinKey(spec: BoardSpec, id: string): string {
  const fixed = spec.nameKeys?.[id];
  if (fixed) return fixed;
  if (spec.grounds.includes(id)) return 'pin.ground';
  if (spec.profile.usb?.pin === id) return 'pin.mcu.usb';
  const rail = spec.rails.find((r) => r.pin === id);
  if (rail) return rail.volts >= 4.5 ? 'pin.mcu.fiveVolts' : 'pin.mcu.threeVolts';
  const io = spec.profile.io.find((p) => p.pin === id);
  if (io?.adc !== undefined) return 'pin.mcu.analog';
  if (io) return 'pin.mcu.digital';
  return 'pin.mcu.labelled';
}

/** The definition's Pins from its header rows. */
function headerPins(spec: BoardSpec): PinDefinition[] {
  const out: PinDefinition[] = [];
  for (const row of spec.rows) {
    const start = row.x ?? 0;
    const step = row.step ?? 1;
    row.pins.forEach((id, i) => {
      if (id === null) return;
      const along = start + i * step;
      out.push({
        id,
        name: boardPinName(spec, id),
        nameKey: defaultPinKey(spec, id),
        offset: row.across ? { x: start, z: row.z + i * step } : { x: along, z: row.z },
        // Nothing has to be connected: an unused Pin is just an input.
        optional: true,
      });
    });
  }
  return out;
}

/** Builds the board's definition. */
export function defineBoard(spec: BoardSpec): ComponentDefinition {
  const profile = spec.profile;
  const ioPins = profile.io.map((p) => p.pin);
  const external = ioPins.filter((p) => !p.startsWith('#'));
  const block: DigitalBlockPrimitive = {
    id: 'mcu',
    kind: 'digitalBlock',
    logic: 'microcontroller',
    inputs: Object.fromEntries(ioPins.map((pin) => [pin, { terminal: pin }])),
    outputs: Object.fromEntries(ioPins.map((pin) => [pin, { terminal: driverNode(pin) }])),
    power: { vcc: spec.logicRail, gnd: spec.grounds[0]! },
    // A few clock cycles.
    propagationDelay: spec.propagationDelay ?? 125e-9,
    outputResistance: BOARD_DRIVER_RESISTANCE,
    params: {
      pullupResistance: BOARD_PULLUP_RESISTANCE,
      pwmFrequency: profile.pwmFrequency,
      ...(profile.fastPwm && { pwmFrequencyFast: profile.fastPwm.frequency }),
      inputThreshold: (profile.inputThreshold.low + profile.inputThreshold.high) / 2,
      inputHysteresis: (profile.inputThreshold.high - profile.inputThreshold.low) / 2,
    },
  };
  const gnd = spec.grounds[0]!;
  const led = profile.io.find((p) => p.number === profile.ledBuiltin);
  const colour = spec.ledColour ?? 'yellow';
  const diode = (id: string, anode: string, cathode: string, c: string): PrimitiveDefinition => ({
    id,
    kind: 'diode',
    terminals: [anode, cathode],
    saturationCurrent: LED_SATURATION_CURRENT[c as keyof typeof LED_SATURATION_CURRENT],
    emissionCoefficient: LED_EMISSION_COEFFICIENT,
    seriesResistance: LED_SERIES_RESISTANCE,
  });
  const electrical: PrimitiveDefinition[] = [
    // USB power through the board's regulators.
    ...spec.rails.map((rail, i): PrimitiveDefinition => ({
      id: i === 0 ? 'supply' : `supply${i}`,
      kind: 'voltageSource',
      terminals: [rail.pin, gnd],
      voltage: rail.volts,
      seriesResistance: rail.seriesResistance,
    })),
    ...(spec.passive ?? []).map((pin): PrimitiveDefinition => ({
      id: `load${pin}`,
      kind: 'resistor',
      terminals: [pin, gnd],
      resistance: 1e6,
    })),
    ...(spec.joined ?? []).map(([a, b]): PrimitiveDefinition => ({
      id: `join${b}`,
      kind: 'resistor',
      terminals: [a, b],
      resistance: 0.01,
    })),
    // The USB socket (ADR-0071): its 5 V, so a USB link powers the board at the other end.
    ...(profile.usb
      ? [
          {
            id: 'usbPower',
            kind: 'resistor',
            terminals: [profile.usb.pin, usbRail(spec)],
            resistance: 0.1,
          } satisfies PrimitiveDefinition,
        ]
      : []),
    block,
    ...ioPins.map((pin): PrimitiveDefinition => ({
      id: pinResistor(pin),
      kind: 'resistor',
      terminals: [driverNode(pin), pin],
      resistance: BOARD_PIN_RESISTANCE,
    })),
  ];
  if (led) {
    // Active high: Pin → 1 kΩ → LED → GND. Active low: rail → 1 kΩ → LED → Pin.
    if (profile.ledActiveLow) {
      electrical.push(
        {
          id: 'ledLResistor',
          kind: 'resistor',
          terminals: [spec.logicRail, '#ledL'],
          resistance: spec.ledResistance ?? 1000,
        },
        diode('ledL', '#ledL', led.pin, colour),
      );
    } else {
      electrical.push(
        {
          id: 'ledLResistor',
          kind: 'resistor',
          terminals: [led.pin, '#ledL'],
          resistance: spec.ledResistance ?? 1000,
        },
        diode('ledL', '#ledL', gnd, colour),
      );
    }
  }
  const powerLed = spec.powerLed ?? true;
  if (powerLed)
    electrical.push(
      {
        id: 'ledPowerResistor',
        kind: 'resistor',
        terminals: [spec.logicRail, '#ledOn'],
        resistance: 1000,
      },
      diode('ledPower', '#ledOn', gnd, 'green'),
    );

  const pins = headerPins(spec);
  const nameOf = (pin: string) => boardPinName(spec, pin);
  const ratedChannels: RatedChannel[] = [
    ...external.map((pin) => ({
      primitive: pinResistor(pin),
      nameKey: spec.channelKey?.(pin, nameOf(pin)) ?? `channel.pin.named:${nameOf(pin)}`,
    })),
    // The 5 V pin is USB's 5 V through the board's fuse: about 500 mA (#233), so a long
    // LED strip off it is an over-current Fault.
    ...spec.rails.flatMap((rail, i) =>
      rail.volts >= 4.5
        ? [
            {
              primitive: i === 0 ? 'supply' : `supply${i}`,
              nameKey: `channel.pin.named:${nameOf(rail.pin)}`,
              maxCurrent: BOARD_FIVE_VOLT_MAX_CURRENT,
              surgeTime: BOARD_FUSE_TIME,
            },
          ]
        : [],
    ),
  ];
  // About 3 mA through 1 kΩ is full brightness for the small on-board LEDs.
  const lights: LightDefinition[] = [
    ...(led ? [{ primitive: 'ledL', colour, fullCurrent: 0.003 }] : []),
    ...(powerLed ? [{ primitive: 'ledPower', colour: 'green', fullCurrent: 0.003 }] : []),
  ];
  const grounds = spec.grounds;
  return {
    id: spec.id,
    nameKey: spec.nameKey,
    descriptionKey: spec.descriptionKey,
    category: 'microcontroller',
    group: 'microcontrollers',
    geometry: spec.geometry,
    pins,
    settings: {},
    electrical,
    ratings: { maxCurrent: BOARD_PIN_MAX_CURRENT, ratedChannels, whenDamaged: 'open' },
    lights,
    ...(grounds.length > 1 && { internalShorts: [grounds] }),
    referencePin: gnd,
    program: spec.program,
    board: profile,
    ...(spec.body && { boardBody: spec.body }),
    ...(spec.bench && { mount: 'bench' as const, headers: spec.bench.headers }),
  };
}

/** The rail a board's USB socket joins: its 5 V supply rail (else its first). */
function usbRail(spec: BoardSpec): string {
  return (spec.rails.find((r) => r.volts >= 4.5) ?? spec.rails[0]!).pin;
}

/** Most current a board's 5 V pin gives before its USB fuse trips (A, #233). */
export const BOARD_FIVE_VOLT_MAX_CURRENT = 0.5;
/**
 * How long the fuse takes to notice (s): the current is averaged over this
 * first, so a capacitor charging at switch-on is no Fault but a long LED strip is.
 */
export const BOARD_FUSE_TIME = 0.05;

/** Absolute maximum current out of or into one I/O Pin (A). */
export const BOARD_PIN_MAX_CURRENT = 0.04;

/**
 * The highest voltage an I/O Pin takes without damage (V): its Logic voltage
 * (or 5 V when it is 5 V-tolerant) plus a small margin (#164).
 */
export function pinVoltageLimit(profile: BoardProfile, pin: string): number {
  const io = profile.io.find((p) => p.pin === pin);
  const rated = io?.fiveVoltTolerant ? FIVE_VOLT_TOLERANT : profile.logicVoltage;
  return rated + OVER_VOLTAGE_MARGIN;
}
