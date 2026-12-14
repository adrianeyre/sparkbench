<!--
  The board comparison (#181): what each Microcontroller board has, side by
  side, sortable by any column. Every value comes from the board's profile
  (ADR-0027). Choosing a row opens that board's datasheet. No prices.
-->
<script lang="ts">
  import { m } from '../../paraglide/messages.js';
  import { formatSi } from '../simulation/format';
  import { unitSymbol } from '../settings/setting-text';
  import { BOARD_COLUMNS, sortBoards, type BoardColumn, type BoardRow } from './board-compare';

  interface Props {
    rows: readonly BoardRow[];
    onopen: (definitionId: string) => void;
  }
  let { rows, onopen }: Props = $props();

  const LABELS: Record<BoardColumn, () => string> = {
    name: m['library.compare.name'],
    chip: m['library.boards.chip'],
    clock: m['library.boards.clock'],
    logicVoltage: m['library.boards.logicVoltage'],
    flash: m['library.boards.flash'],
    ram: m['library.boards.ram'],
    digital: m['library.boards.digital'],
    analog: m['library.boards.analog'],
    pwm: m['library.boards.pwm'],
    adcBits: m['library.boards.adcBits'],
    uarts: m['library.boards.uarts'],
    i2c: m['library.boards.i2c'],
    spi: m['library.boards.spi'],
    wireless: m['library.boards.wireless'],
    languages: m['library.boards.languages'],
  };
  const TEXT_COLUMNS: ReadonlySet<BoardColumn> = new Set(['name', 'chip', 'wireless', 'languages']);
  const LANGUAGE_NAMES = { c: m['language.c'], python: m['language.python'] };

  let column = $state<BoardColumn>('name');
  let direction = $state<'ascending' | 'descending'>('ascending');
  let body = $state<HTMLTableSectionElement | null>(null);

  const shown = $derived(sortBoards(rows, column, direction));

  function sortBy(id: BoardColumn) {
    if (column === id) direction = direction === 'ascending' ? 'descending' : 'ascending';
    else {
      column = id;
      direction = 'ascending';
    }
  }

  function cell(row: BoardRow, id: BoardColumn): string {
    const f = row.facts;
    switch (id) {
      case 'name':
        return row.name;
      case 'chip':
        return f.chip;
      case 'clock':
        return m['library.datasheet.clockValue']({ mhz: f.clockMHz });
      case 'logicVoltage':
        return formatSi(f.logicVoltage, unitSymbol('V'), 3).trim();
      case 'flash':
        return m['library.boards.kb']({ value: f.flashKB });
      case 'ram':
        return m['library.boards.kb']({ value: f.ramKB });
      case 'digital':
        return String(f.digitalPins);
      case 'analog':
        return String(f.analogPins);
      case 'pwm':
        return String(f.pwmPins);
      case 'adcBits':
        return f.adcBits === 0
          ? m['library.boards.none']()
          : m['library.boards.bits']({ bits: f.adcBits });
      case 'uarts':
        return String(f.uarts);
      case 'i2c':
        return f.i2c ? m['library.boards.yes']() : m['library.boards.no']();
      case 'spi':
        return String(f.spi.length);
      case 'wireless':
        return f.wifi && f.bluetooth
          ? m['library.boards.wifiBluetooth']()
          : f.wifi
            ? m['library.boards.wifi']()
            : f.bluetooth
              ? m['library.boards.bluetooth']()
              : m['library.boards.none']();
      case 'languages':
        return f.languages.map((l) => LANGUAGE_NAMES[l]()).join(', ');
    }
  }

  /** Up and down arrows move between the rows' buttons, Home and End to the first and last. */
  function onKeydown(event: KeyboardEvent) {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    const buttons = [...(body?.querySelectorAll<HTMLButtonElement>('button.open') ?? [])];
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

<section class="boards" aria-labelledby="{uid}-heading">
  <h2 id="{uid}-heading">{m['library.boards.heading']()}</h2>
  <p class="hint" id="{uid}-hint">{m['library.boards.hint']()}</p>
  <div class="scroll">
    <table data-testid="board-compare" aria-describedby="{uid}-hint">
      <caption>{m['library.boards.caption']()}</caption>
      <thead>
        <tr>
          {#each BOARD_COLUMNS as col (col)}
            <th
              scope="col"
              class:numeric={!TEXT_COLUMNS.has(col)}
              aria-sort={column === col ? direction : undefined}
            >
              <button type="button" class="sort" data-column={col} onclick={() => sortBy(col)}>
                {LABELS[col]()}
                <span class="arrow" aria-hidden="true">
                  {column === col ? (direction === 'ascending' ? '▲' : '▼') : '↕'}
                </span>
              </button>
            </th>
          {/each}
          <th scope="col"><span class="visually-hidden">{m['library.boards.open']()}</span></th>
        </tr>
      </thead>
      <tbody bind:this={body}>
        {#each shown as row (row.id)}
          <!-- The row is a large pointer target; its button is the keyboard and screen reader way in. -->
          <tr
            data-definition={row.id}
            data-logic-voltage={row.facts.logicVoltage}
            onclick={(e) => {
              if (!(e.target as HTMLElement).closest('button')) onopen(row.id);
            }}
          >
            <th scope="row">{row.name}</th>
            {#each BOARD_COLUMNS.slice(1) as col (col)}
              <td class:numeric={!TEXT_COLUMNS.has(col)} data-column={col}>{cell(row, col)}</td>
            {/each}
            <td>
              <button
                type="button"
                class="open"
                onclick={() => onopen(row.id)}
                onkeydown={onKeydown}
              >
                {m['library.boards.open']()}
              </button>
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
</section>

<style>
  .boards {
    margin-top: var(--space-7);
  }

  h2 {
    margin: 0 0 var(--space-2);
    font-size: var(--font-size-lg);
  }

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
</style>
