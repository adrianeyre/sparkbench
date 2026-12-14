<!--
  What is on the Bench, in words: Boards, Components (with Remove) and the Wire
  count. Shown in the Properties panel alongside the 3D Bench. Labels are user
  data and are always rendered as text.

  Selection goes both ways: selecting a Component or Wire on the Bench
  highlights its row here (and scrolls it into view), and choosing a row
  selects it on the Bench. A selected row is marked by a bar and a
  "Selected" tag as well as its colour.
-->
<script lang="ts">
  import { tick, untrack } from 'svelte';
  import { deleteAskingAboutShields } from '../shields/shield-prompt.svelte';
  import { m } from '../../paraglide/messages.js';
  import type { CircuitState } from '../circuit-state.svelte';
  import { boardName, componentName } from '../labels';
  import {
    definitions,
    shieldTargets,
    wireColour,
    type Board,
    type ConnectionPointRef,
  } from '../../model';
  import { wireEndName } from '../bench/hover-label';
  import WireSwatch from './WireSwatch.svelte';
  import ToolIcon from '../ToolIcon.svelte';
  import { readStored, writeStored } from '../storage';
  import {
    BENCH_SECTIONS,
    BENCH_SECTIONS_KEY,
    isSectionOpen,
    parseSections,
    setSection,
    type SectionState,
  } from '../drawer/drawer-sections';

  interface Props {
    editor: CircuitState;
    /** Selects a Component (keyboard route to its Settings and its Explain card). */
    onselect?: (componentId: string) => void;
    selected?: string | null;
    /** Every selected Component, when the Bench has several selected. */
    selectedIds?: readonly string[];
    /** Selects a Wire on the Bench. */
    onselectwire?: (wireId: string) => void;
    selectedWire?: string | null;
  }

  let {
    editor,
    onselect,
    selected = null,
    selectedIds = [],
    onselectwire,
    selectedWire = null,
  }: Props = $props();

  /** Boards, Components and Wires fold away like the Parts drawer's groups (remembered). */
  let sections = $state.raw<SectionState>(parseSections(readStored(BENCH_SECTIONS_KEY)));
  const open = (id: string) => isSectionOpen(sections, id, BENCH_SECTIONS);
  function onToggle(id: string, event: Event) {
    const now = (event.currentTarget as HTMLDetailsElement).open;
    if (now === open(id)) return;
    sections = setSection(sections, id, now);
    writeStored(BENCH_SECTIONS_KEY, JSON.stringify(sections));
  }

  const isSelected = (id: string) => selected === id || selectedIds.includes(id);

  let root = $state<HTMLElement | null>(null);

  // Selected on the Bench: bring its row into view in the panel.
  $effect(() => {
    const id = selected ?? selectedIds[0] ?? null;
    const wire = selectedWire;
    if (!root || (id === null && wire === null)) return;
    // Something chosen on the Bench opens its category, so its row can be shown.
    const section = id !== null ? 'components' : 'wires';
    // Untracked: closing it again while the selection stays must not reopen it.
    untrack(() => {
      if (open(section)) return;
      sections = setSection(sections, section, true);
      writeStored(BENCH_SECTIONS_KEY, JSON.stringify(sections));
    });
    const list = root;
    // After the category has opened, so the row can be scrolled to.
    void tick().then(() => {
      const row = list.querySelector<HTMLElement>(
        id !== null
          ? `li[data-component-id="${CSS.escape(id)}"]`
          : `li[data-wire-id="${CSS.escape(wire!)}"]`,
      );
      row?.scrollIntoView?.({ block: 'nearest' });
    });
  });

  const endName = (ref: ConnectionPointRef) => wireEndName(editor.circuit, ref);

  /** The board a Shield sits on, by name (#267). */
  const hostName = (board: Board) => {
    const host = editor.circuit.components.find((c) => c.id === board.stackedOn);
    return host ? (host.label ?? componentName(host.definitionId)) : '';
  };
  /** The board a Shield lying on the Bench would stack back onto. */
  const stackTarget = (board: Board) =>
    shieldTargets(editor.circuit, definitions, board.kind)[0] ?? null;
