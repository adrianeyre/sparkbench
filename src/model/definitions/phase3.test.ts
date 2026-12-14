import { describe, expect, it } from 'vitest';
import { onBench } from '../testing/builders';
import { phase3Components } from './builtins';
import { bridgeRectifier, diode, npnTransistor, pnpTransistor, zenerDiode } from './semiconductors';
import { comparator, opAmp } from './ics';
import { primitiveTerminals } from './types';
import {
  DIGIT_SEGMENTS,
  displayedCharacter,
  rgbLedCommonAnode,
  rgbLedCommonCathode,
  SEGMENTS,
  sevenSegmentCommonAnode,
  sevenSegmentCommonCathode,
} from './displays';
import { componentGlow, LIGHT_COLOURS, lightLevel, mixLightColour } from './lights';
import { builtInDefinitions } from '.';
import type { ComponentDefinition, DiodePrimitive } from './types';
import { validateComponentDefinition } from './validate';

/** Definitions for semiconductors, ICs and displays (#65, #66, #69, #71, #77). */

const pinNames = (def: ComponentDefinition) => def.pins.map((p) => [p.id, p.name]);
const primitive = (def: ComponentDefinition, id: string) => {
  const p = def.electrical.find((e) => e.id === id);
  if (!p) throw new Error(`no primitive ${id}`);
  return p;
};

describe('every new definition', () => {
  it.each(phase3Components.map((d) => [d.id, d] as const))('%s validates', (_, def) => {
    expect(validateComponentDefinition(def)).toEqual([]);
  });

  it('is in the built-in registry', () => {
    for (const def of phase3Components) expect(builtInDefinitions.component(def.id)).toBe(def);
  });
});

describe('diodes (#65)', () => {
  it('diode and zener Pins are anode and cathode, conducting anode → cathode', () => {
    for (const def of [diode, zenerDiode]) {
      expect(pinNames(def)).toEqual([
        ['anode', 'A'],
        ['cathode', 'K'],
      ]);
      expect(def.electrical[0]).toMatchObject({ kind: 'diode', terminals: ['anode', 'cathode'] });
    }
  });

  it('the zener breaks down at its Setting', () => {
    const d = primitive(zenerDiode, 'd') as DiodePrimitive;
    expect(d.breakdownVoltage).toEqual({ setting: 'voltage' });
    expect(zenerDiode.settings.voltage).toMatchObject({ default: 5.1 });
  });

  it('the bridge rectifier has +, ~, ~, − Pins and four diodes steering both inputs', () => {
    expect(pinNames(bridgeRectifier).map(([id]) => id)).toEqual([
      'positive',
      'ac1',
      'ac2',
      'negative',
    ]);
    const terminals = bridgeRectifier.electrical.map((e) => primitiveTerminals(e));
    expect(terminals).toEqual(
      expect.arrayContaining([
        ['ac1', 'positive'],
        ['ac2', 'positive'],
        ['negative', 'ac1'],
        ['negative', 'ac2'],
      ]),
    );
  });
});

describe('transistors (#66)', () => {
  it('NPN and PNP have emitter, base and collector Pins (TO-92 order) and one BJT', () => {
    for (const [def, polarity] of [
      [npnTransistor, 'npn'],
      [pnpTransistor, 'pnp'],
    ] as const) {
      expect(def.pins.map((p) => p.id)).toEqual(['emitter', 'base', 'collector']);
      expect(def.electrical).toEqual([
        expect.objectContaining({
          kind: 'bjt',
          polarity,
          terminals: ['collector', 'base', 'emitter'],
        }),
      ]);
      expect(def.ratings).toMatchObject({ maxPower: 0.625 });
    }
  });
});

describe('ICs (#71)', () => {
  it('the op-amp has the 741 DIP-8 pinout', () => {
    expect(opAmp.pins.map((p) => p.id)).toEqual([
      'null1',
      'inm',
      'inp',
      'vneg',
      'null2',
      'out',
      'vpos',
      'nc',
    ]);
  });

  it('the comparator has the LM393 DIP-8 pinout, with open-collector outputs', () => {
    expect(comparator.pins.map((p) => p.id)).toEqual([
      'out1',
      'in1m',
      'in1p',
      'gnd',
      'in2p',
      'in2m',
      'out2',
      'vcc',
    ]);
    // Each output is only a transistor's collector: nothing pulls it high.
    for (const out of ['out1', 'out2']) {
      const touching = comparator.electrical.filter((e) =>
        (primitiveTerminals(e) as readonly string[]).includes(out),
      );
      expect(touching).toEqual([expect.objectContaining({ kind: 'bjt', polarity: 'npn' })]);
    }
  });
});

