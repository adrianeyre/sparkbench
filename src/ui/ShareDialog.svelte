<!--
  The share dialog (#45, #119): shown after Share link, beside the Bench (not
  modal, so the Bench stays usable). It holds the link, and the code to embed
  the Circuit in another website with a "Copy embed code" button.
-->
<script lang="ts">
  import { m } from '../paraglide/messages.js';
  import { embedCode } from './embed';

  interface Props {
    url: string;
    /** Focus and select the link field when it opens (the clipboard copy failed). */
    focusLink?: boolean;
    onclose: () => void;
  }

  let { url, focusLink = false, onclose }: Props = $props();

  let linkField: HTMLInputElement | undefined = $state();
  let codeField: HTMLTextAreaElement | undefined = $state();
  let status = $state('');

  const code = $derived(embedCode(url, m['embed.frameTitle']()));

  $effect(() => {
    if (focusLink && linkField) {
      linkField.focus();
      linkField.select();
    }
  });

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
      status = m['embed.codeCopied']();
    } catch {
      status = m['embed.codeCopyFailed']();
      codeField?.focus();
      codeField?.select();
    }
  }

  function onKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      event.preventDefault();
      onclose();
    }
  }
</script>

<div
  class="share-dialog"
  role="dialog"
  aria-modal="false"
  aria-labelledby="share-dialog-title"
  data-testid="share-dialog"
  tabindex="-1"
  onkeydown={onKeydown}
>
  <div class="header">
    <h2 id="share-dialog-title">{m['share.dialog.title']()}</h2>
    <button type="button" class="close" onclick={onclose}>{m['share.dialog.close']()}</button>
  </div>
  <label class="field">
    {m.share_link_label()}
    <input bind:this={linkField} type="text" readonly value={url} data-testid="share-url" />
  </label>
  <label class="field">
    {m['embed.codeLabel']()}
    <textarea bind:this={codeField} readonly rows="3" data-testid="embed-code">{code}</textarea>
  </label>
  <p class="hint">{m['embed.codeHint']()}</p>
  <div class="actions">
    <button type="button" onclick={copyCode}>{m['embed.copyCode']()}</button>
  </div>
  <p role="status" class="status" data-testid="embed-status">{status}</p>
</div>

<style>
  .share-dialog {
    margin-top: var(--space-2);
    padding: var(--space-3);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    background: var(--color-surface);
    box-shadow: var(--shadow-md);
    font-size: var(--font-size-sm);
    max-width: 40rem;
  }

  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
  }

  h2 {
    margin: 0;
    font-size: var(--font-size-md, 1rem);
  }

  .field {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    margin-top: var(--space-2);
  }

  input,
  textarea {
    width: 100%;
    font-family: var(--font-mono);
    font-size: var(--font-size-sm);
    resize: vertical;
  }

  .hint {
    margin: var(--space-1) 0 0;
    color: var(--color-text-muted);
  }

  .actions {
    margin-top: var(--space-2);
  }

  .status {
    margin: var(--space-1) 0 0;
  }

  .status:empty {
    display: none;
  }
</style>
