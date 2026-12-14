<!--
  Drag handle on the Bench-side edge of the Parts drawer or Properties panel.
  Drag with the mouse (or a finger) to widen or narrow it; it never gets
  narrower than its default width. A focusable separator, so the arrow keys,
  Home and End resize it too (WCAG 2.5.7: dragging is never the only way).
-->
<script lang="ts">
  import { m } from '../../paraglide/messages.js';
  import { MAX_SHARE, MIN_WIDTH_REM, sidePanels, type SidePanel } from './side-panels.svelte';

  interface Props {
    side: SidePanel;
    /** The id of the region it resizes. */
    controls: string;
  }

  let { side, controls }: Props = $props();

  /** Keyboard step, in rem. */
  const STEP = 1;

  const remPx = () => parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const maxRem = () => (window.innerWidth * MAX_SHARE) / remPx();

  let drag = $state<{ startX: number; startWidth: number } | null>(null);
  const label = $derived(side === 'drawer' ? m['drawer.resize']() : m['panel.resize']());
  const width = $derived(sidePanels.width(side));

  // While dragging, the whole page keeps the resize cursor and text isn't selected.
  $effect(() => {
    if (!drag) return;
    document.body.classList.add('side-resizing');
    return () => document.body.classList.remove('side-resizing');
  });

  function pointerDown(event: PointerEvent) {
    if (event.button !== 0) return;
    event.preventDefault();
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    drag = { startX: event.clientX, startWidth: sidePanels.width(side) };
  }

  function pointerMove(event: PointerEvent) {
    if (!drag) return;
    // The drawer is on the left, so dragging right widens it; the panel is on the right.
    const dx = (event.clientX - drag.startX) * (side === 'drawer' ? 1 : -1);
    sidePanels.setWidth(side, drag.startWidth + dx / remPx(), maxRem());
  }

  function pointerUp(event: PointerEvent) {
    if (!drag) return;
    drag = null;
    const target = event.currentTarget as HTMLElement;
    if (target.hasPointerCapture(event.pointerId)) target.releasePointerCapture(event.pointerId);
  }

  function keydown(event: KeyboardEvent) {
    const grow = side === 'drawer' ? 'ArrowRight' : 'ArrowLeft';
    const shrink = side === 'drawer' ? 'ArrowLeft' : 'ArrowRight';
    let next: number;
    if (event.key === grow) next = width + STEP;
    else if (event.key === shrink) next = width - STEP;
    else if (event.key === 'Home') next = MIN_WIDTH_REM[side];
    else if (event.key === 'End') next = maxRem();
    else return;
    event.preventDefault();
    sidePanels.setWidth(side, next, maxRem());
  }
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
<div
  class="handle {side}"
  class:dragging={drag !== null}
  role="separator"
  tabindex="0"
  aria-orientation="vertical"
  aria-controls={controls}
  aria-label={label}
  title={label}
  aria-valuemin={MIN_WIDTH_REM[side]}
  aria-valuenow={Math.round(width)}
  data-testid="resize-{side}"
  onpointerdown={pointerDown}
  onpointermove={pointerMove}
  onpointerup={pointerUp}
  onpointercancel={pointerUp}
  onkeydown={keydown}
></div>

<style>
  /* Sits between a side menu and the Bench, overlapping both edges but taking no room. */
  .handle {
    position: relative;
    z-index: 6;
    flex: none;
    width: 0.6rem;
    margin-inline: -0.3rem;
    cursor: col-resize;
    touch-action: none;
  }

  /* A thin line shows where to grab, on hover, while dragging and on focus. */
  .handle::after {
    content: '';
    position: absolute;
    top: 0;
    bottom: 0;
    left: calc(50% - 2px);
    width: 4px;
    background: transparent;
    transition: background-color 120ms ease;
  }

  .handle:hover::after,
  .handle.dragging::after {
    background: var(--color-accent);
  }

  .handle:focus-visible {
    outline: none;
  }

  .handle:focus-visible::after {
    background: var(--color-focus);
  }

  :global(body.side-resizing) {
    cursor: col-resize;
    user-select: none;
  }

  :global(html[data-motion='reduced']) .handle::after {
    transition: none;
  }
</style>
