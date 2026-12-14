<!--
  Auto-wire assist (#115): the suggested next Wire, also drawn on the Bench as
  a Ghost Wire. Add Wire adds it as one undoable step; Dismiss leaves the
  Circuit unchanged. Never shown in exam mode.
-->
<script lang="ts">
  import { m } from '../../paraglide/messages.js';
  import { componentName } from '../labels';
  import { pinName } from '../pinText';
  import { editor } from '../editor.svelte';
  import { wireAssist } from './assist.svelte';

  const suggestion = $derived(wireAssist.suggestion);
  const text = $derived.by(() => {
    if (!suggestion) return '';
    const component = editor.circuit.components.find((c) => c.id === suggestion.componentId);
    if (!component) return '';
    return m['bench.assist.suggestion']({
      pin: pinName(component.definitionId, suggestion.pinId),
      name: component.label ?? componentName(component.definitionId),
      rail: suggestion.rail === '-' ? m['bench.assist.minusRail']() : m['bench.assist.plusRail'](),
    });
  });
</script>

{#if suggestion && text}
  <div
    class="assist"
    role="region"
    aria-label={m['bench.assist.label']()}
    data-testid="wire-suggestion"
  >
    <p><span aria-hidden="true">⚡</span> {text}</p>
    <button
      type="button"
      class="primary"
      data-testid="wire-suggestion-accept"
      onclick={() => wireAssist.accept()}
    >
      {m['bench.assist.accept']()}
    </button>
    <button
      type="button"
      data-testid="wire-suggestion-dismiss"
      onclick={() => wireAssist.dismiss()}
    >
      {m['bench.assist.dismiss']()}
    </button>
  </div>
{/if}

<style>
  .assist {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-1) var(--space-2);
    padding: var(--space-1) var(--space-3);
    border-top: 1px dashed var(--color-accent);
    font-size: var(--font-size-sm);
  }

  p {
    margin: 0;
    flex: 1 1 16rem;
  }
</style>
