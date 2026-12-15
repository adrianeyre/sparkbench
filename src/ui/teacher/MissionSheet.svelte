<!--
  A printable Mission sheet for teachers and parents (#118): the Mission's
  Steps, the parts it needs and space for answers. On screen it is a dialog
  over the page; when printed (print stylesheet) only the sheet is shown, in
  black and white, sized to the page so A4 and US Letter both fit.
-->
<script lang="ts">
  import type { Sections } from '../../learning/content/markdown';
  import type { Mission } from '../../learning/content/types';
  import { m } from '../../paraglide/messages.js';
  import LoadingIndicator from '../loading/LoadingIndicator.svelte';
  import { CONTENT_STEPS } from '../loading/steps';
  import { currentLocale } from '../i18n';
  import { boardName, componentName } from '../labels';
  import Markdown from '../learning/Markdown.svelte';
  import { missionUrl } from './mission-link';

  interface Props {
    id: string;
    onclose: () => void;
  }
  let { id, onclose }: Props = $props();

  let loaded = $state<{ mission: Mission; text: Sections } | null>(null);
  let failed = $state(false);
  /** Which of CONTENT_STEPS the sheet is on while it loads. */
  let loadStep = $state(1);
  let copied = $state<'practice' | 'exam' | null>(null);
  let dialog = $state<HTMLDialogElement | null>(null);

  $effect(() => {
    const wanted = id;
    loaded = null;
    failed = false;
    loadStep = 1;
    void import('../../learning/content/loader')
      .then(({ loadContent }) => {
        loadStep = 2;
        return loadContent('missions', wanted, currentLocale());
      })
      .then(({ item, text }) => {
        if (wanted === id) loaded = { mission: item, text };
      })
      .catch(() => (failed = true));
  });

  // A modal dialog: focus moves into it and Escape closes it.
  $effect(() => {
    if (dialog && !dialog.open) dialog.showModal();
  });

  // Printing shows only the sheet (see the print stylesheet below).
  $effect(() => {
    document.body.classList.add('printing-sheet');
    return () => document.body.classList.remove('printing-sheet');
  });

  /** Every part the Mission uses: on the starting Bench and in its Steps' Ghosts. */
  const parts = $derived.by(() => {
    if (!loaded) return [];
    const { mission } = loaded;
    // eslint-disable-next-line svelte/prefer-svelte-reactivity -- built and read inside this derived, never mutated after
    const counts = new Map<string, number>();
    const add = (name: string, n = 1) => counts.set(name, (counts.get(name) ?? 0) + n);
    for (const board of mission.circuit.boards) add(boardName(board.kind));
    for (const c of mission.circuit.components) add(componentName(c.definitionId));
    for (const step of mission.steps)
      for (const ghost of step.ghost)
        if (ghost.type === 'component' || ghost.type === 'benchComponent')
          add(componentName(ghost.definitionId));
    // Jumper wires, without a count: any spare lengths will do.
    if (
      mission.steps.some((s) => s.ghost.some((g) => g.type === 'wire' || g.type === 'headerWire'))
    )
      add(m['teacher.sheet.jumperWires'](), 0);
    return [...counts].map(([name, count]) => ({ name, count }));
  });

  /** Moves the sheet to the end of <body>, so print can hide everything else. */
  function portal(node: HTMLElement) {
    document.body.appendChild(node);
    return { destroy: () => node.remove() };
  }

  const link = (exam: boolean) => missionUrl({ id, exam }, location.origin);

  async function copy(exam: boolean) {
    try {
      await navigator.clipboard.writeText(link(exam));
      copied = exam ? 'exam' : 'practice';
    } catch {
      copied = null;
    }
  }
</script>

<div class="mission-sheet-host" use:portal>
  <dialog
    bind:this={dialog}
    class="mission-sheet"
    data-testid="mission-sheet"
    aria-labelledby="mission-sheet-title"
    {onclose}
  >
    <div class="controls" data-testid="mission-sheet-controls">
      <button type="button" data-testid="mission-sheet-print" onclick={() => window.print()}>
        {m['teacher.sheet.print']()}
      </button>
      <button type="button" data-testid="mission-link-copy" onclick={() => copy(false)}>
        {m['teacher.link.copy']()}
      </button>
      <button type="button" data-testid="mission-link-copy-exam" onclick={() => copy(true)}>
        {m['teacher.link.copyExam']()}
      </button>
      <button type="button" data-testid="mission-sheet-close" onclick={() => dialog?.close()}>
        {m['teacher.sheet.close']()}
      </button>
      <p class="copied" role="status">
        {#if copied === 'exam'}{m['teacher.link.copiedExam']()}{:else if copied === 'practice'}{m[
            'teacher.link.copied'
          ]()}{/if}
      </p>
    </div>

    {#if failed}
      <p role="alert">{m['learning.loadFailed']()}</p>
    {:else if !loaded}
      <LoadingIndicator
        title={m['teacher.sheet.loading']()}
        detail={CONTENT_STEPS[loadStep - 1]?.()}
        step={loadStep}
        steps={CONTENT_STEPS.length}
      />
    {:else}
      {@const { mission, text } = loaded}
      <article class="sheet" data-testid="mission-sheet-page">
        <header>
          <p class="brand">{m['teacher.sheet.brand']()}</p>
          <h1 id="mission-sheet-title">{text.title}</h1>
          {#if text.summary}<p class="summary">{text.summary}</p>{/if}
          <p class="who">
            <span>{m['teacher.sheet.name']()}</span><span class="fill"></span>
            <span>{m['teacher.sheet.date']()}</span><span class="fill short"></span>
          </p>
        </header>

        <section aria-labelledby="sheet-parts">
          <h2 id="sheet-parts">{m['teacher.sheet.parts']()}</h2>
          <ul class="parts" data-testid="mission-sheet-parts">
            {#each parts as part (part.name)}
              <li>
                <span class="box" aria-hidden="true"></span>
                {part.count > 0
                  ? m['teacher.sheet.partCount']({ count: part.count, name: part.name })
                  : part.name}
              </li>
            {/each}
          </ul>
        </section>

        <section aria-labelledby="sheet-steps">
          <h2 id="sheet-steps">{m['teacher.sheet.steps']()}</h2>
          <ol class="steps">
            {#each mission.steps as step, i (step.id)}
              <li class="step" data-testid="mission-sheet-step">
                <h3>{m['teacher.sheet.step']({ n: i + 1 })}</h3>
                <Markdown source={text[`step:${step.id}`] ?? ''} headingLevel={4} />
                <p class="answer-label">{m['teacher.sheet.answer']()}</p>
                <div class="lines" aria-hidden="true">
                  <span></span><span></span><span></span>
                </div>
              </li>
            {/each}
          </ol>
        </section>

        <footer>
          <p>{m['teacher.sheet.linkLabel']()}</p>
          <p class="url" data-testid="mission-sheet-url">{link(false)}</p>
        </footer>
      </article>
    {/if}
  </dialog>
</div>

<style>
  .mission-sheet {
    width: min(52rem, calc(100vw - 2 * var(--space-3)));
    max-height: calc(100vh - 2 * var(--space-3));
    padding: 0;
    background: var(--color-paper);
    color: var(--color-ink);
  }

  .controls {
    position: sticky;
    top: 0;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2);
    padding: var(--space-2) var(--space-3);
    border-bottom: 1px solid var(--color-border);
    background: var(--color-surface);
    color: var(--color-text);
  }

  .copied {
    margin: 0;
    font-size: var(--font-size-sm);
  }

  .sheet {
    padding: var(--space-4);
    font-family: Georgia, 'Times New Roman', serif;
    font-size: 12pt;
    line-height: 1.45;
    overflow-wrap: anywhere;
  }

  h1 {
    margin: 0 0 0.3em;
    font-size: 20pt;
  }

  h2 {
    margin: 1.1em 0 0.4em;
    padding-bottom: 0.15em;
    border-bottom: 2px solid var(--color-ink);
    font-size: 14pt;
  }

  h3 {
    margin: 0 0 0.3em;
    font-size: 12pt;
  }

  .brand {
    margin: 0;
    font-size: 10pt;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  .summary {
    margin: 0 0 0.8em;
    font-style: italic;
  }

  .who {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: 0.4em;
    margin: 0;
  }

  .fill {
    flex: 1 1 10em;
    min-width: 6em;
    border-bottom: 1px solid var(--color-ink);
  }

  .fill.short {
    flex: 0 1 8em;
  }

  .parts {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(14em, 1fr));
    gap: 0.25em 1em;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .box {
    display: inline-block;
    width: 0.8em;
    height: 0.8em;
    margin-right: 0.4em;
    border: 1.5px solid var(--color-ink);
    vertical-align: -0.05em;
  }

  .steps {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .step {
    margin: 0 0 1em;
    break-inside: avoid;
  }

  .answer-label {
    margin: 0.3em 0 0;
    font-weight: bold;
  }

  .lines span {
    display: block;
    height: 2em;
    border-bottom: 1px solid var(--color-ink);
  }

  footer {
    margin-top: 1.5em;
    font-size: 10pt;
  }

  footer p {
    margin: 0;
  }

  .url {
    font-family: var(--font-mono), monospace;
  }

  @media print {
    @page {
      margin: 15mm;
    }

    /* Only the sheet prints: the app behind the dialog is hidden. */
    :global(body.printing-sheet > *:not(.mission-sheet-host)) {
      display: none !important;
    }

    :global(body.printing-sheet) {
      background: var(--color-paper) !important;
    }

    .mission-sheet {
      position: static;
      width: auto;
      max-width: none;
      max-height: none;
      margin: 0;
      overflow: visible;
      border: 0;
      border-radius: 0;
      box-shadow: none;
    }

    .mission-sheet::backdrop {
      display: none;
    }

    .controls {
      display: none;
    }

    .sheet {
      padding: 0;
    }
  }
</style>
