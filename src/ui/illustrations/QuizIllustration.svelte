<!--
  The Quiz page's hero illustration (ADR-0047): a resistor colour bands
  question. The cursor types the value the way the Quiz accepts it ("4k7"),
  presses Check and the answer is marked right, with each band read out in a
  card straddling the Quiz's edge; Next brings a fresh resistor, which the
  next loop answers. Corner-bleed layout with one satellite.
-->
<script lang="ts">
  import { encodeBands, explainBands } from '../../learning/quiz/colour-bands';
  import { m } from '../../paraglide/messages.js';
  import { currentLocale } from '../i18n';
  import { BAND_SWATCHES } from '../library/band-colours';
  import { COLOURS } from '../settings/setting-text';
  import { formatNumber } from '../number-format';
  import { formatSi } from '../simulation/format';
  import Bar from '../stageshow/Bar.svelte';
  import Stage from '../stageshow/Stage.svelte';
  import type { Act } from '../stageshow/act';
  import Check from './Check.svelte';

  interface Scene {
    q: number;
    typed: string;
    focused: boolean;
    checked: boolean;
  }

  const QUESTIONS = [
    { ohms: 4700, answer: '4k7' },
    { ohms: 220, answer: '220' },
  ] as const;
  const locale = currentLocale();

  const initial: Scene = { q: 0, typed: '', focused: false, checked: false };
  const poster: Scene = { q: 0, typed: '4k7', focused: false, checked: true };
  const REST = { wide: { x: 300, y: 290 }, compact: { x: 300, y: 200 } };

  /** Aim at a button's trailing padding, so the pointer never covers its label. */
  function beside(a: Act<Scene>, name: string) {
    const r = a.rect(name);
    return { x: r.x + r.width - 6, y: r.y + r.height / 2 + 4 };
  }

  /** What each band says, as the Quiz explains a value: a digit, a multiplier, a tolerance. */
  function reading(meaning: ReturnType<typeof explainBands>[number]): string {
    if (meaning.role === 'digit') return String(meaning.digit);
    if (meaning.role === 'multiplier') return `× ${formatNumber(meaning.multiplier, {}, locale)}`;
    return `± ${meaning.percent} %`;
  }

  async function script(a: Act<Scene>) {
    let q = 0;
    await a.set((s) => {
      q = s.q;
      return {};
    });
    await a.wait(700);
    await a.click('field');
    await a.set({ focused: true });
    await a.wait(250);
    for (const char of QUESTIONS[q]!.answer) {
      await a.set((s) => ({ typed: s.typed + char }));
      await a.wait(140);
    }
    await a.wait(300);
    await a.click(beside(a, 'check'));
    await a.set({ checked: true, focused: false });
    await a.move(REST[a.layout], { duration: 700 });
    await a.wait(2200);
    await a.click(beside(a, 'next'));
    await a.set({ q: (q + 1) % QUESTIONS.length, typed: '', checked: false });
    await a.move(REST[a.layout]);
    await a.wait(600);
  }
</script>

<Stage
  width={600}
  height={320}
  compact={{ below: 520, width: 358, height: 304 }}
  {initial}
  {poster}
  {script}
  rest={REST}
  label={m['illo.quiz.label']()}
  class="illo-quiz"
