<!--
  The control a value chip opens (#251): a slider with an exact number for a
  number, a colour swatch for a colour, radio buttons for a choice and a switch
  for true/false. Each change goes straight into the Program's text through
  `onchange`. Focus moves into the first control when it opens; Escape or
  Done closes it and puts the cursor back on the chip; Tab past the last
  control closes it without moving focus back.
-->
<script lang="ts" module>
  /** Numbers each popover's ids, so its labels point at its own controls. */
  const popovers = { count: 0 };
</script>

<script lang="ts">
  import { onMount } from 'svelte';
  import { m } from '../../paraglide/messages.js';
  import type { PlacedChip, ValueChipValue } from '../../model/value-chips';
  import { chipLabel, chipValueText } from './value-chip-text';

  interface Props {
    placed: PlacedChip;
    /** The linked Component's name, when the chip has one on the Bench. */
    componentName: string | null;
    /** Where to show it, in px from the top left of the editor. */
    at: { readonly top: number; readonly left: number };
    onchange: (value: ValueChipValue) => void;
    /** Closed: `returnFocus` puts the cursor back on the chip. */
    onclose: (returnFocus: boolean) => void;
  }

  let { placed, componentName, at, onchange, onclose }: Props = $props();

  let root: HTMLDivElement;
  const chip = $derived(placed.chip);
  const label = $derived(chipLabel(placed.chip));
  const uid = `value-chip-${++popovers.count}`;
  const numberValue = $derived(typeof placed.value === 'number' ? placed.value : 0);

  onMount(() => {
    root.querySelector<HTMLElement>('input, button')?.focus();
  });

  function onkeydown(event: KeyboardEvent) {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    onclose(true);
  }

  /** Focus left the popover (Tab past it, or a click elsewhere): close it. */
  function onfocusout(event: FocusEvent) {
    const next = event.relatedTarget;
    if (next instanceof Node && root.contains(next)) return;
    onclose(false);
  }

  function exact(event: Event) {
    const input = event.currentTarget as HTMLInputElement;
    const value = Number(input.value);
    if (input.value.trim() === '' || !Number.isFinite(value)) return;
    onchange(value);
  }
</script>

<div
  class="chip-popover"
  role="dialog"
  aria-label={m['code.chips.dialog']({ label })}
  tabindex="-1"
  data-testid="value-chip-popover"
  style:top={`${at.top}px`}
  style:left={`${at.left}px`}
  bind:this={root}
  {onkeydown}
  {onfocusout}
>
  {#if chip.kind === 'number'}
    <label class="field" for="{uid}-slider">{label}</label>
    <input
      id="{uid}-slider"
      type="range"
      min={chip.min}
      max={chip.max}
      step={chip.step ?? 1}
      value={numberValue}
      aria-valuetext={chipValueText(chip, numberValue)}
      data-testid="value-chip-slider"
      oninput={(e) => onchange(Number(e.currentTarget.value))}
    />
    <div class="row">
      <label for="{uid}-exact">{m['code.chips.exact']()}</label>
      <input
        id="{uid}-exact"
        type="number"
        min={chip.min}
        max={chip.max}
        step={chip.step ?? 1}
        value={numberValue}
        aria-describedby="{uid}-range"
        data-testid="value-chip-number"
        onchange={exact}
      />
    </div>
    <p class="value" data-testid="value-chip-value">{chipValueText(chip, numberValue)}</p>
    <p class="muted" id="{uid}-range">
      {m['code.chips.range']({ min: String(chip.min), max: String(chip.max) })}
    </p>
  {:else if chip.kind === 'colour'}
    <div class="row">
      <label for="{uid}-colour">{label}</label>
      <input
        id="{uid}-colour"
        type="color"
        value={String(placed.value)}
        data-testid="value-chip-colour"
        oninput={(e) => onchange(e.currentTarget.value)}
      />
      <span class="mono">{placed.text}</span>
    </div>
  {:else if chip.kind === 'choice'}
    <fieldset>
      <legend>{label}</legend>
      {#each chip.options ?? [] as option (option)}
        <label class="option">
          <input
            type="radio"
            name="{uid}-choice"
            value={option}
            checked={placed.value === option}
            onchange={() => onchange(option)}
          />
          <span class="mono">{option}</span>
        </label>
      {/each}
    </fieldset>
  {:else}
    <button
      type="button"
      role="switch"
      class="switch"
      aria-checked={placed.value === true}
      data-testid="value-chip-switch"
      onclick={() => onchange(!placed.value)}
    >
      {label}
      <span class="state">{chipValueText(chip, placed.value)} ({placed.text})</span>
    </button>
  {/if}

  {#if componentName}
    <p class="muted">{m['code.chips.linked']({ name: componentName })}</p>
  {/if}
  <button type="button" class="done" data-testid="value-chip-done" onclick={() => onclose(true)}>
    {m['code.chips.done']()}
  </button>
</div>

<style>
  .chip-popover {
    position: absolute;
    z-index: 20;
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    width: min(18rem, calc(100% - 1rem));
    padding: var(--space-3);
    border: 2px solid var(--color-border);
    border-radius: var(--radius-md);
    background: var(--color-surface);
    color: var(--color-text);
    box-shadow: var(--shadow-md);
    font-size: var(--font-size-sm);
  }

  .field,
  legend {
    font-weight: 600;
  }

  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2);
  }

  input[type='number'] {
    width: 7rem;
  }

  input[type='range'] {
    width: 100%;
  }

  input[type='color'] {
    min-width: var(--size-target);
    min-height: var(--size-target);
  }

  fieldset {
    margin: 0;
    padding: 0;
    border: 0;
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
  }

  .option {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    min-height: var(--size-target);
  }

  .mono {
    font-family: var(--font-mono);
  }

  .muted {
    margin: 0;
    color: var(--color-text-muted);
  }

  .switch {
    display: flex;
    justify-content: space-between;
    gap: var(--space-2);
  }

  .state,
  .value {
    font-weight: 600;
  }

  .value {
    margin: 0;
  }

  .done {
    align-self: flex-end;
  }

  input:focus-visible,
  button:focus-visible {
    outline: 3px solid var(--color-focus);
    outline-offset: 2px;
  }
</style>
