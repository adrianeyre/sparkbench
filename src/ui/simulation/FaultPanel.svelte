<!--
  Lists the active Faults during a Run, each with a plain-English explanation
  and a suggested fix (PRD SIM-7, §6.4). Reset clears them.
-->
<script lang="ts">
  import type { Circuit } from '../../model/circuit';
  import { m } from '../../paraglide/messages.js';
  import { componentName } from '../labels';
  import { faultText } from './fault-text';
  import type { SimulationState } from './simulation-state.svelte';

  interface Props {
    simulation: SimulationState;
    circuit: Circuit;
    /** Unique per page when there is more than one Bench (e.g. a Lesson's). */
    idPrefix?: string;
    headingLevel?: 2 | 3;
  }

  let { simulation, circuit, idPrefix = 'faults', headingLevel = 2 }: Props = $props();

  const nameOf = (id: string) => {
    const component = circuit.components.find((c) => c.id === id);
    return component ? (component.label ?? componentName(component.definitionId)) : id;
  };
  const faults = $derived(
    simulation.view.faults.map((fault) => ({ fault, text: faultText(fault, nameOf) })),
  );
</script>

{#if simulation.view.loaded}
  <section class="faults" aria-labelledby="{idPrefix}-heading" data-testid="fault-panel">
    <svelte:element this={`h${headingLevel}`} id="{idPrefix}-heading">
      {m.faults_heading()}
    </svelte:element>
    <div aria-live="polite">
      {#if faults.length === 0}
        <p>{m.faults_empty()}</p>
      {:else}
        <ul>
          {#each faults as { fault, text } (fault.id)}
            <li class={fault.severity} data-testid="fault">
              <p class="title"><span class="severity">{text.severity}:</span> {text.title}</p>
              <p>{text.explanation}</p>
              <p class="fix">{text.fix}</p>
            </li>
          {/each}
        </ul>
      {/if}
    </div>
  </section>
{/if}

<style>
  .faults ul {
    list-style: none;
    padding: 0;
    margin: 0;
    display: grid;
    gap: 0.75rem;
  }

  .faults li {
    border: 1px solid var(--color-border);
    border-left-width: 0.4rem;
    padding: 0.5rem 0.75rem;
  }

  .faults li.damage,
  .faults li.error {
    border-left-color: var(--color-danger);
  }

  .faults li p {
    margin: 0.25rem 0;
  }

  .title {
    font-weight: 600;
  }

  .fix {
    font-style: italic;
  }
</style>
