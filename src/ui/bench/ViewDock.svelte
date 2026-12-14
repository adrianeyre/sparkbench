<!--
  The view controls that float over the Bench on wide screens (Hide wires,
  See-through board and the camera). Drag the grip to move them anywhere over
  the Bench, click it to send them to the next corner, or use the arrow keys
  on it; the button beside the grip minimises them to just those two. Where
  they sit and whether they're minimised are remembered (ADR-0060).
-->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import { m } from '../../paraglide/messages.js';
  import { savedLayout } from '../saved-layout.svelte';
  import { clampDock, isDockOffset, nextCorner, type DockOffset } from './dock-position';

  interface Props {
    children: Snippet;
  }
  let { children }: Props = $props();

  /** --space-3 (0.75rem) in pixels: the gap kept from the Bench's edges. */
  const MARGIN = 12;
  /** A press that moves less than this is a click (next corner), not a drag. */
  const CLICK_SLOP = 4;
  const POSITION = 'benchDock.position';
  const MINIMISED = 'benchDock.minimised';
  const isBool = (v: unknown): v is boolean => typeof v === 'boolean';
  const px = (n: number) => `${n}px`;

  let dock = $state<HTMLElement | null>(null);
  let offset = $state<DockOffset>(
    savedLayout.get<DockOffset>(POSITION, { right: MARGIN, bottom: MARGIN }, isDockOffset),
  );
  const minimised = $derived(savedLayout.get(MINIMISED, false, isBool));
  const title = $derived(m['bench.dock.title']());
  const toggleLabel = $derived(
    minimised ? m['tool.restore']({ title }) : m['tool.minimise']({ title }),
  );

  /** The Bench and the dock's sizes, or null when the dock isn't floating (a short Bench). */
  function sizes() {
    const bench = dock?.offsetParent as HTMLElement | null;
    if (!dock || !bench || getComputedStyle(dock).position !== 'absolute') return null;
    return {
      bench: { width: bench.clientWidth, height: bench.clientHeight },
      dock: { width: dock.offsetWidth, height: dock.offsetHeight },
    };
  }

  /** In the top half of the Bench, so its pop-ups open downwards instead of off the top. */
  let nearTop = $state(false);

  function place(next: DockOffset, save: boolean) {
    const s = sizes();
    offset = s ? clampDock(next, s.bench, s.dock, MARGIN) : next;
    nearTop = s !== null && offset.bottom + s.dock.height / 2 > s.bench.height / 2;
    if (save) savedLayout.set(POSITION, offset);
  }

  // Keep it on the Bench when the Bench or the dock changes size.
  $effect(() => {
    const target = dock;
    const bench = target?.offsetParent;
    if (!target || !bench) return;
    const observer = new ResizeObserver(() => place(offset, false));
    observer.observe(target);
    observer.observe(bench);
    return () => observer.disconnect();
  });

  let drag: { x: number; y: number; start: DockOffset; moved: boolean } | null = null;

  function onPointerDown(event: PointerEvent) {
    if (event.button !== 0) return;
    drag = { x: event.clientX, y: event.clientY, start: offset, moved: false };
    const grip = event.currentTarget as HTMLElement;
    grip.setPointerCapture(event.pointerId);
    // No text selection while dragging; that also stops the press focusing the grip, so focus it.
    event.preventDefault();
    grip.focus();
  }

  function onPointerMove(event: PointerEvent) {
    if (!drag) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < CLICK_SLOP) return;
    drag.moved = true;
    // Offsets are from the right and bottom, so moving right or down makes them smaller.
    place({ right: drag.start.right - dx, bottom: drag.start.bottom - dy }, false);
  }

  function onPointerUp() {
    if (!drag) return;
    const moved = drag.moved;
    drag = null;
    if (moved) {
      savedLayout.set(POSITION, offset);
      return;
    }
    const s = sizes();
    if (s) place(nextCorner(offset, s.bench, s.dock, MARGIN), true);
  }

  function onKeydown(event: KeyboardEvent) {
    const step = event.shiftKey ? 64 : 16;
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [step, 0],
      ArrowRight: [-step, 0],
      ArrowUp: [0, step],
      ArrowDown: [0, -step],
    };
    if (event.key === 'Home') {
      event.preventDefault();
      place({ right: MARGIN, bottom: MARGIN }, true);
      return;
    }
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    place({ right: offset.right + move[0], bottom: offset.bottom + move[1] }, true);
  }
