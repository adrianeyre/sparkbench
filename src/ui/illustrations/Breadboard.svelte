<!--
  The Light an LED circuit seen from above, as the section illustrations draw
  it: a breadboard with its power rails, a jumper from the + rail, a resistor
  (its real colour bands), an LED and a jumper back to the − rail. The LED's
  glow follows `brightness` (0 to 1). Decorative: the Stage it sits in carries
  the text alternative.
-->
<script lang="ts">
  import { encodeBands } from '../../learning/quiz/colour-bands';
  import { BAND_SWATCHES } from '../library/band-colours';

  interface Props {
    /** The resistor's value, drawn as its four colour bands. */
    ohms: number;
    brightness: number;
    /** Columns of holes to draw; the board runs off the crop past them. */
    columns?: number;
    /** Drawn size relative to the 12 px hole pitch. */
    scale?: number;
    /** A reading anchored beside the LED, like the Bench's own readout; shown when `brightness` > 0. */
    readout?: string;
  }
  let { ohms, brightness, columns = 34, scale = 1, readout }: Props = $props();

  const PITCH = 12;
  const col = (c: number) => 18 + c * PITCH;
  const TOP_RAIL = [14, 26];
  const BOTTOM_RAIL = [190, 202];
  const STRIP = [52, 64, 76, 88, 100, 128, 140, 152, 164, 176];
  const width = $derived(col(columns) + 6);
  const bands = $derived(encodeBands(ohms));

  // The circuit: + rail → jumper → resistor (row c) → LED anode, cathode → jumper → − rail.
  const R_FROM = 3;
  const R_TO = 10;
  const LED_A = 10;
  const LED_K = 11;
</script>

<div class="wrap" style:--glow={brightness}>
  <svg
    class="breadboard"
    viewBox="0 0 {width} 216"
    width={width * scale}
    height={216 * scale}
    aria-hidden="true"
  >
    <rect class="board" x="0.5" y="0.5" width={width + 40} height="215" rx="6" />
    <line class="rail plus" x1="10" x2={width + 40} y1="5" y2="5" />
    <line class="rail minus" x1="10" x2={width + 40} y1="35" y2="35" />
    <line class="rail plus" x1="10" x2={width + 40} y1="181" y2="181" />
    <line class="rail minus" x1="10" x2={width + 40} y1="211" y2="211" />
    <rect class="channel" x="0" y="110" width={width + 40} height="8" />
    {#each [...TOP_RAIL, ...BOTTOM_RAIL] as y (y)}
      {#each { length: columns } as _, c (c)}
        {#if c % 6 !== 5}<rect
            class="hole"
            x={col(c) - 2}
            y={y - 2}
            width="4"
            height="4"
            rx="0.8"
          />{/if}
      {/each}
    {/each}
    {#each STRIP as y (y)}
      {#each { length: columns } as _, c (c)}
        <rect class="hole" x={col(c) - 2} y={y - 2} width="4" height="4" rx="0.8" />
      {/each}
    {/each}

    <!-- Jumper from the + rail down into the resistor's column -->
    <path class="wire red" d="M{col(R_FROM)} 26 L{col(R_FROM)} 76" />
    <!-- Resistor along row c -->
    <line class="lead" x1={col(R_FROM)} y1="76" x2={col(R_TO)} y2="76" />
    <g transform={`translate(${(col(R_FROM) + col(R_TO)) / 2 - 22} 69)`}>
      <rect class="resistor" width="44" height="14" rx="6" />
      {#each bands as colour, i (i)}
        <rect
          x={i === 3 ? 33 : 8 + i * 7}
          y="0"
          width="4"
          height="14"
          fill={BAND_SWATCHES[colour]}
        />
      {/each}
    </g>
    <!-- LED: anode in the resistor's column (row b), cathode beside it -->
    <line class="lead" x1={col(LED_A)} y1="64" x2={col(LED_A)} y2="56" />
    <line class="lead" x1={col(LED_K)} y1="64" x2={col(LED_K)} y2="56" />
    <circle class="led-glow" cx={(col(LED_A) + col(LED_K)) / 2} cy="50" r="22" />
    <circle class="led" cx={(col(LED_A) + col(LED_K)) / 2} cy="50" r="9" />
    <circle class="led-lit" cx={(col(LED_A) + col(LED_K)) / 2} cy="50" r="9" />
    <!-- Jumper from the cathode's column back up to the − rail -->
    <path class="wire black" d="M{col(LED_K)} 100 L{col(LED_K + 3)} 100 L{col(LED_K + 3)} 14" />
    <line class="lead" x1={col(LED_K)} y1="64" x2={col(LED_K)} y2="100" />
  </svg>
  {#if readout}
    <span
      class="readout"
      data-on={brightness > 0 ? '' : undefined}
      style:left={`${(col(LED_K + 3) + 10) * scale}px`}
      style:top={`${50 * scale}px`}
    >
      {readout}
    </span>
  {/if}
</div>

<style>
  .wrap {
    position: relative;
  }

  /* The LED's current, anchored beside it like the Bench's own readout. */
  .readout {
    position: absolute;
    padding: 3px 8px;
    border-radius: 999px;
    background: var(--color-overlay-bg);
    color: var(--color-overlay-text);
    font-size: 12px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    opacity: 0;
    transform: translateY(calc(-50% + 4px));
    transition:
      opacity 0.3s ease,
      transform 0.3s var(--ss-ease);
  }

  .readout[data-on] {
    opacity: 1;
    transform: translateY(-50%);
    transition-delay: 0.35s;
  }

  .breadboard {
    display: block;
    overflow: visible;
  }

  .board {
    fill: var(--color-illo-board);
    stroke: var(--color-illo-board-edge);
  }

  .channel {
    fill: var(--color-illo-board-edge);
    opacity: 0.6;
  }

  .rail {
    stroke-width: 1.5;
  }

  .rail.plus {
    stroke: var(--color-illo-rail-plus);
  }

  .rail.minus {
    stroke: var(--color-illo-rail-minus);
  }

  .hole {
    fill: var(--color-illo-hole);
  }

  .wire {
    fill: none;
    stroke-width: 3.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .wire.red {
    stroke: var(--color-illo-wire-red);
  }

  .wire.black {
    stroke: var(--color-illo-wire-black);
  }

  .lead {
    stroke: var(--color-illo-lead);
    stroke-width: 1.5;
    stroke-linecap: round;
  }

  .resistor {
    fill: var(--color-illo-resistor);
  }

  .led {
    fill: var(--color-illo-led-off);
  }

  .led-lit {
    fill: var(--color-illo-led-on);
    opacity: var(--glow);
    transition: opacity 0.5s ease;
  }

  .led-glow {
    fill: var(--color-illo-led-glow);
    opacity: var(--glow);
    transform-box: fill-box;
    transform-origin: center;
    transform: scale(calc(0.6 + var(--glow) * 0.4));
    transition:
      opacity 0.5s ease,
      transform 0.5s ease;
  }
</style>
