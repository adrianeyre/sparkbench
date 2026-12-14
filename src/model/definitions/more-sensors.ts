import { names } from './extras';
import { pictureIndex } from './stimulus-picture';
import type {
  ComponentDefinition,
  DigitalBlockPrimitive,
  PinDefinition,
  PrimitiveDefinition,
  Ratings,
  StimulusSchema,
} from './types';

/**
 * Liquid, weather, sound and other sensors (#283, ADR-0100): the parts of
 * garden, weather-station, sound and security projects.
 *
 * - **Liquid probes**: a pH probe on its PH-4502C-style board, a TDS (total
 *   dissolved solids) probe and a turbidity sensor. Each puts out a voltage
 *   an analog Pin reads, from its Stimulus along the real board's curve
 *   (`liquidProbe` logic, `src/sim/more-sensors.ts`).
 * - **Weather**: a cup anemometer and a tipping-bucket rain gauge, each a
 *   reed switch on two wires that a magnet closes once a turn or a tip
 *   (`reedPulser`), and a wind vane, a ladder of resistors that a magnet
 *   picks one of by the direction (a resistor that follows its Stimulus).
 * - **Microphones**: MAX4466 (adjustable gain) and MAX9814 (automatic gain)
 *   modules and a bare electret capsule, whose outputs swing round a bias
 *   with a sound Stimulus's level and tone (`analogMic`); and an INMP441 on
 *   the I2S bus (ADR-0100), which the board reads with an I2S library. None
 *   of them ever hears the computer's microphone, and nothing plays.
 * - **Security**: an optical fingerprint reader on serial (the Adafruit
 *   Fingerprint protocol, `fingerprintReader`) with an enrolled-finger
 *   Stimulus, and a Geiger counter that pulls its output low for each count,
 *   at random at the rate its radiation Stimulus gives (`geigerTube`).
 * - **Camera**: an OV7670 module on its 18-pin header, configured over SCCB
 *   (I2C at 0x21) and seeing the picture Stimulus (ADR-0114) on its parallel
 *   data Pins (`ov7670`).
 *
 * Each module's supply draw carries its voltage Faults (`ratings`): the
 * 3.3 V-only INMP441 and OV7670 are damaged by 5 V.
 */

const pin = (
  id: string,
  name: string,
  x: number,
  nameKey = 'pin.mcu.labelled',
  optional = false,
  z = 0,
): PinDefinition => ({ id, name, nameKey, offset: { x, z }, ...(optional && { optional }) });

const resistor = (id: string, a: string, b: string, resistance: number): PrimitiveDefinition => ({
  id,
  kind: 'resistor',
  terminals: [a, b],
  resistance,
});

/** A supply up to `max` V (a Fault warns from 80 % of it); reversed, the module is damaged. */
const supplyRatings = (max: number, rated = 'draw'): Ratings => ({
  maxVoltage: max,
  maxReverseVoltage: 0.3,
  ratedPrimitive: rated,
  whenDamaged: 'open',
});

const block = (
  logic: DigitalBlockPrimitive['logic'],
  inputs: DigitalBlockPrimitive['inputs'],
  outputs: DigitalBlockPrimitive['outputs'],
  power: DigitalBlockPrimitive['power'],
  params: DigitalBlockPrimitive['params'] = {},
): DigitalBlockPrimitive => ({
  id: 'sensor',
  kind: 'digitalBlock',
  logic,
  inputs,
  outputs,
  power,
  propagationDelay: 1e-6,
  outputResistance: 50,
  params,
});

/**
 * An analog output driven by the logic: two resistances from OUT, to the
 * supply and to ground, which the logic sets as a divider (ADR-0115), so OUT
 * sits at the voltage it works out with about 1 kΩ behind it.
 */
const ANALOG_OUT_TOTAL = 4_000;
const analogOutputs = (out: string, vcc: string): DigitalBlockPrimitive['outputs'] => ({
  top: { terminal: out, type: 'resistance', to: vcc, initial: ANALOG_OUT_TOTAL / 2 },
  bottom: { terminal: out, type: 'resistance', initial: ANALOG_OUT_TOTAL / 2 },
});

/** What `liquidProbe` and `analogMic` know each part by (their `kind` param). */
export const LIQUID_PROBE_KIND = { ph: 0, tds: 1, turbidity: 2 } as const;
export const ANALOG_MIC_KIND = { max4466: 0, max9814: 1, electret: 2 } as const;

