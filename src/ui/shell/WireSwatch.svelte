<!--
  A small picture of a Wire colour with its pattern (#28), matching the
  stripes and dashes drawn on the 3D Wire.
-->
<script lang="ts">
  import type { WirePattern } from '../../model';

  interface Props {
    hex: string;
    pattern: WirePattern;
  }

  let { hex, pattern }: Props = $props();
</script>

<span class="swatch {pattern}" style:--wire={hex} aria-hidden="true"></span>

<style>
  .swatch {
    --mark: color-mix(in srgb, var(--wire) 20%, var(--color-text) 80%);
    flex: none;
    width: 2.25rem;
    height: 0.75rem;
    border: 1px solid var(--color-border);
    border-radius: 0.375rem;
    background: var(--wire);
  }

  .dash {
    background: repeating-linear-gradient(90deg, var(--wire) 0 4px, var(--mark) 4px 8px);
  }

  .dot {
    background: repeating-linear-gradient(90deg, var(--mark) 0 2px, var(--wire) 2px 8px);
  }

  .longDash {
    background: repeating-linear-gradient(90deg, var(--mark) 0 7px, var(--wire) 7px 24px);
  }

  .double {
    background: repeating-linear-gradient(
      90deg,
      var(--mark) 0 1.5px,
      var(--wire) 1.5px 3px,
      var(--mark) 3px 4.5px,
      var(--wire) 4.5px 16px
    );
  }

  .spiral {
    background: repeating-linear-gradient(60deg, var(--mark) 0 3px, var(--wire) 3px 9px);
  }

  .dashDot {
    background: repeating-linear-gradient(
      90deg,
      var(--mark) 0 6px,
      var(--wire) 6px 9px,
      var(--mark) 9px 11px,
      var(--wire) 11px 16px
    );
  }

  .band {
    background: repeating-linear-gradient(90deg, var(--mark) 0 12px, var(--wire) 12px 24px);
  }
</style>
