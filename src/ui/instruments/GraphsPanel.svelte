<!--
  The live graph panel (#64): pick a Component and V, I or P and add a graph;
  graphs stack, each with a rolling window of simulated time, an auto-scaled
  y axis with units and a Remove button. Each graph is an image whose
  accessible name is its label (Component name, quantity and unit) and range.
-->
<script lang="ts">
  import Dropdown from '../Dropdown.svelte';
  import type { CircuitState } from '../circuit-state.svelte';
  import { componentName } from '../labels';
  import { m } from '../../paraglide/messages.js';
  import type { Selection } from '../selection.svelte';
  import { formatSi } from '../simulation/format';
  import { unitSymbol } from '../settings/setting-text';
  import type { GraphsState, Graph } from './graphs.svelte';
  import {
    autoScale,
    GRAPH_QUANTITIES,
    GRAPH_WINDOW,
    graphPoints,
    QUANTITY_UNIT,
    type GraphQuantity,
  } from './graphs';

  interface Props {
    graphs: GraphsState;
    editor: CircuitState;
    selection: Selection;
  }

  let { graphs, editor, selection }: Props = $props();

  const size = { width: 300, height: 90 };
  const quantityNames: Record<GraphQuantity, () => string> = {
    voltage: m['graphs.quantity.voltage'],
    current: m['graphs.quantity.current'],
    power: m['graphs.quantity.power'],
  };

  const components = $derived(editor.circuit.components);
  let chosen = $state<string | null>(null);
  let quantity = $state<GraphQuantity>('current');
  // Follow the selection, so selecting a Component then pressing Add graphs it.
  $effect(() => {
    if (selection.componentId) chosen = selection.componentId;
  });
  const target = $derived(
    components.some((c) => c.id === chosen) ? chosen : (components[0]?.id ?? null),
  );

  const nameOf = (id: string) => {
    const component = components.find((c) => c.id === id);
    return component ? (component.label ?? componentName(component.definitionId)) : id;
  };

  function label(graph: Graph): string {
    return m['graphs.label']({
      name: nameOf(graph.componentId),
      quantity: quantityNames[graph.quantity]().toLowerCase(),
      unit: unitSymbol(QUANTITY_UNIT[graph.quantity]),
    });
  }

  const drawn = $derived.by(() => {
    void graphs.revision;
    return graphs.graphs.map((graph) => {
      const range = autoScale(graph.series.values);
      const unit = unitSymbol(QUANTITY_UNIT[graph.quantity]);
      const latest = graph.series.latest;
      const text = label(graph);
      const latestText =
        latest === null
          ? m['graphs.noValue']()
          : m['graphs.latest']({ value: formatSi(latest, unit, 3) });
      return {
        graph,
        text,
        points: graphPoints(graph.series, range, size),
        min: formatSi(range.min, unit, 2),
        max: formatSi(range.max, unit, 2),
        latest,
        latestText,
        description: m['graphs.description']({
          label: text,
          min: formatSi(range.min, unit, 2),
          max: formatSi(range.max, unit, 2),
          latest: latestText,
        }),
      };
    });
  });
</script>

<section class="graphs" aria-labelledby="graphs-heading" data-testid="graphs-panel">
  <h2 id="graphs-heading">{m['graphs.heading']()}</h2>

  {#if components.length === 0}
    <p class="muted">{m['graphs.noComponents']()}</p>
  {:else}
    <div class="add">
      <label>
        {m['graphs.component']()}
        <Dropdown
          data-testid="graph-component"
          value={target ?? ''}
          options={components.map((component) => ({
            value: component.id,
            label: nameOf(component.id),
          }))}
          onchange={(value) => (chosen = value)}
        />
      </label>
      <fieldset>
        <legend>{m['graphs.quantity']()}</legend>
        {#each GRAPH_QUANTITIES as q (q)}
          <label class="radio">
            <input
              type="radio"
              name="graph-quantity"
              value={q}
              checked={quantity === q}
              data-testid="graph-quantity-{q}"
              onchange={() => (quantity = q)}
            />
            {quantityNames[q]()} ({unitSymbol(QUANTITY_UNIT[q])})
          </label>
        {/each}
      </fieldset>
      <button
        type="button"
        data-testid="graph-add"
        disabled={target === null}
        onclick={() => target && graphs.add(target, quantity)}
      >
        {m['graphs.add']()}
      </button>
    </div>
  {/if}

  {#if drawn.length === 0}
    <p class="muted">{m['graphs.none']()}</p>
  {:else}
    <ul class="list">
      {#each drawn as entry (entry.graph.id)}
        <li
          data-testid="graph"
          data-component-id={entry.graph.componentId}
          data-quantity={entry.graph.quantity}
          data-points={entry.graph.series.values.length}
          data-latest={entry.latest ?? ''}
        >
          <figure>
            <figcaption>
              <span class="label" data-testid="graph-label">{entry.text}</span>
              <span class="latest">{entry.latestText}</span>
            </figcaption>
            <div class="plot">
              <div class="y-axis" aria-hidden="true">
                <span>{entry.max}</span>
                <span>{entry.min}</span>
              </div>
              <svg
                viewBox="0 0 {size.width} {size.height}"
                preserveAspectRatio="none"
                role="img"
                aria-label={entry.description}
              >
                <rect class="frame" width={size.width} height={size.height} />
                <line
                  class="grid"
                  x1="0"
                  x2={size.width}
                  y1={size.height / 2}
                  y2={size.height / 2}
                />
                <polyline class="line" points={entry.points} />
              </svg>
            </div>
            <p class="window">{m['graphs.window']({ seconds: GRAPH_WINDOW })}</p>
          </figure>
          <button
            type="button"
            data-testid="graph-remove"
            onclick={() => graphs.remove(entry.graph.id)}
          >
            {m['graphs.remove']({ label: entry.text })}
          </button>
        </li>
      {/each}
    </ul>
  {/if}
</section>

<style>
  .graphs {
    display: grid;
    gap: var(--space-2);
    font-size: var(--font-size-sm);
  }

  h2 {
    margin: 0;
    font-size: var(--font-size-lg);
  }

  .muted {
    margin: 0;
    color: var(--color-text-muted);
  }

  .add {
    display: grid;
    gap: var(--space-2);
  }

  label {
    display: grid;
    gap: 2px;
  }

  fieldset {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1) var(--space-3);
    margin: 0;
    padding: var(--space-2);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
  }

  label.radio {
    display: inline-flex;
    align-items: center;
    gap: var(--space-1);
  }

  .list {
    display: grid;
    gap: var(--space-3);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  figure {
    margin: 0;
  }

  figcaption {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: var(--space-1);
  }

  .label {
    font-weight: 600;
  }

  .latest,
  .window,
  .y-axis {
    color: var(--color-text-muted);
    font-family: var(--font-mono);
  }

  .plot {
    display: flex;
    gap: var(--space-1);
  }

  .y-axis {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    min-width: 4.5rem;
    text-align: right;
  }

  svg {
    flex: 1;
    min-width: 0;
    height: 90px;
  }

  .frame {
    fill: none;
    stroke: var(--color-graph-grid);
  }

  .grid {
    stroke: var(--color-graph-grid);
    stroke-dasharray: 4 4;
  }

  .line {
    fill: none;
    stroke: var(--color-graph-line);
    stroke-width: 2;
    vector-effect: non-scaling-stroke;
  }

  .window {
    margin: 2px 0 0;
  }

  button {
    min-width: var(--size-target);
    min-height: var(--size-target);
    justify-self: start;
  }
</style>
