import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';

import type { Component } from '../../model/circuit';
import {
  COLOUR_PRESETS,
  colourValue,
  hallSensor,
  rfidRc522,
  RFID_TAGS,
  type ComponentDefinition,
  type StimulusValue,
} from '../../model/definitions';
import { PICTURES, pictureIndex } from '../../model/definitions/stimulus-picture';
import { colourPresetLabel, colourText, pictureLabel, stimulusChoiceLabel } from './setting-text';
import StimulusControls from './StimulusControls.svelte';

/** Test only: a sensor with a colour in front of it (#222). */
const definition: ComponentDefinition = {
  ...hallSensor,
  id: 'colour-test',
  stimuli: { colour: { type: 'colour', default: colourValue(255, 255, 255, 0.5) } },
};
const component: Component = {
  id: 's1',
  definitionId: 'colour-test',
  placement: { type: 'bench', position: { x: 0, y: 0, z: 0 } },
  rotation: 0,
  settings: {},
};

function controls(value?: StimulusValue) {
  return render(StimulusControls, {
    props: {
      component,
      definition,
      idPrefix: 'test',
      value: () => value,
      set: () => {},
    },
  }).body;
}

describe('colour Stimulus words (#222)', () => {
  it('names a preset and gives its hex, so colour is never the only cue', () => {
    expect(colourText(colourValue(0xd8, 0x34, 0x1f, 0.4))).toBe('Ripe tomato (#D8341F)');
    expect(colourText(colourValue(1, 2, 3))).toBe('Custom colour (#010203)');
  });

  it('names every preset', () => {
    for (const p of COLOUR_PRESETS) expect(colourPresetLabel(p.id)).not.toBe('');
  });
});

describe('StimulusControls: a colour Stimulus (#222)', () => {
  it('shows the default as a swatch with its name and hex, and the brightness', () => {
    const body = controls();
    expect(body).toMatch(/<legend[^>]*>Colour<\/legend>/);
    expect(body).toContain('White (#FFFFFF)');
    expect(body).toMatch(/class="swatch[^"]*"[^>]*style="background-color: #ffffff;"/);
    expect(body).toMatch(/type="range"[^>]*value="50"/);
    expect(body).toContain('aria-valuetext="50 %"');
  });

  it('labels the picker and the brightness slider', () => {
    const body = controls();
    expect(body).toMatch(/<label for="test-s1-stimulus-colour-pick"[^>]*>Pick any colour<\/label>/);
    expect(body).toMatch(/id="test-s1-stimulus-colour-pick"[^>]*type="color"[^>]*value="#ffffff"/);
    expect(body).toMatch(
      /<label for="test-s1-stimulus-colour-brightness"[^>]*>Brightness \(%\)<\/label>/,
    );
  });

  it('offers the nine presets as named buttons, the current one pressed', () => {
    const body = controls(colourValue(0x7f, 0xa8, 0x3a, 1));
    expect(body).toContain('role="group" aria-label="Presets"');
    const buttons = [...body.matchAll(/<button[^>]*data-preset="([a-zA-Z]+)"[^>]*>/g)];
    expect(buttons.map((b) => b[1])).toEqual(COLOUR_PRESETS.map((p) => p.id));
    const pressed = buttons.filter((b) => b[0].includes('aria-pressed="true"')).map((b) => b[1]);
    expect(pressed).toEqual(['unripeTomato']);
    for (const name of ['Red', 'Black', 'Skin', 'Ripe tomato', 'Unripe tomato'])
      expect(body).toContain(name);
    expect(body).toContain('Unripe tomato (#7FA83A)');
  });

  it('shows a custom colour as custom, with no preset pressed', () => {
    const body = controls(colourValue(1, 2, 3, 0.25));
    expect(body).toContain('Custom colour (#010203)');
    expect(body).not.toContain('aria-pressed="true"');
    expect(body).toMatch(/type="range"[^>]*value="25"/);
  });
});

describe('StimulusControls: a picture Stimulus (#279, ADR-0114)', () => {
  /** Test only: a camera with a picture in front of it. */
  const camera: ComponentDefinition = {
    ...hallSensor,
    id: 'camera-test',
    stimuli: { picture: { type: 'picture', default: pictureIndex('wall') } },
  };

  function pictureControls(value: StimulusValue | undefined) {
    return render(StimulusControls, {
      props: { component, definition: camera, idPrefix: 'test', value: () => value, set: () => {} },
    }).body;
  }

  it('names every built-in picture', () => {
    for (const p of PICTURES) expect(pictureLabel(p.id)).not.toBe(p.id);
    expect(pictureLabel('redBall')).toBe('Red ball');
  });

  it('offers every picture as a named button with a thumbnail, in a labelled group', () => {
    const body = pictureControls(undefined);
    expect(body).toMatch(/<legend[^>]*>Picture in front of the camera<\/legend>/);
    const buttons = [...body.matchAll(/<button[^>]*data-picture="([a-zA-Z]+)"[^>]*>/g)];
    expect(buttons.map((b) => b[1])).toEqual(PICTURES.map((p) => p.id));
    expect(body.match(/<canvas[^>]*class="thumb[^"]*"[^>]*aria-hidden="true"/g)).toHaveLength(
      PICTURES.length,
    );
    for (const p of PICTURES) expect(body).toContain(pictureLabel(p.id));
  });

  it('presses the default picture, or the chosen one', () => {
    const pressed = (body: string) =>
      [...body.matchAll(/<button[^>]*data-picture="([a-zA-Z]+)"[^>]*>/g)]
        .filter((b) => b[0].includes('aria-pressed="true"'))
        .map((b) => b[1]);
    expect(pressed(pictureControls(undefined))).toEqual(['wall']);
    expect(pressed(pictureControls(pictureIndex('redBall')))).toEqual(['redBall']);
    // A value that is no picture falls back to the default.
    expect(pressed(pictureControls(99))).toEqual(['wall']);
  });
});

describe('StimulusControls: a choice Stimulus (#241)', () => {
  const reader: Component = { ...component, id: 'r1', definitionId: rfidRc522.id };
  const choice = (value?: StimulusValue) =>
    render(StimulusControls, {
      props: {
        component: reader,
        definition: rfidRc522,
        idPrefix: 'test',
        value: () => value,
        set: () => {},
      },
    }).body;

  it('names the RFID tag Stimulus and shows each tag as a button, the held one pressed', () => {
    const body = choice(2);
    expect(body).toMatch(/<legend[^>]*>Tag at the reader<\/legend>/);
    for (const tag of RFID_TAGS) expect(body).toContain(`data-testid="stimulus-tag-${tag}"`);
    expect(body).toMatch(
      /aria-pressed="true"[^>]*data-testid="stimulus-tag-fob"|data-testid="stimulus-tag-fob"[^>]*aria-pressed="true"/,
    );
    expect(body).toMatch(
      /aria-pressed="false"[^>]*data-testid="stimulus-tag-card"|data-testid="stimulus-tag-card"[^>]*aria-pressed="false"/,
    );
  });

  it('gives every tag a label', () => {
    for (const tag of RFID_TAGS) expect(stimulusChoiceLabel('tag', tag)).not.toBe('');
    expect(stimulusChoiceLabel('tag', 'fob')).toBe('Key fob');
  });
});
