<!--
  The Properties panel: what is selected on the Bench (#26, #27): one
  Component's name, Settings and Stimuli (#36), a list for several, or a
  selected Wire's colour (#28). Wire colours have names and patterns, so colour
  is never the only cue.
-->
<script lang="ts">
  import { definitions, WIRE_PALETTE, wireColour } from '../../model';
  import { m } from '../../paraglide/messages.js';
  import { bench } from '../bench/benchState.svelte';
  import type { CircuitState } from '../circuit-state.svelte';
  import { componentName } from '../labels';
  import type { Selection } from '../selection.svelte';
  import SettingsPanel from '../settings/SettingsPanel.svelte';
  import type { RunController } from '../simulation/run-controller.svelte';
  import { colourName } from '../wireText';
  import WireSwatch from './WireSwatch.svelte';
  import ComponentReadout from './ComponentReadout.svelte';
  import TolerancesToggle from '../settings/TolerancesToggle.svelte';
  import AutoWireToggle from '../settings/AutoWireToggle.svelte';

  interface Props {
    editor: CircuitState;
    selection: Selection;
    run: RunController;
  }

  let { editor, selection, run }: Props = $props();

  const nameOf = (c: { label?: string; definitionId: string }) =>
    c.label ?? componentName(c.definitionId);
  const status = $derived(bench.status?.selection);
  const several = $derived(
    (status?.components ?? []).length > 1
      ? (status?.components ?? []).flatMap((id) => {
          const c = editor.circuit.components.find((x) => x.id === id);
          return c ? [c] : [];
        })
      : [],
  );
  const component = $derived(
    editor.circuit.components.find((c) => c.id === selection.componentId) ?? null,
  );
  const definition = $derived(component ? definitions.component(component.definitionId) : null);
  const wire = $derived(
    status?.wire ? editor.circuit.wires.find((w) => w.id === status.wire) : undefined,
  );
  const current = $derived(wire ? wireColour(wire.colour) : undefined);
</script>

<div class="panel" data-testid="properties-panel">
  <h2>{m['panel.label']()}</h2>
  {#if wire}
    <p>{m['panel.wire.selected']()}</p>
    <fieldset>
      <legend>{m['panel.wire.colour']()}</legend>
      <div class="colours">
        {#each WIRE_PALETTE as colour (colour.id)}
          <label class="colour">
            <input
              type="radio"
              name="wire-colour"
              value={colour.hex}
              checked={current?.id === colour.id}
              onchange={() => bench.controller?.setWireColour(colour.hex)}
            />
            <WireSwatch hex={colour.hex} pattern={colour.pattern} />
            <span>{colourName(colour)}</span>
          </label>
        {/each}
      </div>
    </fieldset>
  {:else if several.length > 1}
    <p class="selected" data-testid="selected-component">
      {m['panel.selection.many']({ count: several.length })}
    </p>
    <ul>
      {#each several as c (c.id)}
        <li>{nameOf(c)}</li>
      {/each}
    </ul>
    <p class="hint">{m['panel.selection.hint']()}</p>
  {:else if component && definition}
    <p class="selected" data-testid="selected-component" data-component-id={component.id}>
      {m.selection_label({ name: nameOf(component) })}
    </p>
    <p class="hint">{m['panel.selection.hint']()}</p>
    {#key component.id}
      <SettingsPanel {component} {definition} {editor} {run} />
      <ComponentReadout {component} {definition} {run} />
    {/key}
  {:else}
    <p class="hint">{m['panel.empty']()}</p>
  {/if}
  <div class="settings" role="group" aria-labelledby="app-settings-heading">
    <h3 id="app-settings-heading">{m['settings.app.title']()}</h3>
    <TolerancesToggle {run} />
    <AutoWireToggle />
  </div>
</div>

<style>
  .panel {
    padding: var(--space-4);
    font-size: var(--font-size-sm);
  }

  h2 {
    margin: 0 0 var(--space-2);
    font-size: var(--font-size-lg);
  }

  p {
    margin: 0 0 var(--space-2);
  }

  .selected {
    font-weight: 600;
  }

  .hint {
    color: var(--color-text-muted);
  }

  .settings {
    margin-top: var(--space-4);
    padding-top: var(--space-2);
    border-top: 1px solid var(--color-border);
  }

  .settings h3 {
    margin: 0;
    font-size: var(--font-size-md);
  }

  ul {
    margin: 0 0 var(--space-2);
    padding-left: var(--space-4);
  }

  fieldset {
    margin: 0;
    padding: var(--space-2);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
  }

  .colours {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--space-1);
  }

  .colour {
    display: flex;
    align-items: center;
    gap: var(--space-1);
    padding: var(--space-1);
    border-radius: var(--radius-sm);
    cursor: pointer;
  }

  .colour:has(input:checked) {
    outline: 2px solid var(--color-accent);
    font-weight: 600;
  }

  .colour:has(input:focus-visible) {
    outline: 3px solid var(--color-focus);
  }

  input {
    margin: 0;
  }
</style>
