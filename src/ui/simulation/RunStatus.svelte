<!--
  When the solver can't keep up, "Running at N×" (ADR-0015). The simulated
  time is in the Run toolbar. Announced politely to screen readers; text, not colour alone.
-->
<script lang="ts">
  import { m } from '../../paraglide/messages.js';
  import LoadingIndicator from '../loading/LoadingIndicator.svelte';
  import { formatScale } from './format';
  import type { SimulationState } from './simulation-state.svelte';

  interface Props {
    simulation: SimulationState;
  }

  let { simulation }: Props = $props();
  const view = $derived(simulation.view);
</script>

{#if view.loaded}
  <section class="run-status" aria-label={m.run_status_label()}>
    <p role="status" aria-live="polite" data-testid="running-slow">
      {#if simulation.runningSlow}
        <strong>{m.run_running_at({ scale: formatScale(view.effectiveTimeScale) })}</strong>
        <span class="detail">
          {m.run_running_at_detail({ requested: formatScale(view.requestedTimeScale) })}
        </span>
      {/if}
    </p>
    <!-- An Arena Run's physics engine, downloaded the first time (#207, ADR-0073). -->
    {#if view.physics === 'loading'}
      <LoadingIndicator title={m['run.physics.loading']()} compact />
    {/if}
    <p role="status" aria-live="polite" data-testid="physics-status">
      {#if view.physics === 'failed'}
        <strong>{m['run.physics.failed']()}</strong>
      {/if}
    </p>
  </section>
{/if}

<style>
  .run-status {
    margin: 1rem 0;
  }

  .run-status p {
    margin: 0.25rem 0;
    font-variant-numeric: tabular-nums;
  }

  .detail {
    display: block;
    color: var(--color-text-muted);
    font-size: 0.9em;
  }
</style>
