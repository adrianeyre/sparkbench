<!--
  The compare/library table (#79): every Component's key specs, searchable by
  name and sortable by any column. Choosing a row (or its button) places that
  Component on the Bench.
-->
<script lang="ts">
  import { m } from '../../paraglide/messages.js';
  import { formatSi } from '../simulation/format';
  import { unitSymbol } from '../settings/setting-text';
  import {
    GROUP_NAMES,
    filterRows,
    sortRows,
    type CompareRow,
    type SortColumn,
    type SortDirection,
  } from './datasheets';

  interface Props {
    rows: readonly CompareRow[];
    onplace: (definitionId: string) => void;
  }
  let { rows, onplace }: Props = $props();

  const COLUMNS: { id: SortColumn; label: () => string; numeric: boolean }[] = [
    { id: 'name', label: m['library.compare.name'], numeric: false },
    { id: 'group', label: m['library.compare.group'], numeric: false },
    { id: 'pins', label: m['library.compare.pins'], numeric: true },
    { id: 'maxCurrent', label: m['library.compare.maxCurrent'], numeric: true },
    { id: 'maxVoltage', label: m['library.compare.maxVoltage'], numeric: true },
    { id: 'maxPower', label: m['library.compare.maxPower'], numeric: true },
  ];

  const UNITS: Partial<Record<SortColumn, string>> = {
    maxCurrent: 'A',
    maxVoltage: 'V',
    maxPower: 'W',
  };

  let query = $state('');
  let column = $state<SortColumn>('name');
  let direction = $state<SortDirection>('ascending');
  let body = $state<HTMLTableSectionElement | null>(null);

  const shown = $derived(sortRows(filterRows(rows, query), column, direction));

  function sortBy(id: SortColumn) {
    if (column === id) direction = direction === 'ascending' ? 'descending' : 'ascending';
    else {
      column = id;
      direction = 'ascending';
    }
  }

  function cell(row: CompareRow, id: SortColumn): string | null {
    if (id === 'pins') return String(row.specs.pins);
    const unit = UNITS[id];
    const value = unit ? row.specs[id as 'maxCurrent' | 'maxVoltage' | 'maxPower'] : null;
    return value === null || !unit ? null : formatSi(value, unitSymbol(unit), 3);
  }

  /** Up and down arrows move between the rows' buttons, Home and End to the first and last. */
  function onKeydown(event: KeyboardEvent) {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    const buttons = [...(body?.querySelectorAll<HTMLButtonElement>('button.place') ?? [])];
    const index = buttons.indexOf(event.target as HTMLButtonElement);
    if (index < 0) return;
    event.preventDefault();
    const next =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? buttons.length - 1
          : Math.max(0, Math.min(buttons.length - 1, index + (event.key === 'ArrowDown' ? 1 : -1)));
    buttons[next]?.focus();
  }

  const uid = $props.id();
</script>

<section class="compare" aria-labelledby="{uid}-heading">
  <h2 id="{uid}-heading">{m['library.compare.heading']()}</h2>
  <div class="search">
    <label for="{uid}-search">{m['library.compare.search']()}</label>
    <input id="{uid}-search" type="search" bind:value={query} autocomplete="off" />
  </div>
  <p class="count" role="status" data-testid="compare-count">
    {m['library.compare.shown']({ shown: shown.length, total: rows.length })}
  </p>
  <p class="hint" id="{uid}-hint">{m['library.compare.hint']()}</p>
  <div class="scroll">
    <table data-testid="compare-table" aria-describedby="{uid}-hint">
      <caption>{m['library.compare.caption']()}</caption>
      <thead>
        <tr>
          {#each COLUMNS as col (col.id)}
            <th
              scope="col"
              class:numeric={col.numeric}
              aria-sort={column === col.id ? direction : undefined}
            >
              <button
                type="button"
                class="sort"
                data-column={col.id}
                onclick={() => sortBy(col.id)}
              >
                {col.label()}
                <span class="arrow" aria-hidden="true">
                  {column === col.id ? (direction === 'ascending' ? '▲' : '▼') : '↕'}
                </span>
              </button>
            </th>
          {/each}
          <th scope="col"><span class="visually-hidden">{m['library.compare.action']()}</span></th>
        </tr>
      </thead>
      <tbody bind:this={body}>
        {#each shown as row (row.id)}
          <!-- The row is a large pointer target; its button is the keyboard and screen reader way in. -->
          <tr
            data-definition={row.id}
            onclick={(e) => {
              if (!(e.target as HTMLElement).closest('button')) onplace(row.id);
            }}
          >
            <th scope="row">{row.name}</th>
            <td>{GROUP_NAMES[row.group]()}</td>
            {#each COLUMNS.slice(2) as col (col.id)}
              {@const value = cell(row, col.id)}
              <td class="numeric">
                {#if value === null}
                  <span aria-hidden="true">—</span>
                  <span class="visually-hidden">{m['library.compare.notRated']()}</span>
                {:else}
                  {value}
                {/if}
              </td>
            {/each}
            <td>
              <button
                type="button"
                class="place"
                onclick={() => onplace(row.id)}
                onkeydown={onKeydown}
              >
                {m['library.place']()}
              </button>
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
  {#if shown.length === 0}
    <p class="empty">{m['library.compare.empty']({ query })}</p>
  {/if}
</section>

<style>
  h2 {
    margin: 0 0 var(--space-2);
    font-size: var(--font-size-lg);
  }

  .search {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2);
  }

  input {
    min-width: 0;
    flex: 1 1 12rem;
    max-width: 24rem;
  }

  .count,
  .hint {
    margin: var(--space-2) 0 0;
    font-size: var(--font-size-sm);
    color: var(--color-text-muted);
  }

  .scroll {
    max-width: 100%;
    overflow-x: auto;
    margin-top: var(--space-2);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
  }

  table {
    width: 100%;
    border-collapse: collapse;
    font-size: var(--font-size-sm);
  }

  caption {
    padding: var(--space-2);
    text-align: left;
    color: var(--color-text-muted);
  }

  th,
  td {
    padding: var(--space-1) var(--space-2);
    border-top: 1px solid var(--color-border);
    text-align: left;
    white-space: nowrap;
  }

  thead th {
    padding: 0;
    background: var(--color-surface-2);
  }

  .numeric {
    text-align: right;
  }

  tbody tr {
    cursor: pointer;
  }

  tbody tr:hover {
    background: var(--color-surface-2);
  }

  .sort {
    display: inline-flex;
    align-items: center;
    gap: var(--space-1);
    width: 100%;
    padding: var(--space-1) var(--space-2);
    border: 0;
    border-radius: 0;
    background: none;
    box-shadow: none;
    font-weight: 600;
    text-align: inherit;
  }

  .numeric .sort {
    justify-content: flex-end;
  }

  .arrow {
    font-size: 0.75em;
    color: var(--color-text-muted);
  }

  .empty {
    margin: var(--space-2) 0 0;
  }
</style>
