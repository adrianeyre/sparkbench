<!--
  The Serial plotter (#250): beside the Serial monitor, it draws the numbers a
  Board prints, one line of output per point, as one line per series (see
  `serial-plot.ts` for how a line is read). The Y axis scales itself or takes
  a fixed minimum and maximum; Pause holds the picture while numbers are still
  collected; Clear empties it, and a new Run or Reset clears it too.

  Each series has its own colour from the categorical palette
  (`--color-plot-1` … `-8`, light and dark steps for every Theme) and its own
  dash pattern, shown in the legend, so colour is never the only cue. The chart
  is an image whose accessible name says what it shows and the latest values,
  and a data table of the recent points can be shown for screen readers and
  anyone who wants the numbers. Nothing animates: the lines redraw in place.
-->
<script lang="ts">
  import { m } from '../../paraglide/messages.js';
  import { formatNumber } from '../number-format';
  import {
    autoRange,
    fixedRange,
    PLOT_MAX_POINTS,
    PLOT_MAX_SERIES,
    seriesPath,
    type PlotPoint,
    type PlotSeries,
  } from './serial-plot';
  import { serialPlotFor } from './serial-plot.svelte';
  import type { SerialMonitor } from './serial.svelte';

  interface Props {
    serial: SerialMonitor;
    /** The Board to plot: the one chosen in the Serial monitor. */
    board: string | null;
    /** The Board's name, shown when there is more than one Board. */
    boardName?: string | null;
  }

  let { serial, board, boardName = null }: Props = $props();

  const plotState = $derived(serialPlotFor(serial));
  const size = { width: 500, height: 160 };
  /** Rows in the data table: the most recent points, newest first. */
  const TABLE_ROWS = 20;
  /**
   * The x axis shows at least this many points, so a new Run's first points
   * are spread out, and widens with the data up to the 500 kept.
   */
  const MIN_SLOTS = 50;
  /** One dash pattern per series, in the palette's order (solid first). */
  const DASHES = ['', '8 4', '2 3', '10 3 2 3', '4 4', '12 3 2 3 2 3', '1 5', '6 2'];

  interface View {
    readonly board: string | null;
    readonly series: readonly PlotSeries[];
    readonly points: readonly PlotPoint[];
    readonly overflow: boolean;
  }

  const live: View = $derived.by(() => {
    void plotState.revision;
    if (board === null) return { board, series: [], points: [], overflow: false };
    const plot = plotState.plot.board(board);
    return {
      board,
      series: [...plot.series],
      points: [...plot.points],
      overflow: plot.overflow,
    };
  });

  /** The picture held by Pause; null while live. */
  let frozen = $state.raw<View | null>(null);
  const paused = $derived(frozen !== null && frozen.board === board);
  const view = $derived(paused && frozen ? frozen : live);

  function togglePause() {
    frozen = paused ? null : live;
  }

  function clear() {
    plotState.clear();
    if (paused) frozen = live;
  }

  let fixed = $state(false);
  let minText = $state<number | null>(null);
  let maxText = $state<number | null>(null);
  const userRange = $derived(fixed ? fixedRange(minText, maxText) : null);
  const range = $derived(userRange ?? autoRange(view.points));

  let tableOpen = $state(false);

  const nameOf = (series: PlotSeries) =>
    series.label ?? m['serial.plotter.value']({ position: series.position });
  const number = (value: number) => formatNumber(value, { maximumSignificantDigits: 6 });
  const axis = (value: number) => formatNumber(value, { maximumSignificantDigits: 3 });

  const slots = $derived(Math.min(PLOT_MAX_POINTS, Math.max(MIN_SLOTS, view.points.length)));

  const lines = $derived(
    view.series.map((series, i) => {
      const latest = view.points.findLast((p) => p.values[i] != null)?.values[i] ?? null;
      return {
        series,
        name: nameOf(series),
        colour: `var(--color-plot-${(i % PLOT_MAX_SERIES) + 1})`,
        dash: DASHES[i % DASHES.length]!,
        path: seriesPath(view.points, i, range, size, slots),
        latest,
      };
    }),
  );

  const description = $derived(
    m['serial.plotter.description']({
      series: lines.length,
      points: view.points.length,
      min: axis(range.min),
      max: axis(range.max),
      latest:
        lines
          .map((line) =>
            m['serial.plotter.reading']({
              name: line.name,
              value: line.latest === null ? m['serial.plotter.none']() : number(line.latest),
            }),
          )
          .join(', ') || m['serial.plotter.none'](),
    }),
  );

  const rows = $derived(view.points.slice(-TABLE_ROWS).reverse());
  const uid = $props.id();
</script>

<section class="plotter" aria-labelledby="{uid}-heading" data-testid="serial-plotter">
  <div class="head">
    <h3 id="{uid}-heading">{m['serial.plotter.heading']()}</h3>
    <button
      type="button"
      aria-pressed={paused}
      onclick={togglePause}
      data-testid="serial-plotter-pause"
    >
      {paused ? m['serial.plotter.resume']() : m['serial.plotter.pause']()}
    </button>
    <button type="button" onclick={clear} data-testid="serial-plotter-clear">
      {m['serial.plotter.clear']()}
    </button>
  </div>
  {#if boardName}
    <p class="muted" data-testid="serial-plotter-board">
      {m['serial.plotter.board']({ name: boardName })}
    </p>
  {/if}

  <fieldset class="scale">
    <legend>{m['serial.plotter.scale']()}</legend>
    <label class="check">
      <input
        type="radio"
        name="{uid}-scale"
        checked={!fixed}
        onchange={() => (fixed = false)}
        data-testid="serial-plotter-auto"
      />
      {m['serial.plotter.scaleAuto']()}
    </label>
    <label class="check">
      <input
        type="radio"
        name="{uid}-scale"
        checked={fixed}
        onchange={() => (fixed = true)}
        data-testid="serial-plotter-fixed"
      />
      {m['serial.plotter.scaleFixed']()}
    </label>
    <label class="field">
      <span>{m['serial.plotter.min']()}</span>
      <input
        type="number"
        step="any"
        bind:value={minText}
        disabled={!fixed}
        data-testid="serial-plotter-min"
      />
    </label>
    <label class="field">
      <span>{m['serial.plotter.max']()}</span>
      <input
        type="number"
        step="any"
        bind:value={maxText}
        disabled={!fixed}
        data-testid="serial-plotter-max"
      />
    </label>
  </fieldset>
  {#if fixed && userRange === null}
    <p class="muted" role="status" data-testid="serial-plotter-range-error">
      {m['serial.plotter.invalidRange']()}
    </p>
  {/if}

  {#if view.points.length === 0}
    <p class="muted" data-testid="serial-plotter-empty">{m['serial.plotter.empty']()}</p>
  {/if}

  <figure data-points={view.points.length} data-series={lines.length}>
    <div class="plot">
      <div class="y-axis" aria-hidden="true">
        <span>{axis(range.max)}</span>
        <span>{axis((range.max + range.min) / 2)}</span>
        <span>{axis(range.min)}</span>
      </div>
      <svg
        viewBox="0 0 {size.width} {size.height}"
        preserveAspectRatio="none"
        role="img"
        aria-label={description}
        data-testid="serial-plotter-chart"
      >
        <rect class="frame" width={size.width} height={size.height} />
        {#each [0.25, 0.5, 0.75] as f (f)}
          <line class="grid" x1="0" x2={size.width} y1={size.height * f} y2={size.height * f} />
        {/each}
        {#each lines as line (line.series.key)}
          <path
            class="series"
            d={line.path}
            stroke={line.colour}
            stroke-dasharray={line.dash || undefined}
          />
        {/each}
      </svg>
    </div>
    <figcaption class="muted">
      {m['serial.plotter.window']({ count: view.points.length, max: PLOT_MAX_POINTS })}
    </figcaption>
  </figure>

  {#if lines.length > 0}
    <ul
      class="legend"
      aria-label={m['serial.plotter.legend']()}
      data-testid="serial-plotter-legend"
    >
      {#each lines as line (line.series.key)}
        <li>
          <svg class="swatch" viewBox="0 0 28 8" aria-hidden="true">
            <line
              x1="1"
              x2="27"
              y1="4"
              y2="4"
              stroke={line.colour}
              stroke-dasharray={line.dash || undefined}
            />
          </svg>
          <span>
            {m['serial.plotter.reading']({
              name: line.name,
              value: line.latest === null ? m['serial.plotter.none']() : number(line.latest),
            })}
          </span>
        </li>
      {/each}
    </ul>
  {/if}
  {#if view.overflow}
    <p class="muted">{m['serial.plotter.overflow']()}</p>
  {/if}
  {#if paused}
    <p class="muted" role="status">{m['serial.plotter.paused']()}</p>
  {/if}

  <button
    type="button"
    class="table-toggle"
    aria-expanded={tableOpen}
    aria-controls="{uid}-table"
    onclick={() => (tableOpen = !tableOpen)}
    data-testid="serial-plotter-table-toggle"
  >
    {m['serial.plotter.table']()}
  </button>
  <div id="{uid}-table" class="table-wrap" hidden={!tableOpen}>
    {#if tableOpen}
      <!-- A wide table scrolls sideways; it takes focus so the keyboard can scroll it. -->
      <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
      <div class="scroll" tabindex="0" role="region" aria-labelledby="{uid}-caption">
        <table data-testid="serial-plotter-table">
          <caption id="{uid}-caption">
            {m['serial.plotter.tableCaption']({ count: rows.length })}
          </caption>
          <thead>
            <tr>
              <th scope="col">{m['serial.plotter.point']()}</th>
              <th scope="col">{m['serial.plotter.time']()}</th>
              {#each lines as line (line.series.key)}
                <th scope="col">{line.name}</th>
              {/each}
            </tr>
          </thead>
          <tbody>
            {#each rows as row (row.index)}
              <tr data-testid="serial-plotter-row">
                <th scope="row">{row.index}</th>
                <td>
                  {formatNumber(row.time, { minimumFractionDigits: 3, maximumFractionDigits: 3 })}
                </td>
                {#each lines as line, i (line.series.key)}
                  {@const value = row.values[i] ?? null}
                  <td>{value === null ? m['serial.plotter.none']() : number(value)}</td>
                {/each}
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    {/if}
  </div>
</section>

<style>
  .plotter {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    font-size: var(--font-size-sm);
  }

  .head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2);
  }

  h3 {
    flex: 1;
    margin: 0;
    font-size: var(--font-size-md);
  }

  button {
    min-width: var(--size-target);
    min-height: var(--size-target);
    font-size: var(--font-size-sm);
  }

  .table-toggle {
    align-self: flex-start;
  }

  .muted {
    margin: 0;
    color: var(--color-text-muted);
  }

  .scale {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: var(--space-1) var(--space-3);
    margin: 0;
    padding: var(--space-2);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
  }

  .check {
    display: inline-flex;
    align-items: center;
    gap: var(--space-1);
    min-height: var(--size-target);
  }

  .field {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .field input {
    width: 6rem;
    min-height: var(--size-target);
    font-family: var(--font-mono);
  }

  figure {
    display: flex;
    flex-direction: column;
    gap: 2px;
    margin: 0;
  }

  .plot {
    display: flex;
    gap: var(--space-1);
  }

  .y-axis {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    min-width: 3.5rem;
    color: var(--color-text-muted);
    font-family: var(--font-mono);
    text-align: right;
  }

  .plot > svg {
    flex: 1;
    min-width: 0;
    height: 160px;
    background: var(--color-surface);
  }

  .frame {
    fill: none;
    stroke: var(--color-graph-grid);
  }

  .grid {
    stroke: var(--color-graph-grid);
    stroke-dasharray: 4 4;
    vector-effect: non-scaling-stroke;
  }

  .series {
    fill: none;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
    vector-effect: non-scaling-stroke;
  }

  .legend {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1) var(--space-3);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .legend li {
    display: inline-flex;
    align-items: center;
    gap: var(--space-1);
    font-family: var(--font-mono);
  }

  .swatch {
    width: 28px;
    height: 8px;
    flex: none;
  }

  .swatch line {
    stroke-width: 2;
    stroke-linecap: round;
  }

  .scroll {
    max-height: 16rem;
    overflow: auto;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
  }

  table {
    width: 100%;
    border-collapse: collapse;
    font-family: var(--font-mono);
  }

  caption {
    padding: var(--space-1);
    text-align: left;
  }

  th,
  td {
    padding: 2px var(--space-2);
    border-top: 1px solid var(--color-border);
    text-align: right;
    white-space: nowrap;
  }

  thead th {
    position: sticky;
    top: 0;
    background: var(--color-surface-2);
  }

  @media (forced-colors: active) {
    .series,
    .swatch line {
      stroke: CanvasText;
    }
  }
</style>