// ---------------------------------------------------------------------------
// Liquid probes
// ---------------------------------------------------------------------------

/** The pH board's PO: 2.5 V at pH 7 on a 5 V supply, 0.18 V less per pH unit up. */
export const PH_NEUTRAL_VOLTS = 2.5;
export const PH_VOLTS_PER_UNIT = 0.18;

const WATER_TEMPERATURE: StimulusSchema = {
  type: 'number',
  unit: '°C',
  default: 25,
  min: 0,
  max: 60,
  step: 0.5,
};

/**
 * A pH probe on its PH-4502C-style board: a glass electrode on a cable to a
 * BNC socket, and a board with an op-amp that turns the electrode's tiny
 * voltage into PO, 2.5 V at pH 7 and 0.18 V less for each pH unit up (acid
 * reads higher). Six header Pins: TO (a thermistor's voltage, for the
 * water's temperature), DO (high once the pH passes the limit Setting), PO,
 * two GNDs and V+ (5 V).
 */
export const phSensor: ComponentDefinition = {
  id: 'ph-sensor',
  ...names('phSensor'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'moreSensor', params: { style: 'ph' } },
  pins: [
    pin('to', 'TO', 0, 'pin.mcu.labelled', true),
    pin('do', 'DO', 1, 'pin.mcu.labelled', true),
    pin('po', 'PO', 2, 'pin.analogOutput'),
    pin('gnd', 'G', 3, 'pin.ground'),
    pin('gnd2', 'G', 4, 'pin.ground', true),
    pin('vcc', 'V+', 5, 'pin.supply'),
  ],
  internalShorts: [['gnd', 'gnd2']],
  settings: {
    // The limit trimmer: DO goes high once the pH is at or above it.
    limit: { type: 'number', unit: 'pH', default: 8, min: 0, max: 14 },
  },
  stimuli: {
    ph: { type: 'number', unit: 'pH', default: 7, min: 0, max: 14, step: 0.1 },
    temperature: WATER_TEMPERATURE,
  },
  electrical: [
    // About 5 mA for the op-amps and the power LED.
    resistor('draw', 'vcc', 'gnd', 1_000),
    // TO: a 10 kΩ NTC thermistor over a 10 kΩ resistor, so TO rises as the water warms.
    {
      id: 'thermistor',
      kind: 'resistor',
      terminals: ['vcc', 'to'],
      resistance: 10_000,
      response: { stimulus: 'temperature', curve: { type: 'beta', r25: 10_000, beta: 3950 } },
    },
    resistor('toLoad', 'to', 'gnd', 10_000),
    block(
      'liquidProbe',
      { po: { terminal: 'po' } },
      { ...analogOutputs('po', 'vcc'), do: { terminal: 'do' } },
      { vcc: 'vcc', gnd: 'gnd' },
      { kind: LIQUID_PROBE_KIND.ph, limit: { setting: 'limit' } },
    ),
  ],
  // V+ 5 V ± 0.2 V; much above 6 V damages the op-amps.
  ratings: supplyRatings(6.5),
  referencePin: 'gnd',
};

/** The TDS board's curve (25 °C): ppm = (133.42 V³ − 255.86 V² + 857.39 V) × 0.5. */
export const tdsFromVolts = (v: number): number =>
  (133.42 * v ** 3 - 255.86 * v ** 2 + 857.39 * v) * 0.5;

/**
 * A TDS meter: a two-pin probe in the water on a cable to a small board that
 * drives it with AC and puts out A, 0–2.3 V for 0–1000 ppm of dissolved
 * solids, along the board's cubic curve. Warmer water conducts better, so
 * the reading rises about 2 % per °C over 25 °C until a Program corrects it.
 * Pins: A, + (3.3–5.5 V) and −.
 */
export const tdsSensor: ComponentDefinition = {
  id: 'tds-sensor',
  ...names('tdsSensor'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'moreSensor', params: { style: 'tds' } },
  pins: [
    pin('a', 'A', 0, 'pin.analogOutput'),
    pin('vcc', '+', 1, 'pin.supply'),
    pin('gnd', '-', 2, 'pin.ground'),
  ],
  settings: {},
  stimuli: {
    tds: { type: 'number', unit: 'ppm', default: 150, min: 0, max: 1000, step: 5 },
    temperature: WATER_TEMPERATURE,
  },
  electrical: [
    // 3–6 mA.
    resistor('draw', 'vcc', 'gnd', 1_000),
    block(
      'liquidProbe',
      { a: { terminal: 'a' } },
      analogOutputs('a', 'vcc'),
      { vcc: 'vcc', gnd: 'gnd' },
      { kind: LIQUID_PROBE_KIND.tds },
    ),
  ],
  ratings: supplyRatings(6.5),
  referencePin: 'gnd',
};

