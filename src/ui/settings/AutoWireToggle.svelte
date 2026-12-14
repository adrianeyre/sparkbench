<!--
  The auto-wire assist Setting (#115), off by default and always off in exam
  mode (#120).
-->
<script lang="ts">
  import { m } from '../../paraglide/messages.js';
  import { learningMode } from '../learning/mode.svelte';
  import { autoWire } from './auto-wire.svelte';
</script>

<div class="toggle">
  <label>
    <input
      type="checkbox"
      data-testid="auto-wire-toggle"
      checked={autoWire.enabled}
      aria-describedby="auto-wire-help"
      onchange={(e) => autoWire.set(e.currentTarget.checked)}
    />
    {m['settings.autoWire.label']()}
  </label>
  <p id="auto-wire-help" class="hint">
    {learningMode.exam ? m['settings.autoWire.exam']() : m['settings.autoWire.description']()}
  </p>
</div>

<style>
  .toggle {
    margin-top: var(--space-3);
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
