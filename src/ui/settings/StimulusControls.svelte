<!--
  A Component's Stimuli (ADR-0022): a light level, a temperature, a magnet or
  obstacle distance; and the household switches and buttons (#193–#196): a
  wall switch or PIR's motion latches on and off, a test or reset button only
  holds while pressed; an IR remote's keys (#234); and a colour in front of a colour sensor (#222,
  ADR-0088): a swatch with its name and hex, a picker, presets and a
  brightness; and the picture in front of a camera (#279, ADR-0114): one
  of the built-in pictures, each a named button with a thumbnail. They belong to the Run: changed live while it
  runs, never saved and never undoable. The keyboard and screen-reader
  equivalent of the gestures on the Bench.
-->
<script lang="ts">
  import type { Component } from '../../model/circuit';
  import type {
    ComponentDefinition,
    StimulusSchema,
    StimulusValue,
  } from '../../model/definitions/types';
  import {
    COLOUR_PRESETS,
    colourHex,
    colourPresetOf,
    colourValue,
    isColourValue,
    parseColourHex,
  } from '../../model/definitions/stimulus-colour';
  import { PICTURES, isPictureValue, type Picture } from '../../model/definitions/stimulus-picture';
  import { m } from '../../paraglide/messages.js';
  import {
    colourPresetLabel,
    colourText,
    pictureLabel,
    stimulusChoiceLabel,
    stimulusLabel,
  } from './setting-text';
  import IrRemoteKeys from './IrRemoteKeys.svelte';

  type NumberSchema = Extract<StimulusSchema, { type: 'number' }>;
  type ColourSchema = Extract<StimulusSchema, { type: 'colour' }>;
  type ChoiceSchema = Extract<StimulusSchema, { type: 'choice' }>;
  type PictureSchema = Extract<StimulusSchema, { type: 'picture' }>;

  interface Props {
    component: Component;
    definition: ComponentDefinition;
    value: (name: string) => StimulusValue | undefined;
    set: (name: string, value: StimulusValue) => void;
    idPrefix: string;
    /** A Run is going (an IR remote's keys say so when not, #234). */
    running?: boolean;
  }
  let { component, definition, value, set, idPrefix, running = true }: Props = $props();

  /** An IR remote's keys (#234): a keypad, one key held at a time. */
  const keypads = $derived(
    Object.entries(definition.stimuli ?? {})
      .filter(([, schema]) => schema.type === 'keys')
      .map(([name]) => name),
  );

  const entries = $derived(
    Object.entries(definition.stimuli ?? {}).filter(
      (entry): entry is [string, NumberSchema] => entry[1].type === 'number',
    ),
  );

  const colours = $derived(
    Object.entries(definition.stimuli ?? {}).filter(
      (entry): entry is [string, ColourSchema] => entry[1].type === 'colour',
    ),
  );

  /** One of a few things (#241): which tag is held to an RFID reader. */
  const choices = $derived(
    Object.entries(definition.stimuli ?? {}).filter(
      (entry): entry is [string, ChoiceSchema] => entry[1].type === 'choice',
    ),
  );

  const choiceOf = (name: string, schema: ChoiceSchema) => {
    const v = value(name);
    return typeof v === 'number' ? v : schema.default;
  };

  const colourOf = (name: string, schema: ColourSchema) => {
    const v = value(name);
    return isColourValue(v) ? v : schema.default;
  };

  /** A camera's picture (#279, ADR-0114): the index of one of `PICTURES`. */
  const pictures = $derived(
    Object.entries(definition.stimuli ?? {}).filter(
      (entry): entry is [string, PictureSchema] => entry[1].type === 'picture',
    ),
  );

  const pictureOf = (name: string, schema: PictureSchema) => {
    const v = value(name);
    return isPictureValue(v) ? v : schema.default;
  };

  /** Thumbnail size in canvas pixels (4:3, like a camera's frame). */
  const THUMB = { w: 40, h: 30 };

  /** Draws a picture into its thumbnail, from the same function a camera reads. */
  function thumbnail(canvas: HTMLCanvasElement, picture: Picture) {
    const g = canvas.getContext('2d');
    if (!g) return;
    const image = g.createImageData(THUMB.w, THUMB.h);
    for (let y = 0; y < THUMB.h; y++)
      for (let x = 0; x < THUMB.w; x++) {
        const [r, gr, b] = picture.at((x + 0.5) / THUMB.w, (y + 0.5) / THUMB.h);
        const i = (y * THUMB.w + x) * 4;
        image.data[i] = r;
        image.data[i + 1] = gr;
        image.data[i + 2] = b;
        image.data[i + 3] = 255;
      }
    g.putImageData(image, 0, 0);
  }

  /** A picked hex keeps the brightness; a preset too. */
  function pick(name: string, schema: ColourSchema, hex: string) {
    const rgb = parseColourHex(hex);
    if (!rgb) return;
    set(name, colourValue(rgb.r, rgb.g, rgb.b, colourOf(name, schema).brightness));
  }

  function lightness(name: string, schema: ColourSchema, percent: number) {
    const c = colourOf(name, schema);
    set(name, colourValue(c.r, c.g, c.b, percent / 100));
  }

  /** Boolean Stimuli that stay where they are put: switches, motion, a GPS fix, smoke and a stop. */
  const LATCHING = new Set(['on', 'motion', 'fix', 'smoke', 'stopped']);
  // `pressed` has its own button in the Settings panel.
  const toggles = $derived(
    Object.entries(definition.stimuli ?? {})
      .filter(([name, schema]) => schema.type === 'boolean' && name !== 'pressed')
      .map(([name]) => name),
  );
  let held = $state<string | null>(null);

  function hold(name: string, down: boolean) {
    if (down ? held === name : held !== name) return;
    held = down ? name : null;
    set(name, down);
  }

  function holdKey(event: KeyboardEvent, name: string, down: boolean) {
    if (event.key !== ' ' && event.key !== 'Enter') return;
    event.preventDefault();
    if (!event.repeat) hold(name, down);
  }

  $effect(() => {
    // Let go of a held button if the panel switches to another Component or closes.
    const id = component.id;
    return () => {
      if (held) set(held, false);
      held = null;
      void id;
    };
  });

  /** Slider positions for a log-scale Stimulus. */
  const LOG_STEPS = 100;

  const current = (name: string, schema: NumberSchema) => Number(value(name) ?? schema.default);

  function toPosition(schema: NumberSchema, x: number): number {
    if (!schema.logarithmic) return x;
    const span = Math.log10(schema.max / schema.min);
    return Math.round((Math.log10(x / schema.min) / span) * LOG_STEPS);
  }

  function fromPosition(schema: NumberSchema, position: number): number {
    if (!schema.logarithmic) return position;
    const span = Math.log10(schema.max / schema.min);
    const raw = schema.min * 10 ** ((position / LOG_STEPS) * span);
    // Two significant figures reads better than 316.2278 lx.
    return Number(raw.toPrecision(2));
  }

  const fieldId = (name: string) => `${idPrefix}-${component.id}-stimulus-${name}`;
  const format = (x: number, unit: string) => m['stimulus.valueText']({ value: String(x), unit });
</script>

{#each keypads as name (name)}
  {@const v = value(name)}
  <IrRemoteKeys
    id={fieldId(name)}
    held={typeof v === 'number' ? v : -1}
    set={(index) => set(name, index)}
    {running}
  />
{/each}

{#each toggles as name (name)}
  {#if LATCHING.has(name)}
    {@const on = value(name) === true}
    <div class="field" data-testid="stimulus-controls">
      <button
        type="button"
        role="switch"
        class="toggle"
        aria-checked={on}
        data-testid="stimulus-{name}"
        data-stimulus={name}
        onclick={() => set(name, !on)}
      >
        {stimulusLabel(name)}
        <span class="state">{on ? m['stimulus.stateOn']() : m['stimulus.stateOff']()}</span>
      </button>
    </div>
  {:else}
    <div class="field" data-testid="stimulus-controls">
      <button
        type="button"
        class="toggle"
        aria-pressed={held === name}
        data-testid="stimulus-{name}"
        data-stimulus={name}
        onpointerdown={(e) => {
          e.currentTarget.setPointerCapture?.(e.pointerId);
          hold(name, true);
        }}
        onpointerup={() => hold(name, false)}
        onpointercancel={() => hold(name, false)}
        onlostpointercapture={() => hold(name, false)}
        onkeydown={(e) => holdKey(e, name, true)}
        onkeyup={(e) => holdKey(e, name, false)}
        onblur={() => hold(name, false)}
        onclick={(e) => e.preventDefault()}
      >
        {stimulusLabel(name)}
        <span class="state">
          {held === name ? m.stimulus_pressed() : m.stimulus_released()}
        </span>
      </button>
    </div>
  {/if}
{/each}

{#each entries as [name, schema] (name)}
  {@const id = fieldId(name)}
  {@const x = current(name, schema)}
  <div class="field" data-testid="stimulus-controls">
    <label for={id}>
      {schema.unit ? `${stimulusLabel(name)} (${schema.unit})` : stimulusLabel(name)}
    </label>
    <div class="row">
      <input
        {id}
        type="range"
        data-stimulus={name}
        min={schema.logarithmic ? 0 : schema.min}
        max={schema.logarithmic ? LOG_STEPS : schema.max}
        step={schema.logarithmic ? 1 : schema.step}
        value={toPosition(schema, x)}
        aria-valuetext={format(x, schema.unit)}
        oninput={(e) => set(name, fromPosition(schema, Number(e.currentTarget.value)))}
      />
      <output for={id} data-testid="stimulus-value">{format(x, schema.unit)}</output>
    </div>
  </div>
{/each}

{#each choices as [name, schema] (name)}
  {@const chosen = choiceOf(name, schema)}
  <fieldset class="field choice" data-testid="stimulus-controls" data-stimulus={name}>
    <legend>{stimulusLabel(name)}</legend>
    <div class="presets" role="group" aria-label={stimulusLabel(name)}>
      {#each schema.options as option, index (option)}
        <button
          type="button"
          class="preset"
          aria-pressed={chosen === index}
          data-testid="stimulus-{name}-{option}"
          data-option={option}
          onclick={() => set(name, index)}
        >
          {stimulusChoiceLabel(name, option)}
        </button>
      {/each}
    </div>
  </fieldset>
{/each}

{#each colours as [name, schema] (name)}
  {@const id = fieldId(name)}
  {@const c = colourOf(name, schema)}
  {@const preset = colourPresetOf(c)}
  {@const percent = Math.round(c.brightness * 100)}
  <fieldset class="field colour" data-testid="stimulus-controls" data-stimulus={name}>
    <legend>{stimulusLabel(name)}</legend>
    <div class="row">
      <!-- The swatch is the one colour not from a token; its name and hex say it in words. -->
      <span class="swatch" style:background-color={colourHex(c)} aria-hidden="true"></span>
      <output for="{id}-pick {id}-brightness" data-testid="stimulus-colour-value">
        {colourText(c)}
      </output>
    </div>
    <div class="row">
      <label for="{id}-pick">{m['stimulus.colourPick']()}</label>
      <input
        id="{id}-pick"
        type="color"
        class="picker"
        data-testid="stimulus-colour-picker"
        value={colourHex(c)}
        oninput={(e) => pick(name, schema, e.currentTarget.value)}
      />
    </div>
    <div class="presets" role="group" aria-label={m['stimulus.colourPresets']()}>
      {#each COLOUR_PRESETS as p (p.id)}
        <button
          type="button"
          class="preset"
          aria-pressed={preset === p.id}
          data-preset={p.id}
          onclick={() => set(name, colourValue(p.value.r, p.value.g, p.value.b, c.brightness))}
        >
          <span class="swatch small" style:background-color={colourHex(p.value)} aria-hidden="true"
          ></span>
          {colourPresetLabel(p.id)}
        </button>
      {/each}
    </div>
    <label for="{id}-brightness">
      {`${m['stimulus.colourBrightness']()} (${m.unit_percent()})`}
    </label>
    <div class="row">
      <input
        id="{id}-brightness"
        type="range"
        data-testid="stimulus-colour-brightness"
        min="0"
        max="100"
        step="5"
        value={percent}
        aria-valuetext={format(percent, m.unit_percent())}
        oninput={(e) => lightness(name, schema, Number(e.currentTarget.value))}
      />
      <output for="{id}-brightness">{format(percent, m.unit_percent())}</output>
    </div>
  </fieldset>
{/each}

{#each pictures as [name, schema] (name)}
  {@const chosen = pictureOf(name, schema)}
  <fieldset class="field picture" data-testid="stimulus-controls" data-stimulus={name}>
    <legend>{stimulusLabel(name)}</legend>
    <div class="pictures">
      {#each PICTURES as picture, index (picture.id)}
        <button
          type="button"
          class="preset picture-choice"
          aria-pressed={chosen === index}
          data-picture={picture.id}
          onclick={() => set(name, index)}
        >
          <!-- The thumbnail is the one colour not from a token; the name says it in words. -->
          <canvas
            class="thumb"
            width={THUMB.w}
            height={THUMB.h}
            aria-hidden="true"
            use:thumbnail={picture}
          ></canvas>
          {pictureLabel(picture.id)}
        </button>
      {/each}
    </div>
  </fieldset>
{/each}

<style>
  .field {
    display: grid;
    gap: var(--space-1);
    margin-bottom: var(--space-3);
    font-size: var(--font-size-sm);
  }

  label {
    font-weight: 600;
  }

  .row {
    display: flex;
    align-items: center;
    gap: var(--space-2);
  }

  .row input {
    flex: 1;
  }

  output {
    min-width: 5em;
    font-variant-numeric: tabular-nums;
    text-align: right;
  }

  .toggle {
    display: flex;
    justify-content: space-between;
    width: 100%;
    padding: var(--space-2) var(--space-3);
    min-height: 44px;
    border: 2px solid var(--color-border);
    user-select: none;
    touch-action: none;
  }

  .toggle[aria-checked='true'],
  .toggle[aria-pressed='true'] {
    border-color: var(--color-accent);
    border-style: inset;
  }

  .toggle .state {
    font-weight: 600;
  }

  fieldset.colour,
  fieldset.choice {
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    padding: var(--space-2);
    min-width: 0;
  }

  fieldset.picture {
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    padding: var(--space-2);
    min-width: 0;
  }

  .pictures {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(7.5rem, 1fr));
    gap: var(--space-1);
  }

  .picture-choice {
    text-align: left;
  }

  .thumb {
    flex: none;
    width: 40px;
    height: 30px;
    /* A border keeps a pale or dark picture's edge visible on any theme. */
    border: 1px solid var(--color-border-strong);
    border-radius: var(--radius-sm);
  }

  legend {
    font-weight: 600;
    padding: 0 var(--space-1);
  }

  .colour output[data-testid='stimulus-colour-value'] {
    text-align: left;
    flex: 1;
  }

  .swatch {
    flex: none;
    width: 2.5rem;
    height: 2.5rem;
    /* A border keeps white and black swatches visible on any theme. */
    border: 1px solid var(--color-border-strong);
    border-radius: var(--radius-sm);
  }

  .swatch.small {
    width: 1rem;
    height: 1rem;
  }

  .picker {
    min-width: 44px;
    min-height: 44px;
    padding: 0;
    border: 1px solid var(--color-border);
    background: transparent;
  }

  .presets {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1);
  }

  .preset {
    display: inline-flex;
    align-items: center;
    gap: var(--space-1);
    min-height: 44px;
    padding: var(--space-1) var(--space-2);
    border: 2px solid var(--color-border);
  }

  .preset[aria-pressed='true'] {
    border-color: var(--color-accent);
    font-weight: 600;
  }

  .toggle:focus-visible,
  .preset:focus-visible,
  input:focus-visible {
    outline: 3px solid var(--color-focus);
    outline-offset: 2px;
  }
</style>
