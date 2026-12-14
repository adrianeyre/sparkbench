<!--
  The oscilloscope Instrument (#62): a screen of 10 × 8 divisions drawn from
  the solver's fixed-interval samples, two channels (CH1, CH2) with probes
  placed like the multimeter's, time/div, volts/div and offset controls, and
  an edge trigger (source, rising/falling, level, auto/normal). Channels are
  told apart by name and line style as well as colour; every control is a
  native form control, so it works from the keyboard.
-->
<script lang="ts">
  import Dropdown from '../Dropdown.svelte';
  import { SCOPE_CHANNELS, type ScopeChannel } from '../../model/circuit';
  import { m } from '../../paraglide/messages.js';
  import { bench } from '../bench/benchState.svelte';
  import type { CircuitState } from '../circuit-state.svelte';
  import { formatSi } from '../simulation/format';
  import type { RunController } from '../simulation/run-controller.svelte';
  import { hasRun } from '../simulation/run-machine';
  import type { OscilloscopeState } from './oscilloscope.svelte';
  import {
    DIVISIONS_X,
    DIVISIONS_Y,
    TIME_PER_DIV,
    busTracePoints,
    tracePoints,
    VOLTS_PER_DIV,
    voltsToY,
    type ChannelSettings,
    type TriggerEdge,
    type TriggerMode,
  } from './scope';
  import { connectionPointText } from './where';

  interface Props {
    scope: OscilloscopeState;
    editor: CircuitState;
    run: RunController;
  }

  let { scope, editor, run }: Props = $props();

  const size = { width: 320, height: 256 };
  const channelNames: Record<ScopeChannel, () => string> = {
    ch1: m['scope.channel.ch1'],
    ch2: m['scope.channel.ch2'],
  };
  const edgeNames: Record<TriggerEdge, () => string> = {
    rising: m['scope.edge.rising'],
    falling: m['scope.edge.falling'],
  };
  const modeNames: Record<TriggerMode, () => string> = {
    auto: m['scope.mode.auto'],
    normal: m['scope.mode.normal'],
  };

  const runActive = $derived(hasRun(run.state));
  const settings = $derived(scope.settings);
  const sweep = $derived(scope.sweep);

  const traces = $derived.by(() => {
    void scope.revision;
    const s = sweep;
    if (!s) return [];
    const nets = scope.busTraces.length > 0 ? scope.nets() : null;
    return SCOPE_CHANNELS.filter((ch) => settings.channels[ch].enabled).map((channel) => {
      // SPI and LED messages are faster than the samples: draw their bits instead (#221).
      const points =
        (nets && busTracePoints(scope.busTraces, nets[channel], channel, s, settings, size)) ??
        tracePoints(scope.buffer, channel, s, settings, size);
      return {
        channel,
        path: points
          .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
          .join(''),
        label: points[0] ?? null,
      };
    });
  });

  const volts = (v: number) => formatSi(v, m.unit_volt(), 3);
  const seconds = (t: number) => formatSi(t, m.unit_second(), 3);
  /** A time on the axis: simulated seconds with enough digits for the sweep. */
  const axisTime = (t: number) =>
    `${t.toFixed(Math.max(3, 1 - Math.floor(Math.log10(settings.timePerDiv))))} ${m.unit_second()}`;

  const status = $derived(
    !runActive
      ? m['scope.status.noRun']()
      : sweep?.triggered
        ? m['scope.status.triggered']()
        : settings.trigger.mode === 'auto'
          ? m['scope.status.auto']()
          : m['scope.status.waiting'](),
  );

  const screenLabel = $derived.by(() => {
    const shown = SCOPE_CHANNELS.filter((ch) => settings.channels[ch].enabled).map((ch) =>
      m['scope.screenChannel']({
        channel: channelNames[ch](),
        voltsPerDiv: volts(settings.channels[ch].voltsPerDiv),
      }),
    );
    return m['scope.screen']({
      channels: shown.length > 0 ? shown.join(', ') : m['scope.screenNoChannels'](),
      timePerDiv: seconds(settings.timePerDiv),
      status,
    });
  });

  const triggerY = $derived(
    voltsToY(settings.trigger.level, settings.channels[settings.trigger.source], size),
  );

  const placing = $derived.by((): ScopeChannel | null => {
    const probe = bench.status?.probe?.probe;
    return probe === 'ch1' || probe === 'ch2' ? probe : null;
  });

  function where(channel: ScopeChannel): string | null {
    void editor.circuit;
    const at = scope.probe(channel);
    return at ? connectionPointText(at, editor.circuit) : null;
  }

  function place(channel: ScopeChannel, event: MouseEvent) {
    // A click from Enter or Space has no pointer position (detail 0): place with the keyboard.
    bench.controller?.beginProbePlacement(channel, event.detail === 0 ? 'keyboard' : 'pointer');
  }

  function setChannel(channel: ScopeChannel, change: Partial<ChannelSettings>) {
    scope.update({
      channels: { ...settings.channels, [channel]: { ...settings.channels[channel], ...change } },
    });
  }

  function number(value: string, fallback: number): number {
    const n = Number(value);
    return Number.isFinite(n) ? n : fallback;
  }
</script>

<section class="scope" aria-labelledby="scope-heading" data-testid="oscilloscope">
  <h2 id="scope-heading">{m['scope.heading']()}</h2>

  <figure class="screen-wrap">
    <svg
      class="screen"
      viewBox="0 0 {size.width} {size.height}"
      role="img"
      aria-label={screenLabel}
      data-testid="scope-screen"
      data-sweep-start={sweep?.start ?? ''}
      data-triggered={sweep?.triggered ? 'true' : 'false'}
    >
      <rect class="bg" width={size.width} height={size.height} />
      {#each Array.from({ length: DIVISIONS_X - 1 }, (_, i) => i + 1) as i (i)}
        <line
          class="grid"
          x1={(i * size.width) / DIVISIONS_X}
          x2={(i * size.width) / DIVISIONS_X}
          y1="0"
          y2={size.height}
        />
      {/each}
      {#each Array.from({ length: DIVISIONS_Y - 1 }, (_, i) => i + 1) as i (i)}
        <line
          class="grid"
          class:centre={i === DIVISIONS_Y / 2}
          x1="0"
          x2={size.width}
          y1={(i * size.height) / DIVISIONS_Y}
          y2={(i * size.height) / DIVISIONS_Y}
        />
      {/each}
      {#if runActive}
        <line class="trigger-level" x1="0" x2="8" y1={triggerY} y2={triggerY} />
      {/if}
      {#each traces as trace (trace.channel)}
        <path
          class="trace {trace.channel}"
          d={trace.path}
          data-testid="scope-trace-{trace.channel}"
        />
        {#if trace.label}
          <text
            class="trace-label {trace.channel}"
            x="4"
            y={Math.min(size.height - 4, Math.max(12, trace.label.y - 4))}
          >
            {channelNames[trace.channel]()}
          </text>
        {/if}
      {/each}
    </svg>
    <figcaption class="axis">
      <span>{m['scope.axis']()}</span>
      {#if sweep}
        <span data-testid="scope-axis-from">
          {m['scope.axisFrom']({ time: axisTime(sweep.start) })}
        </span>
        <span data-testid="scope-axis-to">
          {m['scope.axisTo']({ time: axisTime(sweep.start + settings.timePerDiv * DIVISIONS_X) })}
        </span>
      {/if}
    </figcaption>
  </figure>
  <p class="status" data-testid="scope-status">
    {runActive ? status : m['scope.needsRun']()}
  </p>

  <div class="row">
    <label>
      {m['scope.timePerDiv']()}
      <Dropdown
        data-testid="scope-time-div"
        value={String(settings.timePerDiv)}
        options={TIME_PER_DIV.map((t) => ({ value: String(t), label: seconds(t) }))}
        onchange={(value) => scope.update({ timePerDiv: Number(value) })}
      />
    </label>
  </div>

  {#each SCOPE_CHANNELS as channel (channel)}
    {@const config = settings.channels[channel]}
    {@const at = where(channel)}
    <fieldset class="channel {channel}" data-testid="scope-{channel}">
      <legend>
        <span class="swatch {channel}" aria-hidden="true"></span>
        {m['scope.channelLegend']({ channel: channelNames[channel]() })}
      </legend>
      <p class="at" data-testid="scope-probe-{channel}">
        {at
          ? m['scope.probeAt']({ channel: channelNames[channel](), where: at })
          : m['scope.probeUnplaced']({ channel: channelNames[channel]() })}
      </p>
      <div class="row">
        <button
          type="button"
          data-testid="scope-place-{channel}"
          aria-pressed={placing === channel}
          onclick={(e) => place(channel, e)}
        >
          {m['scope.placeProbe']({ channel: channelNames[channel]() })}
        </button>
        {#if at}
          <button
            type="button"
            data-testid="scope-remove-{channel}"
            onclick={() => scope.setProbe(channel, null)}
          >
            {m['scope.removeProbe']({ channel: channelNames[channel]() })}
          </button>
        {/if}
      </div>
      <div class="row">
        <label class="check">
          <input
            type="checkbox"
            checked={config.enabled}
            onchange={(e) => setChannel(channel, { enabled: e.currentTarget.checked })}
          />
          {m['scope.show']({ channel: channelNames[channel]() })}
        </label>
        <label>
          {m['scope.voltsPerDiv']()}
          <Dropdown
            data-testid="scope-volts-div-{channel}"
            value={String(config.voltsPerDiv)}
            options={VOLTS_PER_DIV.map((v) => ({ value: String(v), label: volts(v) }))}
            onchange={(value) => setChannel(channel, { voltsPerDiv: Number(value) })}
          />
        </label>
        <label>
          {m['scope.offset']()}
          <input
            type="number"
            step="0.1"
            min="-50"
            max="50"
            value={config.offset}
            data-testid="scope-offset-{channel}"
            onchange={(e) =>
              setChannel(channel, { offset: number(e.currentTarget.value, config.offset) })}
          />
        </label>
      </div>
    </fieldset>
  {/each}
  {#if placing}
    <p class="hint" role="status">{m['scope.placing']({ channel: channelNames[placing]() })}</p>
  {/if}

  <fieldset class="trigger">
    <legend>{m['scope.trigger']()}</legend>
    <div class="row">
      <label>
        {m['scope.triggerSource']()}
        <Dropdown
          data-testid="scope-trigger-source"
          value={settings.trigger.source}
          options={SCOPE_CHANNELS.map((channel) => ({
            value: channel,
            label: channelNames[channel](),
          }))}
          onchange={(value) =>
            scope.update({
              trigger: { ...settings.trigger, source: value as ScopeChannel },
            })}
        />
      </label>
      <label>
        {m['scope.triggerEdge']()}
        <Dropdown
          data-testid="scope-trigger-edge"
          value={settings.trigger.edge}
          options={(['rising', 'falling'] as const).map((edge) => ({
            value: edge,
            label: edgeNames[edge](),
          }))}
          onchange={(value) =>
            scope.update({
              trigger: { ...settings.trigger, edge: value as TriggerEdge },
            })}
        />
      </label>
      <label>
        {m['scope.triggerLevel']()}
        <input
          type="number"
          step="0.1"
          min="-50"
          max="50"
          value={settings.trigger.level}
          data-testid="scope-trigger-level"
          onchange={(e) =>
            scope.update({
              trigger: {
                ...settings.trigger,
                level: number(e.currentTarget.value, settings.trigger.level),
              },
            })}
        />
      </label>
      <label>
        {m['scope.triggerMode']()}
        <Dropdown
          data-testid="scope-trigger-mode"
          value={settings.trigger.mode}
          options={(['auto', 'normal'] as const).map((mode) => ({
            value: mode,
            label: modeNames[mode](),
          }))}
          onchange={(value) =>
            scope.update({
              trigger: { ...settings.trigger, mode: value as TriggerMode },
            })}
        />
      </label>
    </div>
  </fieldset>
  <p class="hint">{m['scope.hint']()}</p>
</section>

<style>
  .scope {
    display: grid;
    gap: var(--space-2);
    font-size: var(--font-size-sm);
  }

  h2 {
    margin: 0;
    font-size: var(--font-size-lg);
  }

  figure {
    margin: 0;
  }

  .screen {
    display: block;
    width: 100%;
    height: auto;
    border-radius: var(--radius-md);
  }

  .bg {
    fill: var(--color-scope-bg);
  }

  .grid {
    stroke: var(--color-scope-grid);
    stroke-width: 1;
  }

  .grid.centre {
    stroke-width: 2;
  }

  .trace {
    fill: none;
    stroke-width: 2;
    stroke-linejoin: round;
  }

  /* CH1 solid, CH2 dashed: line style as well as colour tells them apart. */
  .trace.ch1 {
    stroke: var(--color-scope-ch1);
  }

  .trace.ch2 {
    stroke: var(--color-scope-ch2);
    stroke-dasharray: 6 3;
  }

  .trace-label {
    font: 700 11px var(--font-mono);
  }

  .trace-label.ch1 {
    fill: var(--color-scope-ch1);
  }

  .trace-label.ch2 {
    fill: var(--color-scope-ch2);
  }

  .trigger-level {
    stroke: var(--color-scope-trigger);
    stroke-width: 3;
  }

  .axis {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: var(--space-1);
    color: var(--color-text-muted);
    font-family: var(--font-mono);
  }

  .status {
    margin: 0;
  }

  fieldset {
    display: grid;
    gap: var(--space-1);
    margin: 0;
    padding: var(--space-2);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
  }

  legend {
    display: inline-flex;
    align-items: center;
    gap: var(--space-1);
    font-weight: 600;
  }

  .swatch {
    display: inline-block;
    width: 1.25rem;
    height: 0;
    border-top: 3px solid;
  }

  .swatch.ch1 {
    border-color: var(--color-scope-ch1);
  }

  .swatch.ch2 {
    border-top-style: dashed;
    border-color: var(--color-scope-ch2);
  }

  .at {
    margin: 0;
  }

  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: end;
    gap: var(--space-1) var(--space-3);
  }

  label {
    display: grid;
    gap: 2px;
  }

  label.check {
    display: inline-flex;
    align-items: center;
    gap: var(--space-1);
  }

  input[type='number'] {
    width: 5.5rem;
  }

  button {
    min-width: var(--size-target);
  }

  .hint {
    margin: 0;
    color: var(--color-text-muted);
  }
</style>