>
  {#snippet children(s, layout)}
    {@const question = QUESTIONS[s.q]!}
    {@const bands = encodeBands(question.ohms)}
    <div class="ss-window quiz" data-layout={layout}>
      <div class="head">
        <div class="title">{m['illo.quiz.title']()}</div>
        <div class="dots" aria-hidden="true">
          {#each { length: 5 } as _, i (i)}
            <Bar w={i < 2 ? 18 : 10} h={6} tone={i < 2 ? 5 : 3} />
          {/each}
        </div>
      </div>
      <div class="body">
        <svg
          class="resistor"
          viewBox="0 0 300 64"
          width={layout === 'wide' ? 280 : 260}
          aria-hidden="true"
        >
          <line x1="0" y1="32" x2="300" y2="32" class="lead" />
          <rect x="70" y="6" width="160" height="52" rx="22" class="resistor-body" />
          {#each bands as colour, i (i)}
            <rect
              x={i === 3 ? 196 : 96 + i * 24}
              y="6"
              width="12"
              height="52"
              style:fill={BAND_SWATCHES[colour]}
              class="band"
            />
          {/each}
        </svg>
        <div class="label">{m['quiz.bands.answerLabel']()}</div>
        <div class="answer">
          <div class="field" data-target="field" data-focused={s.focused ? '' : undefined}>
            <span>{s.typed}</span>{#if s.focused}<span class="caret"></span>{/if}
          </div>
          <span class="ss-btn primary" data-target="check">{m['quiz.bands.check']()}</span>
        </div>
        <div class="feedback" data-open={s.checked ? '' : undefined}>
          <div class="feedback-inner">
            <div class="feedback-row">
              <span class="tick"><Check /></span>
              <span class="right">
                {m['quiz.bands.right']({ value: formatSi(question.ohms, 'Ω', 2, locale) })}
              </span>
              <span class="ss-btn" data-target="next">{m['quiz.next']()}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
    {#if layout === 'wide'}
      <div class="ss-satellite bands" data-open={s.checked ? '' : undefined}>
        {#each explainBands(bands) as meaning, i (i)}
          <div class="band-row">
            <span class="swatch" style:background={BAND_SWATCHES[meaning.colour]}></span>
            <span class="band-name">{COLOURS[meaning.colour]?.()}</span>
            <span class="band-value">{reading(meaning)}</span>
          </div>
        {/each}
      </div>
    {/if}
  {/snippet}
</Stage>

<style>
  .quiz {
    left: 40px;
    top: 40px;
    width: 400px;
    height: 320px;
  }

  .quiz[data-layout='compact'] {
    left: 16px;
    top: 16px;
    width: 400px;
    height: 340px;
  }

  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 14px 20px;
    border-bottom: 1px solid var(--ss-line);
  }

  .quiz[data-layout='compact'] .head {
    padding-right: 74px;
  }

  .title {
    font-size: 15px;
    font-weight: 700;
  }

  .dots {
    display: flex;
    gap: 8px;
  }

  .body {
    display: grid;
    justify-items: start;
    padding: 20px;
  }

  .resistor {
    display: block;
    margin-bottom: 18px;
  }

  .lead {
    stroke: var(--color-illo-lead);
    stroke-width: 4;
  }

  .resistor-body {
    fill: var(--color-illo-resistor);
  }

  .band {
    transition: fill 0.45s ease;
  }

  .label {
    margin-bottom: 6px;
    color: var(--ss-text);
    font-size: 12px;
    font-weight: 600;
  }

  .answer {
    display: flex;
    gap: 10px;
    align-items: center;
  }

  .field {
    display: flex;
    align-items: center;
    width: 180px;
    height: 32px;
    padding: 0 10px;
    border: 1px solid var(--color-border-strong);
    border-radius: var(--radius-md);
    background: var(--ss-surface);
    font-size: 14px;
    transition: box-shadow 0.2s ease;
  }

  .quiz[data-layout='compact'] .field {
    width: 150px;
  }

  .field[data-focused] {
    box-shadow: 0 0 0 2px var(--color-focus);
  }

  .caret {
    width: 1.5px;
    height: 16px;
    margin-left: 1px;
    background: var(--color-text);
    animation: blink 1s steps(1) infinite;
  }

  @keyframes blink {
    50% {
      opacity: 0;
    }
  }

  .ss-btn {
    height: 32px;
  }

  .feedback {
    display: grid;
    grid-template-rows: 0fr;
    transition: grid-template-rows 0.4s var(--ss-ease) 0.15s;
  }

  .feedback[data-open] {
    grid-template-rows: 1fr;
    transition-delay: 0s;
  }

  .feedback-row {
    opacity: 0;
    transition: opacity 0.15s ease;
  }

  .feedback[data-open] .feedback-row {
    opacity: 1;
    transition: opacity 0.3s ease 0.3s;
  }

  /* The band-by-band reading: arrives with the answer, straddling the Quiz's right edge. */
  .bands {
    left: 316px;
    top: 130px;
    width: 244px;
    display: grid;
    padding: 6px 14px;
    opacity: 0;
    transform: translateY(8px);
    will-change: transform;
    transition:
      opacity 0.25s ease,
      transform 0.35s var(--ss-ease);
  }

  .bands[data-open] {
    opacity: 1;
    transform: none;
    transition-delay: 0.35s;
  }

  .band-row {
    display: grid;
    grid-template-columns: 12px 1fr auto;
    gap: 10px;
    align-items: center;
    padding: 8px 0;
  }

  .band-row + .band-row {
    border-top: 1px solid var(--ss-line);
  }

  .swatch {
    width: 12px;
    height: 12px;
    border-radius: 3px;
    box-shadow: inset 0 0 0 1px var(--ss-ink-4);
  }

  .band-value {
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }

  .feedback-inner {
    min-height: 0;
    overflow: hidden;
  }

  .feedback-row {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-top: 12px;
    padding: 8px 8px 8px 12px;
    border-radius: var(--radius-md);
    background: var(--color-accent-soft);
  }

  .tick {
    display: grid;
    flex: none;
    place-items: center;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: var(--color-success);
    color: var(--color-surface);
  }

  .right {
    font-weight: 700;
    white-space: nowrap;
  }
</style>
