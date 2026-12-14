import { describe, expect, it } from 'vitest';

import { hallSensor, ldr } from '.';
import {
  COLOUR_PRESETS,
  colourHex,
  colourPresetOf,
  colourReading,
  colourStimulus,
  colourValue,
  isColourValue,
  parseColourHex,
  srgbToLinear,
  stimulusText,
  stimulusValueProblem,
} from './stimulus-colour';
import type { ComponentDefinition, StimulusSchema } from './types';
import { validateComponentDefinition } from './validate';

describe('colour Stimulus values (#222, ADR-0088)', () => {
  it('rounds and clamps channels and brightness', () => {
    expect(colourValue(300, -4, 12.6, 1.5)).toEqual({ r: 255, g: 0, b: 13, brightness: 1 });
    expect(colourValue(1, 2, 3)).toEqual({ r: 1, g: 2, b: 3, brightness: 1 });
    expect(colourValue(Number.NaN, 0, 0, -1)).toEqual({ r: 0, g: 0, b: 0, brightness: 0 });
  });

  it('tells a well-formed colour from anything else', () => {
    expect(isColourValue({ r: 0, g: 128, b: 255, brightness: 0.5 })).toBe(true);
    expect(isColourValue({ r: 0, g: 128, b: 256, brightness: 0.5 })).toBe(false);
    expect(isColourValue({ r: 0.5, g: 0, b: 0, brightness: 1 })).toBe(false);
    expect(isColourValue({ r: 0, g: 0, b: 0 })).toBe(false);
    expect(isColourValue({ r: 0, g: 0, b: 0, brightness: 2 })).toBe(false);
    expect(isColourValue(null)).toBe(false);
    expect(isColourValue(5)).toBe(false);
  });

  it('writes and reads hex', () => {
    expect(colourHex(colourValue(0xd8, 0x34, 0x1f))).toBe('#d8341f');
    expect(colourHex(colourValue(0, 0, 0))).toBe('#000000');
    expect(parseColourHex('#D8341F')).toEqual({ r: 0xd8, g: 0x34, b: 0x1f });
    expect(parseColourHex('#fa0')).toEqual({ r: 0xff, g: 0xaa, b: 0 });
    expect(parseColourHex('red')).toBeNull();
    expect(parseColourHex('#12345')).toBeNull();
  });

  it('converts sRGB to linear light', () => {
    expect(srgbToLinear(0)).toBe(0);
    expect(srgbToLinear(255)).toBeCloseTo(1);
    // Mid-grey on screen is about a fifth of the light.
    expect(srgbToLinear(128)).toBeCloseTo(0.2158, 3);
    expect(srgbToLinear(10)).toBeCloseTo(10 / 255 / 12.92);
  });

  it('reads linear channels scaled by brightness, and a clear channel', () => {
    const white = colourReading(colourValue(255, 255, 255, 1));
    expect(white.red).toBeCloseTo(1);
    expect(white.clear).toBeCloseTo(1);
    const dim = colourReading(colourValue(255, 0, 0, 0.25));
    expect(dim).toMatchObject({ r: 255, g: 0, b: 0, brightness: 0.25, green: 0, blue: 0 });
    expect(dim.red).toBeCloseTo(0.25);
    expect(dim.clear).toBeCloseTo(0.2126 * 0.25);
  });

  it("reads a sensor's colour Stimulus, falling back when it isn't a colour", () => {
    const tomato = colourValue(0xd8, 0x34, 0x1f, 0.5);
    expect(colourStimulus({ colour: tomato })).toMatchObject(tomato);
    expect(colourStimulus({ front: tomato }, 'front')).toMatchObject(tomato);
    expect(colourStimulus({ colour: 3 })).toMatchObject({ r: 0, g: 0, b: 0, brightness: 0 });
    expect(colourStimulus(undefined, 'colour', tomato).r).toBe(0xd8);
  });

  it('has the nine presets the issue names, all different, and finds them by colour', () => {
    expect(COLOUR_PRESETS.map((p) => p.id)).toEqual([
      'red',
      'green',
      'blue',
      'yellow',
      'white',
      'black',
      'skin',
      'ripeTomato',
      'unripeTomato',
    ]);
    expect(new Set(COLOUR_PRESETS.map((p) => colourHex(p.value))).size).toBe(9);
    for (const p of COLOUR_PRESETS) {
      expect(colourPresetOf(p.value)).toBe(p.id);
      // Brightness doesn't change which colour it is.
      expect(colourPresetOf({ ...p.value, brightness: 0.3 })).toBe(p.id);
    }
    expect(colourPresetOf(colourValue(1, 2, 3))).toBeUndefined();
  });

  it('logs a colour as short text and leaves other values as they are', () => {
    expect(stimulusText(colourValue(255, 0, 0, 0.5))).toBe('#ff0000@0.5');
    expect(stimulusText(3)).toBe(3);
    expect(stimulusText(true)).toBe(true);
  });

  it('checks a value against its Stimulus schema', () => {
    const colour: StimulusSchema = { type: 'colour', default: colourValue(0, 0, 0) };
    const number: StimulusSchema = {
      type: 'number',
      unit: 'lx',
      default: 1,
      min: 0,
      max: 10,
      step: 1,
    };
    const flag: StimulusSchema = { type: 'boolean', default: false };
    expect(stimulusValueProblem(colour, colourValue(1, 2, 3, 0.5))).toBeNull();
    expect(stimulusValueProblem(colour, 5)).toBe('type');
    expect(stimulusValueProblem(colour, { r: 1, g: 2, b: 3, brightness: 7 })).toBe('range');
    expect(stimulusValueProblem(number, 5)).toBeNull();
    expect(stimulusValueProblem(number, 11)).toBe('range');
    expect(stimulusValueProblem(number, colourValue(1, 2, 3))).toBe('type');
    expect(stimulusValueProblem(flag, true)).toBeNull();
    expect(stimulusValueProblem(flag, 1)).toBe('type');
  });
});

describe('colour Stimuli in definitions', () => {
  const withColour = (
    definition: ComponentDefinition,
    colour: StimulusSchema,
  ): ComponentDefinition => ({
    ...definition,
    id: 'colour-test',
    stimuli: { ...definition.stimuli, colour },
  });

  it('accepts one a digital block reads', () => {
    const ok = withColour(hallSensor, { type: 'colour', default: colourValue(255, 255, 255) });
    expect(validateComponentDefinition(ok)).toEqual([]);
  });

  it('rejects a malformed default', () => {
    const bad = withColour(hallSensor, {
      type: 'colour',
      default: { r: 300, g: 0, b: 0, brightness: 1 },
    });
    expect(validateComponentDefinition(bad).join()).toMatch(/default is not a colour/);
  });

  it("rejects a resistance that follows a colour: that's for sensor logic", () => {
    const def = withColour(ldr, { type: 'colour', default: colourValue(0, 0, 0) });
    const bad: ComponentDefinition = {
      ...def,
      electrical: def.electrical.map((p) =>
        p.kind === 'resistor' && p.response
          ? { ...p, response: { ...p.response, stimulus: 'colour' } }
          : p,
      ),
    };
    expect(validateComponentDefinition(bad).join()).toMatch(/can't follow the colour Stimulus/);
  });
});
