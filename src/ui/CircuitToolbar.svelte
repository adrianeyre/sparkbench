<!--
  The Circuit actions (Undo, Redo, Saves, Export, Import, Share) and their status
  messages. Lives in the Bench toolbar region. Also owns the undo/redo
  shortcuts (#29): Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z and Ctrl+Y.
-->
<script lang="ts">
  import { tick } from 'svelte';
  import { m } from '../paraglide/messages.js';
  import Spinner from './loading/Spinner.svelte';
  import type { CircuitState } from './circuit-state.svelte';
  import { exportJson, feedback, importFile, share } from './circuitActions.svelte';
  import { actionName } from './labels';
  import { isTypingTarget } from './keyboard';
  import ShareDialog from './ShareDialog.svelte';
  import ToolIcon from './ToolIcon.svelte';
  import { registerTemplatesOpener } from './templates/templates-opener';
  import type SavesDialogComponent from './saves/SavesDialog.svelte';
  import type TemplatesDialogComponent from './templates/TemplatesDialog.svelte';

  interface Props {
    editor: CircuitState;
  }

  let { editor }: Props = $props();

  let fileInput: HTMLInputElement | undefined = $state();
  let shareButton: HTMLButtonElement | undefined = $state();
  /** The clipboard copy failed: the dialog focuses the link so it can be copied by hand. */
  let focusLink = $state(false);
  let savesButton: HTMLButtonElement | undefined = $state();

  // Named saves (#114) load on first use, keeping them out of the first download.
  let SavesDialog = $state.raw<typeof SavesDialogComponent | null>(null);
  let savesOpen = $state(false);
  /** The dialog's code is downloading: the button spins. */
  let savesLoading = $state(false);

  async function openSaves() {
    if (!SavesDialog) {
      savesLoading = true;
      try {
        SavesDialog = (await import('./saves/SavesDialog.svelte')).default;
      } finally {
        savesLoading = false;
      }
    }
    // Mount afresh each time: the dialog opens itself (showModal) when mounted.
    savesOpen = false;
    await tick();
    savesOpen = true;
  }

  function savesClosed() {
    savesOpen = false;
    savesButton?.focus();
  }

  // Templates (#97) load on first use too, with their list of ready-made Circuits.
  let TemplatesDialog = $state.raw<typeof TemplatesDialogComponent | null>(null);
  let templatesOpen = $state(false);
  let templatesButton: HTMLButtonElement | undefined = $state();
  let templatesLoading = $state(false);

  async function openTemplates() {
    if (!TemplatesDialog) {
      templatesLoading = true;
      try {
        TemplatesDialog = (await import('./templates/TemplatesDialog.svelte')).default;
      } finally {
        templatesLoading = false;
      }
    }
    templatesOpen = false;
    await tick();
    templatesOpen = true;
  }

  /** Where focus goes when the dialog closes, when something other than the button opened it. */
  let templatesReturn: HTMLElement | null = null;

  function templatesClosed() {
    templatesOpen = false;
    const target = templatesReturn?.isConnected ? templatesReturn : templatesButton;
    templatesReturn = null;
    target?.focus();
  }

  // The empty Bench's start card opens Templates too (ADR-0116).
  $effect(() =>
    registerTemplatesOpener((returnTo) => {
      templatesReturn = returnTo ?? null;
      void openTemplates();
    }),
  );

  const undoLabel = $derived(
    editor.nextUndo
      ? m.toolbar_undo_action({ action: actionName(editor.nextUndo, editor.circuit) })
      : m.toolbar_undo(),
  );
  const redoLabel = $derived(
    editor.nextRedo
      ? m.toolbar_redo_action({ action: actionName(editor.nextRedo, editor.circuit) })
      : m.toolbar_redo(),
  );

  function shortcut(event: KeyboardEvent) {
    if (event.altKey || !(event.ctrlKey || event.metaKey) || isTypingTarget(event.target)) return;
    const key = event.key.toLowerCase();
    const redo =
      (key === 'z' && event.shiftKey) || (key === 'y' && event.ctrlKey && !event.shiftKey);
    const undo = key === 'z' && !event.shiftKey;
    if (!undo && !redo) return;
    event.preventDefault();
    if (redo) editor.redo();
    else editor.undo();
  }

  function fileChosen(event: Event & { currentTarget: HTMLInputElement }) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (file) void importFile(editor, file);
  }

  async function shareCircuit() {
    focusLink = false;
    const fallback = await share(editor);
    focusLink = fallback !== null;
  }

  function closeShare() {
    feedback.shareUrl = '';
    shareButton?.focus();
  }
