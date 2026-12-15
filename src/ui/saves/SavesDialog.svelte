<!--
  Named saves (#114): save the Bench's Circuit under a name, and open, rename,
  duplicate or delete saved Circuits. A modal dialog, loaded on first use.
  Deleting asks first, in its own alert dialog.
-->
<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { m } from '../../paraglide/messages.js';
  import LoadingIndicator from '../loading/LoadingIndicator.svelte';
  import LoadingImage from '../loading/LoadingImage.svelte';
  import { getLocale } from '../../paraglide/runtime.js';
  import type { CircuitState } from '../circuit-state.svelte';
  import { feedback } from '../circuitActions.svelte';
  import { loadErrorMessages } from '../labels';
  import { cleanName, MAX_NAME_LENGTH, type NamedSave } from './namedSaves';
  import {
    currentSave,
    deleteNamedSave,
    duplicateNamedSave,
    loadSaves,
    openNamedSave,
    renameNamedSave,
    saveCircuitAs,
    saveOverCurrent,
  } from './saves.svelte';

  interface Props {
    editor: CircuitState;
    onclose: () => void;
  }

  let { editor, onclose }: Props = $props();

  let dialog: HTMLDialogElement | undefined = $state();
  let confirmDialog: HTMLDialogElement | undefined = $state();
  let nameField: HTMLInputElement | undefined = $state();
  let renameField: HTMLInputElement | undefined = $state();
  let listElement: HTMLUListElement | undefined = $state();

  let saves = $state.raw<NamedSave[] | null>(null);
  let unavailable = $state(false);
  /** An action is running: ignore further clicks until it finishes (buttons stay enabled, so focus stays put). */
  let busy = false;
  let status = $state('');
  let error = $state('');
  let newName = $state('');
  let renaming = $state<string | null>(null);
  let renameValue = $state('');
  let pendingDelete = $state.raw<NamedSave | null>(null);

  const dateFormat = new Intl.DateTimeFormat(getLocale(), {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  function report(message: string, isError = false) {
    status = isError ? '' : message;
    error = isError ? message : '';
  }

  async function refresh() {
    try {
      saves = await loadSaves();
      unavailable = false;
      // The open save was deleted elsewhere (another tab): forget it.
      const open = currentSave.value;
      if (open && !saves.some((s) => s.id === open.id)) currentSave.clear();
    } catch {
      saves = [];
      unavailable = true;
      report(m['saves.unavailable'](), true);
    }
  }

  /** Runs a storage action, reporting failure instead of throwing. */
  async function run(action: () => Promise<void>) {
    if (busy) return;
    busy = true;
    try {
      await action();
    } catch {
      report(m['saves.failed'](), true);
      await refresh();
    } finally {
      busy = false;
    }
  }

  /** Set once unmounted: a dialog's `close` event can arrive late, after a new one has opened. */
  let destroyed = false;

  onMount(() => {
    dialog?.showModal();
    void refresh().then(() => {
      newName = m['saves.defaultName']({ number: (saves?.length ?? 0) + 1 });
    });
    return () => {
      destroyed = true;
    };
  });

  function closed() {
    if (!destroyed) onclose();
  }

  function close() {
    dialog?.close();
  }

  function saveAsNew(event: SubmitEvent) {
    event.preventDefault();
    const name = cleanName(newName);
    if (!name) {
      report(m['saves.nameRequired'](), true);
      nameField?.focus();
      return;
    }
    void run(async () => {
      const save = await saveCircuitAs(editor, name);
      report(m['saves.saved']({ name: save.name }));
      await refresh();
      newName = m['saves.defaultName']({ number: (saves?.length ?? 0) + 1 });
    });
  }

  function saveOver() {
    void run(async () => {
      const save = await saveOverCurrent(editor);
      report(m['saves.saved']({ name: save.name }));
      await refresh();
    });
  }

  function open(save: NamedSave) {
    void run(async () => {
      const outcome = await openNamedSave(editor, save.id);
      if (outcome.status === 'opened') {
        feedback.report(m['saves.opened']({ name: outcome.save.name }));
        close();
      } else if (outcome.status === 'missing') {
        report(m['saves.missing'](), true);
        await refresh();
      } else {
        report(
          m['saves.openFailed']({
            name: save.name,
            reason: loadErrorMessages[outcome.error.code](),
          }),
          true,
        );
      }
    });
  }

  async function startRename(save: NamedSave) {
    renaming = save.id;
    renameValue = save.name;
    await tick();
    renameField?.focus();
    renameField?.select();
  }

  async function endRename(id: string) {
    renaming = null;
    await tick();
    listElement?.querySelector<HTMLButtonElement>(`[data-save="${id}"] .rename`)?.focus();
  }

  function commitRename(event: SubmitEvent, save: NamedSave) {
    event.preventDefault();
    const name = cleanName(renameValue);
    if (!name) {
      report(m['saves.nameRequired'](), true);
      renameField?.focus();
      return;
    }
    void run(async () => {
      const renamed = await renameNamedSave(save.id, name);
      report(m['saves.renamed']({ name: renamed.name }));
      await refresh();
      await endRename(save.id);
    });
  }

  function renameKeydown(event: KeyboardEvent, save: NamedSave) {
    if (event.key !== 'Escape') return;
    // Escape cancels the rename, not the whole dialog.
    event.preventDefault();
    event.stopPropagation();
    void endRename(save.id);
  }

  function duplicateSave(save: NamedSave) {
    void run(async () => {
      const copy = await duplicateNamedSave(save.id, m['saves.copyName']({ name: save.name }));
      report(m['saves.duplicated']({ name: copy.name }));
      await refresh();
    });
  }

  async function askDelete(save: NamedSave) {
    pendingDelete = save;
    await tick();
    confirmDialog?.showModal();
    confirmDialog?.querySelector<HTMLButtonElement>('.cancel')?.focus();
  }

  /** Returns focus to the Delete button the confirmation came from (when the save is still listed). */
  function confirmClosed() {
    const save = pendingDelete;
    pendingDelete = null;
    if (save)
      listElement?.querySelector<HTMLButtonElement>(`[data-save="${save.id}"] .delete`)?.focus();
  }

  function confirmDelete() {
    const save = pendingDelete;
    if (!save) return;
    pendingDelete = null;
    confirmDialog?.close();
    void run(async () => {
      const index = saves?.findIndex((s) => s.id === save.id) ?? -1;
      await deleteNamedSave(save.id);
      report(m['saves.deleted']({ name: save.name }));
      await refresh();
      await tick();
      // Focus the next save in the list, or the name field when the list is empty.
      const rows = listElement?.querySelectorAll<HTMLButtonElement>('li .open');
      const next = rows?.[Math.min(Math.max(index, 0), rows.length - 1)];
      (next ?? nameField)?.focus();
    });
  }

  function dialogCancel(event: Event) {
    // Escape while renaming cancels the rename only.
    if (renaming !== null) {
      event.preventDefault();
      void endRename(renaming);
    }
  }
</script>

<dialog
  bind:this={dialog}
  class="saves"
  aria-labelledby="saves-title"
  data-testid="saves-dialog"
  oncancel={dialogCancel}
  onclose={closed}
>
  <div class="head">
    <h2 id="saves-title">{m['saves.title']()}</h2>
    <button
      type="button"
      class="close"
      aria-label={m['saves.close']()}
      data-tooltip={m['saves.close']()}
      onclick={close}
    >
      <span aria-hidden="true">×</span>
    </button>
  </div>

  <div class="current">
    {#if currentSave.value}
      <p>{m['saves.current']({ name: currentSave.value.name })}</p>
      <button
        type="button"
        class="primary"
        disabled={unavailable}
        aria-label={m['saves.saveLabel']({ name: currentSave.value.name })}
        onclick={saveOver}
      >
        {m['saves.save']()}
      </button>
    {:else}
      <p>{m['saves.currentNone']()}</p>
    {/if}
  </div>

  <form class="save-as" onsubmit={saveAsNew}>
    <label for="saves-name">{m['saves.nameLabel']()}</label>
    <div class="row">
      <input
        id="saves-name"
        type="text"
        autocomplete="off"
        maxlength={MAX_NAME_LENGTH}
        bind:value={newName}
        bind:this={nameField}
        data-testid="saves-name"
      />
      <button type="submit" disabled={unavailable}>{m['saves.saveAs']()}</button>
    </div>
  </form>

  <p class="status" role="status" data-testid="saves-status">{status}</p>
  <p class="error" role="alert" data-testid="saves-error">{error}</p>

  <h3 id="saves-list-heading">{m['saves.listHeading']()}</h3>
  {#if saves === null}
    <LoadingIndicator title={m['saves.loading']()} compact />
  {:else if saves.length === 0}
    <p class="muted" data-testid="saves-empty">{m['saves.empty']()}</p>
  {/if}
  <ul
    class="list"
    aria-labelledby="saves-list-heading"
    bind:this={listElement}
    data-testid="saves-list"
    hidden={!saves || saves.length === 0}
  >
    {#each saves ?? [] as save (save.id)}
      {@const isOpen = currentSave.value?.id === save.id}
      <li data-save={save.id} class:open-now={isOpen}>
        {#if save.thumbnail}
          <LoadingImage class="thumb" src={save.thumbnail} alt="" width={80} height={50} />
        {:else}
          <span class="thumb placeholder" aria-hidden="true"></span>
        {/if}
        <div class="info">
          {#if renaming === save.id}
            <form class="rename-form" onsubmit={(e) => commitRename(e, save)}>
              <label class="visually-hidden" for="rename-{save.id}">
                {m['saves.renameField']({ name: save.name })}
              </label>
              <input
                id="rename-{save.id}"
                type="text"
                autocomplete="off"
                maxlength={MAX_NAME_LENGTH}
                bind:value={renameValue}
                bind:this={renameField}
                onkeydown={(e) => renameKeydown(e, save)}
              />
              <button type="submit">{m['saves.renameConfirm']()}</button>
              <button type="button" onclick={() => endRename(save.id)}>
                {m['saves.cancel']()}
              </button>
            </form>
          {:else}
            <span class="name">{save.name}</span>
          {/if}
          <span class="meta">
            <time datetime={new Date(save.modified).toISOString()}>
              {m['saves.modified']({ date: dateFormat.format(save.modified) })}
            </time>
            {#if isOpen}
              <span class="badge">{m['saves.openBadge']()}</span>
            {/if}
          </span>
        </div>
        <div class="actions">
          <button
            type="button"
            class="open"
            aria-label={m['saves.openLabel']({ name: save.name })}
            onclick={() => open(save)}
          >
            {m['saves.open']()}
          </button>
          <button
            type="button"
            class="rename"
            aria-label={m['saves.renameLabel']({ name: save.name })}
            onclick={() => startRename(save)}
          >
            {m['saves.rename']()}
          </button>
          <button
            type="button"
            class="duplicate"
            aria-label={m['saves.duplicateLabel']({ name: save.name })}
            onclick={() => duplicateSave(save)}
          >
            {m['saves.duplicate']()}
          </button>
          <button
            type="button"
            class="delete"
            aria-label={m['saves.deleteLabel']({ name: save.name })}
            onclick={() => askDelete(save)}
          >
            {m['saves.delete']()}
          </button>
        </div>
      </li>
    {/each}
  </ul>

  <dialog
    bind:this={confirmDialog}
    class="confirm"
    role="alertdialog"
    aria-labelledby="saves-delete-title"
    aria-describedby="saves-delete-body"
    data-testid="saves-confirm"
    onclose={confirmClosed}
  >
    <h3 id="saves-delete-title">
      {m['saves.deleteTitle']({ name: pendingDelete?.name ?? '' })}
    </h3>
    <p id="saves-delete-body">{m['saves.deleteBody']()}</p>
    <div class="dialog-actions">
      <button type="button" class="cancel" onclick={() => confirmDialog?.close()}>
        {m['saves.cancel']()}
      </button>
      <button type="button" class="danger" onclick={confirmDelete}>
        {m['saves.deleteConfirm']()}
      </button>
    </div>
  </dialog>
</dialog>

<style>
  dialog {
    padding: var(--space-4);
  }

  .saves {
    width: min(40rem, calc(100vw - 2 * var(--space-4)));
    max-height: calc(100vh - 2 * var(--space-4));
  }

  .confirm {
    max-width: 28rem;
  }

  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
  }

  h2 {
    margin: 0;
    font-size: var(--font-size-lg);
  }

  h3 {
    margin: var(--space-3) 0 var(--space-2);
    font-size: var(--font-size-md);
  }

  p {
    margin: var(--space-2) 0;
  }

  p:empty {
    display: none;
  }

  .muted,
  .meta {
    color: var(--color-text-muted);
    font-size: var(--font-size-sm);
  }

  .error {
    color: var(--color-danger);
    font-weight: 600;
  }

  .current {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
  }

  .save-as {
    display: grid;
    gap: var(--space-1);
    margin-top: var(--space-2);
  }

  label {
    font-weight: 600;
    font-size: var(--font-size-sm);
  }

  .row,
  .rename-form {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1);
  }

  input[type='text'] {
    flex: 1;
    min-width: 8rem;
  }

  button {
    font-size: var(--font-size-sm);
  }

  .close {
    padding: 0;
    min-width: var(--size-target);
    font-size: var(--font-size-lg);
  }

  .list {
    margin: 0;
    padding: 0;
    list-style: none;
    display: grid;
    gap: var(--space-2);
  }

  .list[hidden] {
    display: none;
  }

  .list li {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2) var(--space-3);
    padding: var(--space-2);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
  }

  .list li.open-now {
    border-width: 2px;
  }

  .thumb,
  li :global(.loading-image.thumb) {
    flex: none;
    width: 80px;
    height: 50px;
    border-radius: var(--radius-sm);
    background: var(--color-surface-2);
    object-fit: cover;
  }

  .info {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: var(--space-1);
    min-width: 10rem;
  }

  .name {
    font-weight: 600;
    overflow-wrap: anywhere;
  }

  .meta {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }

  .badge {
    font-weight: 600;
    color: var(--color-text);
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1);
  }

  .dialog-actions {
    display: flex;
    justify-content: flex-end;
    gap: var(--space-2);
  }
</style>
