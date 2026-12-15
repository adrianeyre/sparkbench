<script lang="ts">
  import { m } from '../../paraglide/messages.js';
  import {
    definitions,
    nextBoardPosition,
    shieldTargets,
    type BoardDefinition,
    type DrawerGroup,
    type ComponentDefinition,
  } from '../../model';
  import { WIRE_PALETTE, type WireColour } from '../../model/wires';
  import { randomId } from '../../model/ids';
  import { editor } from '../editor.svelte';
  import { toasts } from '../toast-store.svelte';
  import { text } from '../componentText';
  import { readStored, writeStored } from '../storage';
  import { bench } from '../bench/benchState.svelte';
  import LoadingImage from '../loading/LoadingImage.svelte';
  import Spinner from '../loading/Spinner.svelte';
  import { sidePanels } from '../shell/side-panels.svelte';
  import { aliasesFor } from './componentAliases';
  import { colourName } from '../wireText';
  import { splitAliases } from './search';
  import WireSwatch from './WireSwatch.svelte';
  import type PartInfoDialogComponent from './PartInfoDialog.svelte';
  import { tick } from 'svelte';
  import {
    FAVOURITES_KEY,
    parseFavourites,
    serialiseFavourites,
    toggleFavourite,
  } from './favourites';
  import { filterSearch, queryWords, type Searchable } from './search';
  import {
    DRAWER_SECTIONS_KEY,
    isSectionOpen,
    parseSections,
    setSection,
    type SectionState,
  } from './drawer-sections';

  /** Entries that arrow keys move between: favourites, Wires, then the Component groups. */
  const PART_BUTTONS =
    'section.favourites button.part, section.wires button.part, section.group button.part';

  const GROUPS: { id: DrawerGroup; label: () => string }[] = [
    { id: 'power', label: m['drawer.group.power'] },
    { id: 'passives', label: m['drawer.group.passives'] },
    { id: 'semiconductors', label: m['drawer.group.semiconductors'] },
    { id: 'ics', label: m['drawer.group.ics'] },
    { id: 'logic', label: m['drawer.group.logic'] },
    { id: 'indicators', label: m['drawer.group.indicators'] },
    { id: 'switches', label: m['drawer.group.switches'] },
    { id: 'sensors', label: m['drawer.group.sensors'] },
    { id: 'actuators', label: m['drawer.group.actuators'] },
    { id: 'audio', label: m['drawer.group.audio'] },
    { id: 'microcontrollers', label: m['drawer.group.microcontrollers'] },
    { id: 'connectors', label: m['drawer.group.connectors'] },
    { id: 'household', label: m['drawer.group.household'] },
  ];

  const all = definitions.components();
  const groups = GROUPS.map((g) => ({ ...g, items: all.filter((d) => d.group === g.id) }));

  const groupLabel = new Map(GROUPS.map((g) => [g.id, g.label]));

  const collapsed = $derived(sidePanels.drawerCollapsed);
  let query = $state('');
  let favourites = $state.raw<readonly string[]>(
    parseFavourites(readStored(FAVOURITES_KEY), new Set(all.map((d) => d.id))),
  );
  let searchField = $state<HTMLInputElement | null>(null);
  /** Which categories are open (an accordion); a search shows every match. */
  let sections = $state.raw<SectionState>(parseSections(readStored(DRAWER_SECTIONS_KEY)));
  const open = (id: string) => searching || isSectionOpen(sections, id);

  function onToggle(id: string, event: Event) {
    const now = (event.currentTarget as HTMLDetailsElement).open;
    // A search opens everything; only the viewer's own clicks are remembered.
    if (searching || now === isSectionOpen(sections, id)) return;
    sections = setSection(sections, id, now);
    writeStored(DRAWER_SECTIONS_KEY, JSON.stringify(sections));
  }

  /** The entries arrow keys move between: only those in open categories. */
  function partButtons(): HTMLButtonElement[] {
    return [...(list?.querySelectorAll<HTMLButtonElement>(PART_BUTTONS) ?? [])].filter(
      (b) => b.closest('details')?.open !== false,
    );
  }
  /** The entry last used, so I on the Bench comes back to it (#105). */
  let lastUsed = $state<string | null>(null);
  let thumbnails = $state.raw<ReadonlyMap<string, string>>(new Map());
  /** The Bench is still drawing the pictures: they spin until it has finished or can't. */
  let thumbnailsDone = $state(false);
  const thumbnailsPending = $derived(!thumbnailsDone && !bench.unsupported);
  let list = $state<HTMLElement | null>(null);
  let started = false;

  $effect(() => {
    const controller = bench.controller;
    if (!controller || started) return;
    started = true;
    let cancelled = false;
    controller
      .renderThumbnails(
        [...all, ...boards].map((d) => d.id),
        96,
        (id, url) => {
          // eslint-disable-next-line svelte/prefer-svelte-reactivity -- replaced immutably in $state.raw
          if (!cancelled) thumbnails = new Map(thumbnails).set(id, url);
        },
      )
      .catch(() => {
        // Thumbnails are decoration; the names still work without them.
      })
      .finally(() => {
        if (!cancelled) thumbnailsDone = true;
      });
    return () => {
      cancelled = true;
      started = false;
    };
  });

  const boards = definitions.boards();

  // Search (#80): by name, drawer category and aliases, in the current language.
  const componentSearch = (def: ComponentDefinition): Searchable => ({
    name: text(def.nameKey),
    category: groupLabel.get(def.group)?.() ?? '',
    aliases: aliasesFor(def.nameKey),
  });
  const boardSearch = (def: BoardDefinition): Searchable => ({
    name: text(def.nameKey),
    category: m['drawer.group.boards'](),
    aliases: aliasesFor(def.nameKey),
  });
  const searching = $derived(queryWords(query).length > 0);
  const shownGroups = $derived(
    groups
      .map((g) => ({ ...g, items: filterSearch(g.items, query, componentSearch) }))
      .filter((g) => g.items.length > 0),
  );
  const shownFavourites = $derived(
    filterSearch(
      all.filter((d) => favourites.includes(d.id)),
      query,
      componentSearch,
    ),
  );
  const shownBoards = $derived(filterSearch(boards, query, boardSearch));
  // Every Wire colour, each with its pattern (#152): pick one to draw Wires in it.
  const wireSearch = (colour: WireColour): Searchable => ({
    name: wireName(colour),
    category: m['drawer.group.wires'](),
    aliases: splitAliases(m['drawer.wire.aliases']()),
  });
  const shownWires = $derived(filterSearch(WIRE_PALETTE, query, wireSearch));
  const resultCount = $derived(
    shownGroups.reduce((n, g) => n + g.items.length, 0) + shownBoards.length + shownWires.length,
  );

  function wireName(colour: WireColour): string {
    return m['drawer.wire.name']({ colour: colourName(colour) });
  }

  /** Drag a Wire onto a Hole to start it there, or click it and then click each end. */
  function onWirePointerDown(event: PointerEvent, colour: WireColour) {
    if (event.button !== 0 || !bench.controller) return;
    if (event.pointerType === 'mouse') event.preventDefault();
    bench.controller.beginWireDrag(colour.hex, event.pointerType, {
      x: event.clientX,
      y: event.clientY,
      source: (event.currentTarget as HTMLElement).closest('[data-testid="parts-drawer"]'),
    });
  }

  function onWireKeydown(event: KeyboardEvent, colour: WireColour) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      bench.controller?.setTool('wire', 'keyboard', colour.hex);
      return;
    }
    onKeydown(event, null);
  }

  // A part's info (the ? under its star): a dialog loaded on first use.
  let PartInfoDialog = $state.raw<typeof PartInfoDialogComponent | null>(null);
  let info = $state<{ id: string; board: boolean; from: HTMLElement | null } | null>(null);

  /** The info dialog's code is downloading for this entry: its ? button spins. */
  let infoLoading = $state<string | null>(null);

  async function openInfo(id: string, board: boolean, from: HTMLElement | null) {
    if (!PartInfoDialog) {
      infoLoading = id;
      try {
        PartInfoDialog = (await import('./PartInfoDialog.svelte')).default;
      } finally {
        infoLoading = null;
      }
    }
    info = null;
    await tick();
    info = { id, board, from };
  }

  function infoClosed() {
    const from = info?.from;
    info = null;
    // Back to where it was opened from, if that is still in the list.
    if (from?.isConnected) from.focus();
  }

  /** The entry a star or ? belongs to: the part button in the same row. */
  function entryOf(element: HTMLElement): HTMLButtonElement | null {
    return element.closest('li')?.querySelector<HTMLButtonElement>('button.part') ?? null;
  }

  /** The star and ? beside an entry, in order. */
  function sideButtons(element: HTMLElement): HTMLButtonElement[] {
    return [...(element.closest('li')?.querySelectorAll<HTMLButtonElement>('.side button') ?? [])];
  }

  function toggleStar(def: ComponentDefinition) {
    favourites = toggleFavourite(favourites, def.id);
    writeStored(FAVOURITES_KEY, serialiseFavourites(favourites));
  }

  function onSearchKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape' && query !== '') {
      event.preventDefault();
      query = '';
    } else if (event.key === 'ArrowDown') {
      const first = partButtons()[0];
      if (!first) return;
      event.preventDefault();
      first.focus();
    }
  }

  function clearSearch() {
    query = '';
    searchField?.focus();
  }

  /**
   * Adds another Board from the Board list, behind the existing ones. A Shield
   * (#267) snaps onto the selected board it fits, else the first free one; with
   * none on the Bench a notice says what it needs.
   */
  function addBoard(def: BoardDefinition) {
    const circuit = editor.circuit;
    if (def.shield) {
      const selected = bench.controller?.selection.components ?? [];
      const target = shieldTargets(circuit, definitions, def.id, selected)[0];
      if (!target) {
        toasts.show(m['shield.noBoard.title'](), m['shield.noBoard.body']());
        return;
      }
      editor.apply({
        type: 'addBoard',
        board: {
          id: randomId(),
          kind: def.id,
          position: { x: 0, y: 0, z: 0 },
          rotation: 0,
          stackedOn: target.id,
        },
      });
      return;
    }
    editor.apply({
      type: 'addBoard',
      board: {
        id: randomId(),
        kind: def.id,
        position: nextBoardPosition(circuit, def.layout.size.z),
        rotation: 0,
      },
    });
  }

  function toggle() {
    sidePanels.toggle('drawer');
  }

  function startKeyboardPlacement(def: ComponentDefinition) {
    lastUsed = def.id;
    bench.controller?.beginPlacement(def.id, 'keyboard');
  }

  /**
   * Drag onto the Bench to place; or tap (click) the entry, then tap the Bench
   * where it should go (#107). The finger can scroll the list on narrow screens.
   */
  function onPointerDown(event: PointerEvent, def: ComponentDefinition) {
    if (event.button !== 0 || !bench.controller) return;
    if (event.pointerType === 'mouse') event.preventDefault();
    lastUsed = def.id;
    bench.controller.beginPointerPlacement(def.id, event.pointerType, {
      x: event.clientX,
      y: event.clientY,
      source: (event.currentTarget as HTMLElement).closest('[data-testid="parts-drawer"]'),
    });
  }

  /**
   * On a star or ?: ← goes back towards its entry, → on to the ?, and ↑ and ↓
   * move on through the entries.
   */
  function onSideKeydown(event: KeyboardEvent) {
    const button = event.currentTarget as HTMLButtonElement;
    const entry = entryOf(button);
    if (!entry) return;
    const side = sideButtons(button);
    const at = side.indexOf(button);
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      (side[at - 1] ?? entry).focus();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      side[at + 1]?.focus();
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      const items = partButtons();
      const index = items.indexOf(entry);
      // Boards aren't in the arrow-key list; their ? stays put.
      if (index === -1) return;
      event.preventDefault();
      items[
        Math.max(0, Math.min(items.length - 1, index + (event.key === 'ArrowDown' ? 1 : -1)))
      ]?.focus();
    }
  }

  /** On a Board: ? opens its info and → reaches its ? button. */
  function onBoardKeydown(event: KeyboardEvent, def: BoardDefinition) {
    if (event.key === '?') {
      event.preventDefault();
      void openInfo(def.id, true, event.currentTarget as HTMLElement);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      sideButtons(event.currentTarget as HTMLElement)[0]?.focus();
    }
  }

  function onKeydown(event: KeyboardEvent, def: ComponentDefinition | null) {
    if (def && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      startKeyboardPlacement(def);
      return;
    }
    if (def && event.key === '?') {
      event.preventDefault();
      void openInfo(def.id, false, event.currentTarget as HTMLElement);
      return;
    }
    // Stars and ? are out of the Tab order (one Tab stop per entry); → reaches an entry's star.
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      sideButtons(event.currentTarget as HTMLElement)[0]?.focus();
      return;
    }
    if (
      event.key !== 'ArrowDown' &&
      event.key !== 'ArrowUp' &&
      event.key !== 'Home' &&
      event.key !== 'End'
    )
      return;
    const items = partButtons();
    const index = items.indexOf(event.currentTarget as HTMLButtonElement);
    const next =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? items.length - 1
          : Math.max(0, Math.min(items.length - 1, index + (event.key === 'ArrowDown' ? 1 : -1)));
    event.preventDefault();
    items[next]?.focus();
  }
