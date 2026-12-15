<!--
  A part's info (the ? beside it in the parts drawer): a large 3D picture, its
  name and what it is, then tabs for the Templates, Lessons and Quizzes that
  use it, each with a button to open it. Tabs with nothing in them are left
  out, so a part only shows what there is. A modal dialog, loaded on first use.
-->
<script lang="ts">
  import { onMount } from 'svelte';
  import { definitions } from '../../model';
  import { m } from '../../paraglide/messages.js';
  import LoadingIndicator from '../loading/LoadingIndicator.svelte';
  import LoadingImage from '../loading/LoadingImage.svelte';
  import Spinner from '../loading/Spinner.svelte';
  import { listContent } from '../../learning/content/entries';
  import { loadPartAbout } from '../../learning/content/parts';
  import { text } from '../componentText';
  import { currentLocale } from '../i18n';
  import { editor } from '../editor.svelte';
  import { bench } from '../bench/benchState.svelte';
  import { feedback } from '../circuitActions.svelte';
  import { toasts } from '../toast-store.svelte';
  import { router } from '../router.svelte';
  import { formatSi } from '../simulation/format';
  import { unitSymbol } from '../settings/setting-text';
  import { lessonRequest } from '../learning/lesson-request.svelte';
  import { quizRequest } from '../learning/quiz-request.svelte';
  import Markdown from '../learning/Markdown.svelte';
  import { openTemplate } from '../templates/templates';
  import { datasheetFor, keySpecs } from '../library/datasheets';
  import { partUsage, usageTabs, type UsageItem, type UsageKind } from './part-info';

  interface Props {
    definitionId: string;
    /** A Board (breadboard, perfboard) rather than a Component. */
    board: boolean;
    /** The drawer's small picture, shown until the large one is drawn. */
    thumbnail: string | null;
    onclose: () => void;
  }
  let { definitionId, board, thumbnail, onclose }: Props = $props();

  /** The large picture's size in pixels (drawn at twice its 240 px display size). */
  const IMAGE_PX = 480;

  const language = currentLocale();
  const component = $derived(board ? undefined : definitions.component(definitionId));
  const boardDef = $derived(board ? definitions.board(definitionId) : undefined);
  const name = $derived(text((component ?? boardDef)?.nameKey ?? definitionId));
  const summary = $derived(text((component ?? boardDef)?.descriptionKey ?? ''));
  const use = $derived(component ? datasheetFor(definitionId)?.use() : undefined);

  /** Pins and the main ratings, from the definition (as on its datasheet). */
  const facts = $derived.by(() => {
    if (!component) return [];
    const specs = keySpecs(component);
    const quantity = (value: number | null, unit: string) =>
      value === null ? null : formatSi(value, unitSymbol(unit), 3).trim();
    const all: { label: string; value: string | null }[] = [
      { label: m['library.compare.pins'](), value: specs.pins > 0 ? String(specs.pins) : null },
      { label: m['library.rating.maxVoltage'](), value: quantity(specs.maxVoltage, 'V') },
      { label: m['library.rating.maxCurrent'](), value: quantity(specs.maxCurrent, 'A') },
    ];
    return all.filter((f): f is { label: string; value: string } => f.value !== null);
  });

  const usage = $derived(
    partUsage(
      definitionId,
      {
        templates: listContent('templates'),
        lessons: listContent('lessons'),
        quizzes: listContent('quizzes'),
      },
      language,
    ),
  );
  const tabs = $derived(usageTabs(usage));
  let chosen = $state<UsageKind | null>(null);
  const tab = $derived(chosen !== null && tabs.includes(chosen) ? chosen : (tabs[0] ?? null));
  let tabButtons = $state<HTMLButtonElement[]>([]);

  const TAB_NAMES: Record<UsageKind, () => string> = {
    templates: m['partInfo.tab.templates'],
    lessons: m['partInfo.tab.lessons'],
    quizzes: m['partInfo.tab.quizzes'],
  };

  function onTabKeydown(event: KeyboardEvent) {
    if (tab === null) return;
    const index = tabs.indexOf(tab);
    const next =
      event.key === 'ArrowRight'
        ? (index + 1) % tabs.length
        : event.key === 'ArrowLeft'
          ? (index - 1 + tabs.length) % tabs.length
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? tabs.length - 1
              : null;
    if (next === null) return;
    event.preventDefault();
    chosen = tabs[next] ?? null;
    tabButtons[next]?.focus();
  }

  let about = $state<string | null>(null);
  let aboutLoaded = $state(false);
  let image = $state<string | null>(null);
  /** The large picture is still being drawn. */
  let imagePending = $state(false);
  let error = $state('');
  let busy = false;

  let dialog: HTMLDialogElement | undefined = $state();
  /** Set once unmounted: a dialog's `close` event can arrive late, after a new one has opened. */
  let destroyed = false;

  onMount(() => {
    dialog?.showModal();
    void loadPartAbout(definitionId, language)
      .then((markdown) => (about = markdown))
      .catch(() => (about = null))
      .finally(() => (aboutLoaded = true));
    const drawing = bench.controller?.renderThumbnails([definitionId], IMAGE_PX);
    imagePending = drawing !== undefined;
    drawing
      ?.then((urls) => {
        if (!destroyed) image = urls.get(definitionId) ?? null;
      })
      .catch(() => {
        // The picture is decoration; the drawer's small one stays.
      })
      .finally(() => {
        if (!destroyed) imagePending = false;
      });
    return () => {
      destroyed = true;
    };
  });

  function closed() {
    if (!destroyed) onclose();
  }

  async function open(kind: UsageKind, item: UsageItem) {
    if (busy) return;
    error = '';
    if (kind === 'lessons') {
      dialog?.close();
      lessonRequest.open(item.id);
      return;
    }
    if (kind === 'quizzes') {
      dialog?.close();
      quizRequest.open(item.id, item.type ?? '');
      return;
    }
    // A Template replaces the Circuit as one undoable step, as from the Templates dialog.
    busy = true;
    try {
      const { run } = await openTemplate(editor, item.id, language);
      feedback.report(m['templates.opened']({ name: item.title }));
      toasts.show(m['templates.opened']({ name: item.title }), run);
      dialog?.close();
      router.go('bench');
    } catch {
      error = m['templates.openFailed']({ name: item.title });
    } finally {
      busy = false;
    }
  }

  const OPEN_LABELS: Record<UsageKind, (args: { name: string }) => string> = {
    templates: m['templates.openLabel'],
    lessons: m['partInfo.openLesson'],
    quizzes: m['partInfo.openQuiz'],
  };
