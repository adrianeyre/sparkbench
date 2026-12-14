<!--
  Sparkbench's drop-down (ADR-0057): used everywhere in place of the browser's
  own <select>, so a choice looks the same in every theme and on every device.

  It follows the WAI-ARIA "select-only combobox" pattern: a button with role
  combobox shows the chosen option, and focus stays on it while the list is
  open, with aria-activedescendant pointing at the highlighted option.
  Keyboard: Enter, Space, Alt+Down or the arrow keys open the list; the arrows,
  Home, End, Page Up and Page Down move; typing jumps to an option by its first
  letters; Enter, Space or Tab choose; Escape closes without choosing.

  The list opens in the top layer (the Popover API), so a scrolling panel never
  clips it, placed under the button or above it when there is no room below.

  Name it like a field: wrap it in a <label>, point a <label for> at its `id`,
  or pass `aria-label`. Other attributes (data-testid, data-setting …) go on
  the button, which also carries the chosen value as `data-value`.
-->
<script lang="ts" module>
  export interface DropdownOption {
    readonly value: string;
    readonly label: string;
    /** The option's language, when it differs from the page's (the language list). */
    readonly lang?: string;
  }

  let count = 0;
  /** A fresh id for a drop-down that wasn't given one. */
  export function dropdownId(): string {
    count += 1;
    return `dropdown-${count}`;
  }
</script>

<script lang="ts">
  import { tick } from 'svelte';
  import type { HTMLButtonAttributes } from 'svelte/elements';
  import ToolIcon from './ToolIcon.svelte';

  interface Props extends Omit<HTMLButtonAttributes, 'value' | 'onchange' | 'role' | 'type'> {
    options: readonly DropdownOption[];
    value: string;
    /** Called with the new value when the user picks a different option. */
    onchange?: (value: string) => void;
    id?: string;
    disabled?: boolean;
  }

  let {
    options,
    value = $bindable(),
    onchange,
    id = dropdownId(),
    disabled = false,
    ...rest
  }: Props = $props();

  const listId = $derived(`${id}-list`);
  const optionId = (index: number) => `${id}-option-${index}`;
  const selectedIndex = $derived(options.findIndex((option) => option.value === value));
  const selected = $derived(options[selectedIndex]);

  let open = $state(false);
  let active = $state(-1);
  let button = $state<HTMLButtonElement | null>(null);
  let list = $state<HTMLUListElement | null>(null);
  let above = $state(false);
  let typed = '';
  let typedAt = 0;

  /** Puts the list under the button (or above it, when there is more room there). */
  function place() {
    if (!button || !list) return;
    const rect = button.getBoundingClientRect();
    const gap = 4;
    const below = window.innerHeight - rect.bottom - gap;
    const room = rect.top - gap;
    above = below < Math.min(list.scrollHeight, 240) && room > below;
    const maxHeight = Math.max(120, Math.min(320, (above ? room : below) - 8));
    list.style.minWidth = `${rect.width}px`;
    list.style.maxHeight = `${maxHeight}px`;
    list.style.left = `${Math.max(8, Math.min(rect.left, window.innerWidth - list.offsetWidth - 8))}px`;
    list.style.top = above ? '' : `${rect.bottom + gap}px`;
    list.style.bottom = above ? `${window.innerHeight - rect.top + gap}px` : '';
  }

  function scrollToActive() {
    list?.querySelector<HTMLElement>(`#${CSS.escape(optionId(active))}`)?.scrollIntoView({
      block: 'nearest',
    });
  }

  async function show(at = selectedIndex) {
    if (disabled || open || options.length === 0) return;
    open = true;
    active = at < 0 ? 0 : at;
    await tick();
    try {
      list?.showPopover();
    } catch {
      // No Popover API: the list still shows, positioned fixed.
    }
    place();
    scrollToActive();
  }

  function hide() {
    if (!open) return;
    try {
      list?.hidePopover();
    } catch {
      // Already hidden.
    }
    open = false;
  }

  function choose(index: number) {
    const option = options[index];
    hide();
    if (!option || option.value === value) return;
    value = option.value;
    onchange?.(option.value);
  }

  async function move(to: number) {
    active = Math.max(0, Math.min(options.length - 1, to));
    await tick();
    scrollToActive();
  }

  /** Jumps to the next option whose label starts with what was just typed. */
  function typeAhead(key: string) {
    const now = Date.now();
    typed = now - typedAt > 700 ? key : typed + key;
    typedAt = now;
    const start = open ? active : selectedIndex;
    const search = typed.length === 1 ? 1 : 0;
    for (let i = 0; i < options.length; i++) {
      const index = (Math.max(start, 0) + search + i) % options.length;
      if (options[index]!.label.toLocaleLowerCase().startsWith(typed.toLocaleLowerCase())) {
        if (open) void move(index);
        else choose(index);
        return;
      }
    }
  }

  function onkeydown(event: KeyboardEvent) {
    if (disabled) return;
    const { key } = event;
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' ', 'Home', 'End'].includes(key)) {
        event.preventDefault();
        if (key === 'Home') void show(0);
        else if (key === 'End') void show(options.length - 1);
        else void show();
      } else if (key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
        typeAhead(key);
      }
      return;
    }
    switch (key) {
      case 'ArrowDown':
        event.preventDefault();
        void move(active + 1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (event.altKey) choose(active);
        else void move(active - 1);
        break;
      case 'Home':
        event.preventDefault();
        void move(0);
        break;
      case 'End':
        event.preventDefault();
        void move(options.length - 1);
        break;
      case 'PageDown':
        event.preventDefault();
        void move(active + 10);
        break;
      case 'PageUp':
        event.preventDefault();
        void move(active - 10);
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        choose(active);
        break;
      case 'Tab':
        choose(active);
        break;
      case 'Escape':
        event.preventDefault();
        event.stopPropagation();
        hide();
        break;
      default:
        if (key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
          event.preventDefault();
          typeAhead(key);
        }
    }
  }

  function toggle() {
    if (open) hide();
    else void show();
  }

  // Close on a press anywhere else; follow the button when the page scrolls or resizes.
  $effect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!button?.contains(target) && !list?.contains(target)) hide();
    };
    const reposition = () => place();
    document.addEventListener('pointerdown', outside, true);
    window.addEventListener('resize', reposition);
    window.addEventListener('scroll', reposition, true);
    return () => {
      document.removeEventListener('pointerdown', outside, true);
      window.removeEventListener('resize', reposition);
      window.removeEventListener('scroll', reposition, true);
    };
  });
