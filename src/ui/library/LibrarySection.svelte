<!--
  The Library (#79): the compare table of every Component's key specs, then
  the Components index, with a datasheet card, Lesson links and a 'Place on
  Bench' button for each.
-->
<script lang="ts">
  import { asStringList, savedLayout } from '../saved-layout.svelte';
  import LibraryIllustration from '../illustrations/LibraryIllustration.svelte';
  import { listContent, localised } from '../../learning/content/entries';
  import { definitions } from '../../model';
  import { m } from '../../paraglide/messages.js';
  import { text } from '../componentText';
  import { currentLocale } from '../i18n';
  import { lessonRequest } from '../learning/lesson-request.svelte';
  import { router } from '../router.svelte';
  import { tick } from 'svelte';
  import BoardCompare from './BoardCompare.svelte';
  import { boardRows } from './board-compare';
  import CompareTable from './CompareTable.svelte';
  import DatasheetCard from './DatasheetCard.svelte';
  import { GROUP_NAMES, GROUP_ORDER, keySpecs, lessonsFor, type CompareRow } from './datasheets';
  import { placeOnBench } from './place';

  const language = currentLocale();
  const lessons = listContent('lessons');
  const all = definitions.components();

  const rows: CompareRow[] = all.map((def) => ({
    id: def.id,
    name: text(def.nameKey),
    group: def.group,
    specs: keySpecs(def),
  }));

  const boards = boardRows(all, (def) => text(def.nameKey));

  const groups = GROUP_ORDER.map((id) => ({
    id,
    items: all.filter((def) => def.group === id),
  })).filter((g) => g.items.length > 0);

  // Open datasheets are remembered between visits (ADR-0060).
  const open = $derived<ReadonlySet<string>>(
    new Set(asStringList(savedLayout.raw('library.datasheets'))),
  );

  function toggle(id: string) {
    const ids = [...open];
    savedLayout.set(
      'library.datasheets',
      open.has(id) ? ids.filter((other) => other !== id) : [...ids, id],
    );
  }

  /** A board comparison row: opens that board's datasheet and moves to it. */
  async function openBoard(id: string) {
    if (!open.has(id)) toggle(id);
    await tick();
    const entry = document.querySelector<HTMLElement>(
      `[data-testid="index-entry"][data-definition="${id}"]`,
    );
    entry?.scrollIntoView({ block: 'start' });
    entry
      ?.querySelector<HTMLButtonElement>('button[aria-expanded]')
      ?.focus({ preventScroll: true });
  }

  function openLesson(event: MouseEvent, id: string) {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    lessonRequest.open(id);
  }

  const place = (id: string) => void placeOnBench(id);
</script>

<section class="library page" aria-labelledby="library-heading">
  <header class="page-header has-illustration">
    <div class="hero-copy">
      <h1 id="library-heading">{m['app.section.library.title']()}</h1>
      <p class="intro">{m['library.intro']()}</p>
    </div>
    <LibraryIllustration />
  </header>

  <CompareTable {rows} onplace={place} />

  <BoardCompare rows={boards} onopen={(id) => void openBoard(id)} />

  <section class="index" aria-labelledby="index-heading">
    <h2 id="index-heading">{m['library.index.heading']()}</h2>
    {#each groups as group (group.id)}
      <section class="group" aria-labelledby="index-group-{group.id}">
        <h3 id="index-group-{group.id}">{GROUP_NAMES[group.id]()}</h3>
        <ul>
          {#each group.items as def (def.id)}
            {@const name = text(def.nameKey)}
            {@const linked = lessonsFor(def.id, lessons)}
            <li class="entry" data-definition={def.id} data-testid="index-entry">
              <article aria-labelledby="entry-{def.id}">
                <h4 id="entry-{def.id}">{name}</h4>
                <p class="description">{text(def.descriptionKey)}</p>
                <div class="actions">
                  <button type="button" class="primary" onclick={() => place(def.id)}>
                    {m['library.place']()}
                  </button>
                  <button
                    type="button"
                    aria-expanded={open.has(def.id)}
                    aria-controls="datasheet-{def.id}"
                    onclick={() => toggle(def.id)}
                  >
                    {m['library.datasheet.show']()}
                  </button>
                </div>
                <div class="lessons">
                  <span class="label" id="lessons-{def.id}">
                    {m['library.datasheet.lessons']()}
                  </span>
                  {#if linked.length === 0}
                    <span class="none">{m['library.datasheet.noLessons']()}</span>
                  {:else}
                    <ul aria-labelledby="lessons-{def.id}">
                      {#each linked as lesson (lesson.id)}
                        <li>
                          <a
                            href={router.href('lessons')}
                            data-lesson={lesson.id}
                            onclick={(e) => openLesson(e, lesson.id)}
                          >
                            {localised(lesson.titles, language)}
                          </a>
                        </li>
                      {/each}
                    </ul>
                  {/if}
                </div>
                <div id="datasheet-{def.id}" hidden={!open.has(def.id)}>
                  {#if open.has(def.id)}
                    <DatasheetCard definition={def} />
                  {/if}
                </div>
              </article>
            </li>
          {/each}
        </ul>
      </section>
    {/each}
  </section>
</section>

<style>
  .index {
    margin-top: var(--space-7);
  }

  h2 {
    margin: 0 0 var(--space-2);
    font-size: var(--font-size-xl);
  }

  h3 {
    margin: var(--space-5) 0 var(--space-2);
    font-size: var(--font-size-xs);
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--color-text-muted);
  }

  ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  /* The index: a grid of cards; an open datasheet takes the full width. */
  .group > ul {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(19rem, 100%), 1fr));
    gap: var(--space-3);
  }

  .entry:has([aria-expanded='true']) {
    grid-column: 1 / -1;
  }

  .entry article {
    height: 100%;
    padding: var(--space-4);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    background: var(--color-surface);
    box-shadow: var(--shadow-xs);
  }

  h4 {
    margin: 0;
    font-size: var(--font-size-md);
  }

  .description {
    margin: var(--space-1) 0 var(--space-2);
    color: var(--color-text-muted);
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }

  /* An open datasheet's button: the pressed look (tint, edge and bar), not colour alone. */
  .actions button[aria-expanded='true'] {
    border-color: var(--color-accent);
    background: var(--color-accent-soft);
    box-shadow: inset 0 -3px 0 var(--color-accent);
    font-weight: 650;
  }

  .lessons {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: var(--space-1) var(--space-2);
    margin-top: var(--space-2);
    font-size: var(--font-size-sm);
  }

  .lessons .label {
    font-weight: 600;
  }

  .lessons ul {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1) var(--space-3);
  }

  .lessons a {
    display: inline-flex;
    align-items: center;
    min-height: var(--size-target);
    min-width: var(--size-target);
    justify-content: center;
    color: var(--color-accent);
  }

  .none {
    color: var(--color-text-muted);
  }

  [hidden] {
    display: none;
  }
</style>
