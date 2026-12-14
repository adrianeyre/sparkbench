<!--
  "Update available" prompt (#108). Shown when a new version is waiting; the
  running version carries on until the user chooses Reload.
-->
<script lang="ts">
  import { m } from '../../paraglide/messages.js';
  import { pwa } from './pwa.svelte';
</script>

{#if pwa.needRefresh}
  <div
    class="prompt"
    role="alertdialog"
    aria-labelledby="update-title"
    aria-describedby="update-body"
    data-testid="update-prompt"
  >
    <p id="update-title" class="title">{m['pwa.update.title']()}</p>
    <p id="update-body">{m['pwa.update.body']()}</p>
    <div class="actions">
      <button type="button" class="primary" onclick={() => void pwa.accept()}>
        {m['pwa.update.reload']()}
      </button>
      <button type="button" onclick={() => pwa.dismiss()}>{m['pwa.update.later']()}</button>
    </div>
  </div>
{/if}

<style>
  .prompt {
    position: fixed;
    right: var(--space-4);
    bottom: var(--space-4);
    z-index: 90;
    max-width: min(22rem, calc(100vw - 2 * var(--space-4)));
    padding: var(--space-3) var(--space-4);
    border: 2px solid var(--color-accent);
    border-radius: var(--radius-lg);
    background: var(--color-surface);
    box-shadow: var(--shadow-lg);
    font-size: var(--font-size-sm);
  }

  p {
    margin: 0 0 var(--space-2);
  }

  .title {
    font-weight: 700;
  }

  .actions {
    display: flex;
    gap: var(--space-2);
  }
</style>
