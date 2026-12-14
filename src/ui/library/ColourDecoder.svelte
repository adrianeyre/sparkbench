<!--
  Resistor colour-band decoder (#79): choose the four bands and read the value.
  Each band is named in words as well as drawn, so colour is never the only cue.
-->
<script lang="ts">
  import Dropdown from '../Dropdown.svelte';
  import { decodeBands, explainBands, type Bands } from '../../learning/quiz/colour-bands';
  import type { BandColour } from '../../model';
  import { m } from '../../paraglide/messages.js';
  import { COLOURS } from '../settings/setting-text';
  import { formatSi } from '../simulation/format';
  import { BAND_SWATCHES } from './band-colours';

  const DIGITS: readonly BandColour[] = [
    'black',
    'brown',
    'red',
    'orange',
    'yellow',
    'green',
    'blue',
    'violet',
    'grey',
    'white',
  ];

  const BANDS: { label: () => string; options: readonly BandColour[] }[] = [
    { label: m['library.decoder.band1'], options: DIGITS.slice(1) },
    { label: m['library.decoder.band2'], options: DIGITS },
    { label: m['library.decoder.band3'], options: [...DIGITS, 'gold', 'silver'] },
    { label: m['library.decoder.band4'], options: ['gold', 'silver'] },
  ];

  // 220 Ω, the default resistor on the Bench.
  let bands = $state<BandColour[]>(['red', 'red', 'brown', 'gold']);

  const value = $derived.by(() => {
    const four = bands as unknown as Bands;
    const tolerance = explainBands(four)[3];
    return m['library.decoder.value']({
      value: formatSi(decodeBands(four), 'Ω', 3),
      percent: tolerance?.role === 'tolerance' ? tolerance.percent : 5,
    });
  });

  const uid = $props.id();
</script>

<section class="decoder" aria-labelledby="{uid}-heading" data-testid="colour-decoder">
  <h5 id="{uid}-heading">{m['library.decoder.heading']()}</h5>
  <p class="intro">{m['library.decoder.intro']()}</p>
  <svg class="drawing" viewBox="0 0 160 36" width="160" height="36" aria-hidden="true">
    <line x1="0" y1="18" x2="160" y2="18" class="lead" />
    <rect x="30" y="4" width="100" height="28" rx="12" class="resistor-body" />
    {#each bands as colour, i (i)}
      <rect
        x={i === 3 ? 112 : 46 + i * 16}
        y="4"
        width="8"
        height="28"
        fill={BAND_SWATCHES[colour]}
      />
    {/each}
  </svg>
  <div class="bands">
    {#each BANDS as band, i (i)}
      <label>
        <span>{band.label()}</span>
        <Dropdown
          bind:value={bands[i]!}
          data-band={i + 1}
          options={band.options.map((option) => ({
            value: option,
            label: COLOURS[option]?.() ?? option,
          }))}
        />
      </label>
    {/each}
  </div>
  <p class="result">
    <span id="{uid}-result">{m['library.decoder.result']()}</span>:
    <output aria-labelledby="{uid}-result" aria-live="polite" data-testid="decoded-value">
      {value}
    </output>
  </p>
</section>

<style>
  .decoder {
    margin-top: var(--space-4);
    padding: var(--space-3);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    background: var(--color-surface-2);
  }

  h5 {
    margin: 0;
    font-size: var(--font-size-md);
  }

  .intro {
    margin: var(--space-1) 0 var(--space-2);
    font-size: var(--font-size-sm);
  }

  .drawing {
    display: block;
    margin-bottom: var(--space-2);
  }

  .lead {
    stroke: var(--color-text-muted);
    stroke-width: 3;
  }

  .resistor-body {
    fill: var(--color-surface);
    stroke: var(--color-border);
  }

  .bands {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr));
    gap: var(--space-2) var(--space-3);
  }

  label {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    font-size: var(--font-size-sm);
  }

  .result {
    margin: var(--space-3) 0 0;
    font-weight: 600;
  }

  output {
    font-family: var(--font-mono);
  }
</style>
