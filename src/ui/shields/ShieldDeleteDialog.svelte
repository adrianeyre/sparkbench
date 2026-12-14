<!--
  Deleting a board that carries a Shield (#267, ADR-0096): delete the Shield
  with everything on it too, keep it (taken off to lie on the Bench), or
  cancel. A modal <dialog>: focus starts on the safe choice, Escape and the
  backdrop cancel, and focus goes back to whatever asked (WCAG 2.1.2, 2.4.3).
-->
<script lang="ts">
  import { m } from '../../paraglide/messages.js';
  import { shieldPrompt } from './shield-prompt.svelte';

  const id = $props.id();
  let dialog = $state<HTMLDialogElement | null>(null);
  let keepButton = $state<HTMLButtonElement | null>(null);
  let returnTo: HTMLElement | null = null;
  const asking = $derived(shieldPrompt.asking);

  $effect(() => {
    const element = dialog;
    if (!element) return;
    if (asking && !element.open) {
      returnTo = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      if (typeof element.showModal === 'function') element.showModal();
      else element.setAttribute('open', '');
      keepButton?.focus();
    } else if (!asking && element.open) {
      if (typeof element.close === 'function') element.close();
      else element.removeAttribute('open');
      returnTo?.focus();
      returnTo = null;
    }
  });

  function onCancel(event: Event) {
    event.preventDefault();
    shieldPrompt.answer(null);
  }

  function onClick(event: MouseEvent) {
    if (event.target === event.currentTarget) shieldPrompt.answer(null);
  }
</script>

<dialog
  bind:this={dialog}
  class="dialog"
  aria-labelledby="{id}-title"
  aria-describedby="{id}-body"
  data-testid="shield-delete-dialog"
  oncancel={onCancel}
  onclick={onClick}
>
  {#if asking}
    <h2 id="{id}-title">{m['shield.delete.title']({ count: asking.count })}</h2>
    <p id="{id}-body">{m['shield.delete.body']({ count: asking.count })}</p>
    <div class="actions">
      <button
        type="button"
        bind:this={keepButton}
        data-testid="shield-delete-keep"
        onclick={() => shieldPrompt.answer('keep')}
      >
        {m['shield.delete.keep']({ count: asking.count })}
      </button>
      <button
        type="button"
        class="danger"
        data-testid="shield-delete-remove"
        onclick={() => shieldPrompt.answer('remove')}
      >
        {m['shield.delete.remove']({ count: asking.count })}
      </button>
      <button
        type="button"
        data-testid="shield-delete-cancel"
        onclick={() => shieldPrompt.answer(null)}
      >
        {m['shield.delete.cancel']()}
      </button>
    </div>
  {/if}
</dialog>

<style>
  .dialog {
    width: min(30rem, calc(100vw - 2 * var(--space-4)));
    margin: auto;
    padding: var(--space-4);
  }

  h2 {
    margin: 0 0 var(--space-2);
    font-size: var(--font-size-lg);
  }

  p {
    margin: 0 0 var(--space-4);
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    justify-content: flex-end;
  }
</style>
