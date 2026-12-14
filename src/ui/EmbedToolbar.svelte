<!--
  The Embed view's own toolbar (#119): "Remix in Sparkbench" opens the full
  app in a new tab with the same Circuit, and a message if the embed link
  holds no Circuit. Run and Reset come from the usual Run toolbar.
-->
<script lang="ts">
  import { m } from '../paraglide/messages.js';
  import { feedback } from './circuitActions.svelte';
  import { remixUrl } from './embed';

  interface Props {
    /** False once start-up found no Circuit (or a damaged one) in the link. */
    loaded: boolean | null;
  }
  let { loaded }: Props = $props();

  // Read once: the embed can't be edited, so the fragment it opened with is the Circuit.
  const href = remixUrl(window.location.origin, window.location.hash);
</script>

<div class="embed-toolbar" role="toolbar" aria-label={m['embed.toolbar.label']()}>
  <a
    class="remix"
    {href}
    target="_blank"
    rel="noopener"
    data-testid="remix"
    aria-disabled={loaded === false ? 'true' : undefined}
  >
    {m['embed.remix']()}<span class="visually-hidden"> {m['embed.newTab']()}</span>
    <span aria-hidden="true">↗</span>
  </a>
</div>
{#if loaded === false}
  <p class="problem" role="alert" data-testid="embed-error">
    {feedback.error || m['embed.noCircuit']()}
  </p>
{/if}

<style>
  .embed-toolbar {
    display: flex;
    align-items: center;
    gap: var(--space-2);
  }

  .remix {
    display: inline-flex;
    align-items: center;
    gap: var(--space-1);
    padding: var(--space-1) var(--space-3);
    min-height: var(--size-target);
    border: 1px solid var(--color-accent);
    border-radius: var(--radius-md);
    background: var(--color-accent);
    color: var(--color-accent-text);
    font-size: var(--font-size-sm);
    font-weight: 600;
    text-decoration: none;
  }

  .problem {
    margin: var(--space-1) 0 0;
    font-size: var(--font-size-sm);
    font-weight: 600;
    color: var(--color-danger);
  }
</style>