describe('7-segment display (#69)', () => {
  it.each([
    ['common cathode', sevenSegmentCommonCathode, 'cathode'],
    ['common anode', sevenSegmentCommonAnode, 'anode'],
  ] as const)('%s: every segment is an LED on its own Pin', (_, def, common) => {
    for (const s of SEGMENTS) {
      expect(def.pins.find((p) => p.id === s)).toBeDefined();
      const led = primitive(def, s);
      expect(led.kind).toBe('diode');
      // Current flows from anode to cathode: segment Pin → COM, or COM → segment Pin.
      expect(primitiveTerminals(led)).toEqual(common === 'cathode' ? [s, 'com1'] : ['com1', s]);
    }
    expect(def.internalShorts).toEqual([['com1', 'com2']]);
    expect(def.ratings?.ratedChannels?.map((c) => c.primitive)).toEqual([...SEGMENTS]);
  });

  it('uses the standard pinout: e d COM c dp on one row, g f COM a b on the other', () => {
    const at = (id: string) => sevenSegmentCommonCathode.pins.find((p) => p.id === id)!.offset;
    expect(['e', 'd', 'com1', 'c', 'dp'].map((id) => at(id))).toEqual(
      [0, 1, 2, 3, 4].map((x) => ({ x, z: 0 })),
    );
    expect(['g', 'f', 'com2', 'a', 'b'].map((id) => at(id))).toEqual(
      [0, 1, 2, 3, 4].map((x) => ({ x, z: -6 })),
    );
  });

  it('reads the character shown from the lit segments', () => {
    expect(displayedCharacter(['a', 'b', 'c'])).toEqual({ character: '7', point: false });
    expect(displayedCharacter(['c', 'b', 'a', 'dp'])).toEqual({ character: '7', point: true });
    expect(displayedCharacter([])).toEqual({ character: '', point: false });
    expect(displayedCharacter(['a', 'g'])).toEqual({ character: null, point: false });
    for (const [character, segments] of Object.entries(DIGIT_SEGMENTS))
      expect(displayedCharacter(segments).character).toBe(character);
  });
});

describe('RGB LED (#77)', () => {
  it.each([
    ['common cathode', rgbLedCommonCathode, 'cathode'],
    ['common anode', rgbLedCommonAnode, 'anode'],
  ] as const)('%s: R, common, G, B Pins, one LED per channel', (_, def, common) => {
    expect(def.pins.map((p) => p.id)).toEqual(['red', 'common', 'green', 'blue']);
    for (const c of ['red', 'green', 'blue']) {
      expect(primitiveTerminals(primitive(def, c))).toEqual(
        common === 'cathode' ? [c, 'common'] : ['common', c],
      );
      expect(def.lights).toContainEqual(expect.objectContaining({ primitive: c, colour: c }));
    }
  });

  it('equal channels mix to white', () => {
    const [r, g, b] = mixLightColour([
      { colour: LIGHT_COLOURS.red!, level: 0.8 },
      { colour: LIGHT_COLOURS.green!, level: 0.8 },
      { colour: LIGHT_COLOURS.blue!, level: 0.8 },
    ]);
    expect(r).toBeCloseTo(g);
    expect(g).toBeCloseTo(b);
    expect(r).toBeGreaterThan(0.5);
  });

  it('red only looks red', () => {
    const glow = componentGlow(rgbLedCommonCathode, {}, { red: 1, green: 0, blue: 0 });
    expect(glow).toEqual({ colour: [1, 0, 0], level: 1 });
  });

  it('green only looks green, and nothing lit is dark', () => {
    expect(componentGlow(rgbLedCommonCathode, {}, { green: 0.5 }).colour).toEqual([0, 0.5, 0]);
    expect(componentGlow(rgbLedCommonCathode, {}, {})).toEqual({ colour: [0, 0, 0], level: 0 });
  });

  it('brightness follows forward current up to full brightness', () => {
    expect(lightLevel(0.01, 0.02)).toBe(0.5);
    expect(lightLevel(0.05, 0.02)).toBe(1);
    expect(lightLevel(-0.001, 0.02)).toBe(0);
  });

  it('a single-colour LED glows in its colour Setting', () => {
    const led = builtInDefinitions.component('led')!;
    const c = onBench('led', 'led', { colour: 'green' });
    expect(componentGlow(led, c.settings, { d: 1 }).colour).toEqual(LIGHT_COLOURS.green);
  });
});
