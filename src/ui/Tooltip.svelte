<!--
  The one shared tooltip for icon-only buttons (see `tooltip.ts`). Any control
  with `data-tooltip` gets it: after a short hover, at once on keyboard focus,
  and on a long press with a finger. Escape hides it (WCAG 1.4.13). It sits in
  the top layer (a manual popover), so it shows above an open dialog too.
-->
<script lang="ts">
  import { onMount, tick } from 'svelte';
  import {
    TOOLTIP_ATTRIBUTE,
    TOOLTIP_DELAY_MS,
    TOOLTIP_LONG_PRESS_MS,
    placeTooltip,
    tooltipTarget,
  } from './tooltip';

  const ID = 'app-tooltip';
  /** How long a tooltip opened by a long press stays after the finger lifts (ms). */
  const TOUCH_LINGER_MS = 1500;

  let el = $state<HTMLDivElement | null>(null);
  let text = $state('');
  let shown = $state(false);
  let side = $state<'below' | 'above'>('below');
  let left = $state(0);
  let top = $state(0);

  let target: HTMLElement | null = null;
  /** The target's own aria-describedby, put back when the tooltip hides. */
  let describedBy: string | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;

  function clearTimer() {
    if (timer !== undefined) clearTimeout(timer);
    timer = undefined;
  }

  async function show(next: HTMLElement) {
    clearTimer();
    const label = next.getAttribute(TOOLTIP_ATTRIBUTE) ?? '';
    if (!label || !next.isConnected || !el) return;
    if (target !== next) hide();
    target = next;
    text = label;
    // Screen readers already hear the aria-label; describe only when the tooltip says more.
    if (label !== next.getAttribute('aria-label') && next.getAttribute('aria-describedby') !== ID) {
      describedBy = next.getAttribute('aria-describedby');
      next.setAttribute('aria-describedby', describedBy ? `${describedBy} ${ID}` : ID);
    }
    shown = true;
    await tick();
    if (target !== next || !el) return;
    try {
      if (!el.matches(':popover-open')) el.showPopover?.();
    } catch {
      // No popover support: it still shows, just below an open dialog.
    }
    const rect = next.getBoundingClientRect();
    const size = el.getBoundingClientRect();
    const place = placeTooltip(rect, size, {
      width: document.documentElement.clientWidth,
      height: window.innerHeight,
    });
    left = place.left;
    top = place.top;
    side = place.side;
  }

  function hide() {
    clearTimer();
    if (target && describedBy !== undefined) {
      const current = target.getAttribute('aria-describedby');
      if (current?.split(' ').includes(ID)) {
        if (describedBy) target.setAttribute('aria-describedby', describedBy);
        else target.removeAttribute('aria-describedby');
      }
    }
    describedBy = null;
    target = null;
    if (!shown) return;
    shown = false;
    try {
      if (el?.matches(':popover-open')) el.hidePopover();
    } catch {
      // Already hidden.
    }
  }

  function later(fn: () => void, ms: number) {
    clearTimer();
    timer = setTimeout(fn, ms);
  }

  onMount(() => {
    const over = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const next = tooltipTarget(event.target);
      if (!next) return;
      if (next === target && shown) return;
      if (shown) void show(next);
      else later(() => void show(next), TOOLTIP_DELAY_MS);
    };
    const out = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const from = tooltipTarget(event.target);
      if (!from) return;
      const to = event.relatedTarget as Node | null;
      if (to && from.contains(to)) return;
      // Keyboard focus keeps the tooltip on the focused control.
      if (from === target && from.matches(':focus-visible')) return;
      hide();
    };
    const down = (event: PointerEvent) => {
      hide();
      if (event.pointerType !== 'touch') return;
      const next = tooltipTarget(event.target);
      if (next) later(() => void show(next), TOOLTIP_LONG_PRESS_MS);
    };
    const up = (event: PointerEvent) => {
      if (event.pointerType !== 'touch') return;
      if (shown) later(hide, TOUCH_LINGER_MS);
      else clearTimer();
    };
    const focusIn = (event: FocusEvent) => {
      const next = tooltipTarget(event.target);
      if (next && next.matches(':focus-visible')) void show(next);
      else if (target) hide();
    };
    const focusOut = (event: FocusEvent) => {
      if (tooltipTarget(event.target) === target) hide();
    };
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && shown) hide();
    };
    const away = () => hide();
    const options = { capture: true, passive: true } as const;
    document.addEventListener('pointerover', over, options);
    document.addEventListener('pointerout', out, options);
    document.addEventListener('pointerdown', down, options);
    document.addEventListener('pointerup', up, options);
    document.addEventListener('pointercancel', up, options);
    document.addEventListener('focusin', focusIn, true);
    document.addEventListener('focusout', focusOut, true);
    document.addEventListener('keydown', key, true);
    window.addEventListener('scroll', away, options);
    window.addEventListener('resize', away);
    window.addEventListener('blur', away);
    return () => {
      hide();
      document.removeEventListener('pointerover', over, options);
      document.removeEventListener('pointerout', out, options);
      document.removeEventListener('pointerdown', down, options);
      document.removeEventListener('pointerup', up, options);
      document.removeEventListener('pointercancel', up, options);
      document.removeEventListener('focusin', focusIn, true);
      document.removeEventListener('focusout', focusOut, true);
      document.removeEventListener('keydown', key, true);
      window.removeEventListener('scroll', away, options);
      window.removeEventListener('resize', away);
      window.removeEventListener('blur', away);
    };
  });
</script>

<div
  bind:this={el}
  id={ID}
  class="tooltip"
  class:shown
  data-side={side}
  role="tooltip"
  popover="manual"
  data-testid="tooltip"
  style:left={`${left}px`}
  style:top={`${top}px`}
  hidden={!shown}
>
  {text}
</div>

<style>
  .tooltip {
    position: fixed;
    inset: auto;
    z-index: 200;
    margin: 0;
    max-width: min(18rem, calc(100vw - 12px));
    padding: var(--space-1) var(--space-2);
    border: 1px solid transparent;
    border-radius: var(--radius-sm);
    background: var(--color-text);
    color: var(--color-surface);
    box-shadow: var(--shadow-md);
    font-size: var(--font-size-sm);
    line-height: 1.3;
    white-space: normal;
    overflow-wrap: break-word;
    pointer-events: none;
    opacity: 0;
    transition: opacity 0.12s ease-out;
  }

  .tooltip.shown {
    opacity: 1;
  }

  .tooltip[hidden] {
    display: none;
  }
</style>
