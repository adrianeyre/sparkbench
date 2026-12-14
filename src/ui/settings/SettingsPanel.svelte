<!--
  The selected Component's Settings (saved, undoable, ADR-0022) and Stimuli
  (Run only, never saved). Every control has a label with its unit and works
  from the keyboard. A slider drag is one undo step.
-->
<script lang="ts">
  import Dropdown from '../Dropdown.svelte';
  import type { Component, SettingValue } from '../../model/circuit';
  import { settingValue } from '../../model/definitions/params';
  import type { ComponentDefinition, SettingSchema } from '../../model/definitions/types';
  import { m } from '../../paraglide/messages.js';
  import type { CircuitState } from '../circuit-state.svelte';
  import type { RunController } from '../simulation/run-controller.svelte';
  import { formatSi } from '../simulation/format';
  import { SettingEditor, listedValues, sliderStep } from './setting-edit';
  import {
    enumOptionName,
    formatMoney,
    settingLabel,
    stimulusLabel,
    unitSymbol,
  } from './setting-text';
  import { formatSignificant } from '../number-format';
  import StimulusControls from './StimulusControls.svelte';

  interface Props {
    component: Component;
    definition: ComponentDefinition;
    editor: CircuitState;
    run: RunController;
    /** Keeps element ids unique when a page shows several panels (a Lesson's parts). */
    idPrefix?: string;
    /** The panel's heading level, to fit the page's outline. */
    headingLevel?: 3 | 4;
  }

  let {
    component,
    definition,
    editor,
    run,
    idPrefix = 'properties',
    headingLevel = 3,
  }: Props = $props();

  const headingId = $derived(`${idPrefix}-settings-${component.id}`);
  const tag = $derived(`h${headingLevel}`);

  const settingEditor = new SettingEditor((command, options) => editor.apply(command, options));
  const settings = $derived(Object.entries(definition.settings));
  const pressable = $derived(definition.stimuli?.pressed?.type === 'boolean');
  const sensed = $derived(
    Object.entries(definition.stimuli ?? {}).some(
      ([name, schema]) => schema.type === 'number' || name !== 'pressed',
    ),
  );
  let pressed = $state(false);
  /** Other on/off Stimuli (a Robot chassis' bump switches, #206): toggled, not held. */
  const toggles = $derived(
    Object.entries(definition.stimuli ?? {})
      .filter(([name, schema]) => schema.type === 'boolean' && name !== 'pressed')
      .map(([name]) => name),
  );
  const toggled = (name: string) => run.stimulusValue(component.id, name) === true;

  const valueOf = (id: string): SettingValue | undefined =>
    settingValue(definition, component.settings, id);

  function display(id: string, schema: Extract<SettingSchema, { type: 'number' }>, value: number) {
    if (id === 'wiper') return `${Math.round(value * 100)} ${m.unit_percent()}`;
    if (id === 'price') return formatMoney(value);
    return formatSi(value, unitSymbol(schema.unit), 3);
  }

  function press(value: boolean) {
    if (pressed === value) return;
    pressed = value;
    run.setStimulus(component.id, 'pressed', value);
  }

  function pressKey(event: KeyboardEvent, value: boolean) {
    if (event.key !== ' ' && event.key !== 'Enter') return;
    event.preventDefault();
    if (!event.repeat) press(value);
  }

  /** An electricity meter's count this Run (#202): kWh, and its cost at the price Setting. */
  let energy = $state<number | null>(null);
  $effect(() => {
    if (!definition.meter) return;
    const id = component.id;
    const read = () => {
      const kWh = run.samples.at(-1)?.digital?.[id]?.kWh;
      energy = typeof kWh === 'number' ? kWh : null;
    };
    read();
    return run.onSamples(read);
  });
  const cost = $derived(
    energy === null ? null : formatMoney(energy * Number(valueOf('price') ?? 0)),
  );

  $effect(() => {
    // Let go of the button if the panel switches to another Component or closes.
    const id = component.id;
    return () => {
      if (pressed) run.setStimulus(id, 'pressed', false);
      pressed = false;
    };
  });
</script>

