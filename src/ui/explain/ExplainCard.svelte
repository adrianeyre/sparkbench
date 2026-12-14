<!--
  Explain mode's card (#42): what the selected Component is, and during a Run
  the voltage across it, the current through it, the power it dissipates and
  how close it is to its rating (as text and a bar). Damaged Components show
  their Fault. The card sits beside the Component and never covers it; on
  narrow screens it docks to the bottom. Escape closes it.
-->
<script lang="ts">
  import type { Component } from '../../model/circuit';
  import type { ComponentDefinition } from '../../model/definitions/types';
  import type { Fault } from '../../sim/faults';
  import { m } from '../../paraglide/messages.js';
  import { text } from '../componentText';
  import { componentName } from '../labels';
  import { faultText } from '../simulation/fault-text';
  import { formatSig, type ExplainValues } from './explain-values';
  import ToleranceReadout from '../shell/ToleranceReadout.svelte';

  interface Props {
    component: Component;
    definition: ComponentDefinition;
    /** Live values, or null when there is no Run. */
    values: ExplainValues | null;
    /** Exam mode (#120): live values are hidden on purpose. */
    examHidden?: boolean;
    /** Damage Faults on this Component. */
    faults: readonly Fault[];
    nameOf: (componentId: string) => string;
    /** The Component's box on screen (client px), to sit beside it. */
    bounds?: () => { left: number; top: number; right: number; bottom: number } | null;
    /** Move focus into the card when it opens (it was opened from the keyboard). */
    focusOnOpen?: boolean;
    onclose: () => void;
  }

  let {
    component,
    definition,
    values,
    examHidden = false,
    faults,
    nameOf,
    bounds,
    focusOnOpen = false,
    onclose,
  }: Props = $props();

  const name = $derived(component.label ?? componentName(component.definitionId));
  const description = $derived(text(definition.descriptionKey));
  const percent = $derived(values?.rating ? Math.round(values.rating.fraction * 100) : null);
  const ratingText = $derived.by(() => {
    const rating = values?.rating;
    if (!rating || percent === null) return m.explain_rating_none();
    const limit =
      rating.kind === 'current'
        ? m.explain_max_current({ value: formatSig(rating.limit, m.unit_amp()) })
        : rating.kind === 'power'
          ? m.explain_max_power({ value: formatSig(rating.limit, m.unit_watt()) })
          : m.explain_max_voltage({ value: formatSig(rating.limit, m.unit_volt()) });
    return m.explain_rating_value({ percent, rating: limit });
  });
  const damage = $derived(faults.map((fault) => ({ fault, words: faultText(fault, nameOf) })));

  let card = $state<HTMLElement | null>(null);
  let position = $state<{ left: number; top: number } | null>(null);

  // Follow the Component on screen every frame while the card is open.
  $effect(() => {
    if (!bounds) return;
    let frame = 0;
    const place = () => {
      frame = requestAnimationFrame(place);
      const box = bounds();
      const host = card?.offsetParent;
      if (!box || !card || !(host instanceof HTMLElement)) return;
      const area = host.getBoundingClientRect();
      const gap = 12;
      const width = card.offsetWidth;
      const height = card.offsetHeight;
      // Prefer the right of the Component, then its left, then below or above it.
      let left = box.right + gap;
      let top = (box.top + box.bottom) / 2 - height / 2;
      if (left + width > area.right) left = box.left - gap - width;
      if (left < area.left) {
        left = Math.min(Math.max(area.left, box.left), area.right - width);
        top = box.bottom + gap + height <= area.bottom ? box.bottom + gap : box.top - gap - height;
      }
      top = Math.min(Math.max(area.top, top), area.bottom - height);
      const next = { left: left - area.left, top: top - area.top };
      if (
        !position ||
        Math.abs(position.left - next.left) + Math.abs(position.top - next.top) > 0.5
      )
        position = next;
    };
    place();
    return () => cancelAnimationFrame(frame);
  });

  $effect(() => {
    if (focusOnOpen) card?.focus();
  });

  function onKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      event.preventDefault();
      onclose();
    }
  }
</script>

<svelte:window onkeydown={onKeydown} />

<div
  bind:this={card}
  class="card"
  role="dialog"
  aria-modal="false"
  aria-labelledby="explain-title"
  tabindex="-1"
  data-testid="explain-card"
  style:left={position ? `${position.left}px` : undefined}
  style:top={position ? `${position.top}px` : undefined}
