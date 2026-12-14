<!--
  The empty Bench's start card (ADR-0116): what to do first, and two ways in
  for anyone who would rather be guided (a Mission, or a ready-made Template).
  It floats at the top of the Bench without covering the breadboard (on a
  short Bench, just its hint), and goes
  as soon as the first Component is placed, or the Bench is in use. Only its
  buttons take clicks: a click or drag anywhere else on it reaches the Bench
  below, so it never stands in the way. "Hide this tip" hides it until the page
  is next opened.
-->
<script lang="ts">
  import { m } from '../../paraglide/messages.js';
  import { router } from '../router.svelte';
  import { openTemplatesDialog } from '../templates/templates-opener';
  import ToolIcon from '../ToolIcon.svelte';

  interface Props {
    /** Wide screens drag Components from the drawer; phones tap them from the Parts sheet. */
    wide: boolean;
    onhide: () => void;
  }

  let { wide, onhide }: Props = $props();

  const id = $props.id();
</script>

<section class="start-card" aria-labelledby="{id}-title" data-testid="start-card">
  <div class="head">
    <h2 id="{id}-title">{m['bench.start.title']()}</h2>
    <button
      type="button"
      class="hide"
      aria-label={m['bench.start.dismiss']()}
      data-tooltip={m['bench.start.dismiss']()}
      data-testid="start-card-hide"
      onclick={onhide}
    >
      <ToolIcon name="cancel" />
    </button>
  </div>
  <p class="how">{wide ? m['bench.start.drag']() : m['bench.start.tap']()}</p>
  <div class="ways">
    <p class="or">{m['bench.start.or']()}</p>
    <div class="actions">
      <button
        type="button"
        class="primary"
        data-testid="start-card-mission"
        onclick={() => router.go('missions')}
      >
        {m['bench.start.mission']()}
      </button>
      <button
        type="button"
        aria-haspopup="dialog"
        data-testid="start-card-template"
        onclick={(event) => openTemplatesDialog(event.currentTarget)}
      >
        {m['bench.start.template']()}
      </button>
    </div>
  </div>
</section>

<style>
  .start-card {
    position: absolute;
    top: var(--space-4);
    left: 50%;
    z-index: 15;
    width: min(30rem, calc(100% - 2 * var(--space-4)));
    padding: var(--space-3) var(--space-4) var(--space-4);
    transform: translateX(-50%);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    background: var(--color-surface);
    box-shadow: var(--shadow-lg);
    /* Click-through, except for its buttons: the Bench below still orbits, wires and places. */
    pointer-events: none;
    animation: start-card-in var(--duration-slow) var(--ease-out);
  }

  @keyframes start-card-in {
    from {
      opacity: 0;
      transform: translate(-50%, -6px);
    }
  }

  .start-card button {
    pointer-events: auto;
  }

  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
  }

  h2 {
    margin: 0;
    font-size: var(--font-size-lg);
  }

  .hide {
    display: inline-grid;
    place-items: center;
    min-width: var(--size-target);
    margin-inline-end: calc(-1 * var(--space-2));
    padding: 0;
    border-color: transparent;
    background: transparent;
    box-shadow: none;
    color: var(--color-text-muted);
  }

  .how {
    margin: var(--space-1) 0 var(--space-3);
    color: var(--color-text);
    line-height: 1.5;
  }

  .ways {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2) var(--space-3);
    padding-top: var(--space-3);
    border-top: 1px solid var(--color-border);
  }

  .or {
    margin: 0;
    color: var(--color-text-muted);
    font-size: var(--font-size-sm);
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }

  @media (max-width: 767.98px) {
    .start-card {
      top: var(--space-3);
      width: calc(100% - 2 * var(--space-3));
      padding: var(--space-3);
    }
  }

  /* A short Bench (wrapped toolbars, a small laptop): just the hint, so the card stays clear of
     the middle of the Bench where the work goes. Missions and Templates are a tab and a toolbar
     button away. */
  @container bench (max-height: 30rem) {
    .start-card {
      top: var(--space-2);
      padding-block: var(--space-2);
    }

    .how {
      margin-bottom: 0;
    }

    .ways {
      display: none;
    }
  }

  /* Reduced motion (#109): the Settings choice, which defaults to prefers-reduced-motion. */
  :global(html[data-motion='reduced']) .start-card {
    animation: none;
  }

  @media (prefers-reduced-motion: reduce) {
    .start-card {
      animation: none;
    }
  }

  @media print {
    .start-card {
      display: none;
    }
  }
</style>