/** The turbidity board's curve (5 V): NTU = −1120.4 V² + 5742.3 V − 4352.9, 4.2 V in clear water. */
export const turbidityFromVolts = (v: number): number => -1120.4 * v * v + 5742.3 * v - 4352.9;

/**
 * A turbidity sensor: an infrared LED and a phototransistor facing each
 * other across a gap in a clear probe. The cloudier the water, the less
 * light gets across, so OUT falls from about 4.2 V in clear water (0 NTU)
 * to about 2.6 V at 3000 NTU (on 5 V). Pins: OUT, VCC (5 V) and GND.
 */
export const turbiditySensor: ComponentDefinition = {
  id: 'turbidity-sensor',
  ...names('turbiditySensor'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'moreSensor', params: { style: 'turbidity' } },
  pins: [
    pin('out', 'OUT', 0, 'pin.analogOutput'),
    pin('vcc', 'VCC', 1, 'pin.supply'),
    pin('gnd', 'GND', 2, 'pin.ground'),
  ],
  settings: {},
  stimuli: {
    turbidity: { type: 'number', unit: 'NTU', default: 0, min: 0, max: 3000, step: 10 },
  },
  electrical: [
    // About 30 mA, mostly the IR LED.
    resistor('draw', 'vcc', 'gnd', 170),
    block(
      'liquidProbe',
      { out: { terminal: 'out' } },
      analogOutputs('out', 'vcc'),
      { vcc: 'vcc', gnd: 'gnd' },
      { kind: LIQUID_PROBE_KIND.turbidity },
    ),
  ],
  ratings: supplyRatings(6.5),
  referencePin: 'gnd',
};

// ---------------------------------------------------------------------------
// Weather: anemometer, wind vane, rain gauge
// ---------------------------------------------------------------------------

/** The anemometer's reed switch closes once a turn: 2.4 km/h of wind is one turn a second. */
export const ANEMOMETER_KMH_PER_HZ = 2.4;
/** Each tip of the rain gauge's bucket is 0.2794 mm of rain. */
export const RAIN_MM_PER_TIP = 0.2794;
/** How long the rain gauge's reed stays closed as the bucket tips past (s). */
export const RAIN_CLOSED_FOR = 0.05;
/** The block inside a two-wire sensor runs off this, between an internal node and wire B. */
const SENSE_SUPPLY = 5;

/**
 * A reed switch on two wires that the logic opens and closes (`reedPulser`):
 * a resistance from A to B, with the block's own small supply on B so it
 * works whatever the wires are joined to.
 */
const reedSwitch = (
  closed: { readonly duty: number } | { readonly time: number },
  perHz: number,
): PrimitiveDefinition[] => [
  {
    id: 'sense',
    kind: 'voltageSource',
    terminals: ['#vdd', 'b'],
    voltage: SENSE_SUPPLY,
    seriesResistance: 10,
  },
  resistor('senseLoad', '#vdd', 'b', 1e6),
  block(
    'reedPulser',
    {},
    { reed: { terminal: 'a', type: 'resistance', to: 'b', initial: 1e9 } },
    { vcc: '#vdd', gnd: 'b' },
    'duty' in closed ? { duty: closed.duty, perHz } : { closedTime: closed.time, perHz },
  ),
];

/**
 * A cup anemometer: three cups on a spindle with a magnet that closes a
 * reed switch once a turn, on a cable whose two wires end in tinned leads.
 * The switch closes once a second for every 2.4 km/h of wind; a Program
 * counts the closures on a Pin with a pull-up.
 */
export const anemometer: ComponentDefinition = {
  id: 'anemometer',
  ...names('anemometer'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'moreSensor', params: { style: 'anemometer' } },
  pins: [pin('a', 'A', 0, 'pin.contact1'), pin('b', 'B', 1, 'pin.contact2')],
  settings: {},
  stimuli: {
    wind: { type: 'number', unit: 'km/h', default: 0, min: 0, max: 150, step: 1 },
  },
  // Closed for half of each turn.
  electrical: reedSwitch({ duty: 0.5 }, 1 / ANEMOMETER_KMH_PER_HZ),
};

