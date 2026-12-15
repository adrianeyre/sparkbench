<!--
  The Template picker (#97): ready-made Circuits for the Sandbox. A modal
  dialog, loaded on first use. Templates are grouped by category in
  collapsible sections (native <details>, so keyboard and screen readers get
  an accordion for free), and a search box filters them by name, summary or
  category. Opening a Template replaces the Circuit as one undoable step and
  says what to try once it runs.
-->
<script lang="ts">
  import { onMount } from 'svelte';
  import { m } from '../../paraglide/messages.js';
  import LoadingIndicator from '../loading/LoadingIndicator.svelte';
  import Spinner from '../loading/Spinner.svelte';
  import { savedLayout } from '../saved-layout.svelte';
  import type { CircuitState } from '../circuit-state.svelte';
  import { feedback } from '../circuitActions.svelte';
  import { currentLocale } from '../i18n';
  import { toasts } from '../toast-store.svelte';
  import { TOPIC_NAMES } from '../learning/topicText';
  import { openTemplate, templateCategories, templateEntries, templateText } from './templates';

  interface Props {
    editor: CircuitState;
    onclose: () => void;
  }

  let { editor, onclose }: Props = $props();

  let dialog: HTMLDialogElement | undefined = $state();
  let error = $state('');
  /** A Template is loading: ignore further clicks until it opens. */
  let busy = false;
  /** The Template loading, shown with a spinner and progress bar. */
  let opening = $state<string | null>(null);

  const language = currentLocale();
  const templates = templateEntries().map((entry) => templateText(entry, language));

  let query = $state('');
  const categories = $derived(templateCategories(templates, query, (t) => TOPIC_NAMES[t]()));
  const matches = $derived(categories.reduce((n, c) => n + c.templates.length, 0));
  /** Categories the reader opened or closed, remembered (ADR-0060); while searching, every match is shown. */
  const firstTopic = templateCategories(templates, '', (t) => TOPIC_NAMES[t]())[0]?.topic;
  const isOpen = (topic: string) =>
    query.trim() !== '' || savedLayout.isOpen('templates.categories', topic, topic === firstTopic);

  function toggled(topic: string, event: Event) {
    if (query.trim() !== '') return;
    savedLayout.setOpen(
      'templates.categories',
      topic,
      (event.currentTarget as HTMLDetailsElement).open,
    );
  }

  /** Set once unmounted: a dialog's `close` event can arrive late, after a new one has opened. */
  let destroyed = false;

  onMount(() => {
    dialog?.showModal();
    return () => {
      destroyed = true;
    };
  });

  function closed() {
    if (!destroyed) onclose();
  }

  async function open(id: string, name: string) {
    if (busy) return;
    busy = true;
    opening = id;
    error = '';
    try {
      const { run } = await openTemplate(editor, id, language);
      feedback.report(m['templates.opened']({ name }));
      toasts.show(m['templates.opened']({ name }), run);
      dialog?.close();
    } catch {
      error = m['templates.openFailed']({ name });
    } finally {
      busy = false;
      opening = null;
    }
  }
</script>

<dialog
  bind:this={dialog}
  class="templates"
  aria-labelledby="templates-title"
  aria-describedby="templates-intro"
  data-testid="templates-dialog"
  onclose={closed}
>
  <div class="head">
    <h2 id="templates-title">{m['templates.title']()}</h2>
    <button
      type="button"
      class="close"
      aria-label={m['templates.close']()}
      data-tooltip={m['templates.close']()}
      onclick={() => dialog?.close()}
    >
      <span aria-hidden="true">×</span>
    </button>
  </div>
  <p id="templates-intro" class="muted">{m['templates.intro']()}</p>
  <p class="error" role="alert" data-testid="templates-error">{error}</p>

  <label class="search">
    <span>{m['templates.search']()}</span>
    <input
      type="search"
      bind:value={query}
      placeholder={m['templates.searchPlaceholder']()}
      aria-controls="templates-categories"
      data-testid="templates-search"
    />
  </label>
  <p class="muted" role="status" data-testid="templates-count">
    {query.trim() === ''
      ? m['templates.count']({ count: templates.length })
      : m['templates.matches']({ count: matches })}
  </p>

  <h3 id="templates-list-heading" class="visually-hidden">{m['templates.listHeading']()}</h3>
  <div id="templates-categories" class="categories" data-testid="templates-list">
    {#each categories as category (category.topic)}
      <details
        class="category"
        open={isOpen(category.topic)}
        ontoggle={(e) => toggled(category.topic, e)}
        data-category={category.topic}
      >
        <summary>
          <span class="chevron" aria-hidden="true">▸</span>
          <span class="category-name">{category.name}</span>
          <span class="category-count">
            {m['templates.categoryCount']({ count: category.templates.length })}
          </span>
        </summary>
        <ul class="list" aria-label={category.name}>
          {#each category.templates as template (template.id)}
            <li data-template={template.id}>
              <div class="info">
                <span class="name">{template.name}</span>
                <span class="summary">{template.summary}</span>
                {#if opening === template.id}
                  <LoadingIndicator title={m['loading.named']({ name: template.name })} compact />
                {/if}
              </div>
              <button
                type="button"
                class="primary open"
                aria-label={m['templates.openLabel']({ name: template.name })}
                aria-busy={opening === template.id ? 'true' : undefined}
                onclick={() => open(template.id, template.name)}
              >
                {#if opening === template.id}
                  <Spinner />
                {/if}
                {m['templates.open']()}
              </button>
            </li>
          {/each}
        </ul>
      </details>
    {:else}
      <p class="muted" data-testid="templates-empty">{m['templates.noMatches']({ query })}</p>
    {/each}
  </div>
</dialog>

<style>
  dialog {
    padding: var(--space-4);
    width: min(40rem, calc(100vw - 2 * var(--space-4)));
    max-height: calc(100vh - 2 * var(--space-4));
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

  p {
    margin: var(--space-2) 0;
  }

  p:empty {
    display: none;
  }

  .muted,
  .summary {
    color: var(--color-text-muted);
    font-size: var(--font-size-sm);
  }

  .error {
    color: var(--color-danger);
    font-weight: 600;
  }

  button {
    font-size: var(--font-size-sm);
  }

  .close {
    padding: 0;
    min-width: var(--size-target);
    font-size: var(--font-size-lg);
  }

  .search {
    display: grid;
    gap: var(--space-1);
    margin-top: var(--space-2);
    font-size: var(--font-size-sm);
    font-weight: 600;
  }

  .search input {
    font-weight: 400;
  }

  .categories {
    display: grid;
    gap: var(--space-2);
    margin-top: var(--space-2);
  }

  .category {
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
  }

  summary {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    min-height: var(--size-target);
    padding: var(--space-1) var(--space-2);
    cursor: pointer;
    font-weight: 600;
  }

  summary::-webkit-details-marker {
    display: none;
  }

  .chevron {
    display: inline-block;
    transition: transform 0.15s ease;
  }

  details[open] > summary .chevron {
    transform: rotate(90deg);
  }

  /* Reduced motion (#109): the Settings choice, which defaults to prefers-reduced-motion. */
  :global(html[data-motion='reduced']) .chevron {
    transition: none;
  }

  .category-name {
    flex: 1;
  }

  summary:focus-visible {
    outline: 2px solid var(--color-focus);
    outline-offset: 2px;
  }

  .category-count {
    color: var(--color-text-muted);
    font-size: var(--font-size-sm);
    font-weight: 400;
  }

  .list {
    margin: 0;
    padding: 0 var(--space-2) var(--space-2);
    list-style: none;
    display: grid;
    gap: var(--space-2);
  }

  .list li {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2) var(--space-3);
    padding: var(--space-2);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
  }

  .info {
    display: grid;
    gap: var(--space-1);
    flex: 1;
    min-width: 12rem;
  }

  .name {
    font-weight: 600;
  }
</style>
