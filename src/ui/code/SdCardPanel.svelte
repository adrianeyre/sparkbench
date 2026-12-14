<!--
  The SD card panel (#248, ADR-0107): the files on each microSD card module's
  card during the Run, like the Network monitor (ADR-0064). Pick a file to read
  its text; Download saves it byte for byte. The card's pretend filesystem
  lives in the solver worker and belongs to the Run: it starts empty and a new
  Run or Reset empties it. Nothing leaves the browser.
-->
<script lang="ts">
  import type { Component } from '../../model/circuit';
  import { m } from '../../paraglide/messages.js';
  import { componentName } from '../labels';
  import type { RunOutput } from '../simulation/run-output.svelte';
  import { downloadName, fileBytes, fileText, lineCount, pathText } from './sd-card-files';

  interface Props {
    output: RunOutput;
    components: readonly Component[];
  }

  let { output, components }: Props = $props();

  /** The modules on the Bench, in Circuit order, with what their card last sent. */
  const modules = $derived(
    components
      .filter((c) => c.definitionId === 'microsd-module')
      .map((c) => ({
        id: c.id,
        name: c.label ?? componentName(c.definitionId),
        card: output.sdCards.get(c.id),
      })),
  );

  /** The chosen file of each module, by path. */
  let chosen: Record<string, string> = $state({});

  function download(path: string, data: string) {
    const url = URL.createObjectURL(new Blob([fileBytes(data)], { type: 'text/plain' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = downloadName(path);
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
</script>

<section class="sd" aria-labelledby="sd-heading" data-testid="sd-card-panel">
  <div class="head">
    <h2 id="sd-heading">{m['sdCard.heading']()}</h2>
    <button
      type="button"
      onclick={() => (output.sdCardOpen = false)}
      aria-label={m['sdCard.close']()}
      data-tooltip={m['sdCard.close']()}
    >
      <span aria-hidden="true">×</span>
    </button>
  </div>
  <p class="muted">{m['sdCard.explain']()}</p>
  {#each modules as module (module.id)}
    {@const files = module.card?.files ?? []}
    {@const shown = files.find((f) => f.path === chosen[module.id]) ?? files[0]}
    <div class="card" data-testid="sd-card">
      {#if modules.length > 1}
        <h3>{module.name}</h3>
      {/if}
      {#if module.card && !module.card.inserted}
        <p class="note" role="status">{m['sdCard.out']()}</p>
      {/if}
      {#if files.length === 0}
        <p class="muted">{m['sdCard.empty']()}</p>
      {:else}
        <ul class="files" aria-label={m['sdCard.files']({ name: module.name })}>
          {#each files as file (file.path)}
            <li>
              <button
                type="button"
                class="file"
                aria-pressed={file === shown}
                onclick={() => (chosen[module.id] = file.path)}
                data-testid="sd-card-file"
              >
                <span class="mono">{pathText(file.path)}</span>
                <span class="size">
                  {m['sdCard.size']({ bytes: file.data.length, lines: lineCount(file.data) })}
                </span>
              </button>
            </li>
          {/each}
        </ul>
        {#if shown}
          <div class="shown">
            <div class="shown-head">
              <h3 class="name mono" id={`sd-text-${module.id}`}>{pathText(shown.path)}</h3>
              <button
                type="button"
                onclick={() => download(shown.path, shown.data)}
                data-testid="sd-card-download"
              >
                {m['sdCard.download']({ name: downloadName(shown.path) })}
              </button>
            </div>
            <!-- A scrollable file must be reachable by keyboard, so it takes focus. -->
            <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
            <pre
              class="text"
              tabindex="0"
              aria-labelledby={`sd-text-${module.id}`}
              data-testid="sd-card-text">{fileText(shown.data)}</pre>
          </div>
        {/if}
      {/if}
      {#if (module.card?.folders.length ?? 0) > 0}
        <p class="muted">
          {m['sdCard.folders']({ names: (module.card?.folders ?? []).map(pathText).join(', ') })}
        </p>
      {/if}
    </div>
  {/each}
</section>

<style>
  .sd {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  .head,
  .shown-head {
    display: flex;
    align-items: center;
    gap: var(--space-2);
  }

  h2 {
    flex: 1;
    margin: 0;
    font-size: var(--font-size-lg);
  }

  h3 {
    margin: 0;
    font-size: var(--font-size-md);
  }

  .shown-head .name {
    flex: 1;
    overflow-wrap: anywhere;
    font-size: var(--font-size-sm);
  }

  button {
    min-width: var(--size-target);
    min-height: var(--size-target);
    font-size: var(--font-size-sm);
  }

  .card {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  .files {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .file {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: var(--space-2);
    width: 100%;
    text-align: start;
  }

  .file[aria-pressed='true'] {
    border-color: var(--color-accent);
    font-weight: 600;
  }

  .size {
    color: var(--color-text-muted);
  }

  .text {
    max-height: 14rem;
    margin: 0;
    overflow: auto;
    padding: var(--space-2);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    background: var(--color-surface-2);
    font-family: var(--font-mono);
    font-size: var(--font-size-sm);
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }

  .mono {
    font-family: var(--font-mono);
  }

  .muted,
  .note {
    margin: 0;
    font-size: var(--font-size-sm);
  }

  .muted {
    color: var(--color-text-muted);
  }
</style>
