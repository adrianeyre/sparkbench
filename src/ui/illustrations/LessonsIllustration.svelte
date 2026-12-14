<!--
  The Lessons page's hero illustration (ADR-0047): the Maths tab of the Ohm's
  law Lesson, whose numbers are live. The cursor picks a different resistor in
  its Properties panel and the current rolls to the new value; the next loop
  picks the first value back. Panel-over-product layout: the Lesson inset top
  and left, the panel straddling its right edge over the margin.
-->
<script lang="ts">
  import { m } from '../../paraglide/messages.js';
  import { currentLocale } from '../i18n';
  import { formatSi } from '../simulation/format';
  import Bar from '../stageshow/Bar.svelte';
  import Roll from '../stageshow/Roll.svelte';
  import Stage from '../stageshow/Stage.svelte';
  import type { Act } from '../stageshow/act';
  import Check from './Check.svelte';

  interface Scene {
    ohms: number;
    open: boolean;
  }

  /** Quantity symbols, the same in every language. */
  const SYMBOL = { current: 'I', voltage: 'V', resistance: 'R' } as const;
  const OPTIONS = [330, 470, 680] as const;
  // The Lesson's circuit: a 9 V battery and a red LED, which uses about 1.8 V; the resistor gets the rest.
  const VR = 7.2;
  const locale = currentLocale();
  const ohmsText = (ohms: number) => formatSi(ohms, 'Ω', 3, locale);
  const ampsText = (ohms: number) => formatSi(VR / ohms, 'A', 3, locale);
  const volts = formatSi(VR, 'V', 2, locale);

  const initial: Scene = { ohms: 470, open: false };
  const poster: Scene = { ohms: 330, open: false };
  const REST = { wide: { x: 330, y: 280 }, compact: { x: 110, y: 290 } };

  async function script(a: Act<Scene>) {
    await a.wait(800);
    let next = 470;
    await a.set((s) => {
      next = s.ohms === 470 ? 330 : 470;
      return {};
    });
    await a.click('field');
    await a.set({ open: true });
    await a.wait(450);
    await a.move(`opt-${next}`);
    await a.wait(220);
    await a.click();
    await a.set({ ohms: next, open: false });
    await a.move(REST[a.layout], { duration: 800 });
    await a.wait(2600);
  }
</script>

<Stage
  width={600}
  height={320}
  compact={{ below: 520, width: 358, height: 340 }}
  {initial}
  {poster}
  {script}
  rest={REST}
  label={m['illo.lessons.label']()}
  class="illo-lessons"
