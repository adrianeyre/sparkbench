<!--
  The multimeter Instrument (#41): a mode dial (DC volts, DC amps, ohms,
  continuity), a red and a black probe placed on Holes or Pins (by pointer or
  keyboard), and a display with three significant figures. The reading is
  announced to screen readers, at most about once a second.
-->
<script lang="ts">
  import type { ConnectionPointRef } from '../../model/circuit';
  import { m } from '../../paraglide/messages.js';
  import { bench } from '../bench/benchState.svelte';
  import type { CircuitState } from '../circuit-state.svelte';
  import type { RunController } from '../simulation/run-controller.svelte';
  import { hasRun } from '../simulation/run-machine';
  import type { SimulationState } from '../simulation/simulation-state.svelte';
  import { connectionPointText } from './where';
  import { METER_MODES, meterView, type MeterMode } from './meter-reading';
  import type { MultimeterState, ProbeName } from './multimeter.svelte';

  interface Props {
    meter: MultimeterState;
    editor: CircuitState;
    run: RunController;
    simulation: SimulationState;
  }

  let { meter, editor, run, simulation }: Props = $props();

  const modeNames: Record<MeterMode, () => string> = {
    volts: m.meter_mode_volts,
    amps: m.meter_mode_amps,
    ohms: m.meter_mode_ohms,
    continuity: m.meter_mode_continuity,
  };
  const probeNames: Record<ProbeName, () => string> = {
    red: m.meter_probe_red,
    black: m.meter_probe_black,
  };

  const runActive = $derived(hasRun(run.state));
  const view = $derived.by(() => {
    // Read the Circuit so the Nets are worked out again after an edit.
    void editor.circuit;
    const { redNet, blackNet } = meter.nets();
    return meterView({
      mode: meter.mode,
      runActive,
      redNet,
      blackNet,
      latest: simulation.view.latest,
      recent: simulation.client.recentSamples(),
      resistance: meter.resistance,
      units: { volt: m.unit_volt(), amp: m.unit_amp(), ohm: m.unit_ohm() },
    });
  });

  const reading = $derived(
    view.kind === 'reading'
      ? view.display.overload
        ? m.meter_overload()
        : view.display.ac
          ? m['meter.acReading']({ value: `${view.display.digits} ${view.display.unit}` })
          : `${view.display.digits} ${view.display.unit}`
      : '',
  );
  const message = $derived(
    view.kind === 'needsProbes'
      ? m.meter_needs_probes()
      : view.kind === 'needsRun'
        ? m.meter_needs_run()
        : view.kind === 'stopRun'
          ? m.meter_stop_run()
          : view.continuity === undefined
            ? ''
            : view.continuity
              ? m.meter_continuity_yes()
              : m.meter_continuity_no(),
  );
  const spoken = $derived([reading, message].filter(Boolean).join('. '));

  // Re-solve ohms whenever the Circuit, the probes or the mode change while stopped.
  $effect(() => {
    void editor.circuit;
    void meter.red;
    void meter.black;
    if (!runActive && (meter.mode === 'ohms' || meter.mode === 'continuity'))
      void meter.refreshResistance();
  });

  // Announce the reading at most once a second, so a turning knob doesn't flood screen readers.
  let announced = $state('');
  let lastAnnounce = 0;
  $effect(() => {
    const next = spoken;
    const wait = Math.max(0, lastAnnounce + 1000 - performance.now());
    const timer = setTimeout(() => {
      announced = next;
      lastAnnounce = performance.now();
    }, wait);
    return () => clearTimeout(timer);
  });

  const placing = $derived.by((): ProbeName | null => {
    const probe = bench.status?.probe?.probe;
    return probe === 'red' || probe === 'black' ? probe : null;
  });

  function where(ref: ConnectionPointRef | null): string | null {
    return ref ? connectionPointText(ref, editor.circuit) : null;
  }

  function place(probe: ProbeName, event: MouseEvent) {
    // A click from Enter or Space has no pointer position (detail 0): place with the keyboard.
    const mode = event.detail === 0 ? 'keyboard' : 'pointer';
    meter.placing = probe;
    bench.controller?.beginProbePlacement(probe, mode);
  }
