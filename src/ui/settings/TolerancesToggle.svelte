<!--
  The global Component tolerances switch (#78), off by default. An open
  Mission may decide tolerances itself, which this shows and does not change.
  Changing it ends a Run, as the Components' values change.
-->
<script lang="ts">
  import { m } from '../../paraglide/messages.js';
  import type { RunController } from '../simulation/run-controller.svelte';
  import { tolerances } from './tolerances.svelte';

  interface Props {
    run: RunController;
  }
  let { run }: Props = $props();

  const fixed = $derived(tolerances.missionOverride !== null);
</script>

<div class="toggle">
  <label>
    <input
      type="checkbox"
      data-testid="tolerances-toggle"
      checked={tolerances.enabled}
      disabled={fixed}
      aria-describedby="tolerances-help"
      onchange={(e) => {
        tolerances.setGlobal(e.currentTarget.checked);
        run.reset();
      }}
    />
    {m['settings.tolerances.label']()}
  </label>
  <p id="tolerances-help" class="hint">
    {fixed ? m['settings.tolerances.mission']() : m['settings.tolerances.description']()}
  </p>
</div>

<style>
  .toggle {
    margin-top: var(--space-2);
  }

  label {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    font-weight: 600;
  }

  input:focus-visible {
    outline: 3px solid var(--color-focus);
  }

  p {
    margin: var(--space-1) 0 0;
  }

  .hint {
    color: var(--color-text-muted);
  }
</style>
