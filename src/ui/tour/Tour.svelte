<!--
  The onboarding tour's current stop (#61): a non-modal dialog beside the
  highlighted control. Focus moves to each stop as it appears; "Show me" takes
  keyboard users to the control; Skip ends the tour at any time.
-->
<script lang="ts">
  import { m } from '../../paraglide/messages.js';
  import { editor } from '../editor.svelte';
  import { run, simulation } from '../session.svelte';
  import { litLeds } from '../simulation/lit-leds';
  import { hasRun } from '../simulation/run-machine';
  import { TOUR_STOPS, tour, type TourStop } from './tour-state.svelte';

  const TEXT: Record<TourStop['id'], { title: () => string; body: () => string }> = {
    welcome: { title: m['tour.welcome.title'], body: m['tour.welcome.body'] },
    battery: { title: m['tour.battery.title'], body: m['tour.battery.body'] },
    resistor: { title: m['tour.resistor.title'], body: m['tour.resistor.body'] },
    led: { title: m['tour.led.title'], body: m['tour.led.body'] },
    wire: { title: m['tour.wire.title'], body: m['tour.wire.body'] },
    run: { title: m['tour.run.title'], body: m['tour.run.body'] },
    done: { title: m['tour.done.title'], body: m['tour.done.body'] },
  };

  let box = $state<HTMLElement | null>(null);
  let rect = $state<DOMRect | null>(null);
  /** The Bench's area, so a stop for a toolbar control can sit on it rather than over the toolbars. */
  let bench = $state<DOMRect | null>(null);
  const stop = $derived(tour.stop);

  const lit = $derived(
    hasRun(run.state) && litLeds(editor.circuit, simulation.view.latest).length > 0,
  );

  function target(): HTMLElement | null {
    if (!stop?.target) return null;
    const el = document.querySelector<HTMLElement>(stop.target);
    if (!el) return null;
    // A parts drawer category the viewer closed: open it so the tour can point inside.
    const section = el.closest('details');
    if (section && !section.open) section.open = true;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 ? el : null;
  }

  function measure() {
    rect = target()?.getBoundingClientRect() ?? null;
    bench = document.querySelector('[data-testid="bench"]')?.getBoundingClientRect() ?? null;
  }

  // Each new stop: find its control and move focus to the stop.
  $effect(() => {
    void tour.index;
    measure();
    queueMicrotask(() => box?.focus());
  });

  const position = $derived.by(() => {
    if (!rect) return 'left: 50%; top: 30%; transform: translateX(-50%);';
    const width = Math.min(320, window.innerWidth - 32);
    // A control in the toolbars above the Bench (Run, Add wire): the toolbars
    // wrap onto several rows, so a stop beside it would hide the controls next
    // to it. Put the stop in the Bench's top-right corner instead.
    if (bench && bench.width > width + 32 && rect.bottom <= bench.top) {
      return `left: ${bench.right - width - 16}px; top: ${bench.top + 16}px;`;
    }
    const right = rect.right + 16;
    if (right + width < window.innerWidth) {
      return `left: ${right}px; top: ${Math.max(16, Math.min(rect.top, window.innerHeight - 260))}px;`;
    }
    const left = Math.max(16, Math.min(rect.left, window.innerWidth - width - 16));
    return `left: ${left}px; top: ${Math.min(rect.bottom + 16, window.innerHeight - 260)}px;`;
  });

  function showMe() {
    target()?.focus();
  }

  function onKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      event.preventDefault();
      tour.finish();
    }
  }
</script>

<svelte:window onresize={measure} />

{#if stop}
  {#if rect}
    <div
      class="ring"
      aria-hidden="true"
      style="left: {rect.left - 4}px; top: {rect.top - 4}px; width: {rect.width +
        8}px; height: {rect.height + 8}px;"
    ></div>
  {/if}
  <div
    class="stop"
    role="dialog"
    aria-modal="false"
    aria-labelledby="tour-title"
    aria-describedby="tour-body"
    tabindex="-1"
    style={position}
    data-testid="tour"
    data-stop={stop.id}
    bind:this={box}
    onkeydown={onKeydown}
  >
    <p class="counter">
      {m['tour.stepOf']({ n: (tour.index ?? 0) + 1, total: TOUR_STOPS.length })}
    </p>
    <h2 id="tour-title">{TEXT[stop.id].title()}</h2>
    <p id="tour-body">
      {#if stop.id === 'done' && !lit}
        {m['tour.done.notLit']()}
      {:else}
        {TEXT[stop.id].body()}
      {/if}
    </p>
    <div class="actions">
      {#if stop.wait === 'next'}
        <button type="button" class="primary" onclick={() => tour.next()}>
          {stop.id === 'done' ? m['tour.finish']() : m['tour.next']()}
        </button>
      {:else}
        <button type="button" class="primary" onclick={showMe}>{m['tour.showMe']()}</button>
      {/if}
      {#if stop.id !== 'done'}
        <button type="button" onclick={() => tour.finish()}>{m['tour.skip']()}</button>
      {/if}
    </div>
  </div>
{/if}

<style>
  .ring {
    position: fixed;
    z-index: 80;
    border: 3px solid var(--color-focus);
    border-radius: var(--radius-md);
    box-shadow: 0 0 0 4px var(--color-shadow);
    pointer-events: none;
  }

  .stop {
    position: fixed;
    z-index: 81;
    width: min(20rem, calc(100vw - 2rem));
    padding: var(--space-3) var(--space-4);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    background: var(--color-surface);
    box-shadow: var(--shadow-lg);
  }

  .stop:focus {
    outline: 3px solid var(--color-focus);
    outline-offset: 2px;
  }

  .counter {
    margin: 0;
    font-size: var(--font-size-sm);
    color: var(--color-text-muted);
  }

  h2 {
    margin: var(--space-1) 0;
    font-size: var(--font-size-lg);
  }

  p {
    margin: 0 0 var(--space-3);
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }
</style>