</script>

<section class="summary" aria-labelledby="summary-heading" bind:this={root}>
  <h2 id="summary-heading">{m.bench_label()}</h2>
  <p class="hint">{m.bench_drop_hint()}</p>

  <details open={open('boards')} ontoggle={(e) => onToggle('boards', e)}>
    {@render heading('boards', m.bench_boards_heading(), editor.circuit.boards.length)}
    <ul data-testid="boards">
      {#each editor.circuit.boards as board (board.id)}
        {@const name = boardName(board.kind)}
        {@const shield = definitions.board(board.kind)?.shield !== undefined}
        <li data-board-id={board.id}>
          <span class="name">
            {name}
            {#if board.stackedOn !== undefined}
              <span class="label" data-testid="shield-on">
                {m['shield.on']({ board: hostName(board) })}
              </span>
            {/if}
          </span>
          {#if shield && board.stackedOn !== undefined}
            <button
              type="button"
              data-testid="shield-take-off"
              onclick={() => editor.apply({ type: 'stackShield', boardId: board.id, onto: null })}
            >
              {m['shield.takeOff']()}
            </button>
          {:else if shield}
            {@const target = stackTarget(board)}
            <button
              type="button"
              data-testid="shield-stack"
              disabled={target === null}
              onclick={() =>
                target && editor.apply({ type: 'stackShield', boardId: board.id, onto: target.id })}
            >
              {m['shield.stack']()}
            </button>
          {/if}
          <!-- Removes the Board with everything on it, in one step that Undo puts back. -->
          <button
            type="button"
            class="icon"
            aria-label={m.bench_remove_component({ name })}
            data-tooltip={m.bench_remove_component({ name })}
            data-testid="remove-board"
            onclick={() => editor.apply({ type: 'removeBoard', boardId: board.id })}
          >
            <ToolIcon name="delete" />
          </button>
        </li>
      {/each}
    </ul>
  </details>

  <details open={open('components')} ontoggle={(e) => onToggle('components', e)}>
    {@render heading('components', m.bench_components_heading(), editor.circuit.components.length)}
    {#if editor.circuit.components.length === 0}
      <p>{m.bench_components_empty()}</p>
    {:else}
      <ul data-testid="components">
        {#each editor.circuit.components as component (component.id)}
          {@const name = component.label ?? componentName(component.definitionId)}
          {@const chosen = isSelected(component.id)}
          <li
            data-component-id={component.id}
            class:selected={chosen}
            aria-current={chosen ? 'true' : undefined}
          >
            {#if onselect}
              <button
                type="button"
                class="name pick"
                tabindex="-1"
                data-testid="component-row"
                onclick={() => onselect(component.id)}
              >
                {componentName(component.definitionId)}
                {#if component.label !== undefined}
                  <span class="label" data-testid="component-label">{component.label}</span>
                {/if}
                {#if chosen}
                  <span class="tag">{m['summary.selected']()}</span>
                {/if}
              </button>
            {:else}
              <span class="name">
                {componentName(component.definitionId)}
                {#if component.label !== undefined}
                  <span class="label" data-testid="component-label">{component.label}</span>
                {/if}
              </span>
            {/if}
            {#if onselect}
              <button
                type="button"
                class="icon"
                aria-pressed={selected === component.id}
                aria-label={m.summary_select({ name })}
                data-tooltip={m.summary_select({ name })}
                data-testid="select-component"
                onclick={() => onselect(component.id)}
              >
                <ToolIcon name="select" />
              </button>
            {/if}
            <!-- Icon-only; the name comes from aria-label and shows as a tooltip. -->
            <button
              type="button"
              class="icon"
              aria-label={m.bench_remove_component({ name })}
              data-tooltip={m.bench_remove_component({ name })}
              data-testid="remove-component"
              onclick={() =>
                deleteAskingAboutShields(editor.circuit, [component.id], (shields) =>
                  editor.apply({
                    type: 'removeComponent',
                    componentId: component.id,
                    ...(shields && { shields }),
                  }),
                )}
            >
              <ToolIcon name="delete" />
            </button>
          </li>
        {/each}
      </ul>
    {/if}
  </details>

  <details open={open('wires')} ontoggle={(e) => onToggle('wires', e)}>
    {@render heading('wires', m.bench_wires_heading(), editor.circuit.wires.length)}
    <p data-testid="wire-count">{m.bench_wires_count({ count: editor.circuit.wires.length })}</p>
    {#if editor.circuit.wires.length > 0}
      <ul class="wires" data-testid="wires">
        {#each editor.circuit.wires as wire, index (wire.id)}
          {@const colour = wireColour(wire.colour)}
          {@const chosen = selectedWire === wire.id}
          <li
            data-wire-id={wire.id}
            class:selected={chosen}
            aria-current={chosen ? 'true' : undefined}
          >
            {#if colour}
              <WireSwatch hex={colour.hex} pattern={colour.pattern} />
            {/if}
            {#if onselectwire}
              <button
                type="button"
                class="name pick"
                aria-pressed={chosen}
                data-testid="select-wire"
                onclick={() => onselectwire(wire.id)}
              >
                {m.bench_wire_item({
                  n: index + 1,
                  from: endName(wire.from),
                  to: endName(wire.to),
                })}
                {#if chosen}
                  <span class="tag">{m['summary.selected']()}</span>
                {/if}
              </button>
            {:else}
              <span class="name">
                {m.bench_wire_item({
                  n: index + 1,
                  from: endName(wire.from),
                  to: endName(wire.to),
                })}
              </span>
            {/if}
            <button
              type="button"
              class="icon"
              aria-label={m.bench_remove_wire({ n: index + 1 })}
              data-tooltip={m.bench_remove_wire({ n: index + 1 })}
              data-testid="remove-wire"
              onclick={() => editor.apply({ type: 'removeWire', wireId: wire.id })}
            >
              <ToolIcon name="delete" />
            </button>
          </li>
        {/each}
      </ul>
    {/if}
  </details>
</section>

{#snippet heading(id: string, label: string, count: number)}
  <summary data-testid="bench-category" data-category={id}>
    <span class="chevron" aria-hidden="true">▸</span>
    <h3>{label}</h3>
    <span class="count">{m['drawer.categoryCount']({ count })}</span>
  </summary>
{/snippet}

<style>
  .summary {
    font-size: var(--font-size-sm);
  }

  h2 {
    margin: 0 0 var(--space-1);
    font-size: var(--font-size-lg);
  }

  details {
    margin-top: var(--space-2);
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
    color: var(--color-text-muted);
  }

  details > ul,
  details > p {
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

  .hint {
    margin: 0;
    color: var(--color-text-muted);
  }

  ul {
    margin: 0;
    padding-left: var(--space-4);
  }

  li {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    align-items: center;
    margin-bottom: var(--space-1);
  }

  .wires {
    margin-top: var(--space-1);
  }

  li.selected {
    background: var(--color-surface-2);
    box-shadow: inset 3px 0 0 var(--color-accent);
    border-radius: var(--radius-sm);
  }

  .pick {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-1);
    min-height: var(--size-target);
    padding: 0 var(--space-1);
    border: none;
    background: none;
    box-shadow: none;
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: pointer;
  }

  .pick:hover {
    text-decoration: underline;
  }

  li.selected .pick {
    font-weight: 600;
  }

  .tag {
    padding: 0 var(--space-1);
    border: 1px solid var(--color-accent);
    border-radius: var(--radius-sm);
    font-size: var(--font-size-xs, 0.75rem);
    font-weight: 600;
  }

  .name {
    flex: 1;
    min-width: 0;
  }

  .wires .name {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .icon {
    min-width: var(--size-target);
    padding-inline: var(--space-2);
  }

  .label {
    font-style: italic;
    overflow-wrap: anywhere;
  }

  p {
    margin: 0;
  }
</style>