/** The wind vane's resistances (Ω) for its 16 directions, from north (0°) round by east. */
export const WIND_VANE_OHMS: readonly number[] = [
  33_000, 6_570, 8_200, 891, 1_000, 688, 2_200, 1_410, 3_900, 3_140, 16_000, 14_120, 120_000,
  42_120, 64_900, 21_880,
];

/**
 * A wind vane: a tail that turns a magnet over eight reed switches, each
 * with its own resistor, so it reads one of 16 resistances for its 16
 * directions (between two switches, both close). Two wires: with a 10 kΩ
 * resistor to 5 V it makes a divider an analog Pin reads.
 */
export const windVane: ComponentDefinition = {
  id: 'wind-vane',
  ...names('windVane'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'moreSensor', params: { style: 'windVane' } },
  pins: [pin('a', 'A', 0, 'pin.contact1'), pin('b', 'B', 1, 'pin.contact2')],
  settings: {},
  stimuli: {
    direction: { type: 'number', unit: '°', default: 0, min: 0, max: 337.5, step: 22.5 },
  },
  electrical: [
    {
      id: 'ladder',
      kind: 'resistor',
      terminals: ['a', 'b'],
      resistance: WIND_VANE_OHMS[0]!,
      // Flat across each direction's sector, so the vane snaps to the nearest.
      response: {
        stimulus: 'direction',
        curve: {
          type: 'table',
          points: WIND_VANE_OHMS.flatMap((ohms, i) => [
            [i * 22.5 - 11.2, ohms] as const,
            [i * 22.5 + 11.2, ohms] as const,
          ]),
        },
      },
    },
  ],
};

/**
 * A tipping-bucket rain gauge: a funnel over a little seesaw of two buckets.
 * Each time one fills with 0.2794 mm of rain it tips, and a magnet on it
 * closes a reed switch for a moment. Two wires, counted like the anemometer.
 */
export const rainGauge: ComponentDefinition = {
  id: 'rain-gauge',
  ...names('rainGauge'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'moreSensor', params: { style: 'rainGauge' } },
  pins: [pin('a', 'A', 0, 'pin.contact1'), pin('b', 'B', 1, 'pin.contact2')],
  settings: {},
  stimuli: {
    // Up to a cloudburst: 300 mm/h is a tip every 3.4 s.
    rain: { type: 'number', unit: 'mm/h', default: 0, min: 0, max: 300, step: 1 },
  },
  // `perHz` here is tips a second per mm/h: 1 / (3600 × 0.2794).
  electrical: reedSwitch({ time: RAIN_CLOSED_FOR }, 1 / (3600 * RAIN_MM_PER_TIP)),
};

// ---------------------------------------------------------------------------
// Microphones
// ---------------------------------------------------------------------------

/** How loud it is (dB SPL): a quiet room is about 40, talking 60, a shout 90, very loud 110. */
const SOUND: StimulusSchema = {
  type: 'number',
  unit: 'dB',
  default: 40,
  min: 30,
  max: 120,
  step: 1,
};
/** The sound's pitch (Hz). */
const TONE: StimulusSchema = {
  type: 'number',
  unit: 'Hz',
  default: 440,
  min: 50,
  max: 8_000,
  step: 10,
  logarithmic: true,
};

/**
 * A MAX4466 microphone amplifier module: an electret capsule and an op-amp
 * with a gain trimmer (25× to 125×) on a small board. OUT sits at half the
 * supply and swings with the sound, up to the rails. Pins: OUT, GND, VCC
 * (2.4–5.5 V).
 */
export const max4466Mic: ComponentDefinition = {
  id: 'max4466-mic',
  ...names('max4466Mic'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'moreSensor', params: { style: 'max4466' } },
  pins: [
    pin('out', 'OUT', 0, 'pin.analogOutput'),
    pin('gnd', 'GND', 1, 'pin.ground'),
    pin('vcc', 'VCC', 2, 'pin.supply'),
  ],
  settings: {
    gain: { type: 'number', unit: '×', default: 125, min: 25, max: 125 },
  },
  stimuli: { sound: SOUND, tone: TONE },
  electrical: [
    // About 0.5 mA.
    resistor('draw', 'vcc', 'gnd', 10_000),
    block(
      'analogMic',
      {},
      analogOutputs('out', 'vcc'),
      { vcc: 'vcc', gnd: 'gnd' },
      { kind: ANALOG_MIC_KIND.max4466, gain: { setting: 'gain' } },
    ),
  ],
  ratings: supplyRatings(6.5),
  referencePin: 'gnd',
};

