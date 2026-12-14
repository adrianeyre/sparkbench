<!--
  Text labels over Components with a Fault during a Run (#39): "Damaged",
  "Getting hot" or "Short circuit", with an icon. They make the fault visuals
  readable without colour or motion (reduced motion shows only static tints
  and these labels). Reset removes them with the Faults.
-->
<script lang="ts">
  import { m } from '../../paraglide/messages.js';
  import { simulation } from '../session.svelte';
  import { bench } from './benchState.svelte';

  type Kind = 'damaged' | 'warning' | 'short';
  const TEXT: Record<Kind, { icon: string; label: () => string }> = {
    damaged: { icon: '✕', label: m.fault_label_damaged },
    warning: { icon: '⚠', label: m.fault_label_warning },
    short: { icon: '⚡', label: m.fault_label_short },
  };

  /** One label per Component, the most serious Fault winning. */
  const targets = $derived.by(() => {
    // eslint-disable-next-line svelte/prefer-svelte-reactivity -- a local lookup inside $derived
    const byComponent = new Map<string, Kind>();
    const rank: Record<Kind, number> = { warning: 0, damaged: 1, short: 2 };
    for (const fault of simulation.view.faults) {
      const kind: Kind | null =
        fault.kind === 'shortCircuit'
          ? 'short'
          : fault.severity === 'damage'
            ? 'damaged'
            : fault.severity === 'warning'
              ? 'warning'
              : null;
      if (!kind) continue;
      for (const id of fault.components) {
        const existing = byComponent.get(id);
        if (!existing || rank[kind] > rank[existing]) byComponent.set(id, kind);
      }
    }
    return [...byComponent].map(([id, kind]) => ({ id, kind }));
  });

  let host = $state<HTMLElement | null>(null);
  let positions = $state.raw<Record<string, { x: number; y: number }>>({});

  // Follow the Components on screen while there are labels to show.
  $effect(() => {
    if (targets.length === 0) return;
    let frame = 0;
    const update = () => {
      frame = requestAnimationFrame(update);
      const controller = bench.controller;
      const area = host?.parentElement?.getBoundingClientRect();
      if (!controller || !area) return;
      const next: Record<string, { x: number; y: number }> = {};
      for (const { id } of targets) {
        const box = controller.componentScreenBounds(id);
        if (box) next[id] = { x: (box.left + box.right) / 2 - area.left, y: box.top - area.top };
      }
      if (JSON.stringify(next) !== JSON.stringify(positions)) positions = next;
    };
    update();
    return () => cancelAnimationFrame(frame);
  });
</script>

<div class="labels" bind:this={host} aria-hidden="true">
  {#each targets as { id, kind } (id)}
    {@const at = positions[id]}
    {#if at}
      <span
        class="label {kind}"
        data-testid="fault-label"
        data-component-id={id}
        data-kind={kind}
        style:left={`${at.x}px`}
        style:top={`${at.y}px`}
      >
        <span class="icon">{TEXT[kind].icon}</span>
        {TEXT[kind].label()}
      </span>
    {/if}
  {/each}
</div>

<style>
  .labels {
    position: absolute;
    inset: 0;
    overflow: hidden;
    pointer-events: none;
  }

  .label {
    position: absolute;
    display: inline-flex;
    gap: var(--space-1);
    align-items: center;
    padding: 2px var(--space-2);
    border-radius: var(--radius-sm);
    background: var(--color-overlay-bg);
    color: var(--color-overlay-text);
    font-size: var(--font-size-sm);
    font-weight: 600;
    white-space: nowrap;
    transform: translate(-50%, calc(-100% - 6px));
  }

  .label.damaged,
  .label.short {
    border: 2px solid var(--color-danger);
  }

  .label.warning {
    border: 2px dashed var(--color-warning);
  }
</style>
