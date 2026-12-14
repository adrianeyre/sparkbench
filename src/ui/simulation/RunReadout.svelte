<!--
  How the Run is going: its state (text and a shape, never colour alone) and the
  simulated time. Inside the Run toolbar on a Lesson's Bench; in the status bar
  under the main Bench, so the toolbar above it stays one row.
-->
<script lang="ts">
  import { m } from '../../paraglide/messages.js';
  import { formatTime } from './format';
  import type { RunController } from './run-controller.svelte';
  import type { SimulationState } from './simulation-state.svelte';

  interface Props {
    run: RunController;
    simulation: SimulationState;
  }

  let { run, simulation }: Props = $props();

  const stateText = $derived(
    run.state === 'running'
      ? m.run_state_running()
      : run.state === 'paused'
        ? m.run_state_paused()
        : m.run_state_idle(),
  );
</script>

<p class="readout">
  <span
    class="state"
    class:running={run.state === 'running'}
    role="status"
    aria-live="polite"
    data-testid="run-state"
    data-state={run.state}
  >
    <span class="dot" aria-hidden="true">
      {run.state === 'running' ? '●' : run.state === 'paused' ? '❚❚' : '■'}
    </span>
    {stateText}
  </span>
  <span class="time" data-testid="simulated-time">
    {m.run_simulated_time({ time: formatTime(simulation.view.time) })}
  </span>
</p>

<style>
  .readout {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-1) var(--space-3);
    margin: 0;
    font-size: var(--font-size-sm);
    font-variant-numeric: tabular-nums;
  }

  .state {
    display: inline-flex;
    align-items: center;
    gap: var(--space-1);
    font-weight: 650;
  }

  .dot {
    font-size: 0.8em;
  }

  .state.running .dot {
    color: var(--color-success);
  }

  .time {
    color: var(--color-text-muted);
  }
</style>
