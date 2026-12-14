<!--
  Non-blocking notices (#51). A polite live region announces each one; they
  never take focus and disappear on their own (or with Dismiss).
-->
<script lang="ts">
  import { m } from '../paraglide/messages.js';
  import { toasts } from './toast-store.svelte';
</script>

<div class="toasts" role="status" aria-live="polite" data-testid="toasts">
  {#each toasts.items as toast (toast.id)}
    <div class="toast" data-testid="toast">
      <p class="title">{toast.title}</p>
      <p>{toast.body}</p>
      <button type="button" onclick={() => toasts.dismiss(toast.id)}>
        {m['toast.dismiss']()}
      </button>
    </div>
  {/each}
</div>

<style>
  .toasts {
    position: fixed;
    right: var(--space-4);
    bottom: var(--space-4);
    z-index: 90;
    display: grid;
    gap: var(--space-2);
    max-width: min(22rem, calc(100vw - 2rem));
    pointer-events: none;
  }

  .toast {
    pointer-events: auto;
    padding: var(--space-3) var(--space-4);
    border: 1px solid var(--color-border);
    border-left: 4px solid var(--color-success);
    border-radius: var(--radius-md);
    background: var(--color-surface);
    box-shadow: var(--shadow-lg);
  }

  p {
    margin: 0 0 var(--space-1);
  }

  .title {
    font-weight: 700;
  }

  button {
    border: 0;
    background: none;
    box-shadow: none;
    padding: 0;
    color: var(--color-accent);
    text-decoration: underline;
    font-size: var(--font-size-sm);
  }
</style>
