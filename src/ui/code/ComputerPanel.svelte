<!--
  The pretend computer (#279): a native-USB board (the Pro Micro-, Due- and
  Digispark-style boards) plugs in as a USB keyboard and mouse. What its
  Program types appears in a read-only text box, one per board, and the
  pointer's position and clicks are listed beside it. Like the Serial monitor
  it belongs to the Run: a new Run and Reset clear it. The text box is a
  polite live region, so a screen reader hears what the board types.
-->
<script lang="ts">
  import type { Component } from '../../model/circuit';
  import { m } from '../../paraglide/messages.js';
  import { componentName } from '../labels';
  import type { RunOutput } from '../simulation/run-output.svelte';

  interface Props {
    output: RunOutput;
    /** The Circuit's native-USB boards. */
    boards: readonly Component[];
  }

  let { output, boards }: Props = $props();

  const nameOf = (c: Component) => c.label ?? componentName(c.definitionId);
</script>

<section class="computer" aria-labelledby="computer-heading" data-testid="computer-panel">
  <div class="head">
    <h2 id="computer-heading">{m['computer.heading']()}</h2>
    <button
      type="button"
      onclick={() => (output.computerOpen = false)}
      aria-label={m['computer.close']()}
      data-tooltip={m['computer.close']()}
    >
      <span aria-hidden="true">×</span>
    </button>
  </div>
  <p class="muted">{m['computer.explain']()}</p>
  {#each boards as board (board.id)}
    {@const pointer = output.pointers.get(board.id)}
    <div class="board">
      <label for="computer-text-{board.id}">
        {m['computer.textBox']({ board: nameOf(board) })}
      </label>
      <textarea
        id="computer-text-{board.id}"
        readonly
        rows="4"
        aria-live="polite"
        placeholder={m['computer.empty']()}
        data-testid="computer-text">{output.typed.get(board.id) ?? ''}</textarea
      >
      <p class="pointer" data-testid="computer-pointer">
        {pointer
          ? m['computer.pointer']({
              x: String(pointer.x),
              y: String(pointer.y),
              clicks: String(pointer.clicks),
            })
          : m['computer.pointerStill']()}
      </p>
    </div>
  {/each}
</section>

<style>
  .computer {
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

  .board {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
  }

  label {
    font-size: var(--font-size-sm);
    font-weight: 600;
  }

  textarea {
    width: 100%;
    padding: var(--space-2);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    background: var(--color-surface-2);
    font-family: var(--font-mono);
    font-size: var(--font-size-sm);
    resize: vertical;
  }

  .pointer,
  .muted {
    margin: 0;
    font-size: var(--font-size-sm);
    color: var(--color-text-muted);
  }
</style>
