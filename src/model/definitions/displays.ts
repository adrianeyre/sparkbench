import {
  LED_EMISSION_COEFFICIENT,
  LED_MAX_CURRENT,
  LED_SATURATION_CURRENT,
  LED_SERIES_RESISTANCE,
  LED_TEST_CURRENT,
  type LedColour,
} from './components';
import type {
  ComponentDefinition,
  LightDefinition,
  PinDefinition,
  PrimitiveDefinition,
  RatedChannel,
} from './types';

/**
 * Displays built from LED primitives: the 7-segment display (#69) and the RGB
 * LED (#77), each in common-cathode and common-anode versions. Every segment
 * or colour channel is its own LED: it lights, and burns out, on its own.
 */

export type Common = 'cathode' | 'anode';

const ledPrimitive = (
  id: string,
  colour: LedColour,
  pin: string,
  common: string,
  kind: Common,
): PrimitiveDefinition => ({
  id,
  kind: 'diode',
  terminals: kind === 'cathode' ? [pin, common] : [common, pin],
  saturationCurrent: LED_SATURATION_CURRENT[colour],
  emissionCoefficient: LED_EMISSION_COEFFICIENT,
  seriesResistance: LED_SERIES_RESISTANCE,
});

const channelRatings = (channels: readonly RatedChannel[]) => ({
  maxCurrent: LED_MAX_CURRENT,
  continuousCurrent: LED_TEST_CURRENT,
  ratedChannels: channels,
  whenDamaged: 'open' as const,
});

// ---------------------------------------------------------------------------
// 7-segment display (#69)
// ---------------------------------------------------------------------------

export const SEGMENTS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'dp'] as const;
export type Segment = (typeof SEGMENTS)[number];

/** Segment current (A) at full brightness: displays are bright at about 10 mA. */
export const SEGMENT_FULL_CURRENT = 0.01;

/**
 * Standard 0.56" single-digit pinout (10 pins, two rows 15.24 mm apart):
 * near row 1–5 = e d COM c dp, far row 10–6 = g f COM a b. Both COM Pins are
 * joined inside.
 */
const SEVEN_SEGMENT_PINS: readonly PinDefinition[] = [
  { id: 'e', name: 'e', nameKey: 'pin.segmentE', offset: { x: 0, z: 0 } },
  { id: 'd', name: 'd', nameKey: 'pin.segmentD', offset: { x: 1, z: 0 } },
  { id: 'com1', name: 'COM', nameKey: 'pin.common', offset: { x: 2, z: 0 } },
  { id: 'c', name: 'c', nameKey: 'pin.segmentC', offset: { x: 3, z: 0 } },
  { id: 'dp', name: 'DP', nameKey: 'pin.segmentDp', offset: { x: 4, z: 0 } },
  { id: 'b', name: 'b', nameKey: 'pin.segmentB', offset: { x: 4, z: -6 } },
  { id: 'a', name: 'a', nameKey: 'pin.segmentA', offset: { x: 3, z: -6 } },
  { id: 'com2', name: 'COM', nameKey: 'pin.common', offset: { x: 2, z: -6 } },
  { id: 'f', name: 'f', nameKey: 'pin.segmentF', offset: { x: 1, z: -6 } },
  { id: 'g', name: 'g', nameKey: 'pin.segmentG', offset: { x: 0, z: -6 } },
];

const SEGMENT_NAME_KEYS: Readonly<Record<Segment, string>> = {
  a: 'pin.segmentA',
  b: 'pin.segmentB',
  c: 'pin.segmentC',
  d: 'pin.segmentD',
  e: 'pin.segmentE',
  f: 'pin.segmentF',
  g: 'pin.segmentG',
  dp: 'pin.segmentDp',
};

/** Each segment's LED primitive id is the segment name; its Pin has the same id. */
function sevenSegment(common: Common): ComponentDefinition {
  const name = common === 'cathode' ? 'sevenSegmentCc' : 'sevenSegmentCa';
  return {
    id: `seven-segment-${common === 'cathode' ? 'cc' : 'ca'}`,
    nameKey: `component.${name}.name`,
    descriptionKey: `component.${name}.description`,
    category: 'semiconductor',
    group: 'indicators',
    geometry: { kind: 'sevenSegment', params: { common } },
    pins: SEVEN_SEGMENT_PINS,
    settings: {},
    internalShorts: [['com1', 'com2']],
    electrical: SEGMENTS.map((s) => ledPrimitive(s, 'red', s, 'com1', common)),
    ratings: channelRatings(SEGMENTS.map((s) => ({ primitive: s, nameKey: SEGMENT_NAME_KEYS[s] }))),
    lights: SEGMENTS.map((s): LightDefinition => ({
      primitive: s,
      colour: 'red',
      fullCurrent: SEGMENT_FULL_CURRENT,
    })),
  };
}

