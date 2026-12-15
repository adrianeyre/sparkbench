<!--
  A tool panel in the side panel (an Instrument, the code editor, Assembly…)
  that the learner can minimise to its title bar and restore. Whether each is
  minimised is remembered between visits (ADR-0060).
-->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import { m } from '../../paraglide/messages.js';
  import { savedLayout } from '../saved-layout.svelte';

  interface Props {
    /** Stable id for the remembered state, e.g. `scope`. */
    id: string;
    /** The panel's name, shown while it is minimised. */
    title: string;
    /** The code editor and Serial monitor ask the side panel for more room. */
    code?: boolean;
    children: Snippet;
  }

  let { id, title, code = false, children }: Props = $props();

  const minimised = $derived(savedLayout.isOpen('tools.minimised', id, false));
  const label = $derived(minimised ? m['tool.restore']({ title }) : m['tool.minimise']({ title }));
</script>

<div
  class="tool"
  class:minimised
  data-tool={id}
  data-code-panel={code && !minimised ? '' : undefined}
>
  <button
    type="button"
    class="toggle"
    aria-expanded={!minimised}
    aria-label={label}
    data-tooltip={label}
    data-testid="tool-minimise"
    onclick={() => savedLayout.setOpen('tools.minimised', id, !minimised)}
  >
    <svg class="icon-svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {#if minimised}
        <path d="M6 9l6 6 6-6" />
      {:else}
        <path d="M6 15l6-6 6 6" />
      {/if}
    </svg>
  </button>
  {#if minimised}
    <p class="title">{title}</p>
  {:else}
    {@render children()}
  {/if}
</div>

<style>
  .tool {
    position: relative;
    padding: var(--space-4) calc(var(--space-4) + max(1.75rem, var(--size-target))) 0 var(--space-4);
    border-bottom: 1px solid var(--color-border);
  }

  .tool.minimised {
    padding-block: var(--space-2);
  }

  .toggle {
    position: absolute;
    top: var(--space-2);
    right: var(--space-2);
    z-index: 1;
    display: inline-grid;
    place-items: center;
    width: 1.75rem;
    height: 1.75rem;
    /* As wide as it is tall: a full touch target on a phone (44 px), like every button. */
    min-width: var(--size-target);
    padding: 0;
    border: 0;
    border-radius: var(--radius-md);
    background: transparent;
    box-shadow: none;
    color: var(--color-text-muted);
  }

  .toggle:hover {
    background: var(--color-surface-2);
    color: var(--color-text);
  }

  .title {
    margin: 0;
    padding-right: calc(max(1.75rem, var(--size-target)) + 0.25rem);
    font-weight: 650;
    line-height: 1.75rem;
  }
</style>