</script>

<span class="dropdown" class:open>
  <button
    {...rest}
    bind:this={button}
    {id}
    type="button"
    role="combobox"
    class="trigger"
    aria-haspopup="listbox"
    aria-expanded={open}
    aria-controls={listId}
    aria-activedescendant={open && active >= 0 ? optionId(active) : undefined}
    data-value={value}
    {disabled}
    onclick={toggle}
    {onkeydown}
    onblur={() => hide()}
  >
    <span class="value" lang={selected?.lang}>{selected?.label ?? ''}</span>
    <ToolIcon name="chevron" />
  </button>
  {#if open}
    <!--
      Pressing an option keeps focus on the button (pointerdown's preventDefault), as the
      pattern asks. The list sits inside the field's <label> when one wraps it, so a click
      here is cancelled too: otherwise the label would click the button and reopen the list.
    -->
    <!-- svelte-ignore a11y_click_events_have_key_events (the keyboard works through the combobox button, which keeps focus) -->
    <ul
      bind:this={list}
      id={listId}
      role="listbox"
      popover="manual"
      class="list"
      class:above
      aria-labelledby={id}
      onpointerdown={(event) => event.preventDefault()}
      onclick={(event) => event.preventDefault()}
    >
      {#each options as option, index (option.value)}
        <!-- svelte-ignore a11y_click_events_have_key_events (the keyboard works through the combobox button, which keeps focus) -->
        <li
          id={optionId(index)}
          role="option"
          aria-selected={index === selectedIndex}
          class:active={index === active}
          data-value={option.value}
          lang={option.lang}
          onpointermove={() => (active = index)}
          onclick={() => choose(index)}
        >
          <span class="tick" aria-hidden="true"><ToolIcon name="check" /></span><span>
            {option.label}
          </span>
        </li>
      {/each}
    </ul>
  {/if}
</span>

<style>
  .dropdown {
    position: relative;
    display: inline-flex;
    min-width: 0;
    max-width: 100%;
  }

  /* Looks like the app's fields: the same height, edge and radius (#106, #107). */
  .trigger {
    display: inline-flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
    width: 100%;
    min-width: 0;
    min-height: var(--size-target);
    padding: var(--space-1) var(--space-2) var(--space-1) var(--space-3);
    border: 1px solid var(--color-border-strong);
    border-radius: var(--radius-md);
    background: var(--color-surface);
    box-shadow: var(--shadow-xs);
    color: var(--color-text);
    font: inherit;
    font-size: var(--font-size-sm);
    font-weight: 500;
    line-height: 1.2;
    text-align: start;
  }

  .trigger:not(:disabled):hover {
    border-color: var(--color-text-muted);
    background: var(--color-surface-2);
  }

  .open .trigger {
    border-color: var(--color-accent);
    box-shadow: 0 0 0 1px var(--color-accent);
  }

  .value {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .trigger :global(.icon-svg) {
    color: var(--color-text-muted);
    transition: transform var(--duration-fast) var(--ease-out);
  }

  .open .trigger :global(.icon-svg) {
    transform: rotate(180deg);
  }

  .list {
    position: fixed;
    inset: auto;
    z-index: 1000;
    margin: 0;
    padding: var(--space-1);
    overflow-y: auto;
    overscroll-behavior: contain;
    list-style: none;
    border: 1px solid var(--color-border-strong);
    border-radius: var(--radius-md);
    background: var(--color-surface);
    box-shadow: var(--shadow-md);
    color: var(--color-text);
    font-size: var(--font-size-sm);
    animation: drop var(--duration-fast) var(--ease-out);
  }

  .list.above {
    animation-name: rise;
  }

  li {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    min-height: var(--size-target);
    padding: var(--space-1) var(--space-3) var(--space-1) var(--space-2);
    border-radius: var(--radius-sm);
    white-space: nowrap;
    cursor: pointer;
  }

  li.active {
    background: var(--color-surface-2);
    box-shadow: inset 3px 0 0 var(--color-border-strong);
  }

  li[aria-selected='true'] {
    background: var(--color-accent-soft);
    font-weight: 650;
  }

  li[aria-selected='true'].active {
    box-shadow: inset 3px 0 0 var(--color-accent);
  }

  .tick {
    display: inline-flex;
    flex: none;
    width: 1.1em;
    color: var(--color-accent);
  }

  li:not([aria-selected='true']) .tick {
    visibility: hidden;
  }

  @keyframes drop {
    from {
      opacity: 0;
      transform: translateY(-4px);
    }
  }

  @keyframes rise {
    from {
      opacity: 0;
      transform: translateY(4px);
    }
  }

  @media (forced-colors: active) {
    li.active {
      outline: 2px solid Highlight;
      outline-offset: -2px;
    }
  }
</style>