>
  {#snippet children(s, layout)}
    <div class="ss-window lesson" data-layout={layout}>
      <div class="head">
        <div class="title">{m['illo.lessons.title']()}</div>
        <div class="tabs">
          <span>{m['lesson.tab.overview']()}</span>
          <span>{m['lesson.tab.components']()}</span>
          <span>{m['lesson.tab.circuit']()}</span>
          <span class="current">{m['lesson.tab.maths']()}</span>
        </div>
      </div>
      <div class="maths">
        <div class="filler">
          <Bar w={layout === 'wide' ? 280 : 220} tone={2} />
          <Bar w={layout === 'wide' ? 210 : 160} tone={2} />
        </div>
        <div class="formula">
          <span class="var">{SYMBOL.current}</span> = <span class="var">{SYMBOL.voltage}</span><sub>
            {SYMBOL.resistance}
          </sub>
          /
          <span class="var">{SYMBOL.resistance}</span>
        </div>
        <div class="working">
          <span class="var">{SYMBOL.current}</span> = {volts} / <Roll value={ohmsText(s.ohms)} />
        </div>
        <div class="result">
          <span class="equals">=</span>
          <Roll value={ampsText(s.ohms)} class="big" />
        </div>
        <div class="filler">
          <Bar w={layout === 'wide' ? 240 : 120} tone={2} />
        </div>
      </div>
    </div>

    <div class="ss-satellite panel" data-layout={layout}>
      <div class="panel-title">{m['illo.lessons.panel']()}</div>
      <div class="label">{m['illo.lessons.resistance']()}</div>
      <div class="field" data-target="field" data-open={s.open ? '' : undefined}>
        <Roll value={ohmsText(s.ohms)} />
        <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" class="chevron">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </div>
      <div class="menu" data-open={s.open ? '' : undefined}>
        {#each OPTIONS as option (option)}
          <div
            class="option"
            data-target="opt-{option}"
            data-current={s.ohms === option ? '' : undefined}
          >
            <span>{ohmsText(option)}</span>
            {#if s.ohms === option}<span class="mark"><Check /></span>{/if}
          </div>
        {/each}
      </div>
    </div>
  {/snippet}
</Stage>

<style>
  .lesson {
    left: 32px;
    top: 32px;
    width: 470px;
    height: 330px;
  }

  .lesson[data-layout='compact'] {
    left: 16px;
    top: 16px;
    width: 400px;
    height: 360px;
  }

  .head {
    display: grid;
    gap: 10px;
    padding: 16px 20px 0;
    border-bottom: 1px solid var(--ss-line);
  }

  .title {
    font-size: 17px;
    font-weight: 700;
    letter-spacing: -0.01em;
  }

  .tabs {
    display: flex;
    gap: 16px;
    color: var(--ss-text);
    font-size: 12px;
    font-weight: 600;
  }

  .lesson[data-layout='compact'] .tabs {
    justify-content: space-between;
    margin-right: 58px;
  }

  .tabs span {
    padding-bottom: 9px;
  }

  .tabs .current {
    color: var(--color-accent);
    box-shadow: inset 0 -2px 0 var(--color-accent);
  }

  .maths {
    display: grid;
    gap: 12px;
    padding: 18px 20px;
    justify-items: start;
  }

  .filler {
    display: grid;
    gap: 9px;
  }

  .formula,
  .working {
    font-size: 15px;
    font-variant-numeric: tabular-nums;
  }

  .formula {
    padding: 8px 12px;
    border-radius: var(--radius-md);
    background: var(--ss-canvas);
  }

  .var {
    font-style: italic;
    font-family: Georgia, 'Times New Roman', serif;
  }

  .working {
    display: inline-flex;
    gap: 0.3em;
    align-items: baseline;
    color: var(--ss-text);
  }

  .equals {
    color: var(--ss-text);
    font-weight: 500;
  }

  .result {
    display: inline-flex;
    gap: 0.25em;
    align-items: baseline;
    color: var(--color-accent);
    font-size: 34px;
    font-weight: 750;
    letter-spacing: -0.02em;
  }

  .panel {
    left: 396px;
    top: 88px;
    width: 172px;
    padding: 14px;
  }

  .panel[data-layout='compact'] {
    left: 192px;
    top: 124px;
    width: 150px;
  }

  .panel-title {
    margin-bottom: 10px;
    font-weight: 700;
  }

  .label {
    margin-bottom: 6px;
    color: var(--ss-text);
    font-size: 12px;
  }

  .field {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    height: 32px;
    padding: 0 10px;
    border: 1px solid var(--color-border-strong);
    border-radius: var(--radius-md);
    background: var(--ss-surface);
    transition: box-shadow 0.2s ease;
  }

  .field[data-open] {
    box-shadow: 0 0 0 2px var(--color-focus);
  }

  .chevron path {
    fill: none;
    stroke: var(--ss-text);
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .menu {
    position: absolute;
    left: 14px;
    right: 14px;
    top: calc(100% - 8px);
    z-index: 2;
    display: grid;
    padding: 4px;
    border-radius: var(--radius-md);
    background: var(--ss-surface);
    box-shadow: var(--ss-shadow-satellite);
    opacity: 0;
    transform: translateY(-4px) scale(0.98);
    transform-origin: top;
    pointer-events: none;
    will-change: transform;
    transition:
      opacity 0.18s ease,
      transform 0.22s var(--ss-ease);
  }

  .menu[data-open] {
    opacity: 1;
    transform: none;
  }

  .option {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 30px;
    padding: 0 8px;
    border-radius: var(--radius-sm);
  }

  .menu :global(.option[data-hover]) {
    background: var(--color-accent-soft);
  }

  .mark {
    display: grid;
    color: var(--color-accent);
  }
</style>
