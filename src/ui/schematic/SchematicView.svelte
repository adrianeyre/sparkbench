<!--
  The Schematic view (#82): the Circuit drawn automatically from its netlist,
  with a standard symbol per Component. Selecting a symbol selects the
  Component (and so highlights it on the Bench), and the Bench's selection is
  highlighted here. In Explain mode during a Run each symbol shows its live
  voltage and current. Exports as SVG or PNG (#121).
-->
<script lang="ts">
  import { definitions, deriveNetlist } from '../../model';
  import { layoutSchematic, type PlacedSymbol } from '../../model/schematic/layout';
  import { pinCallouts, schematicNetLabels } from '../../model/pin-callouts';
  import { pinCalloutsView } from '../bench/pin-callouts.svelte';
  import { m } from '../../paraglide/messages.js';
  import type { CircuitState } from '../circuit-state.svelte';
  import { explainValues, formatSig } from '../explain/explain-values';
  import { componentName } from '../labels';
  import type { Selection } from '../selection.svelte';
  import type { RunController } from '../simulation/run-controller.svelte';
  import { hasRun } from '../simulation/run-machine';
  import type { SimulationState } from '../simulation/simulation-state.svelte';
  import { download, pngSize, schematicSvg, svgToPng, valueText } from './schematic-svg';
  import { anchoredScroll, wheelPixels, wheelZoom } from '../wheel-zoom';

  interface Props {
    editor: CircuitState;
    selection: Selection;
    run: RunController;
    simulation: SimulationState;
    /** Explain mode: live values on each symbol during a Run. */
    explain: boolean;
  }
  let { editor, selection, run, simulation, explain }: Props = $props();

  /** On-screen size: 1.5 screen pixels per Schematic unit to start, then the mouse wheel zooms. */
  const ZOOM_RANGE = { min: 0.5, max: 6 };
  let zoom = $state(1.5);
  let scroller = $state<HTMLElement | null>(null);

  /** The wheel zooms in and out about the pointer instead of scrolling. */
  function onWheel(event: WheelEvent) {
    if (!scroller || event.deltaY === 0) return;
    event.preventDefault();
    const from = zoom;
    const to = wheelZoom(
      from,
      wheelPixels(event.deltaY, event.deltaMode, scroller.clientHeight),
      ZOOM_RANGE,
    );
    if (to === from) return;
    const box = scroller.getBoundingClientRect();
    const left = anchoredScroll(scroller.scrollLeft, event.clientX - box.left, from, to);
    const top = anchoredScroll(scroller.scrollTop, event.clientY - box.top, from, to);
    zoom = to;
    const target = scroller;
    // Scroll once the SVG has its new size, or the browser clamps to the old one.
    requestAnimationFrame(() => target.scrollTo({ left, top }));
  }

  $effect(() => {
    const target = scroller;
    if (!target) return;
    // Not passive, so the page doesn't scroll as well as the Schematic zooming.
    target.addEventListener('wheel', onWheel, { passive: false });
    return () => target.removeEventListener('wheel', onWheel);
  });

  const circuit = $derived(editor.circuit);
  const layout = $derived(layoutSchematic(circuit, definitions));
  const png = $derived(pngSize(layout));
  /** Pin callouts (#252) as net labels: each board Pin's name in code on its Net. */
  const netLabels = $derived(
    pinCalloutsView.shown ? schematicNetLabels(layout, pinCallouts(circuit, definitions)) : [],
  );
  const byId = $derived(new Map(circuit.components.map((c) => [c.id, c])));

  const live = $derived.by(() => {
    const latest = explain && hasRun(run.state) ? simulation.view.latest : null;
    if (!latest) return null;
    const netlist = deriveNetlist(circuit, definitions);
    const values: Record<string, string> = {};
    for (const component of circuit.components) {
      const definition = definitions.component(component.definitionId);
      if (!definition || definition.electrical.length === 0) continue;
      const v = explainValues(component, definition, netlist, latest);
      values[component.id] =
        `${formatSig(v.voltage, m.unit_volt())} · ${formatSig(v.current, m.unit_amp())}`;
    }
    return values;
  });

  function describe(symbol: PlacedSymbol): string {
    const component = byId.get(symbol.componentId);
    const name = component
      ? (component.label ?? componentName(component.definitionId))
      : symbol.componentId;
    const value = component ? valueText(component, definitions) : '';
    const now = live?.[symbol.componentId];
    return [`${symbol.designator}: ${name}`, value, now].filter(Boolean).join(', ');
  }

  function choose(id: string) {
    selection.select(selection.componentId === id ? null : id);
  }

  function onKeydown(event: KeyboardEvent, id: string) {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    choose(id);
  }

  const exportSvg = () =>
    schematicSvg(layout, circuit.components, definitions, m['schematic.exportTitle']());

  function saveSvg() {
    download(new Blob([exportSvg()], { type: 'image/svg+xml' }), 'sparkbench-schematic.svg');
  }

  let exporting = $state(false);
  async function savePng() {
    exporting = true;
    try {
      download(await svgToPng(exportSvg(), png), 'sparkbench-schematic.png');
    } finally {
      exporting = false;
    }
  }
</script>

<section class="schematic" aria-labelledby="schematic-heading" data-testid="schematic-view">
  <div class="bar">
    <h2 id="schematic-heading">{m['schematic.heading']()}</h2>
    <div class="actions">
      <button type="button" data-testid="schematic-export-svg" onclick={saveSvg}>
        {m['schematic.exportSvg']()}
      </button>
      <button
        type="button"
        data-testid="schematic-export-png"
        disabled={exporting}
        onclick={() => void savePng()}
      >
        {m['schematic.exportPng']()}
      </button>
      <span class="hint" data-testid="schematic-png-size">
        {m['schematic.pngSize']({ width: png.width, height: png.height })}
      </span>
    </div>
  </div>
  {#if circuit.components.length === 0}
    <p class="empty">{m['schematic.empty']()}</p>
  {:else}
    <p class="hint">{live ? m['schematic.liveHint']() : m['schematic.hint']()}</p>
    <div class="scroll" bind:this={scroller} data-testid="schematic-scroll" data-zoom={zoom}>
      <svg
        viewBox="0 0 {layout.width} {layout.height}"
        width={layout.width * zoom}
        height={layout.height * zoom}
        role="group"
        aria-label={m['schematic.label']({ count: layout.symbols.length })}
        data-testid="schematic-svg"
      >
        <g class="nets">
          {#each layout.nets as net (net.id)}
            <g data-net={net.id} data-testid="schematic-net" data-pins={net.pins.join(' ')}>
              {#each net.segments as s, i (i)}
                <line x1={s.from.x} y1={s.from.y} x2={s.to.x} y2={s.to.y} />
              {/each}
              {#each net.junctions as j, i (i)}
                <circle cx={j.x} cy={j.y} r="2.5" />
              {/each}
            </g>
          {/each}
        </g>
        {#if netLabels.length > 0}
          <g class="net-labels" role="list" aria-label={m['bench.pinCallouts.label']()}>
            {#each netLabels as label (label.netId)}
              <text
                x={label.x}
                y={label.y}
                class="net-label"
                role="listitem"
                data-testid="schematic-net-label"
                data-net={label.netId}
              >
                {label.text}
              </text>
            {/each}
          </g>
        {/if}
        {#each layout.symbols as symbol (symbol.componentId)}
          {@const selected = selection.componentId === symbol.componentId}
          {@const component = byId.get(symbol.componentId)}
          {@const now = live?.[symbol.componentId]}
          <g
            class="symbol"
            class:selected
            transform="translate({symbol.x} {symbol.y})"
            role="button"
            tabindex="0"
            aria-pressed={selected}
            aria-label={describe(symbol)}
            data-testid="schematic-symbol"
            data-component-id={symbol.componentId}
            data-designator={symbol.designator}
            onclick={() => choose(symbol.componentId)}
            onkeydown={(e) => onKeydown(e, symbol.componentId)}
          >
            <rect
              class="hit"
              x={-symbol.shape.halfWidth}
              y={-symbol.shape.halfHeight}
              width={symbol.shape.halfWidth * 2}
              height={symbol.shape.halfHeight * 2}
            />
            {#each symbol.shape.paths as d, i (i)}
              <path {d} class="ink" />
            {/each}
            {#each symbol.shape.filled ?? [] as d, i (i)}
              <path {d} class="solid" />
            {/each}
            {#each symbol.shape.texts ?? [] as t, i (i)}
              <text x={t.x} y={t.y} class="mark">{t.text}</text>
            {/each}
            <text
              x={-symbol.shape.halfWidth - 2}
              y={-symbol.shape.halfHeight + 8}
              class="designator"
            >
              {symbol.designator}
            </text>
            {#if component}
              <text x={-symbol.shape.halfWidth - 2} y={-symbol.shape.halfHeight + 19} class="value">
                {valueText(component, definitions)}
              </text>
            {/if}
            {#if now}
              <text
                x="0"
                y={symbol.shape.halfHeight + 12}
                class="live"
                data-testid="schematic-live"
              >
                {now}
              </text>
            {/if}
          </g>
        {/each}
      </svg>
    </div>
  {/if}
</section>

<style>
  .schematic {
    display: grid;
    grid-template-rows: auto auto 1fr;
    gap: var(--space-2);
    height: 100%;
    min-height: 0;
    padding: var(--space-3);
    background: var(--color-surface);
  }

  .bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
  }

  h2 {
    margin: 0;
    font-size: var(--font-size-lg);
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2);
  }

  .hint,
  .empty {
    margin: 0;
    color: var(--color-text-muted);
    font-size: var(--font-size-sm);
  }

  .scroll {
    overflow: auto;
    min-height: 0;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    background: var(--color-schematic-bg);
  }

  svg {
    display: block;
  }

  line,
  .ink {
    fill: none;
    stroke: var(--color-schematic-ink);
    stroke-width: 1.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .nets line {
    stroke: var(--color-schematic-net);
  }

  .nets circle {
    fill: var(--color-schematic-net);
  }

  .solid {
    fill: var(--color-schematic-ink);
  }

  text {
    fill: var(--color-schematic-ink);
    font-family: var(--font-sans, sans-serif);
  }

  .mark {
    font-size: 8px;
    text-anchor: middle;
  }

  .designator {
    font-size: 9px;
    font-weight: 700;
    text-anchor: end;
  }

  .value {
    fill: var(--color-schematic-muted);
    font-size: 8px;
    text-anchor: end;
  }

  .live {
    fill: var(--color-schematic-value);
    font-family: var(--font-mono);
    font-size: 7.5px;
    text-anchor: middle;
  }

  /* Net labels: bold text on a band of the background, so a line under them can't hide them. */
  .net-label {
    fill: var(--color-schematic-ink);
    stroke: var(--color-schematic-bg);
    stroke-width: 3px;
    paint-order: stroke;
    font-family: var(--font-mono);
    font-size: 8px;
    font-weight: 700;
    text-anchor: middle;
  }

  .hit {
    fill: transparent;
    stroke: none;
  }

  .symbol {
    cursor: pointer;
  }

  .symbol:focus-visible {
    outline: none;
  }

  .symbol:focus-visible .hit {
    stroke: var(--color-focus);
    stroke-width: 2;
    stroke-dasharray: 3 2;
  }

  .symbol.selected .ink,
  .symbol.selected .solid {
    stroke: var(--color-schematic-selected);
  }

  .symbol.selected .solid,
  .symbol.selected .designator {
    fill: var(--color-schematic-selected);
  }

  .symbol.selected .hit {
    fill: color-mix(in srgb, var(--color-schematic-selected) 10%, transparent);
  }

  button {
    min-width: var(--size-target);
    font-size: var(--font-size-sm);
  }
</style>
