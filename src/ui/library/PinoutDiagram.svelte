<!--
  A Component's pinout (#79), drawn from its definition's Pin offsets on the
  2.54 mm grid, seen from above. The Pin list beside it names every Pin in words.
-->
<script lang="ts">
  import type { ComponentDefinition } from '../../model';
  import { m } from '../../paraglide/messages.js';
  import { text } from '../componentText';
  import { pinName } from '../pinText';

  interface Props {
    definition: ComponentDefinition;
  }
  let { definition }: Props = $props();

  const CELL = 40;
  const MARGIN = 28;

  const layout = $derived.by(() => {
    const pins = definition.pins;
    const xs = pins.map((p) => p.offset.x);
    const zs = pins.map((p) => p.offset.z);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minZ = Math.min(...zs);
    const maxZ = Math.max(...zs);
    const singleRow = minZ === maxZ;
    const width = (maxX - minX) * CELL + MARGIN * 2;
    const height = (maxZ - minZ) * CELL + MARGIN * 2;
    return {
      width,
      height,
      points: pins.map((pin, i) => {
        const x = MARGIN + (pin.offset.x - minX) * CELL;
        const y = MARGIN + (pin.offset.z - minZ) * CELL;
        // Labels go outside the body: below the bottom row, above the top row;
        // a single row alternates so neighbouring labels don't overlap.
        const above = singleRow ? i % 2 === 1 : pin.offset.z < maxZ;
        return { pin, x, y, labelY: above ? y - 13 : y + 21 };
      }),
    };
  });

  const name = $derived(text(definition.nameKey));
</script>

<div class="pinout">
  <svg
    viewBox="0 0 {layout.width} {layout.height}"
    width={layout.width}
    height={layout.height}
    role="img"
    aria-label={m['library.datasheet.pinoutLabel']({ name, count: definition.pins.length })}
    data-testid="pinout"
  >
    <rect
      class="body"
      x={MARGIN - 16}
      y={MARGIN - 16}
      width={layout.width - 2 * (MARGIN - 16)}
      height={layout.height - 2 * (MARGIN - 16)}
      rx="6"
    />
    {#each layout.points as point (point.pin.id)}
      <circle class="pin" cx={point.x} cy={point.y} r="6" />
      <text class="label" x={point.x} y={point.labelY} text-anchor="middle">{point.pin.name}</text>
    {/each}
  </svg>
  <ol class="pins">
    {#each definition.pins as pin (pin.id)}
      <li>
        {m['library.datasheet.pin']({ label: pin.name, name: pinName(definition.id, pin.id) })}
      </li>
    {/each}
  </ol>
</div>

<style>
  .pinout {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3) var(--space-5);
    align-items: flex-start;
  }

  svg {
    max-width: 100%;
    height: auto;
    overflow: visible;
  }

  .body {
    fill: var(--color-surface-2);
    stroke: var(--color-border);
    stroke-width: 2;
  }

  .pin {
    fill: var(--color-surface);
    stroke: var(--color-text);
    stroke-width: 2;
  }

  .label {
    fill: var(--color-text);
    font-size: 11px;
    font-family: var(--font-mono);
  }

  .pins {
    margin: 0;
    padding-left: var(--space-5);
    font-size: var(--font-size-sm);
  }
</style>