>
  <header>
    <h2 id="explain-title">{m.explain_card_label({ name })}</h2>
    <button type="button" class="close" data-testid="explain-close" onclick={onclose}>
      {m.explain_close()}
    </button>
  </header>
  <p class="description">{description}</p>
  <ToleranceReadout {component} {definition} />

  {#if values}
    <dl data-testid="explain-values">
      <div>
        <dt>{m.explain_voltage()}</dt>
        <dd data-testid="explain-voltage">
          {values.rms
            ? m['explain.rms']({ value: formatSig(values.voltage, m.unit_volt()) })
            : formatSig(values.voltage, m.unit_volt())}
        </dd>
      </div>
      <div>
        <dt>{m.explain_current()}</dt>
        <dd data-testid="explain-current">
          {values.rms
            ? m['explain.rms']({ value: formatSig(values.current, m.unit_amp()) })
            : formatSig(values.current, m.unit_amp())}
        </dd>
      </div>
      <div>
        <dt>{m.explain_power()}</dt>
        <dd data-testid="explain-power">{formatSig(values.power, m.unit_watt())}</dd>
      </div>
    </dl>
    {#if values.rms}
      <p class="description" data-testid="explain-rms-note">{m['explain.rmsNote']()}</p>
    {/if}
    <div class="rating">
      <p class="rating-label">{m.explain_rating()}</p>
      {#if percent !== null}
        <div class="bar" aria-hidden="true">
          <div
            class="fill"
            class:hot={percent >= 80}
            style:width={`${Math.min(percent, 100)}%`}
          ></div>
        </div>
      {/if}
      <p data-testid="explain-rating">{ratingText}</p>
    </div>
  {:else}
    {#if examHidden}
      <p class="idle" data-testid="explain-exam-hidden">{m['explain.examHidden']()}</p>
    {:else}
      <p class="idle" data-testid="explain-press-run">{m.explain_press_run()}</p>
    {/if}
  {/if}

  {#if definition.board}
    <p data-testid="explain-logic-voltage">
      {m['explain.logicVoltage']({
        voltage: formatSig(definition.board.logicVoltage, m.unit_volt()),
      })}
    </p>
  {/if}

  {#each damage as { fault, words } (fault.id)}
    <div class="fault" data-testid="explain-fault">
      <h3>{m.explain_fault()}</h3>
      <p><strong>{words.severity}:</strong> {words.title}</p>
      <p>{words.explanation}</p>
      <p class="fix">{words.fix}</p>
    </div>
  {/each}
</div>

<style>
  .card {
    position: absolute;
    z-index: 20;
    width: min(18rem, calc(100% - 2 * var(--space-2)));
    max-height: calc(100% - 2 * var(--space-2));
    overflow: auto;
    padding: var(--space-3);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    background: var(--color-surface);
    box-shadow: var(--shadow-md);
    font-size: var(--font-size-sm);
  }

  .card:focus-visible {
    outline: 3px solid var(--color-focus);
  }

  header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: var(--space-2);
  }

  h2 {
    margin: 0;
    font-size: var(--font-size-md);
  }

  h3 {
    margin: 0 0 var(--space-1);
    font-size: var(--font-size-sm);
  }

  .close {
    font-size: var(--font-size-sm);
  }

  .description {
    margin: var(--space-1) 0 var(--space-2);
    color: var(--color-text-muted);
  }

  dl {
    display: grid;
    gap: var(--space-1);
    margin: 0 0 var(--space-2);
  }

  dl div {
    display: flex;
    justify-content: space-between;
    gap: var(--space-2);
  }

  dt {
    color: var(--color-text-muted);
  }

  dd {
    margin: 0;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }

  .rating p {
    margin: var(--space-1) 0 0;
  }

  .rating-label {
    color: var(--color-text-muted);
  }

  .bar {
    height: 0.5rem;
    margin-top: var(--space-1);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    background: var(--color-surface-2);
    overflow: hidden;
  }

  .fill {
    height: 100%;
    background: var(--color-accent);
  }

  .fill.hot {
    background: var(--color-warning);
  }

  .idle {
    margin: 0;
    font-style: italic;
  }

  .fault {
    margin-top: var(--space-2);
    padding-left: var(--space-2);
    border-left: 4px solid var(--color-danger);
  }

  .fault p {
    margin: var(--space-1) 0;
  }

  .fix {
    font-style: italic;
  }

  @media (max-width: 767.98px) {
    .card {
      position: fixed;
      left: 0 !important;
      right: 0;
      top: auto !important;
      bottom: 0;
      width: auto;
      max-height: 45vh;
      border-radius: var(--radius-lg) var(--radius-lg) 0 0;
    }
  }
</style>