/**
 * A MAX9814 microphone module with automatic gain control: OUT sits at
 * 1.25 V and swings at most 1 V either way, whatever the sound, because the
 * chip turns its gain down for loud sounds. GAIN picks the most gain: to
 * GND 50 dB, to VDD 40 dB, left open 60 dB. AR sets the attack and release
 * (left open here). Pins: AR, OUT, GAIN, VDD (2.7–5.5 V) and GND.
 */
export const max9814Mic: ComponentDefinition = {
  id: 'max9814-mic',
  ...names('max9814Mic'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'moreSensor', params: { style: 'max9814' } },
  pins: [
    pin('ar', 'AR', 0, 'pin.mcu.labelled', true),
    pin('out', 'OUT', 1, 'pin.analogOutput'),
    pin('gain', 'GAIN', 2, 'pin.mcu.labelled', true),
    pin('vdd', 'VDD', 3, 'pin.supply'),
    pin('gnd', 'GND', 4, 'pin.ground'),
  ],
  settings: {},
  stimuli: { sound: SOUND, tone: TONE },
  electrical: [
    // About 3 mA.
    resistor('draw', 'vdd', 'gnd', 1_500),
    // GAIN floats at half the supply inside, which is the 60 dB setting.
    resistor('gainTop', 'vdd', 'gain', 100_000),
    resistor('gainBottom', 'gain', 'gnd', 100_000),
    resistor('arBias', 'ar', 'gnd', 100_000),
    block(
      'analogMic',
      { gain: { terminal: 'gain' } },
      analogOutputs('out', 'vdd'),
      { vcc: 'vdd', gnd: 'gnd' },
      { kind: ANALOG_MIC_KIND.max9814 },
    ),
  ],
  ratings: supplyRatings(6.5),
  referencePin: 'gnd',
};

/** The INMP441's sample rates (Hz). */
export const INMP441_RATES: readonly [number, number] = [7_800, 50_000];

/**
 * An INMP441 MEMS microphone on its round board: a digital microphone that
 * sends 24-bit samples on the I2S bus (ADR-0100). The board drives SCK (the
 * bit clock) and WS; the microphone sends on SD in the left slot with L/R to
 * GND, the right with L/R to VDD. 1.8–3.3 V only: 5 V damages it. Pins in
 * the board's order: L/R, WS, SCK, SD, VDD, GND.
 */
export const inmp441Mic: ComponentDefinition = {
  id: 'inmp441-mic',
  ...names('inmp441Mic'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'moreSensor', params: { style: 'inmp441' } },
  pins: [
    pin('lr', 'L/R', 0),
    pin('ws', 'WS', 1),
    pin('sck', 'SCK', 2, 'pin.clock'),
    pin('sd', 'SD', 3, 'pin.data'),
    pin('vdd', 'VDD', 4, 'pin.supply'),
    pin('gnd', 'GND', 5, 'pin.ground'),
  ],
  settings: {},
  stimuli: { sound: SOUND, tone: TONE },
  electrical: [
    // About 1.4 mA.
    resistor('draw', 'vdd', 'gnd', 2_400),
    // L/R is pulled down on the board: left open, it sends on the left slot.
    resistor('pulldownLr', 'lr', 'gnd', 100_000),
    block(
      'inmp441',
      {
        lr: { terminal: 'lr' },
        ws: { terminal: 'ws' },
        sck: { terminal: 'sck' },
        sd: { terminal: 'sd' },
      },
      {},
      { vcc: 'vdd', gnd: 'gnd' },
      { rateMin: INMP441_RATES[0], rateMax: INMP441_RATES[1] },
    ),
  ],
  // VDD absolute maximum 3.63 V.
  ratings: supplyRatings(4.2),
  referencePin: 'gnd',
};

/**
 * A bare electret microphone capsule (9.7 mm): a charged diaphragm over a
 * tiny JFET whose drain is the + lead; − is joined to the can. It needs a
 * resistor (about 2.2 kΩ) from + to the supply, and then + sits a little
 * below it and wobbles a few millivolts with the sound, which an amplifier
 * (a transistor or op-amp) makes big enough to read.
 */