</script>

<section class="meter" aria-labelledby="meter-heading" data-testid="multimeter">
  <h2 id="meter-heading">{m.meter_heading()}</h2>

  <div class="display" class:overload={view.kind === 'reading' && view.display.overload}>
    <output data-testid="meter-reading" aria-hidden="true">{reading || '– – –'}</output>
    {#if view.kind === 'reading' && view.continuity}
      <span class="beep" data-testid="meter-beep">
        <span aria-hidden="true">♪</span>
        {m.meter_beep()}
      </span>
    {/if}
  </div>
  <p class="message" data-testid="meter-message">{message}</p>
  <p class="visually-hidden" role="status" aria-live="polite" data-testid="meter-announce">
    {announced}
  </p>

  <fieldset>
    <legend>{m.meter_mode()}</legend>
    {#each METER_MODES as mode (mode)}
      <label>
        <input
          type="radio"
          name="meter-mode"
          value={mode}
          checked={meter.mode === mode}
          data-testid="meter-mode-{mode}"
          onchange={() => meter.setMode(mode)}
        />
        {modeNames[mode]()}
      </label>
    {/each}
  </fieldset>
  {#if meter.mode === 'amps'}
    <p class="hint">{m.meter_amps_hint()}</p>
  {/if}

  <ul class="probes">
    {#each ['red', 'black'] as const as probe (probe)}
      {@const at = where(probe === 'red' ? meter.red : meter.black)}
      <li class="probe {probe}" data-testid="probe-{probe}">
        <span class="swatch" aria-hidden="true">{probe === 'red' ? '+' : '−'}</span>
        <span class="at">
          {at
            ? m.meter_probe_at({ probe: probeNames[probe](), where: at })
            : m.meter_probe_unplaced({ probe: probeNames[probe]() })}
        </span>
        <button
          type="button"
          data-testid="place-{probe}"
          aria-pressed={placing === probe}
          onclick={(e) => place(probe, e)}
        >
          {m.meter_place_probe({ probe: probeNames[probe]() })}
        </button>
        {#if at}
          <button
            type="button"
            data-testid="remove-{probe}"
            onclick={() => meter.setProbe(probe, null)}
          >
            {m.meter_remove_probe({ probe: probeNames[probe]() })}
          </button>
        {/if}
      </li>
    {/each}
  </ul>
  {#if placing}
    <p class="hint" role="status">{m.meter_placing({ probe: probeNames[placing]() })}</p>
  {/if}
</section>

<style>
  .meter {
    font-size: var(--font-size-sm);
  }

  h2 {
    margin: 0 0 var(--space-2);
    font-size: var(--font-size-lg);
  }

  .display {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
    padding: var(--space-2) var(--space-3);
    border-radius: var(--radius-md);
    background: var(--color-meter-bg);
    color: var(--color-meter-text);
    font-family: var(--font-mono);
  }

  .display output {
    font-size: 1.75rem;
    font-variant-numeric: tabular-nums;
  }

  .beep {
    font-weight: 700;
  }

  .message {
    min-height: 1.25em;
    margin: var(--space-1) 0 var(--space-2);
  }

  fieldset {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1) var(--space-3);
    margin: 0 0 var(--space-2);
    padding: var(--space-2);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
  }

  fieldset label {
    display: inline-flex;
    align-items: center;
    gap: var(--space-1);
  }

  .probes {
    display: grid;
    gap: var(--space-2);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .probe {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-1) var(--space-2);
  }

  .swatch {
    display: inline-grid;
    place-items: center;
    width: 1.5rem;
    height: 1.5rem;
    border-radius: 50%;
    color: var(--color-accent-text);
    font-weight: 700;
  }

  .probe.red .swatch {
    background: var(--color-danger);
  }

  .probe.black .swatch {
    background: var(--color-text);
    color: var(--color-surface);
  }

  .at {
    flex: 1 1 10rem;
  }

  .hint {
    margin: var(--space-1) 0;
    color: var(--color-text-muted);
  }
</style>