<section class="settings" aria-labelledby={headingId} data-testid="settings-panel">
  <svelte:element this={tag} id={headingId}>{m.settings_heading()}</svelte:element>
  {#if settings.length === 0}
    <p class="muted">{m.settings_none()}</p>
  {/if}
  {#each settings as [id, schema] (id)}
    {@const value = valueOf(id)}
    <div class="field">
      {#if schema.type === 'number'}
        {@const list = listedValues(id, schema, typeof value === 'number' ? value : undefined)}
        {#if list}
          <label>
            {settingLabel(id, schema)}
            <Dropdown
              data-testid="setting-{id}"
              data-setting={id}
              value={String(value)}
              options={list.map((option) => ({
                value: String(option),
                label: display(id, schema, option),
              }))}
              onchange={(chosen) => settingEditor.set(component.id, id, Number(chosen))}
            />
          </label>
        {:else}
          {@const scale = id === 'wiper' ? 100 : 1}
          <label for="{idPrefix}-setting-{component.id}-{id}">{settingLabel(id, schema)}</label>
          <div class="slider">
            <input
              id="{idPrefix}-setting-{component.id}-{id}"
              data-testid="setting-{id}"
              data-setting={id}
              type="range"
              min={schema.min * scale}
              max={schema.max * scale}
              step={id === 'wiper' ? 1 : sliderStep(schema)}
              value={Number(value) * scale}
              aria-valuetext={display(id, schema, Number(value))}
              oninput={(e) =>
                settingEditor.update(component.id, id, Number(e.currentTarget.value) / scale)}
              onchange={() => settingEditor.end()}
              onpointerup={() => settingEditor.end()}
              onblur={() => settingEditor.end()}
            />
            <output for="{idPrefix}-setting-{component.id}-{id}">
              {display(id, schema, Number(value))}
            </output>
          </div>
        {/if}
      {:else if schema.type === 'enum'}
        <label>
          {settingLabel(id, schema)}
          <Dropdown
            data-testid="setting-{id}"
            data-setting={id}
            value={String(value)}
            options={schema.options.map((option) => ({
              value: option,
              label: enumOptionName(id, option),
            }))}
            onchange={(chosen) => settingEditor.set(component.id, id, chosen)}
          />
        </label>
      {:else}
        <label class="check">
          <input
            type="checkbox"
            data-testid="setting-{id}"
            data-setting={id}
            checked={value === true}
            onchange={(e) => settingEditor.set(component.id, id, e.currentTarget.checked)}
          />
          {settingLabel(id, schema)}
        </label>
      {/if}
    </div>
  {/each}

  {#if definition.meter}
    <svelte:element this={tag}>{m['meter.heading']()}</svelte:element>
    {#if energy === null}
      <p class="muted" data-testid="meter-energy-idle">{m['meter.idle']()}</p>
    {:else}
      <dl class="energy" data-testid="meter-energy">
        <div>
          <dt>{m['meter.energy']()}</dt>
          <dd data-testid="meter-kwh">
            {`${formatSignificant(energy, 4)} ${m['unit.kWh']()}`}
          </dd>
        </div>
        <div>
          <dt>{m['meter.cost']()}</dt>
          <dd data-testid="meter-cost">{cost}</dd>
        </div>
      </dl>
    {/if}
  {/if}

  {#if pressable}
    <svelte:element this={tag}>{m.stimulus_heading()}</svelte:element>
    <button
      type="button"
      class="press"
      class:pressed
      data-testid="stimulus-pressed"
      aria-pressed={pressed}
      aria-describedby="press-hint-{component.id}"
      onpointerdown={(e) => {
        e.currentTarget.setPointerCapture?.(e.pointerId);
        press(true);
      }}
      onpointerup={() => press(false)}
      onpointercancel={() => press(false)}
      onlostpointercapture={() => press(false)}
      onkeydown={(e) => pressKey(e, true)}
      onkeyup={(e) => pressKey(e, false)}
      onblur={() => press(false)}
      onclick={(e) => e.preventDefault()}
    >
      {m.stimulus_press()}
      <span class="state">{pressed ? m.stimulus_pressed() : m.stimulus_released()}</span>
    </button>
    <p id="press-hint-{component.id}" class="muted">{m.stimulus_press_hint()}</p>
  {/if}

  {#if sensed || toggles.length > 0}
    <svelte:element this={tag}>{m.stimulus_heading()}</svelte:element>
  {/if}
  {#each toggles as name (name)}
    {@const on = toggled(name)}
    <button
      type="button"
      class="press"
      class:pressed={on}
      data-testid="stimulus-toggle"
      data-stimulus={name}
      aria-pressed={on}
      onclick={() => run.setStimulus(component.id, name, !on)}
    >
      {stimulusLabel(name)}
      <span class="state">{on ? m.stimulus_pressed() : m.stimulus_released()}</span>
    </button>
  {/each}
  {#if sensed}
    <StimulusControls
      {component}
      {definition}
      {idPrefix}
      value={(name) => run.stimulusValue(component.id, name)}
      set={(name, value) => run.setStimulus(component.id, name, value)}
      running={run.state !== 'idle'}
    />
  {/if}
</section>

<style>
  .settings h3 {
    margin: var(--space-3) 0 var(--space-2);
    font-size: var(--font-size-md);
  }

  .field {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    margin-bottom: var(--space-3);
    font-size: var(--font-size-sm);
  }

  .field label {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
  }

  .field label.check {
    flex-direction: row;
    align-items: center;
    gap: var(--space-2);
  }

  .slider {
    display: flex;
    align-items: center;
    gap: var(--space-2);
  }

  .slider input {
    flex: 1;
    min-width: 0;
  }

  output {
    min-width: 4.5em;
    text-align: right;
    font-variant-numeric: tabular-nums;
  }

  .press {
    display: flex;
    justify-content: space-between;
    width: 100%;
    padding: var(--space-2) var(--space-3);
    min-height: 44px;
    border: 2px solid var(--color-border);
    user-select: none;
    touch-action: none;
  }

  .press.pressed {
    border-color: var(--color-accent);
    border-style: inset;
  }

  .press .state {
    font-weight: 600;
  }

  .energy {
    display: grid;
    gap: var(--space-1);
    margin: 0 0 var(--space-3);
    font-size: var(--font-size-sm);
  }

  .energy div {
    display: flex;
    justify-content: space-between;
    gap: var(--space-2);
  }

  .energy dt {
    font-weight: 600;
  }

  .energy dd {
    margin: 0;
    font-variant-numeric: tabular-nums;
  }

  .muted {
    margin: 0;
    color: var(--color-text-muted);
    font-size: var(--font-size-sm);
  }
</style>
