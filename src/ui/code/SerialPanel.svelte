<!--
  The Serial monitor (#101): `Serial.print` output from the current Run, each
  line stamped with the simulated time it was printed. It is a live log region
  (role="log", polite), so screen readers announce new lines without
  interrupting. It follows new lines (auto-scroll) until you scroll up, which
  pauses it; "Jump to latest" resumes. Clear empties it, and Reset or a new Run
  clears it too: the output belongs to the Run.

  Below the log, a line of text can be sent to a board's `Serial` port during
  a Run (#171), with a newline by default, as the Arduino Serial Monitor does.
  The Serial plotter button shows the Serial plotter (#250) below, for the
  Board chosen to send to.
  On a Python board whose Program has ended, the line runs as Python instead:
  the REPL (ADR-0083), which the board itself echoes and prompts for.
-->
<script lang="ts">
  import type { Component } from '../../model/circuit';
  import { definitions, programLanguageOf, isUsbSerialModule } from '../../model';
  import { m } from '../../paraglide/messages.js';
  import LoadingIndicator from '../loading/LoadingIndicator.svelte';
  import { componentName } from '../labels';
  import { runtimeErrorText } from './diagnostic-text';
  import type { SerialMonitor } from './serial.svelte';

  interface Props {
    serial: SerialMonitor;
    /** The Circuit's Components, to name the Board when there is more than one. */
    components: readonly Component[];
    /** Sends typed text to a board during a Run; false when there is no Run. */
    onsend?: (componentId: string, text: string) => boolean;
  }

  let { serial, components, onsend }: Props = $props();
  let input = $state('');
  let newline = $state(true);
  let target = $state<string | null>(null);
  let notice = $state('');

  let log: HTMLDivElement | undefined = $state();
  /** False once the user scrolls away from the bottom. */
  let following = $state(true);

  /**
   * The boards, and the USB-serial modules (#278) and adapters (#279) that
   * give the Bench's computer a Serial monitor on a board's UART. A module
   * comes first, so typed text goes out through it, as it would from a real
   * computer. A board with no USB (the Pro Mini-style board, #279) is reached
   * only through one, so it is not a place to send to itself.
   */
  const boards = $derived([
    ...components.filter((c) => isUsbSerialModule(definitions.component(c.definitionId))),
    ...components.filter((c) => {
      const definition = definitions.component(c.definitionId);
      return definition?.program !== undefined && definition.board?.noUsb !== true;
    }),
  ]);
  const sendTo = $derived(boards.find((b) => b.id === target)?.id ?? boards[0]?.id ?? null);
  /** A board with a Python Program: its Serial monitor is a REPL once the Program ends. */
  const python = $derived(
    boards.some((b) => {
      const definition = definitions.component(b.definitionId);
      return definition?.program !== undefined && programLanguageOf(b, definition) === 'python';
    }),
  );

  function send(event: SubmitEvent) {
    event.preventDefault();
    if (!onsend || sendTo === null) return;
    const text = newline ? `${input}\n` : input;
    if (text === '') return;
    if (onsend(sendTo, text)) {
      input = '';
      notice = '';
    } else {
      notice = m['serial.send.noRun']();
    }
  }
  const nameOf = (id: string) => {
    const component = components.find((c) => c.id === id);
    return component ? (component.label ?? componentName(component.definitionId)) : id;
  };
  const errors = $derived([...serial.errors.values()]);

  function onScroll() {
    if (!log) return;
    following = log.scrollHeight - log.scrollTop - log.clientHeight < 8;
  }

  function jumpToLatest() {
    following = true;
    if (log) log.scrollTop = log.scrollHeight;
  }

  $effect(() => {
    void serial.lines;
    if (following && log) log.scrollTop = log.scrollHeight;
  });

  const time = (seconds: number) => m['serial.time']({ seconds: seconds.toFixed(3) });
</script>

<section class="serial" aria-labelledby="serial-heading" data-testid="serial-panel">
  <div class="head">
    <h2 id="serial-heading">{m['serial.heading']()}</h2>
    <button type="button" onclick={() => serial.clear()} data-testid="serial-clear">
      {m['serial.clear']()}
    </button>
    <button
      type="button"
      aria-pressed={serial.plotterOpen}
      onclick={() => (serial.plotterOpen = !serial.plotterOpen)}
      data-testid="serial-plotter-toggle"
    >
      {m['serial.plotter.toggle']()}
    </button>
    <button
      type="button"
      onclick={() => (serial.open = false)}
      aria-label={m['serial.close']()}
      data-tooltip={m['serial.close']()}
    >
      <span aria-hidden="true">×</span>
    </button>
  </div>
  <!-- A scrollable log must be reachable by keyboard, so it takes focus. -->
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <div
    class="log"
    role="log"
    aria-live="polite"
    aria-labelledby="serial-heading"
    tabindex="0"
    bind:this={log}
    onscroll={onScroll}
    data-testid="serial-log"
  >
    {#each serial.lines as line (line.id)}
      <div class="line" data-testid="serial-line">
        <span class="time">{time(line.time)}</span>
        {#if boards.length > 1}
          <span class="board">{nameOf(line.component)}:</span>
        {/if}
        <span class="text">{line.text}</span>
      </div>
    {/each}
  </div>
  {#if serial.lines.length === 0}
    <p class="muted">{m['serial.empty']()}</p>
  {/if}
  {#if !following}
    <p class="paused" role="status">
      {m['serial.paused']()}
      <button type="button" onclick={jumpToLatest} data-testid="serial-latest">
        {m['serial.latest']()}
      </button>
    </p>
  {/if}
  {#if serial.truncated}
    <p class="muted">{m['serial.truncated']()}</p>
  {/if}
  {#if onsend}
    <form class="send" onsubmit={send} data-testid="serial-send">
      {#if boards.length > 1}
        <label class="field">
          <span>{m['serial.send.board']()}</span>
          <select bind:value={target} data-testid="serial-send-board">
            {#each boards as board (board.id)}
              <option value={board.id}>{nameOf(board.id)}</option>
            {/each}
          </select>
        </label>
      {/if}
      <label class="field grow">
        <span>{m['serial.send.label']()}</span>
        <input
          type="text"
          bind:value={input}
          autocomplete="off"
          spellcheck="false"
          data-testid="serial-input"
        />
      </label>
      <label class="check">
        <input type="checkbox" bind:checked={newline} />
        {m['serial.send.newline']()}
      </label>
      <button type="submit" data-testid="serial-send-button">{m['serial.send.button']()}</button>
    </form>
    {#if python}
      <p class="muted" data-testid="serial-repl-hint">{m['serial.repl.hint']()}</p>
    {/if}
    {#if notice}
      <p class="muted" role="status">{notice}</p>
    {/if}
  {/if}
  {#each errors as error (error.component)}
    <p class="error" data-testid="serial-error">
      <span aria-hidden="true">■</span>
      {#if boards.length > 1}{nameOf(error.component)}:{/if}
      {runtimeErrorText(error)}
    </p>
  {/each}
  {#if serial.plotterOpen}
    <!-- The Serial plotter (#250) loads the first time it is shown. -->
    {#await import('./SerialPlotter.svelte')}
      <LoadingIndicator
        title={m['loading.named']({ name: m['serial.plotter.heading']() })}
        compact
      />
    {:then { default: SerialPlotter }}
      <SerialPlotter
        {serial}
        board={sendTo}
        boardName={boards.length > 1 && sendTo !== null ? nameOf(sendTo) : null}
      />
    {:catch}
      <p role="alert">{m['learning.loadFailed']()}</p>
    {/await}
  {/if}
</section>

<style>
  .serial {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  .head {
    display: flex;
    align-items: center;
    gap: var(--space-2);
  }

  h2 {
    flex: 1;
    margin: 0;
    font-size: var(--font-size-lg);
  }

  button {
    min-width: var(--size-target);
    font-size: var(--font-size-sm);
  }

  .log {
    height: 12rem;
    overflow-y: auto;
    padding: var(--space-2);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    background: var(--color-surface-2);
    font-family: var(--font-mono);
    font-size: var(--font-size-sm);
    line-height: 1.4;
  }

  .line {
    display: flex;
    gap: var(--space-2);
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }

  .time {
    flex: none;
    color: var(--color-text-muted);
  }

  .board {
    flex: none;
    font-weight: 600;
  }

  .muted,
  .paused,
  .error {
    margin: 0;
    font-size: var(--font-size-sm);
  }

  .muted {
    color: var(--color-text-muted);
  }

  .paused {
    display: flex;
    align-items: center;
    gap: var(--space-2);
  }

  .error span {
    color: var(--color-danger);
  }

  .send {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: var(--space-2);
  }

  .field {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    font-size: var(--font-size-sm);
  }

  .grow {
    flex: 1 1 10rem;
  }

  .field input,
  .field select {
    min-height: var(--size-target);
    font-family: var(--font-mono);
  }

  .check {
    display: flex;
    align-items: center;
    gap: var(--space-1);
    min-height: var(--size-target);
    font-size: var(--font-size-sm);
  }
</style>
