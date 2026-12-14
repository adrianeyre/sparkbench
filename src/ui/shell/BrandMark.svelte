<!--
  The Sparkbench mark (ADR-0039): a spark on a deep-blue tile, the same
  drawing as the favicon (scripts/brand.ts, `small`). Decorative: whatever
  holds it carries the name.
-->
<script lang="ts">
  interface Props {
    size?: number;
  }
  let { size = 28 }: Props = $props();
  const id = $props.id();
</script>

<svg
  class="mark"
  viewBox="0 0 512 512"
  width={size}
  height={size}
  aria-hidden="true"
  focusable="false"
>
  <defs>
    <linearGradient id="{id}-tile" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" style="stop-color: var(--color-logo-tile-start)" />
      <stop offset="0.55" style="stop-color: var(--color-logo-tile-mid)" />
      <stop offset="1" style="stop-color: var(--color-logo-tile-end)" />
    </linearGradient>
    <linearGradient id="{id}-bolt" x1="0.2" y1="0" x2="0.8" y2="1">
      <stop offset="0" style="stop-color: var(--color-logo-spark-light)" />
      <stop offset="0.45" style="stop-color: var(--color-logo-spark)" />
      <stop offset="1" style="stop-color: var(--color-logo-spark-deep)" />
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="112" fill="url(#{id}-tile)" />
  <path
    d="M292 52 L136 286 L238 286 L208 460 L380 218 L276 218 L334 52 Z"
    transform="translate(256 256) scale(1.12) translate(-256 -256)"
    fill="url(#{id}-bolt)"
  />
</svg>

<style>
  .mark {
    flex: none;
    display: block;
    border-radius: 22%;
    box-shadow: var(--shadow-sm);
  }
</style>