</script>

<div class="drawer" class:collapsed data-testid="parts-drawer">
  <div class="header">
    {#if !collapsed}
      <h2 id="parts-heading">{m['drawer.label']()}</h2>
    {/if}
    <button
      type="button"
      class="collapse"
      aria-expanded={!collapsed}
      aria-controls="parts-list"
      aria-label={collapsed ? m['drawer.expand']() : m['drawer.collapse']()}
      data-tooltip={collapsed ? m['drawer.expand']() : m['drawer.collapse']()}
      onclick={toggle}
    >
      <span aria-hidden="true">{collapsed ? '»' : '«'}</span>
    </button>
  </div>
  <div id="parts-list" class="list" hidden={collapsed} bind:this={list}>
    <p class="hint">{m['drawer.hint']()}</p>
    <div class="search">
      <label for="parts-search">{m['drawer.search.label']()}</label>
      <div class="search-row">
        <input
          id="parts-search"
          type="search"
          autocomplete="off"
          spellcheck="false"
          placeholder={m['drawer.search.placeholder']()}
          aria-describedby="parts-search-count"
          bind:value={query}
          bind:this={searchField}
          onkeydown={onSearchKeydown}
          data-testid="parts-search"
        />
        {#if query !== ''}
          <button
            type="button"
            class="clear"
            aria-label={m['drawer.search.clear']()}
            data-tooltip={m['drawer.search.clear']()}
            onclick={clearSearch}
          >
            <span aria-hidden="true">×</span>
          </button>
        {/if}
      </div>
      <p
        id="parts-search-count"
        class="visually-hidden"
        role="status"
        data-testid="parts-search-count"
      >
        {searching ? m['drawer.search.results']({ count: resultCount }) : ''}
      </p>
      <p class="hint" id="parts-star-hint">{m['drawer.favourite.keyboardHint']()}</p>
    </div>
    {#if searching && resultCount === 0}
      <p class="none" data-testid="parts-search-none">{m['drawer.search.none']({ query })}</p>
    {/if}
    {#if shownFavourites.length > 0}
      <section class="favourites" aria-labelledby="group-favourites">
        <details open={open('favourites')} ontoggle={(e) => onToggle('favourites', e)}>
          {@render heading('favourites', m['drawer.group.favourites'](), shownFavourites.length)}
          <ul>
            {#each shownFavourites as def (def.id)}
              <li>{@render entry(def, true)}</li>
            {/each}
          </ul>
        </details>
      </section>
    {/if}
    <!-- Wires sit after Power (first, when a search hides Power). -->
    {#if !shownGroups.some((g) => g.id === 'power')}
      {@render wireSection()}
    {/if}
    {#each shownGroups as group (group.id)}
      <section class="group" aria-labelledby="group-{group.id}" data-group={group.id}>
        <details open={open(group.id)} ontoggle={(e) => onToggle(group.id, e)}>
          {@render heading(group.id, group.label(), group.items.length)}
          <ul>
            {#each group.items as def (def.id)}
              <li>{@render entry(def, false)}</li>
            {/each}
          </ul>
        </details>
      </section>
      {#if group.id === 'power'}
        {@render wireSection()}
      {/if}
    {/each}
    {#if shownBoards.length > 0}
      <section class="boards" aria-labelledby="group-boards">
        <details open={open('boards')} ontoggle={(e) => onToggle('boards', e)}>
          {@render heading('boards', m['drawer.group.boards'](), shownBoards.length)}
          <ul>
            {#each shownBoards as def (def.id)}
              <li>
                <button
                  type="button"
                  class="part board"
                  data-board={def.id}
                  aria-keyshortcuts="ArrowRight ?"
                  onclick={() => addBoard(def)}
                  onkeydown={(e) => onBoardKeydown(e, def)}
                >
                  <LoadingImage
                    class="thumb"
                    src={thumbnails.get(def.id)}
                    pending={thumbnailsPending}
                    alt=""
                    width={48}
                    height={48}
                    draggable="false"
                  />
                  <span class="text">
                    <span class="name">{text(def.nameKey)}</span>
                    <span class="description">{text(def.descriptionKey)}</span>
                  </span>
                </button>
                <span class="side">
                  {@render infoButton(def.id, text(def.nameKey), true)}
                </span>
              </li>
            {/each}
          </ul>
        </details>
      </section>
    {/if}
  </div>
</div>

{#snippet heading(id: string, label: string, count: number)}
  <summary data-testid="drawer-category" data-category={id}>
    <span class="chevron" aria-hidden="true">▸</span>
    <h3 id="group-{id}">{label}</h3>
    <span class="count">{m['drawer.categoryCount']({ count })}</span>
  </summary>
{/snippet}

{#snippet wireSection()}
  {#if shownWires.length > 0}
    <section class="wires" aria-labelledby="group-wires" data-testid="drawer-wires">
      <details open={open('wires')} ontoggle={(e) => onToggle('wires', e)}>
        {@render heading('wires', m['drawer.group.wires'](), shownWires.length)}
        <p class="hint" id="wires-hint">{m['drawer.wire.description']()}</p>
        <ul>
          {#each shownWires as colour (colour.id)}
            <li>
              <button
                type="button"
                class="part wire"
                data-wire={colour.id}
                aria-describedby="wires-hint"
                aria-pressed={bench.status?.wiring?.kind === 'wire' &&
                  bench.status.wiring.colour === colour.hex}
                onpointerdown={(e) => onWirePointerDown(e, colour)}
                onkeydown={(e) => onWireKeydown(e, colour)}
              >
                <WireSwatch {colour} />
                <span class="text">
                  <span class="name">{wireName(colour)}</span>
                </span>
              </button>
            </li>
          {/each}
        </ul>
      </details>
    </section>
  {/if}
{/snippet}

{#snippet entry(def: ComponentDefinition, inFavourites: boolean)}
  {@const name = text(def.nameKey)}
  {@const starred = favourites.includes(def.id)}
  <button
    type="button"
    class="part"
    data-definition={inFavourites ? undefined : def.id}
    data-favourite={inFavourites ? def.id : undefined}
    data-last-used={!inFavourites && lastUsed === def.id ? '' : undefined}
    aria-keyshortcuts="ArrowRight ?"
    onpointerdown={(e) => onPointerDown(e, def)}
    onkeydown={(e) => onKeydown(e, def)}
  >
    <LoadingImage
      class="thumb"
      src={thumbnails.get(def.id)}
      pending={thumbnailsPending}
      alt=""
      width={48}
      height={48}
      draggable="false"
    />
    <span class="text">
      <span class="name">{name}</span>
      <span class="description">{text(def.descriptionKey)}</span>
    </span>
  </button>
  <span class="side">
    <button
      type="button"
      class="star"
      aria-pressed={starred}
      aria-label={m['drawer.favourite']({ name })}
      data-tooltip={starred
        ? m['drawer.favourite.remove']({ name })
        : m['drawer.favourite.add']({ name })}
      data-star={def.id}
      tabindex="-1"
      onclick={() => toggleStar(def)}
      onkeydown={onSideKeydown}
    >
      <span aria-hidden="true">{starred ? '★' : '☆'}</span>
    </button>
    {@render infoButton(def.id, name, false)}
  </span>
{/snippet}

{#snippet infoButton(id: string, name: string, board: boolean)}
  <button
    type="button"
    class="info"
    aria-label={m['drawer.info']({ name })}
    aria-haspopup="dialog"
    data-tooltip={m['drawer.info']({ name })}
    data-info={id}
    tabindex="-1"
    aria-busy={infoLoading === id ? 'true' : undefined}
    onclick={(e) => void openInfo(id, board, e.currentTarget)}
    onkeydown={onSideKeydown}
  >
    {#if infoLoading === id}
      <Spinner />
    {:else}
      <span aria-hidden="true">?</span>
    {/if}
  </button>
{/snippet}

{#if PartInfoDialog && info}
  <PartInfoDialog
    definitionId={info.id}
    board={info.board}
    thumbnail={thumbnails.get(info.id) ?? null}
    onclose={infoClosed}
  />
{/if}

<style>
  .drawer {
    width: var(--size-drawer);
    display: flex;
    flex-direction: column;
    min-height: 100%;
  }

  .drawer.collapsed {
    width: auto;
  }

  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
    padding: var(--space-2) var(--space-3);
    border-bottom: 1px solid var(--color-border);
  }

  h2 {
    margin: 0;
    font-size: var(--font-size-lg);
  }

  .collapse {
    min-width: var(--size-target);
    padding-inline: var(--space-2);
  }

  .list {
    padding: var(--space-2) var(--space-3) var(--space-4);
  }

  .list[hidden] {
    display: none;
  }

  .hint {
    margin: 0 0 var(--space-2);
    font-size: var(--font-size-sm);
    color: var(--color-text-muted);
  }

  section {
    margin-top: var(--space-2);
    border-top: 1px solid var(--color-border);
  }

  summary {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    min-height: var(--size-target);
    cursor: pointer;
    list-style: none;
    border-radius: var(--radius-sm);
  }

  summary::-webkit-details-marker {
    display: none;
  }

  summary:hover {
    background: var(--color-surface-2);
  }

  summary:focus-visible {
    outline: 2px solid var(--color-focus);
    outline-offset: 2px;
  }

  .chevron {
    display: inline-block;
    width: 1em;
    text-align: center;
    color: var(--color-text-muted);
    transition: transform 0.15s ease;
  }

  details[open] > summary .chevron {
    transform: rotate(90deg);
  }

  /* Reduced motion (#109): the Settings choice, which defaults to prefers-reduced-motion. */
  :global(html[data-motion='reduced']) .chevron {
    transition: none;
  }

  .count {
    margin-left: auto;
    font-size: var(--font-size-sm);
    color: var(--color-text-muted);
  }

  details > ul {
    padding-bottom: var(--space-2);
  }

  h3 {
    flex: 1;
    margin: 0;
    font-size: var(--font-size-sm);
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--color-text-muted);
  }

  ul {
    margin: 0;
    padding: 0;
    list-style: none;
    display: grid;
    gap: var(--space-1);
  }

  li {
    display: flex;
    align-items: center;
    gap: var(--space-1);
  }

  .search {
    display: grid;
    gap: var(--space-1);
    margin-bottom: var(--space-2);
  }

  .search label {
    font-size: var(--font-size-sm);
    font-weight: 600;
  }

  .search-row {
    display: flex;
    gap: var(--space-1);
  }

  .search input {
    flex: 1;
    min-width: 0;
  }

  .clear,
  .hint {
    margin: var(--space-1) 0 0;
    font-size: var(--font-size-xs, 0.75rem);
    color: var(--color-text-muted);
  }

  .side {
    display: flex;
    flex: none;
    flex-direction: column;
    align-items: center;
  }

  .info {
    flex: none;
    min-width: var(--size-target);
    min-height: var(--size-target);
    border-color: transparent;
    border-radius: var(--radius-sm);
    background: none;
    box-shadow: none;
    font-weight: 700;
    line-height: 1;
    color: var(--color-text-muted);
    cursor: pointer;
  }

  .info:hover {
    border-color: var(--color-border);
    color: var(--color-text);
  }

  .star {
    flex: none;
    min-width: var(--size-target);
    min-height: var(--size-target);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    background: var(--color-surface-2);
    cursor: pointer;
  }

  .star {
    border-color: transparent;
    background: none;
    box-shadow: none;
    font-size: var(--font-size-lg);
    line-height: 1;
    color: var(--color-text-muted);
  }

  .star:hover {
    border-color: var(--color-border);
  }

  .star[aria-pressed='true'] {
    border-color: transparent;
    background: none;
    box-shadow: none;
    /* Amber, like the logo's spark, and filled: shape tells it apart, not colour alone. */
    color: var(--color-warning);
  }

  .none {
    margin: var(--space-2) 0;
    font-size: var(--font-size-sm);
  }

  .part {
    display: flex;
    flex: 1;
    min-width: 0;
    align-items: center;
    gap: var(--space-3);
    width: 100%;
    padding: var(--space-2);
    border: 1px solid transparent;
    border-radius: var(--radius-md);
    background: none;
    box-shadow: none;
    text-align: left;
    cursor: grab;
    touch-action: none;
    user-select: none;
  }

  .part.board {
    cursor: pointer;
  }

  .part.wire[aria-pressed='true'] {
    background: var(--color-surface-2);
    border-color: var(--color-accent, var(--color-border));
  }

  .part:hover {
    background: var(--color-surface-2);
    border-color: var(--color-border);
  }

  /* The picture's box, drawn by LoadingImage (a spinner until the picture is ready). */
  .part :global(.thumb) {
    flex: none;
    width: 48px;
    height: 48px;
    border-radius: var(--radius-sm);
    background: var(--color-surface-2);
  }

  .text {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .name {
    font-weight: 600;
  }

  .description {
    font-size: var(--font-size-sm);
    color: var(--color-text-muted);
  }

  @media (max-width: 767.98px) {
    .drawer {
      width: auto;
    }

    /*
     * A sheet has its own Close button, so there is nothing to fold away. The button stays
     * only to unfold a drawer that was folded on a wider screen.
     */
    .collapse[aria-expanded='true'] {
      display: none;
    }

    /* In the sheet a finger scrolls the list; tap an entry, then tap the Bench. */
    .part:not(.board) {
      touch-action: pan-y;
    }
  }
</style>