export const electretMic: ComponentDefinition = {
  id: 'electret-mic',
  ...names('electretMic'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'moreSensor', params: { style: 'electret' } },
  pins: [pin('plus', '+', 0, 'pin.positive'), pin('minus', '-', 1, 'pin.negative')],
  settings: {},
  stimuli: { sound: SOUND, tone: TONE },
  electrical: [
    // The JFET's leakage, which the Fault reads (10 V at most; reversed, the JFET is damaged).
    resistor('draw', 'plus', 'minus', 1e6),
    {
      id: 'sense',
      kind: 'voltageSource',
      terminals: ['#vdd', 'minus'],
      voltage: SENSE_SUPPLY,
      seriesResistance: 10,
    },
    resistor('senseLoad', '#vdd', 'minus', 1e6),
    block(
      'analogMic',
      {},
      { jfet: { terminal: 'plus', type: 'resistance', to: 'minus', initial: 6_800 } },
      { vcc: '#vdd', gnd: 'minus' },
      { kind: ANALOG_MIC_KIND.electret },
    ),
  ],
  ratings: { maxVoltage: 10, maxReverseVoltage: 0.5, ratedPrimitive: 'draw', whenDamaged: 'open' },
  referencePin: 'minus',
};

// ---------------------------------------------------------------------------
// Fingerprint reader, Geiger counter, camera
// ---------------------------------------------------------------------------

/** The fingerprint reader's default baud rate and its 32-bit address and password. */
export const FINGERPRINT_BAUD = 57_600;
/** Fingers the `fingerprint` Stimulus puts on the glass; A and B start enrolled as #1 and #2. */
export const FINGERPRINT_OPTIONS = ['none', 'fingerA', 'fingerB', 'fingerC'] as const;
/** How many fingers its memory holds. */
export const FINGERPRINT_CAPACITY = 127;

/** A regulator to 3.3 V from `vin` onto `#v33` (a zener-referenced pass transistor). */
function regulator3v3(vin: string, gnd: string): PrimitiveDefinition[] {
  return [
    resistor('regBias', vin, '#ref', 4_700),
    {
      id: 'regZener',
      kind: 'diode',
      terminals: [gnd, '#ref'],
      saturationCurrent: 1e-14,
      emissionCoefficient: 1,
      seriesResistance: 1,
      breakdownVoltage: 3.3 + 0.62,
      breakdownCurrent: 1e-4,
    },
    {
      id: 'regPass',
      kind: 'bjt',
      terminals: [vin, '#ref', '#v33'],
      polarity: 'npn',
      saturationCurrent: 1e-13,
      forwardBeta: 400,
      reverseBeta: 1,
    },
    resistor('regLoad', '#v33', gnd, 10_000),
  ];
}

/**
 * An optical fingerprint reader (R307 / AS608 style): a glass prism over a
 * camera, in a small case with a lit window, talking packets over serial
 * at 57600 baud as the Adafruit Fingerprint library expects. Its memory
 * starts with two fingers enrolled (A as #1, B as #2); C is a stranger
 * until a Program enrolls it. WAKEUP goes high while a finger is on the
 * glass. Wires: V+ (3.6–6 V), TX, RX, GND, WAKEUP and 3.3VT (the touch
 * sensor's supply).
 */
export const fingerprintSensor: ComponentDefinition = {
  id: 'fingerprint-sensor',
  ...names('fingerprintSensor'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'moreSensor', params: { style: 'fingerprint' } },
  pins: [
    pin('vin', 'V+', 0, 'pin.supply'),
    pin('tx', 'TX', 1),
    pin('rx', 'RX', 2),
    pin('gnd', 'GND', 3, 'pin.ground'),
    pin('wakeup', 'WAKEUP', 4, 'pin.mcu.labelled', true),
    pin('vt', '3.3VT', 5, 'pin.mcu.labelled', true),
  ],
  settings: {},
  stimuli: {
    fingerprint: { type: 'choice', options: FINGERPRINT_OPTIONS, default: 0 },
  },
  electrical: [
    // About 60 mA while its light is on.
    resistor('draw', 'vin', 'gnd', 85),
    // Its chip runs at 3.3 V, so TX is 3.3 V logic.
    ...regulator3v3('vin', 'gnd'),
    resistor('vtLoad', 'vt', 'gnd', 1e6),
    {
      id: 'reader',
      kind: 'digitalBlock',
      logic: 'fingerprintReader',
      // TX is read too, so the bus hub knows its Net.
      inputs: { rx: { terminal: 'rx' }, tx: { terminal: 'tx' } },
      outputs: { tx: { terminal: 'tx' }, wakeup: { terminal: 'wakeup' } },
      power: { vcc: '#v33', gnd: 'gnd' },
      propagationDelay: 1e-6,
      outputResistance: 100,
      params: { baud: FINGERPRINT_BAUD },
    },
  ],
  ratings: supplyRatings(6.5),
  referencePin: 'gnd',
};

