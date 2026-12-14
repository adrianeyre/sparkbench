<!--
  The pre-power connection check's results (#37), shown when Run is pressed. Each Fault has a
  plain-English explanation and a fix, and can be shown on the Bench (outline
  plus a marker). A short circuit asks for "Run anyway"; warnings don't block.
-->
<script lang="ts">
  import { m } from '../../paraglide/messages.js';
  import { definitions } from '../../model';
  import type { CircuitState } from '../circuit-state.svelte';
  import { componentName } from '../labels';
  import { pinName } from '../pinText';
  import { checkText } from './check-text';
  import type { RunCheck } from './run-check.svelte';

  interface Props {
    check: RunCheck;
    editor: CircuitState;
  }

  let { check, editor }: Props = $props();

  const nameOf = (id: string) => {
    const c = editor.circuit.components.find((x) => x.id === id);
    return c ? (c.label ?? componentName(c.definitionId)) : id;
  };
  const pinOf = (componentId: string, pinId: string) => {
    const c = editor.circuit.components.find((x) => x.id === componentId);
    return c && definitions.component(c.definitionId) ? pinName(c.definitionId, pinId) : pinId;
  };
  const items = $derived(
    check.faults.map((fault) => ({ fault, text: checkText(fault, nameOf, pinOf) })),
  );
</script>

{#if items.length > 0}
  <div class="run">
    <section class="check" aria-labelledby="check-heading" data-testid="connection-check">
      <div class="heading">
        <h2 id="check-heading">{m['check.heading']()}</h2>
        {#if !check.confirming}
          <!-- Warnings only: once read, the notes can go so the Bench has the room. -->
          <button type="button" data-testid="check-hide" onclick={() => check.clear()}>
            {m['check.hide']()}
          </button>
        {/if}
      </div>
      <p role={check.confirming ? 'alert' : 'status'}>
        {check.confirming ? m['check.blocking']() : m['check.warnings']()}
      </p>
      {#if check.confirming}
        <div class="actions">
          <button type="button" class="danger" onclick={() => check.runAnyway()}>
            {m['run.anyway']()}
          </button>
          <button type="button" onclick={() => check.clear()}>{m['run.cancel']()}</button>
        </div>
      {/if}
      <ul>
        {#each items as { fault, text } (fault.id)}
          {@const shown = check.highlighted === fault.id}
          <li class={fault.severity} data-testid="check-fault" data-kind={fault.kind}>
            <p class="title"><span class="severity">{text.severity}:</span> {text.title}</p>
            <p>{text.explanation}</p>
            <p class="fix">{text.fix}</p>
            {#if fault.components.length > 0 || fault.wires.length > 0}
              <button
                type="button"
                aria-pressed={shown}
                onclick={() => check.show(shown ? null : fault)}
              >
                {shown ? m['check.showing']() : m['check.show']()}
              </button>
            {/if}
          </li>
        {/each}
      </ul>
    </section>
  </div>
{/if}

<style>
  /* A column beside the Bench, as wide as its cards and the full height of the Bench. */
  .run {
    flex: none;
    display: flex;
    flex-direction: column;
    width: min(28rem, 40%);
    min-height: 0;
    padding: var(--space-2);
    border-right: 1px solid var(--color-border);
    background: var(--color-surface);
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1);
  }

  .check {
    flex: 1;
    min-height: 0;
    overflow: auto;
    padding: var(--space-2);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    background: var(--color-surface);
    font-size: var(--font-size-sm);
  }

  .heading {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
    margin: 0 0 var(--space-1);
  }

  h2 {
    margin: 0;
    font-size: var(--font-size-md);
  }

  p {
    margin: 0 0 var(--space-1);
  }

  ul {
    list-style: none;
    margin: var(--space-2) 0 0;
    padding: 0;
    display: grid;
    gap: var(--space-2);
  }

  li {
    padding: var(--space-1) var(--space-2);
    border: 1px solid var(--color-border);
    border-left-width: 0.4rem;
  }

  li.blocking {
    border-left-color: var(--color-danger);
    border-left-style: double;
  }

  .title {
    font-weight: 600;
  }

  .fix {
    font-style: italic;
  }

  /* Phones: no room beside the Bench, so it sits above it and scrolls. */
  @media (max-width: 767.98px) {
    .run {
      width: auto;
      max-height: 40vh;
      border-right: 0;
      border-bottom: 1px solid var(--color-border);
    }
  }
</style>
