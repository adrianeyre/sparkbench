<!--
  The Missions page's hero illustration (ADR-0047): the last step of Light an
  LED. The cursor presses Run, the LED glows, its current shows beside it and
  the Mission panel opens its "Mission complete!" note. Reset puts it back.
  Corner-bleed layout: the Bench window inset top and left, off the right and
  bottom of the stage.
-->
<script lang="ts">
  import { m } from '../../paraglide/messages.js';
  import { currentLocale } from '../i18n';
  import { formatSi } from '../simulation/format';
  import Bar from '../stageshow/Bar.svelte';
  import Stage from '../stageshow/Stage.svelte';
  import type { Act } from '../stageshow/act';
  import Breadboard from './Breadboard.svelte';
  import Check from './Check.svelte';

  interface Scene {
    running: boolean;
    done: boolean;
  }

  const initial: Scene = { running: false, done: false };
  const poster: Scene = { running: true, done: true };
  const REST = { wide: { x: 300, y: 250 }, compact: { x: 250, y: 330 } };
  // 9 V less the red LED's 1.8 V, across the Mission's 470 Ω resistor (content/missions/light-an-led).
  const current = formatSi(7.2 / 470, 'A', 2, currentLocale());

  async function script(a: Act<Scene>) {
    await a.wait(700);
    await a.move('run');
    await a.wait(180);
    await a.click();
    await a.set({ running: true });
    await a.move(REST[a.layout], { duration: 700 });
    await a.wait(500);
    await a.set({ done: true });
    await a.wait(2600);
    await a.click('reset');
    await a.set({ running: false });
    await a.wait(220);
    await a.set({ done: false });
    await a.move(REST[a.layout]);
    await a.wait(900);
  }
</script>

<Stage
  width={600}
  height={320}
  compact={{ below: 520, width: 358, height: 380 }}
  {initial}
  {poster}
  {script}
  rest={REST}
  label={m['illo.missions.label']()}
  class="illo-missions"
>
  {#snippet children(s, layout)}
    <div class="ss-window bench" data-layout={layout}>
      <div class="toolbar">
        <span class="ss-btn primary run" data-target="run">
          <span class="swap" data-on={s.running ? '' : undefined}>
            <span class="a">▸ {m['run.run']()}</span>
            <span class="b">❚❚ {m['run.pause']()}</span>
          </span>
        </span>
        <span class="ss-btn" data-target="reset">■ {m['run.reset']()}</span>
        <span class="tools">
          <Bar w={46} h={8} tone={3} />
          <Bar w={36} h={8} tone={3} />
          {#if layout === 'wide'}<Bar w={54} h={8} tone={3} />{/if}
        </span>
      </div>
      <div class="body">
        <div class="panel">
          <div class="eyebrow">{m['mission.stepOf']({ n: 2, total: 2 })}</div>
          <div class="title">{m['illo.missions.title']()}</div>
          <div class="step">{m['illo.missions.step']()}</div>
          <div class="complete" data-open={s.done ? '' : undefined}>
            <div class="complete-inner">
              <div class="complete-row">
                <span class="tick"><Check /></span>
                <span>
                  <span class="complete-title">{m['mission.complete']()}</span>
                  <span class="complete-text">{m['illo.missions.done']()}</span>
                </span>
              </div>
            </div>
          </div>
          {#if layout === 'wide'}
            <div class="filler">
              <Bar w={132} tone={2} />
              <Bar w={96} tone={2} />
            </div>
          {/if}
        </div>
        <div class="bench-view">
          <div class="board-wrap">
            <!-- The 470 Ω the Mission ends with -->
            <Breadboard
              ohms={470}
              brightness={s.running ? 0.85 : 0}
              columns={layout === 'wide' ? 24 : 22}
              scale={layout === 'wide' ? 1.3 : 1.15}
              readout={current}
            />
          </div>
        </div>
      </div>
    </div>
  {/snippet}
</Stage>

<style>
  .bench {
    left: 40px;
    top: 40px;
    width: 640px;
    height: 360px;
    display: flex;
    flex-direction: column;
  }

  .bench[data-layout='compact'] {
    left: 16px;
    top: 16px;
    width: 400px;
    height: 420px;
  }

  .toolbar {
    display: flex;
    flex: none;
    align-items: center;
    gap: 8px;
    height: 48px;
    padding: 0 12px;
    border-bottom: 1px solid var(--ss-line);
  }

  .tools {
    display: flex;
    align-items: center;
    gap: 14px;
    margin-left: 10px;
    padding-left: 14px;
    border-left: 1px solid var(--ss-line);
    height: 20px;
  }

  /* The Run button's label changes on itself: Run crossfades to Pause. */
  .swap {
    display: grid;
  }

  .swap > span {
    grid-area: 1 / 1;
    transition: opacity 0.25s ease;
  }

  .swap .b,
  .swap[data-on] .a {
    opacity: 0;
  }

  .swap[data-on] .b {
    opacity: 1;
  }

  .body {
    display: grid;
    grid-template-columns: 210px 1fr;
    flex: 1;
    min-height: 0;
  }

  .bench[data-layout='compact'] .body {
    grid-template-columns: 1fr;
    grid-template-rows: auto 1fr;
  }

  .panel {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 16px 24px;
    border-right: 1px solid var(--ss-line);
  }

  .bench[data-layout='compact'] .panel {
    padding: 12px 24px 14px;
    border-right: 0;
    border-bottom: 1px solid var(--ss-line);
  }

  .eyebrow {
    color: var(--ss-text);
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }

  .title {
    font-size: 16px;
    font-weight: 700;
    letter-spacing: -0.01em;
  }

  .step {
    color: var(--ss-text-strong);
  }

  /* Opens like Stageshow's Collapse: the height first, the note fading in once the edge has passed. */
  .complete {
    display: grid;
    grid-template-rows: 0fr;
    transition: grid-template-rows 0.4s var(--ss-ease) 0.15s;
  }

  .complete[data-open] {
    grid-template-rows: 1fr;
    transition-delay: 0s;
  }

  .complete-row {
    opacity: 0;
    transition: opacity 0.15s ease;
  }

  .complete[data-open] .complete-row {
    opacity: 1;
    transition: opacity 0.3s ease 0.3s;
  }

  .complete-inner {
    min-height: 0;
    overflow: hidden;
  }

  .complete-row {
    display: flex;
    gap: 10px;
    margin-top: 8px;
    padding: 10px 12px;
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

  .complete-title {
    display: block;
    font-weight: 700;
  }

  .complete-text {
    display: block;
    margin-top: 3px;
    color: var(--ss-text);
    font-size: 12px;
  }

  .filler {
    display: flex;
    flex-direction: column;
    gap: 9px;
    margin-top: 14px;
  }

  .bench-view {
    position: relative;
    overflow: hidden;
    background: var(--ss-canvas);
  }

  .board-wrap {
    position: absolute;
    left: 22px;
    top: 24px;
  }

  .bench[data-layout='compact'] .board-wrap {
    left: 16px;
    top: 16px;
  }
</style>