export const sevenSegmentCommonCathode: ComponentDefinition = sevenSegment('cathode');
export const sevenSegmentCommonAnode: ComponentDefinition = sevenSegment('anode');

/** The segments lit for each character a 7-segment display can show. */
export const DIGIT_SEGMENTS: Readonly<Record<string, readonly Segment[]>> = {
  '0': ['a', 'b', 'c', 'd', 'e', 'f'],
  '1': ['b', 'c'],
  '2': ['a', 'b', 'd', 'e', 'g'],
  '3': ['a', 'b', 'c', 'd', 'g'],
  '4': ['b', 'c', 'f', 'g'],
  '5': ['a', 'c', 'd', 'f', 'g'],
  '6': ['a', 'c', 'd', 'e', 'f', 'g'],
  '7': ['a', 'b', 'c'],
  '8': ['a', 'b', 'c', 'd', 'e', 'f', 'g'],
  '9': ['a', 'b', 'c', 'd', 'f', 'g'],
  A: ['a', 'b', 'c', 'e', 'f', 'g'],
  b: ['c', 'd', 'e', 'f', 'g'],
  C: ['a', 'd', 'e', 'f'],
  d: ['b', 'c', 'd', 'e', 'g'],
  E: ['a', 'd', 'e', 'f', 'g'],
  F: ['a', 'e', 'f', 'g'],
  '-': ['g'],
};

/**
 * The character shown by a set of lit segments (the decimal point is reported
 * separately), '' when nothing is lit, or null when the pattern is not a character.
 */
export function displayedCharacter(lit: Iterable<string>): {
  readonly character: string | null;
  readonly point: boolean;
} {
  const set = new Set(lit);
  const point = set.delete('dp');
  if (set.size === 0) return { character: '', point };
  for (const [character, segments] of Object.entries(DIGIT_SEGMENTS)) {
    if (segments.length === set.size && segments.every((s) => set.has(s)))
      return { character, point };
  }
  return { character: null, point };
}

// ---------------------------------------------------------------------------
// RGB LED (#77)
// ---------------------------------------------------------------------------

export const RGB_CHANNELS = ['red', 'green', 'blue'] as const;
export type RgbChannel = (typeof RGB_CHANNELS)[number];

/** 5 mm four-leg RGB LED: R, common (longest leg), G, B. */
function rgbLed(common: Common): ComponentDefinition {
  const name = common === 'cathode' ? 'rgbLedCc' : 'rgbLedCa';
  return {
    id: `rgb-led-${common === 'cathode' ? 'cc' : 'ca'}`,
    nameKey: `component.${name}.name`,
    descriptionKey: `component.${name}.description`,
    category: 'semiconductor',
    group: 'indicators',
    geometry: { kind: 'rgbLed', params: { common } },
    pins: [
      { id: 'red', name: 'R', nameKey: 'pin.red', offset: { x: 0, z: 0 } },
      {
        id: 'common',
        name: common === 'cathode' ? 'K' : 'A',
        nameKey: common === 'cathode' ? 'pin.commonCathode' : 'pin.commonAnode',
        offset: { x: 1, z: 0 },
      },
      { id: 'green', name: 'G', nameKey: 'pin.green', offset: { x: 2, z: 0 } },
      { id: 'blue', name: 'B', nameKey: 'pin.blue', offset: { x: 3, z: 0 } },
    ],
    settings: {},
    electrical: RGB_CHANNELS.map((c) => ledPrimitive(c, c, c, 'common', common)),
    ratings: channelRatings(RGB_CHANNELS.map((c) => ({ primitive: c, nameKey: `channel.${c}` }))),
    lights: RGB_CHANNELS.map((c): LightDefinition => ({
      primitive: c,
      colour: c,
      fullCurrent: LED_TEST_CURRENT,
    })),
  };
}

export const rgbLedCommonCathode: ComponentDefinition = rgbLed('cathode');
export const rgbLedCommonAnode: ComponentDefinition = rgbLed('anode');
