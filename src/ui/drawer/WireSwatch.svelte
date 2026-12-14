<!--
  A Wire's picture in the Parts list (#152): a jumper in the Wire's colour, with
  its pattern drawn along it in a contrasting shade (PRD §7), so colours can be
  told apart without colour too. Decorative: the entry's name says the colour.
-->
<script lang="ts">
  import type { WireColour } from '../../model/wires';
  import { SWATCH_DASHES, patternShade } from './wire-swatch';

  interface Props {
    colour: WireColour;
  }

  let { colour }: Props = $props();

  const PATH = 'M9 38 C 9 12, 39 12, 39 38';
  const dash = $derived(SWATCH_DASHES[colour.pattern]);
  const mark = $derived(patternShade(colour.hex));
</script>

<svg class="thumb" viewBox="0 0 48 48" width="48" height="48" aria-hidden="true" focusable="false">
  <!-- The tinned ends that go into the Holes. -->
  <path class="ends" d="M9 38v6M39 38v6" stroke-width="2" stroke-linecap="round" />
  <!-- An outline so a white or black Wire shows on any background. -->
  <path class="outline" d={PATH} fill="none" stroke-width="7.5" stroke-linecap="round" />
  <path d={PATH} fill="none" stroke={colour.hex} stroke-width="6" stroke-linecap="round" />
  {#if colour.pattern === 'double'}
    <path d={PATH} fill="none" stroke={mark} stroke-width="1.4" />
  {:else if dash}
    <path
      d={PATH}
      fill="none"
      stroke={mark}
      stroke-width={colour.pattern === 'band' ? 6 : 2.2}
      stroke-dasharray={dash}
      stroke-linecap={colour.pattern === 'dot' || colour.pattern === 'dashDot' ? 'round' : 'butt'}
    />
  {/if}
</svg>

<style>
  .ends {
    stroke: var(--color-text-muted);
  }

  .outline {
    stroke: var(--color-text-muted);
  }

  .thumb {
    flex: none;
    width: 48px;
    height: 48px;
    border-radius: var(--radius-sm);
    background: var(--color-surface-2);
  }
</style>