</script>

<dialog
  bind:this={dialog}
  class="part-info"
  aria-labelledby="part-info-title"
  aria-describedby="part-info-summary"
  data-testid="part-info"
  data-definition={definitionId}
  onclose={closed}
>
  <div class="head">
    <h2 id="part-info-title">{name}</h2>
    <button
      type="button"
      class="close"
      aria-label={m['partInfo.close']()}
      data-tooltip={m['partInfo.close']()}
      onclick={() => dialog?.close()}
    >
      <span aria-hidden="true">×</span>
    </button>
  </div>

  <div class="intro">
    <div class="picture">
      <LoadingImage
        src={image ?? thumbnail}
        pending={imagePending}
        alt={m['partInfo.imageAlt']({ name })}
        width={240}
        height={240}
        data-testid="part-info-image"
        data-large={image ? '' : undefined}
      />
      {#if imagePending && !image && thumbnail}
        <!-- The small picture shows while the large one is drawn. -->
        <span class="drawing"><Spinner /></span>
      {/if}
    </div>
    <div class="words">
      <p id="part-info-summary" class="summary">{summary}</p>
      <div class="about" data-testid="part-info-about">
        {#if about}
          <Markdown source={about} />
        {:else if !aboutLoaded}
          <LoadingIndicator title={m['loading.partInfo']()} compact />
        {/if}
      </div>
      {#if use}
        <p class="use">
          <strong>{m['library.datasheet.typicalUse']()}:</strong>
          {use}
        </p>
      {/if}
      {#if facts.length > 0}
        <ul class="facts" aria-label={m['partInfo.facts']()} data-testid="part-info-facts">
          {#each facts as fact (fact.label)}
            <li><span class="muted">{fact.label}</span> {fact.value}</li>
          {/each}
        </ul>
      {/if}
    </div>
  </div>

  <section class="usage" aria-labelledby="part-info-usage">
    <h3 id="part-info-usage">{m['partInfo.usedIn']()}</h3>
    <p class="error" role="alert">{error}</p>
    {#if tab === null}
      <p class="muted" data-testid="part-info-unused">{m['partInfo.unused']()}</p>
    {:else}
      <div class="tabs" role="tablist" aria-labelledby="part-info-usage">
        {#each tabs as t, i (t)}
          <button
            type="button"
            role="tab"
            id="part-info-tab-{t}"
            aria-selected={tab === t}
            aria-controls="part-info-panel"
            tabindex={tab === t ? 0 : -1}
            data-testid="part-info-tab"
            data-kind={t}
            bind:this={tabButtons[i]}
            onclick={() => (chosen = t)}
            onkeydown={onTabKeydown}
          >
            {TAB_NAMES[t]()}
            <span class="count">{usage[t].length}</span>
          </button>
        {/each}
      </div>
      <div
        class="panel"
        role="tabpanel"
        id="part-info-panel"
        aria-labelledby="part-info-tab-{tab}"
        data-testid="part-info-panel"
      >
        <ul>
          {#each usage[tab] as item (item.id)}
            <li data-item={item.id}>
              <span class="title">{item.title}</span>
              <button
                type="button"
                class="open"
                aria-label={OPEN_LABELS[tab]({ name: item.title })}
                onclick={() => void open(tab, item)}
              >
                {m['templates.open']()}
              </button>
            </li>
          {/each}
        </ul>
      </div>
    {/if}
  </section>
</dialog>

<style>
  dialog {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    padding: var(--space-4);
    width: min(44rem, calc(100vw - 2 * var(--space-4)));
    max-height: calc(100vh - 2 * var(--space-4));
  }

  dialog:not([open]) {
    display: none;
  }

  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
  }

  h2 {
    margin: 0;
    font-size: var(--font-size-xl, var(--font-size-lg));
  }

  h3 {
    margin: 0 0 var(--space-2);
    font-size: var(--font-size-sm);
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--color-text-muted);
  }

  p {
    margin: 0 0 var(--space-2);
  }

  p:empty {
    display: none;
  }

  .close {
    padding: 0;
    min-width: var(--size-target);
    font-size: var(--font-size-lg);
  }

  .intro {
    display: grid;
    grid-template-columns: 240px 1fr;
    gap: var(--space-4);
    align-items: start;
  }

  .picture {
    position: relative;
  }

  .picture :global(.loading-image) {
    display: grid;
    width: 240px;
    height: 240px;
    border-radius: var(--radius-md);
    background: var(--color-surface-2);
  }

  /* A spinner in the corner while the large picture is drawn over the small one. */
  .drawing {
    position: absolute;
    inset-block-start: var(--space-2);
    inset-inline-start: var(--space-2);
    display: grid;
    place-items: center;
    padding: var(--space-1);
    border-radius: 50%;
    background: var(--color-surface);
    color: var(--color-text-muted);
  }

  .summary {
    font-weight: 600;
  }

  .about {
    font-size: var(--font-size-sm);
  }

  .use {
    font-size: var(--font-size-sm);
  }

  .muted {
    color: var(--color-text-muted);
    font-size: var(--font-size-sm);
  }

  .error {
    color: var(--color-danger);
    font-weight: 600;
  }

  .facts {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1) var(--space-3);
    margin: 0;
    padding: 0;
    list-style: none;
    font-size: var(--font-size-sm);
  }

  .usage {
    min-height: 0;
    display: flex;
    flex-direction: column;
    border-top: 1px solid var(--color-border);
    padding-top: var(--space-3);
  }

  .tabs {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1);
    border-bottom: 1px solid var(--color-border);
  }

  [role='tab'] {
    min-height: var(--size-target);
    padding: var(--space-2) var(--space-3);
    border: 1px solid transparent;
    border-bottom: 3px solid transparent;
    border-radius: var(--radius-md) var(--radius-md) 0 0;
    background: none;
    box-shadow: none;
    font-weight: 600;
    color: var(--color-text-muted);
  }

  [role='tab'][aria-selected='true'] {
    border-bottom-color: var(--color-accent);
    color: var(--color-text);
  }

  .count {
    margin-inline-start: var(--space-1);
    padding: 0 var(--space-2);
    border-radius: var(--radius-lg);
    background: var(--color-surface-2);
    font-size: var(--font-size-sm);
    font-weight: 600;
  }

  /* A few rows at a time: a part used everywhere (the LED, the breadboard) scrolls here. */
  .panel {
    max-height: 14rem;
    overflow-y: auto;
    padding-top: var(--space-2);
  }

  .panel ul {
    margin: 0;
    padding: 0;
    list-style: none;
    display: grid;
    gap: var(--space-1);
  }

  .panel li {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-3);
    padding: var(--space-1) var(--space-2);
    border-radius: var(--radius-md);
  }

  .panel li:hover {
    background: var(--color-surface-2);
  }

  .title {
    min-width: 0;
  }

  .open {
    flex: none;
    font-size: var(--font-size-sm);
  }

  /* Phones: the picture sits above the words. */
  @media (max-width: 599.98px) {
    .intro {
      grid-template-columns: 1fr;
    }

    .picture {
      width: 160px;
      margin-inline: auto;
    }

    .picture :global(.loading-image) {
      width: 160px;
      height: 160px;
    }
  }
</style>
