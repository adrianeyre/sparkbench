<!--
  A modal dialog on the platform's own <dialog> (ADR-0039): a title with a
  close button, a body that scrolls on its own, and a Close button that stays
  in place. Opening it moves focus to the close button and makes everything
  behind it inert; Escape, the backdrop and both buttons close it, and focus
  goes back to whatever opened it (WCAG 2.1.2, 2.4.3).
-->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import { m } from '../../paraglide/messages.js';

  interface Props {
    open: boolean;
    title: string;
    onclose: () => void;
    children: Snippet;
  }

  let { open, title, onclose, children }: Props = $props();

  const id = $props.id();
  let dialog = $state<HTMLDialogElement | null>(null);
  let closeButton = $state<HTMLButtonElement | null>(null);
  let returnTo: HTMLElement | null = null;

  $effect(() => {
    const element = dialog;
    if (!element) return;
    if (open && !element.open) {
      returnTo = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      if (typeof element.showModal === 'function') element.showModal();
      else element.setAttribute('open', '');
      closeButton?.focus();
    } else if (!open && element.open) {
      if (typeof element.close === 'function') element.close();
      else element.removeAttribute('open');
      returnTo?.focus();
      returnTo = null;
    }
  });

  function onCancel(event: Event) {
    // Escape: close through the owner, so its state stays the source of truth.
    event.preventDefault();
    onclose();
  }

  function onClick(event: MouseEvent) {
    // A click on the backdrop lands on the <dialog> itself.
    if (event.target === event.currentTarget) onclose();
  }
</script>

<!-- Escape is the platform's `cancel`; the click handler is only for the backdrop. -->
<dialog
  bind:this={dialog}
  class="dialog"
  aria-labelledby="{id}-title"
  data-testid="footer-dialog"
  oncancel={onCancel}
  onclick={onClick}
>
  {#if open}
    <div class="header">
      <h2 id="{id}-title">{title}</h2>
      <button
        type="button"
        class="icon"
        bind:this={closeButton}
        aria-label={m['footer.dialog.closeNamed']({ title })}
        data-tooltip={m['footer.dialog.closeNamed']({ title })}
        onclick={onclose}
      >
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
          <path
            d="M6 6l12 12M18 6L6 18"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
          />
        </svg>
      </button>
    </div>
    <!-- Focusable, so the keyboard can scroll it (WCAG 2.1.1). -->
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <div class="body" role="region" aria-labelledby="{id}-title" tabindex="0">
      {@render children()}
    </div>
    <div class="footer">
      <button type="button" class="primary" onclick={onclose}>
        {m['footer.dialog.close']()}
      </button>
    </div>
  {/if}
</dialog>

<style>
  .dialog {
    width: min(46rem, calc(100vw - 2 * var(--space-4)));
    max-height: min(86dvh, 56rem);
    margin: auto;
    padding: 0;
    overflow: hidden;
  }

  .dialog[open] {
    display: flex;
    flex-direction: column;
    animation: dialog-in var(--duration-normal) var(--ease-out);
  }

  @keyframes dialog-in {
    from {
      opacity: 0;
      transform: translateY(8px) scale(0.98);
    }
  }

  .header {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    padding: var(--space-4) var(--space-5);
    border-bottom: 1px solid var(--color-border);
  }

  h2 {
    margin: 0 auto 0 0;
    font-size: var(--font-size-lg);
    font-weight: 650;
    letter-spacing: -0.01em;
  }

  .body {
    flex: 1;
    min-height: 0;
    overflow: auto;
    overscroll-behavior: contain;
    padding: var(--space-4) var(--space-5) var(--space-5);
    font-size: var(--font-size-md);
    line-height: 1.6;
  }

  .footer {
    display: flex;
    justify-content: flex-end;
    padding: var(--space-3) var(--space-5);
    border-top: 1px solid var(--color-border);
    background: var(--color-surface-2);
  }

  button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: max(36px, var(--size-target));
    font-weight: 550;
  }

  .icon {
    min-width: max(36px, var(--size-target));
    padding: 0;
    border: 1px solid transparent;
    background: transparent;
    box-shadow: none;
    color: var(--color-text-muted);
  }

  .icon:hover {
    background: var(--color-surface-2);
    color: var(--color-text);
  }

  .primary {
    padding: var(--space-2) var(--space-5);
  }

  @media (forced-colors: active) {
    .dialog {
      border: 2px solid CanvasText;
    }
  }
</style>
