<!--
  A Component's nominal and actual value (#78): in the Properties panel and on
  the Explain card. With tolerances off it says the actual value is the nominal one.
-->
<script lang="ts">
  import { circuitSeed, type Component, type ComponentDefinition } from '../../model';
  import { m } from '../../paraglide/messages.js';
  import { editor } from '../editor.svelte';
  import { tolerances } from '../settings/tolerances.svelte';
  import { formatSi } from '../simulation/format';
  import { toleranceReadout } from './readout';

  interface Props {
    component: Component;
    definition: ComponentDefinition;
  }
  let { component, definition }: Props = $props();

  const tolerance = $derived(
    toleranceReadout(component, definition, circuitSeed(editor.circuit), tolerances.enabled),
  );
</script>

{#if tolerance}
  <section class="readout" data-testid="tolerance-readout">
    <h4>{m['panel.tolerance.heading']()}</h4>
    <p data-testid="tolerance-nominal">
      {m['panel.tolerance.nominal']({ value: formatSi(tolerance.nominal, tolerance.unit, 3) })}
    </p>
    {#if tolerances.enabled}
      <p data-testid="tolerance-actual" data-value={tolerance.actual}>
        {m['panel.tolerance.actual']({
          value: formatSi(tolerance.actual, tolerance.unit, 4),
          percent: String(tolerance.percent),
        })}
      </p>
    {:else}
      <p class="hint">{m['panel.tolerance.off']()}</p>
    {/if}
  </section>
{/if}

<style>
  .readout {
    margin-top: var(--space-3);
  }

  h4 {
    margin: 0 0 var(--space-1);
    font-size: var(--font-size-sm);
  }

  p {
    margin: 0 0 var(--space-1);
  }

  .hint {
    color: var(--color-text-muted);
  }
</style>