/** A J305 tube's counts per minute for each µSv/h. */
export const GEIGER_CPM_PER_USV = 151.5;
/** How long the module holds its output low for each count (s). */
export const GEIGER_PULSE = 100e-6;

/**
 * A Geiger counter kit (RadiationD-style): a long glass Geiger–Müller tube in
 * clips on a board with its 400 V supply, a buzzer that clicks and an LED
 * that blinks for each count. VIN (the output, despite its name) is pulled
 * up and goes low for about 100 µs a count; counts come at random, about
 * 151.5 a minute for each µSv/h (background is about 0.1 µSv/h). Pins on its
 * three-pin header: GND, 5V and VIN.
 */
export const geigerCounter: ComponentDefinition = {
  id: 'geiger-counter',
  ...names('geigerCounter'),
  category: 'sensor',
  group: 'sensors',
  geometry: { kind: 'moreSensor', params: { style: 'geiger' } },
  pins: [
    pin('gnd', 'GND', 0, 'pin.ground'),
    pin('v5', '5V', 1, 'pin.supply'),
    pin('vin', 'VIN', 2, 'pin.output'),
  ],
  settings: {},
  stimuli: {
    radiation: {
      type: 'number',
      unit: 'µSv/h',
      default: 0.1,
      min: 0.05,
      max: 100,
      step: 0.05,
      logarithmic: true,
    },
  },
  electrical: [
    // About 30 mA for the high-voltage supply.
    resistor('draw', 'v5', 'gnd', 170),
    resistor('pullup', 'v5', 'vin', 10_000),
    block(
      'geigerTube',
      {},
      { vin: { terminal: 'vin', type: 'openDrain' } },
      { vcc: 'v5', gnd: 'gnd' },
      { cpmPerUsv: GEIGER_CPM_PER_USV, pulse: GEIGER_PULSE },
    ),
  ],
  ratings: supplyRatings(6.5),
  referencePin: 'gnd',
};

/** The OV7670's SCCB (I2C) address, and its product ID registers' values. */
export const OV7670_ADDRESS = 0x21;
export const OV7670_PID = 0x76;
export const OV7670_VER = 0x73;

/** The OV7670 module's 2×9 header, pin 1 (3V3) to pin 18 (PWDN), in pairs across the rows. */
const OV7670_PINS: readonly (readonly [string, string, string, boolean])[] = [
  ['v33', '3V3', 'pin.supply', false],
  ['gnd', 'GND', 'pin.ground', false],
  ['sioc', 'SIOC', 'pin.i2c.scl', false],
  ['siod', 'SIOD', 'pin.i2c.sda', false],
  ['vsync', 'VSYNC', 'pin.mcu.labelled', false],
  ['href', 'HREF', 'pin.mcu.labelled', false],
  ['pclk', 'PCLK', 'pin.mcu.labelled', false],
  ['xclk', 'XCLK', 'pin.mcu.labelled', false],
  ['d7', 'D7', 'pin.mcu.labelled', false],
  ['d6', 'D6', 'pin.mcu.labelled', false],
  ['d5', 'D5', 'pin.mcu.labelled', false],
  ['d4', 'D4', 'pin.mcu.labelled', false],
  ['d3', 'D3', 'pin.mcu.labelled', false],
  ['d2', 'D2', 'pin.mcu.labelled', false],
  ['d1', 'D1', 'pin.mcu.labelled', false],
  ['d0', 'D0', 'pin.mcu.labelled', false],
  ['reset', 'RESET', 'pin.mcu.reset', true],
  ['pwdn', 'PWDN', 'pin.mcu.labelled', true],
];

/** The camera's data and sync Pins, which its block reads to know their Nets. */
export const OV7670_BUS_PINS = [
  'vsync',
  'href',
  'pclk',
  'xclk',
  'd0',
  'd1',
  'd2',
  'd3',
  'd4',
  'd5',
  'd6',
  'd7',
] as const;

