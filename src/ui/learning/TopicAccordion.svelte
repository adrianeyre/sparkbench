<!--
  One topic of the Lessons, Missions or Quiz page as an accordion section
  (native <details>, so keyboard and screen readers get it for free). Which
  topics are open is remembered between visits (ADR-0060).
-->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import { savedLayout } from '../saved-layout.svelte';

  interface Props {
    /** The remembered state's name, e.g. `lessons.topics`. */
    group: string;
    topic: string;
    name: string;
    /** Done and total, shown on the summary line with a meter. */
    done: number;
    total: number;
    /** The words beside the name, e.g. "3 of 9 done". */
    counter: string;
    /** Test id for the counter, e.g. `lesson-counter`. */
    counterId?: string;
    /** Open until the learner closes it. */
    openByDefault?: boolean;
    children: Snippet;
  }

  let {
    group,
    topic,
    name,
    done,
    total,
    counter,
    counterId,
    openByDefault = false,
    children,
  }: Props = $props();

  const open = $derived(savedLayout.isOpen(group, topic, openByDefault));
  const complete = $derived(total > 0 && done === total);
</script>

<details
  class="topic card"
  class:complete
  {open}
  ontoggle={(e) => savedLayout.setOpen(group, topic, (e.currentTarget as HTMLDetailsElement).open)}
  data-topic={topic}
>
  <summary data-testid="topic-summary">
    <span class="chevron" aria-hidden="true">▸</span>
    <span class="name">{name}</span>
    <span class="counter" data-testid={counterId}>{counter}</span>
    <span class="meter" aria-hidden="true">
      <span class="meter-fill" style:inline-size="{total ? (done / total) * 100 : 0}%"></span>
    </span>
  </summary>
  <div class="body">
    {@render children()}
  </div>
</details>

<style>
  .topic {
    padding: 0;
    overflow: hidden;
  }

  summary {
    display: grid;
    grid-template-columns: auto 1fr auto;
    align-items: center;
    column-gap: var(--space-2);
    row-gap: var(--space-1);
    min-height: var(--size-target);
    padding: var(--space-3) var(--space-4);
    cursor: pointer;
    list-style: none;
  }

  summary::-webkit-details-marker {
    display: none;
  }

  summary:hover {
    background: var(--color-surface-2);
  }

  summary:focus-visible {
    outline: 2px solid var(--color-focus);
    outline-offset: -2px;
  }

  .chevron {
    display: inline-block;
    color: var(--color-text-muted);
    transition: transform var(--duration-fast) var(--ease-out);
  }

  details[open] > summary .chevron {
    transform: rotate(90deg);
  }

  :global(html[data-motion='reduced']) .chevron {
    transition: none;
  }

  .name {
    font-size: var(--font-size-lg);
    font-weight: 650;
  }

  .counter {
    font-size: var(--font-size-sm);
    color: var(--color-text-muted);
    white-space: nowrap;
  }

  .complete .counter {
    color: var(--color-success);
    font-weight: 650;
  }

  .meter {
    grid-column: 2 / -1;
    display: block;
    height: 6px;
    border-radius: 999px;
    background: var(--color-surface-2);
    box-shadow: inset 0 0 0 1px var(--color-border);
    overflow: hidden;
  }

  .meter-fill {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: var(--color-success);
  }

  .body {
    padding: 0 var(--space-4) var(--space-4);
  }
</style>
