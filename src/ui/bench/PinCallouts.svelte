<!--
  Pin callouts (#252): over the Bench, a label for each board Pin a Program
  can name, wired to a Component Pin ("GPIO 5 → Trigger"), with leader lines
  to both Pins. Drawn as page text over the canvas, so it stays sharp at every
  Quality level, and follows the camera each frame. Labels are placed so none
  overlap (`placeLabels`). They never move by animation: each frame they are
  set straight to their place, and their fade-in is off with reduced motion.
  Screen readers get the same callouts as a list.
-->
<script lang="ts">
  import { definitions, type Circuit, type ConnectionPointRef } from '../../model';
  import { pinCallouts, placeLabels, type LabelRequest } from '../../model/pin-callouts';
  import { m } from '../../paraglide/messages.js';
  import { componentName } from '../labels';
  import { pinName } from '../pinText';

  /** What the overlay needs from the scene: where a Pin is on screen. */
  interface Projector {
    connectionPointClientPosition(ref: ConnectionPointRef): { x: number; y: number } | null;
  }

  interface Props {
    controller: Projector | null;
    circuit: Circuit;
    /** Off while the Bench is hidden (another view is showing). */
    active?: boolean;
  }
  let { controller, circuit, active = true }: Props = $props();

  const items = $derived(
    pinCallouts(circuit, definitions).map((callout) => {
      const pin = pinName(callout.target.definitionId, callout.target.pinId);
      const component = circuit.components.find((c) => c.id === callout.target.componentId);
      const name = component?.label ?? componentName(callout.target.definitionId);
      return {
        ...callout,
        text: m['bench.pinCallouts.text']({ code: callout.codeName, pin }),
        spoken: m['bench.pinCallouts.spoken']({ code: callout.codeName, component: name, pin }),
      };
    }),
  );

  /** Label box and both Pins, in px from the overlay's top left. */
  interface At {
    x: number;
    y: number;
    w: number;
    h: number;
    bx: number;
    by: number;
    tx: number;
    ty: number;
  }

  let host = $state<HTMLElement | null>(null);
  let layout = $state.raw<Record<string, At>>({});

  // Follow the camera: project both Pins every frame and place the labels again.
  $effect(() => {
    const list = items;
    const projector = controller;
    if (!active || !projector || list.length === 0) {
      layout = {};
      return;
    }
    let frame = 0;
    let last = '';
    const update = () => {
      frame = requestAnimationFrame(update);
      const area = host?.getBoundingClientRect();
      if (!host || !area || area.width === 0 || area.height === 0) return;
      const requests: LabelRequest[] = [];
      // eslint-disable-next-line svelte/prefer-svelte-reactivity -- a local lookup, rebuilt each frame
      const ends = new Map<string, { bx: number; by: number; tx: number; ty: number }>();
      const visible = (x: number, y: number) =>
        x >= 0 && y >= 0 && x <= area.width && y <= area.height;
      for (const item of list) {
        const b = projector.connectionPointClientPosition({ type: 'pin', ...item.board });
        const t = projector.connectionPointClientPosition({
          type: 'pin',
          componentId: item.target.componentId,
          pinId: item.target.pinId,
        });
        if (!b || !t) continue;
        const bx = Math.round(b.x - area.left);
        const by = Math.round(b.y - area.top);
        const tx = Math.round(t.x - area.left);
        const ty = Math.round(t.y - area.top);
        if (!visible(bx, by) && !visible(tx, ty)) continue;
        const label = host.querySelector<HTMLElement>(
          `.label[data-callout-id="${CSS.escape(item.id)}"]`,
        );
        const size = label?.getBoundingClientRect();
        requests.push({
          id: item.id,
          anchor: { x: tx, y: ty },
          width: Math.ceil(size?.width || 80),
          height: Math.ceil(size?.height || 24),
        });
        ends.set(item.id, { bx, by, tx, ty });
      }
      const placed = placeLabels(requests, {
        bounds: { x: 0, y: 0, width: area.width, height: area.height },
      });
      const next: Record<string, At> = {};
      placed.forEach((p, i) => {
        const r = requests[i]!;
        next[p.id] = {
          x: Math.round(p.x),
          y: Math.round(p.y),
          w: r.width,
          h: r.height,
          ...ends.get(p.id)!,
        };
      });
      const key = JSON.stringify(next);
      if (key !== last) {
        last = key;
        layout = next;
      }
    };
    update();
    return () => cancelAnimationFrame(frame);
  });

  /** The point on a label's edge nearest a Pin, where its leader line starts. */
  const edge = (at: At, x: number, y: number) => ({
    x: Math.min(Math.max(x, at.x), at.x + at.w),
    y: Math.min(Math.max(y, at.y), at.y + at.h),
  });
</script>

{#if active && items.length > 0}
  <div class="callouts" bind:this={host} data-testid="pin-callouts">
    <svg class="leaders" aria-hidden="true">
      {#each items as item (item.id)}
        {@const at = layout[item.id]}
        {#if at}
          {@const fromBoard = edge(at, at.bx, at.by)}
          {@const fromTarget = edge(at, at.tx, at.ty)}
          <g data-testid="pin-callout-leader" data-callout-id={item.id}>
            <line class="halo" x1={fromBoard.x} y1={fromBoard.y} x2={at.bx} y2={at.by} />
            <line class="halo" x1={fromTarget.x} y1={fromTarget.y} x2={at.tx} y2={at.ty} />
            <!-- The board end is dashed and marked by a square, the Component end solid with a ring. -->
            <line class="leader board" x1={fromBoard.x} y1={fromBoard.y} x2={at.bx} y2={at.by} />
            <line class="leader" x1={fromTarget.x} y1={fromTarget.y} x2={at.tx} y2={at.ty} />
            <rect class="end" x={at.bx - 3} y={at.by - 3} width="6" height="6" />
            <circle class="end ring" cx={at.tx} cy={at.ty} r="3.5" />
          </g>
        {/if}
      {/each}
    </svg>
    {#each items as item (item.id)}
      {@const at = layout[item.id]}
      <span
        class="label"
        class:placed={at !== undefined}
        aria-hidden="true"
        data-testid="pin-callout"
        data-callout-id={item.id}
        data-code={item.codeName}
        style:left={at ? `${at.x}px` : '0px'}
        style:top={at ? `${at.y}px` : '0px'}
      >
        {item.text}
      </span>
    {/each}
    <ul class="visually-hidden" aria-label={m['bench.pinCallouts.label']()}>
      {#each items as item (item.id)}
        <li>{item.spoken}</li>
      {/each}
    </ul>
  </div>
{/if}

<style>
  .callouts {
    position: absolute;
    inset: 0;
    overflow: hidden;
    pointer-events: none;
  }

  .leaders {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }

  /* A wide band in the surface colour under each line keeps it visible on any part of the Bench. */
  .halo {
    stroke: var(--color-surface);
    stroke-width: 4;
    stroke-linecap: round;
  }

  .leader {
    stroke: var(--color-text);
    stroke-width: 1.5;
    stroke-linecap: round;
  }

  .leader.board {
    stroke-dasharray: 4 3;
  }

  .end {
    fill: var(--color-text);
    stroke: var(--color-surface);
    stroke-width: 1.5;
  }

  .end.ring {
    fill: var(--color-surface);
    stroke: var(--color-text);
  }

  .label {
    position: absolute;
    padding: 1px var(--space-2);
    border: 1px solid var(--color-border-strong);
    border-radius: var(--radius-sm);
    background: var(--color-surface);
    color: var(--color-text);
    box-shadow: var(--shadow-xs);
    font-family: var(--font-mono);
    font-size: var(--font-size-sm);
    font-weight: 600;
    line-height: 1.4;
    white-space: nowrap;
    /* Measured (for placing) before it is shown. */
    visibility: hidden;
    opacity: 0;
    transition: opacity 150ms ease-out;
  }

  .label.placed {
    visibility: visible;
    opacity: 1;
  }
</style>