</script>

<svelte:window onkeydown={shortcut} />

<div class="toolbar" role="toolbar" aria-label={m.toolbar_label()}>
  <button
    class="icon-button"
    type="button"
    disabled={!editor.canUndo}
    aria-label={undoLabel}
    onclick={() => editor.undo()}
    data-tooltip={undoLabel}
  >
    <ToolIcon name="undo" />
  </button>
  <button
    class="icon-button"
    type="button"
    disabled={!editor.canRedo}
    aria-label={redoLabel}
    onclick={() => editor.redo()}
    data-tooltip={redoLabel}
  >
    <ToolIcon name="redo" />
  </button>
  <button
    class="icon-button"
    type="button"
    bind:this={savesButton}
    aria-haspopup="dialog"
    data-testid="saves-button"
    onclick={openSaves}
    aria-label={m.toolbar_saves()}
    aria-busy={savesLoading ? 'true' : undefined}
    data-tooltip={m.toolbar_saves()}
  >
    {#if savesLoading}
      <Spinner />
    {:else}
      <ToolIcon name="saves" />
    {/if}
  </button>
  <button
    class="icon-button"
    type="button"
    bind:this={templatesButton}
    aria-haspopup="dialog"
    data-testid="templates-button"
    onclick={openTemplates}
    aria-label={m.toolbar_templates()}
    aria-busy={templatesLoading ? 'true' : undefined}
    data-tooltip={m.toolbar_templates()}
  >
    {#if templatesLoading}
      <Spinner />
    {:else}
      <ToolIcon name="templates" />
    {/if}
  </button>
  <button
    type="button"
    class="icon-button"
    aria-label={m.toolbar_export()}
    data-tooltip={m.toolbar_export()}
    onclick={() => exportJson(editor)}
  >
    <ToolIcon name="export" />
  </button>
  <button
    type="button"
    class="icon-button"
    aria-label={m.toolbar_import()}
    data-tooltip={m.toolbar_import()}
    onclick={() => fileInput?.click()}
  >
    <ToolIcon name="import" />
  </button>
  <input
    bind:this={fileInput}
    class="visually-hidden"
    type="file"
    accept=".json,application/json"
    tabindex="-1"
    aria-hidden="true"
    onchange={fileChosen}
  />
  <button
    class="icon-button"
    bind:this={shareButton}
    type="button"
    aria-expanded={feedback.shareUrl !== ''}
    onclick={shareCircuit}
    aria-label={m.toolbar_share()}
    data-tooltip={m.toolbar_share()}
  >
    <ToolIcon name="share" />
  </button>
</div>

{#if SavesDialog && savesOpen}
  <SavesDialog {editor} onclose={savesClosed} />
{/if}

{#if TemplatesDialog && templatesOpen}
  <TemplatesDialog {editor} onclose={templatesClosed} />
{/if}

<div class="messages">
  <p role="status" data-testid="status">{feedback.status}</p>
  <p role="alert" class="error" data-testid="error">{feedback.error}</p>
  <p role="status" data-testid="notice">{feedback.notice}</p>
  {#if feedback.shareUrl}
    {#key feedback.shareUrl}
      <ShareDialog url={feedback.shareUrl} {focusLink} onclose={closeShare} />
    {/key}
  {/if}
</div>

<style>
  /* Icon-only: the name is the aria-label, shown as a tooltip on hover. */
  .icon-button {
    min-width: var(--size-target);
    padding-inline: var(--space-2);
  }

  .toolbar {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1);
  }

  .messages p {
    margin: var(--space-1) 0 0;
    font-size: var(--font-size-sm);
  }

  .messages p:empty {
    display: none;
  }

  .error {
    color: var(--color-danger);
    font-weight: 600;
  }
</style>