</script>

<div
  class="camera-dock"
  class:minimised
  role="group"
  aria-label={title}
  bind:this={dock}
  style:--dock-right={px(offset.right)}
  style:--dock-bottom={px(offset.bottom)}
  data-edge={nearTop ? 'top' : 'bottom'}
  data-testid="bench-dock"
>
  <button
    type="button"
    class="grip"
    aria-label={m['bench.dock.move']()}
    aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown Home"
    data-tooltip={m['bench.dock.move']()}
    data-testid="bench-dock-move"
    onpointerdown={onPointerDown}
    onpointermove={onPointerMove}
    onpointerup={onPointerUp}
    onpointercancel={() => (drag = null)}
    onkeydown={onKeydown}
  >
    <svg class="icon-svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="9" cy="6" r="1" /><circle cx="15" cy="6" r="1" />
      <circle cx="9" cy="12" r="1" /><circle cx="15" cy="12" r="1" />
      <circle cx="9" cy="18" r="1" /><circle cx="15" cy="18" r="1" />
    </svg>
  </button>
  <button
    type="button"
    class="toggle"
    aria-expanded={!minimised}
    aria-label={toggleLabel}
    data-tooltip={toggleLabel}
    data-testid="bench-dock-minimise"
    onclick={() => savedLayout.set(MINIMISED, !minimised)}
  >
    <svg class="icon-svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <!-- A bar to minimise, a window to restore: clear wherever the dock has been moved. -->
      {#if minimised}
        <rect x="5" y="5" width="14" height="14" rx="2" />
      {:else}
        <path d="M6 12h12" />
      {/if}
    </svg>
  </button>
  {#if !minimised}
    {@render children()}
  {/if}
</div>

<style>
  .camera-dock {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: flex-end;
    gap: var(--space-1) var(--space-2);
    position: absolute;
    right: var(--dock-right, var(--space-3));
    bottom: var(--dock-bottom, var(--space-3));
    z-index: 4;
    max-width: calc(100% - 2 * var(--space-3));
    padding: var(--space-1);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    background: var(--color-surface);
    box-shadow: var(--shadow-md);
  }

  .grip {
    cursor: grab;
    touch-action: none;
    color: var(--color-text-muted);
  }

  .grip:active {
    cursor: grabbing;
  }

  .grip,
  .toggle {
    display: inline-grid;
    place-items: center;
    min-width: var(--size-target);
    padding-inline: var(--space-1);
  }

  /*
   * A short Bench (a Run check or a Mission open above it, a small laptop): a
   * floating dock would cover much of the board, so it becomes a row under the
   * 3D view instead, with nothing to drag. Its pop-ups still open upwards, over the Bench.
   */
  @container bench (max-height: 22rem) {
    .camera-dock {
      position: static;
      order: 1;
      flex: none;
      justify-content: flex-start;
      max-width: none;
      border-width: 1px 0 0;
      border-radius: 0;
      box-shadow: none;
    }

    .grip {
      display: none;
    }

    .camera-dock + :global(.bench) {
      position: relative;
      inset: auto;
      flex: 1;
      min-height: 0;
    }
  }

  .camera-dock > :global(.view) {
    padding-inline-end: var(--space-2);
    border-inline-end: 1px solid var(--color-border);
  }

  .camera-dock :global(button:not([aria-pressed='true'], [aria-expanded='true'])) {
    border-color: transparent;
    background: transparent;
    box-shadow: none;
  }

  /* Moved near the top of the Bench: the camera pop-ups open downwards, still inside it. */
  .camera-dock[data-edge='top'] :global(.moves),
  .camera-dock[data-edge='top'] :global(.tooltip) {
    top: calc(100% + var(--space-2));
    bottom: auto;
  }

  .camera-dock .toggle {
    border-color: transparent;
    background: transparent;
    box-shadow: none;
  }

  .camera-dock :global(button:hover:not(:disabled)) {
    background: var(--color-surface-2);
  }
</style>
