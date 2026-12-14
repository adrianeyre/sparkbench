<!--
  The Library page's hero illustration (ADR-0047): a still of the LED's
  datasheet, with its pinout named in words, two of its ratings and the Place
  on Bench button. Pinned layout: the datasheet inset top and sides, off the
  bottom of the stage.
-->
<script lang="ts">
  import { m } from '../../paraglide/messages.js';
  import { currentLocale } from '../i18n';
  import { formatSi } from '../simulation/format';
  import Bar from '../stageshow/Bar.svelte';
  import Stage from '../stageshow/Stage.svelte';
  import { LED_MAX_CURRENT } from '../../model/definitions/components';

  const locale = currentLocale();
  // The red LED's forward voltage, as the Lessons give it (about 1.8 V).
  const ratings = [
    { label: m['illo.library.maxCurrent'](), value: formatSi(LED_MAX_CURRENT, 'A', 2, locale) },
    { label: m['illo.library.forward'](), value: formatSi(1.8, 'V', 2, locale) },
  ];
  const scene = {};
</script>

<Stage
  width={600}
  height={320}
  compact={{ below: 520, width: 358, height: 290 }}
  initial={scene}
  poster={scene}
  label={m['illo.library.label']()}
  class="illo-library"
>
  {#snippet children(_, layout)}
    <div class="ss-window sheet" data-layout={layout}>
      <div class="head">
        <div>
          <div class="title">{m['component.led.name']()}</div>
          <Bar w={layout === 'wide' ? 220 : 150} tone={2} />
        </div>
        <span class="ss-btn primary">{m['library.place']()}</span>
      </div>
      <div class="cols">
        <div class="pinout">
          <svg viewBox="0 0 120 150" width="96" height="120" aria-hidden="true">
            <path class="dome" d="M30 70 V38 a30 30 0 0 1 60 0 V70 Z" />
            <rect class="rim" x="24" y="68" width="72" height="10" rx="2" />
            <path class="flat" d="M90 68 V78" />
            <line class="leg" x1="44" y1="78" x2="44" y2="150" />
            <line class="leg" x1="76" y1="78" x2="76" y2="128" />
          </svg>
          <div class="pins">
            <div class="pin"><span class="sign">+</span>{m['pin.anode']()}</div>
            <div class="pin"><span class="sign">−</span>{m['pin.cathode']()}</div>
          </div>
        </div>
        {#if layout === 'wide'}
          <div class="ratings">
            <Bar w={64} h={6} tone={4} />
            {#each ratings as rating (rating.label)}
              <div class="rating">
                <span class="rating-label">{rating.label}</span>
                <span class="rating-value">{rating.value}</span>
              </div>
            {/each}
            <div class="rating">
              <Bar w={90} tone={2} />
              <Bar w={40} tone={3} />
            </div>
          </div>
        {/if}
      </div>
    </div>
  {/snippet}
</Stage>

<style>
  .sheet {
    left: 40px;
    top: 32px;
    width: 520px;
    height: 330px;
  }

  .sheet[data-layout='compact'] {
    left: 16px;
    top: 16px;
    width: 326px;
    height: 330px;
  }

  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 18px 20px;
    border-bottom: 1px solid var(--ss-line);
  }

  .head > div {
    display: grid;
    gap: 8px;
  }

  .title {
    font-size: 20px;
    font-weight: 750;
    letter-spacing: -0.01em;
  }

  .cols {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 28px;
    padding: 20px;
  }

  .sheet[data-layout='compact'] .cols {
    grid-template-columns: 1fr;
  }

  .pinout {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  .dome {
    fill: var(--color-illo-led-on);
  }

  .rim {
    fill: var(--color-illo-led-off);
  }

  .flat {
    stroke: var(--color-surface);
    stroke-width: 3;
  }

  .leg {
    stroke: var(--color-illo-lead);
    stroke-width: 4;
    stroke-linecap: round;
  }

  .pins {
    display: grid;
    gap: 12px;
  }

  .pin {
    display: flex;
    align-items: center;
    gap: 8px;
    white-space: nowrap;
  }

  .sign {
    display: grid;
    place-items: center;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: var(--ss-canvas);
    font-weight: 700;
  }

  .ratings {
    display: grid;
    align-content: start;
    gap: 2px;
  }

  .ratings > :global(.ss-bar) {
    margin-bottom: 8px;
  }

  .rating {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 9px 0;
    border-bottom: 1px solid var(--ss-line);
  }

  .rating-label {
    color: var(--ss-text);
  }

  .rating-value {
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }
</style>
