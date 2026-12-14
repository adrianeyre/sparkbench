<!--
  Run, Pause/Resume, Step, Reset and the Time scale (PRD WB-6), with the
  simulated time and the Run state as text (announced politely), and the
  "Run stopped: circuit changed" notice (WB-16). Space toggles Run/Pause while
  the Bench has focus.
-->
<script lang="ts">
  import Dropdown from '../Dropdown.svelte';
  import { TIME_SCALE_PRESETS, type TimeScale } from '../../sim/worker/protocol';
  import { m } from '../../paraglide/messages.js';
  import RunReadout from './RunReadout.svelte';
  import type { RunController } from './run-controller.svelte';
  import type { SimulationState } from './simulation-state.svelte';

  interface Props {
    run: RunController;
    simulation: SimulationState;
    /** Names the toolbar when a page has more than one Bench (a Lesson's). */
    label?: string;
    /** Whether a key event's target is this toolbar's Bench (default: the main Bench). */
    isBench?: (target: HTMLElement) => boolean;
    /** Show the Run's state and time here (false: the page shows them elsewhere). */
    readout?: boolean;
  }

  const mainBench = (target: HTMLElement) =>
    (target.id === 'bench' || target.classList.contains('bench-canvas')) &&
    target.closest('[data-embedded-bench]') === null;

  let {
    run,
    simulation,
    label = m.run_controls_label(),
    isBench = mainBench,
    readout = true,
  }: Props = $props();

  const runLabel = $derived(
    run.state === 'running' ? m.run_pause() : run.state === 'paused' ? m.run_resume() : m.run_run(),
  );
  const scaleNames: Record<TimeScale, () => string> = {
    1: m.run_time_scale_real,
    0.1: m.run_time_scale_slow,
    0.01: m.run_time_scale_very_slow,
  };

  /** Space on the Bench itself (the 3D canvas or the Bench region), not on its buttons or fields. */
  function onKeydown(event: KeyboardEvent) {
    if (event.key !== ' ' || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    if (!isBench(target)) return;
    event.preventDefault();
    run.toggle();
  }

  function scaleChanged(chosen: string) {
    const value = Number(chosen);
    const preset = TIME_SCALE_PRESETS.find((p) => p === value);
    if (preset !== undefined) run.setTimeScale(preset);
  }
</script>

<svelte:window onkeydown={onKeydown} />

<div class="run" data-testid="run-controls">
  <div class="controls" role="toolbar" aria-label={label}>
    <button
      type="button"
      class="primary"
      data-testid="run-toggle"
      aria-keyshortcuts="Space"
      onclick={() => run.toggle()}
    >
      <span class="icon" aria-hidden="true">{run.state === 'running' ? '❚❚' : '▶'}</span>
      {runLabel}
    </button>
    <button
      type="button"
      data-testid="run-step"
      disabled={run.state !== 'paused'}
      onclick={() => run.step()}
    >
      <span class="icon" aria-hidden="true">▶❚</span>
      {m.run_step()}
    </button>
    <button
      type="button"
      data-testid="run-reset"
      disabled={run.state === 'idle'}
      onclick={() => run.reset()}
    >
      <span class="icon" aria-hidden="true">■</span>
      {m.run_reset()}
    </button>
    <label class="scale">
      {m.run_time_scale()}
      <Dropdown
        data-testid="time-scale"
        value={String(run.timeScale)}
        options={TIME_SCALE_PRESETS.map((preset) => ({
          value: String(preset),
          label: scaleNames[preset](),
        }))}
        onchange={scaleChanged}
      />
    </label>
  </div>
  {#if readout}
    <RunReadout {run} {simulation} />
  {/if}
  <p class="notice" role="status" data-testid="run-notice">
    {#if run.stoppedByEdit}
      <span>{m.run_stopped_circuit_changed()}</span>
      <button type="button" class="dismiss" onclick={() => run.dismissNotice()}>
        {m.run_notice_dismiss()}
      </button>
    {/if}
  </p>
</div>

<style>
  .run {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-1) var(--space-3);
  }

  .controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-1);
  }

  .icon {
    font-size: 0.75em;
  }

  .scale {
    display: inline-flex;
    align-items: center;
    gap: var(--space-1);
    font-size: var(--font-size-sm);
  }

  .notice {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    margin: 0;
    font-size: var(--font-size-sm);
  }

  .notice:empty {
    display: none;
  }

  .notice span {
    padding: var(--space-1) var(--space-2);
    border-left: 4px solid var(--color-warning);
    background: var(--color-surface-2);
    font-weight: 600;
  }

  .dismiss {
    min-height: 28px;
  }
</style>
