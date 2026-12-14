<!--
  View toggles (#81): hide every Wire, or draw the Board see-through to show
  its internal strips; Pin callouts (#252) label wired board Pins as a
  Program names them. View only: the Circuit, its undo history and any Run
  are untouched.
-->
<script lang="ts">
  import { m } from '../../paraglide/messages.js';
  import { benchView } from './view-state.svelte';
  import { pinCalloutsView } from './pin-callouts.svelte';
</script>

<div class="view" role="group" aria-label={m['bench.view.label']()}>
  <button
    type="button"
    aria-pressed={benchView.wiresHidden}
    data-testid="hide-wires-toggle"
    onclick={() => benchView.toggleWires()}
  >
    {m['bench.view.hideWires']()}
  </button>
  <button
    type="button"
    aria-pressed={benchView.ghostBoard}
    data-testid="ghost-board-toggle"
    onclick={() => benchView.toggleGhostBoard()}
  >
    {m['bench.view.ghostBoard']()}
  </button>
  <button
    type="button"
    aria-pressed={pinCalloutsView.shown}
    data-testid="pin-callouts-toggle"
    data-tooltip={m['bench.view.pinCalloutsTip']()}
    onclick={() => pinCalloutsView.toggle()}
  >
    {m['bench.view.pinCallouts']()}
  </button>
</div>

<style>
  .view {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1);
  }
</style>