/**
 * An OV7670 camera module (no FIFO): a 640×480 image sensor behind a lens in
 * a threaded holder, on a square board with a 2×9 header. The board sets it
 * up over SCCB (I2C at 0x21: SIOC and SIOD, which need pull-ups the module
 * hasn't got), drives XCLK, and reads each frame from D0–D7 timed by PCLK,
 * HREF and VSYNC. What it sees is the picture Stimulus (ADR-0114). RESET is
 * pulled high and PWDN low on the board. 3.3 V only: 5 V damages it. It
 * stands on the Bench, wired with jumper Wires, since its header's two rows
 * 2.54 mm apart would short each pair on a breadboard.
 */
export const ov7670Camera: ComponentDefinition = {
  id: 'ov7670-camera',
  ...names('ov7670Camera'),
  category: 'sensor',
  group: 'sensors',
  mount: 'bench',
  geometry: { kind: 'moreSensor', params: { style: 'ov7670' } },
  // Pin 1 and the odd pins on one row, the even pins on the row behind it.
  pins: OV7670_PINS.map(([id, name, key, optional], i) =>
    pin(id, name, Math.floor(i / 2), key, optional, -(i % 2)),
  ),
  settings: {},
  stimuli: { picture: { type: 'picture', default: pictureIndex('face') } },
  electrical: [
    // About 20 mA while streaming.
    resistor('draw', 'v33', 'gnd', 165),
    resistor('pullupReset', 'v33', 'reset', 10_000),
    resistor('pulldownPwdn', 'pwdn', 'gnd', 10_000),
    block(
      'ov7670',
      {
        sioc: { terminal: 'sioc' },
        siod: { terminal: 'siod' },
        reset: { terminal: 'reset' },
        pwdn: { terminal: 'pwdn' },
        ...Object.fromEntries(OV7670_BUS_PINS.map((p) => [p, { terminal: p }])),
      },
      {},
      { vcc: 'v33', gnd: 'gnd' },
      { address: OV7670_ADDRESS },
    ),
  ],
  // DOVDD/AVDD absolute maximum 4.5 V (3.0 V core from its own regulator).
  ratings: supplyRatings(4.2),
  referencePin: 'gnd',
};

/** The #283 Components, in parts-drawer order. */
export const moreSensorComponents: readonly ComponentDefinition[] = [
  phSensor,
  tdsSensor,
  turbiditySensor,
  anemometer,
  windVane,
  rainGauge,
  max4466Mic,
  max9814Mic,
  inmp441Mic,
  electretMic,
  fingerprintSensor,
  ov7670Camera,
  geigerCounter,
];

/** How each is drawn on the schematic (as in `LIBRARY_SCHEMATIC`): a labelled block. */
export const MORE_SENSOR_SCHEMATIC: Readonly<
  Record<
    string,
    {
      readonly symbol?: string;
      readonly block: { readonly name: string; readonly dip: false };
      readonly prefix: string;
    }
  >
> = {
  'ph-sensor': { block: { name: 'pH', dip: false }, prefix: 'U' },
  'tds-sensor': { block: { name: 'TDS', dip: false }, prefix: 'U' },
  'turbidity-sensor': { block: { name: 'TURBIDITY', dip: false }, prefix: 'U' },
  anemometer: { block: { name: 'WIND SPEED', dip: false }, prefix: 'S' },
  'wind-vane': { block: { name: 'WIND DIR', dip: false }, prefix: 'R' },
  'rain-gauge': { block: { name: 'RAIN', dip: false }, prefix: 'S' },
  'max4466-mic': { block: { name: 'MAX4466', dip: false }, prefix: 'U' },
  'max9814-mic': { block: { name: 'MAX9814', dip: false }, prefix: 'U' },
  'inmp441-mic': { block: { name: 'INMP441', dip: false }, prefix: 'U' },
  'electret-mic': { block: { name: 'MIC', dip: false }, prefix: 'MK' },
  'fingerprint-sensor': { block: { name: 'FINGERPRINT', dip: false }, prefix: 'U' },
  'ov7670-camera': { block: { name: 'OV7670', dip: false }, prefix: 'U' },
  'geiger-counter': { block: { name: 'GEIGER', dip: false }, prefix: 'U' },
};
