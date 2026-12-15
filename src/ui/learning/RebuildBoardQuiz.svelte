<!--
  Rebuild the board (#183): Assembly's take-apart-and-solder (ADR-0036) for a
  board's own parts. Every part with leads starts in the tray; pick one up,
  put it on its outline the right way round, then solder each joint. The
  shortest time is kept. Fully keyboard (ADR-0028): the tray and solder
  buttons, then on the board the arrow keys move between empty outlines, R
  turns the part and Enter puts it down.
-->
<script lang="ts">
  import { onDestroy } from 'svelte';
  import type { RebuildBoardQuiz } from '../../learning/content/types';
  import { RebuildRound, type RebuildPart } from '../../learning/quiz/rebuild-board';
  import { definitions, featureCentre, type ComponentDefinition } from '../../model';
  import { m } from '../../paraglide/messages.js';
  import LoadingIndicator from '../loading/LoadingIndicator.svelte';
  import { CONTENT_STEPS } from '../loading/steps';
  import BoardStage from '../boards/BoardStage.svelte';
  import { featureName } from '../featureText';
  import { currentLocale } from '../i18n';
  import { formatClock } from './exam-timer.svelte';
  import { learningMode } from './mode.svelte';
  import { progress } from './progress.svelte';

  interface Props {
    id: string;
    onClose: () => void;
  }
  let { id, onClose }: Props = $props();

  let quiz = $state.raw<RebuildBoardQuiz | null>(null);
  let board = $state.raw<ComponentDefinition | null>(null);
  let title = $state('');
  let failed = $state(false);
  let round = $state.raw<RebuildRound | null>(null);
  let tick = $state(0);
  let feedback = $state('');
  /** The part in hand, and whether it's turned half round. */
  let holding = $state<string | null>(null);
  let turned = $state(false);
  /** The outline the keyboard focus ring is on. */
  let focused = $state<string | null>(null);
  let focusNote = $state('');
  let heading = $state<HTMLElement | null>(null);
  let stageHost = $state<HTMLElement | null>(null);
  let started = 0;
  let elapsed = $state(0);
  let clock: ReturnType<typeof setInterval> | null = null;

  function startClock() {
    stopClock();
    started = performance.now();
    elapsed = 0;
    clock = setInterval(() => (elapsed = (performance.now() - started) / 1000), 500);
  }

  function stopClock() {
    if (clock !== null) clearInterval(clock);
    clock = null;
  }

  onDestroy(stopClock);

  /** Which of CONTENT_STEPS the content is on while it loads. */
  let loadStep = $state(1);

  $effect(() => {
    let cancelled = false;
    loadStep = 1;
    void import('../../learning/content/loader')
      .then(({ loadContent }) => {
        loadStep = 2;
        return loadContent('quizzes', id, currentLocale());
      })
      .then((loaded) => {
        if (cancelled || loaded.item.type !== 'rebuild-board') return;
        const def = definitions.requireComponent(loaded.item.board);
        quiz = loaded.item;
        board = def;
        title = loaded.text.title ?? '';
        round = new RebuildRound(def);
        startClock();
        queueMicrotask(() => heading?.focus());
      })
      .catch(() => {
        if (!cancelled) failed = true;
      });
    return () => {
      cancelled = true;
    };
  });

  const view = $derived.by(() => {
    void tick;
    if (!round) return null;
    return {
      tray: round.tray,
      placed: round.placedCount,
      parts: round.parts.length,
      soldered: round.solderedCount,
      joints: round.jointCount,
      finished: round.finished,
      /** Placed parts with joints left to solder. */
      toSolder: round.parts.filter(
        (p) =>
          round!.footprintOf(p.feature.id) !== null &&
          round!.solderedJoints(p.feature.id) < p.joints,
      ),
      empty: round.parts
        .filter((p) => round!.partOn(p.feature.id) === null)
        .map((p) => p.feature.id),
    };
  });

  const hidden = $derived(view?.tray.map((p) => p.feature.id) ?? []);
  const best = $derived(progress.record.completed.quizzes[id]?.bestTime);

  /** Empty outlines in reading order, for the arrow keys. */
  const outlines = $derived.by(() => {
    const empty = new Set(view?.empty ?? []);
    return (board?.boardBody?.features ?? [])
      .filter((f) => empty.has(f.id))
      .map((f) => ({ id: f.id, c: featureCentre(f) }))
      .sort((a, b) => a.c.z - b.c.z || a.c.x - b.c.x)
      .map((f) => f.id);
  });

  const nameOf = (partId: string) => {
    const part = round?.part(partId);
    return part ? featureName(part.feature) : '';
  };

  function pickUp(part: RebuildPart) {
    holding = part.feature.id;
    turned = false;
    feedback = m['quiz.rebuild.holding']({ name: featureName(part.feature), degrees: 0 });
    focused = outlines[0] ?? null;
    focusNote = focused ? m['quiz.rebuild.outline']({ n: 1, total: outlines.length }) : '';
    stageHost?.querySelector<HTMLCanvasElement>('canvas')?.focus();
  }

  function turn() {
    if (!holding) return;
    turned = !turned;
    feedback = m['quiz.rebuild.holding']({ name: nameOf(holding), degrees: turned ? 180 : 0 });
  }

  function putBack() {
    holding = null;
    turned = false;
    focused = null;
    feedback = '';
  }

  function placeOn(footprintId: string | null) {
    if (!round || !holding || footprintId === null) return;
    const name = nameOf(holding);
    const verdict = round.place(holding, footprintId, turned);
    if (verdict.ok) {
      const part = round.part(holding)!;
      feedback = m['quiz.rebuild.placed']({ name, count: part.joints });
      holding = null;
      turned = false;
      focused = null;
    } else if (verdict.reason === 'reversed') feedback = m['quiz.rebuild.reversed']({ name });
    else if (verdict.reason === 'taken')
      feedback = m['quiz.rebuild.taken']({ other: nameOf(verdict.other) });
    else feedback = m['quiz.rebuild.wrongPlace']({ name, other: nameOf(verdict.other) });
    tick++;
  }

  function solder(part: RebuildPart, all: boolean) {
    if (!round) return;
    if (all) round.solderAll(part.feature.id);
    else round.solder(part.feature.id);
    const done = round.solderedJoints(part.feature.id);
    const name = featureName(part.feature);
    feedback =
      done === part.joints
        ? m['quiz.rebuild.allSoldered']({ name })
        : m['quiz.rebuild.soldered']({ name, done, count: part.joints });
    tick++;
    if (round.finished) finish();
  }

  function finish() {
    stopClock();
    elapsed = (performance.now() - started) / 1000;
    const time = Math.round(elapsed * 10) / 10;
    void progress.complete('quizzes', id, { score: 1, exam: learningMode.exam, time });
  }

  function onKeydown(event: KeyboardEvent) {
    if (!holding) return;
    const order = outlines;
    const index = focused === null ? -1 : order.indexOf(focused);
    let next: number | null = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown')
      next = index < 0 ? 0 : (index + 1) % order.length;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp')
      next = index < 0 ? order.length - 1 : (index - 1 + order.length) % order.length;
    else if (event.key === 'r' || event.key === 'R') {
      event.preventDefault();
      turn();
      return;
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      placeOn(focused);
      return;
    } else if (event.key === 'Escape') {
      event.preventDefault();
      putBack();
      return;
    }
    if (next === null || order.length === 0) return;
    event.preventDefault();
    focused = order[next] ?? null;
    focusNote = m['quiz.rebuild.outline']({ n: next + 1, total: order.length });
  }

  function restart() {
    if (!board) return;
    round = new RebuildRound(board);
    putBack();
    startClock();
    tick++;
  }

  const uid = $props.id();
</script>

<article class="rebuild" aria-labelledby="{uid}-title" data-testid="rebuild-board">
  <button type="button" class="back" onclick={onClose}>{m['quiz.back']()}</button>
  {#if failed}
    <p role="alert">{m['learning.loadFailed']()}</p>
  {:else if !quiz || !board || !view}
    <LoadingIndicator
      title={m['loading.quiz']()}
      detail={CONTENT_STEPS[loadStep - 1]?.()}
      step={loadStep}
      steps={CONTENT_STEPS.length}
    />
  {:else}
    <h1 id="{uid}-title" tabindex="-1" bind:this={heading}>{title}</h1>
    <p class="intro">{m['quiz.rebuild.intro']()}</p>
    <div class="bar">
      <p class="progress" data-testid="rebuild-progress">
        {m['quiz.rebuild.progress']({
          placed: view.placed,
          parts: view.parts,
          soldered: view.soldered,
          joints: view.joints,
        })}
      </p>
      <p class="time" data-testid="rebuild-time">
        <span aria-hidden="true">⏱</span>
        {formatClock(elapsed)}
      </p>
      {#if best !== undefined}
        <p class="best">{m['quiz.bestTime']({ time: formatClock(best) })}</p>
      {/if}
    </div>

    {#if view.finished}
      <section class="done" role="status" data-testid="rebuild-complete">
        <h2>{m['quiz.rebuild.complete']()}</h2>
        <p>{m['quiz.rebuild.completeBody']({ time: formatClock(elapsed) })}</p>
        <button type="button" class="primary" onclick={restart}>{m['quiz.rebuild.again']()}</button>
      </section>
    {/if}

    <p class="feedback" role="status" aria-live="polite" data-testid="rebuild-feedback">
      {feedback}
    </p>

    <div class="work">
      <div class="stage" bind:this={stageHost}>
        <p class="help" id="{uid}-help">{m['quiz.rebuild.trayHelp']()}</p>
        <BoardStage
          definition={board}
          name="rebuild"
          controls="views"
          {hidden}
          focus={holding ? focused : null}
          describedby="{uid}-help"
          onpick={(featureId) => placeOn(featureId)}
          onkeydown={onKeydown}
        />
        <p class="visually-hidden" aria-live="polite" data-testid="rebuild-focus" data-on={focused}>
          {focusNote}
        </p>
      </div>

      <div class="side">
        <section aria-labelledby="{uid}-tray" data-testid="rebuild-tray">
          <h2 id="{uid}-tray">{m['quiz.rebuild.tray']()}</h2>
          {#if view.tray.length === 0}
            <p>{m['quiz.rebuild.trayEmpty']()}</p>
          {:else}
            <ul>
              {#each view.tray as part (part.feature.id)}
                <li>
                  <button
                    type="button"
                    data-part={part.feature.id}
                    aria-pressed={holding === part.feature.id}
                    onclick={() => pickUp(part)}
                  >
                    {m['quiz.rebuild.pick']({ name: featureName(part.feature) })}
                  </button>
                </li>
              {/each}
            </ul>
          {/if}
          {#if holding}
            <div class="hand">
              <button type="button" data-testid="rebuild-turn" onclick={turn}>
                {m['quiz.rebuild.turn']()}
              </button>
              <button type="button" onclick={putBack}>{m['quiz.rebuild.putBack']()}</button>
            </div>
          {/if}
        </section>

        {#if view.toSolder.length > 0}
          <section aria-labelledby="{uid}-solder" data-testid="rebuild-solder">
            <h2 id="{uid}-solder">{m['quiz.rebuild.solderHeading']()}</h2>
            <ul>
              {#each view.toSolder as part (part.feature.id)}
                {@const done = round?.solderedJoints(part.feature.id) ?? 0}
                <li class="joint">
                  <button
                    type="button"
                    data-solder={part.feature.id}
                    onclick={() => solder(part, false)}
                  >
                    {m['quiz.rebuild.solder']({
                      name: featureName(part.feature),
                      done,
                      count: part.joints,
                    })}
                  </button>
                  <button
                    type="button"
                    data-solder-rest={part.feature.id}
                    onclick={() => solder(part, true)}
                  >
                    {m['quiz.rebuild.solderRest']({ name: featureName(part.feature) })}
                  </button>
                </li>
              {/each}
            </ul>
          </section>
        {/if}
      </div>
    </div>
  {/if}
</article>

<style>
  .rebuild {
    display: grid;
    gap: var(--space-3);
  }

  .back {
    justify-self: start;
  }

  h1 {
    margin: 0;
    font-size: var(--font-size-xl);
  }

  h1:focus {
    outline: none;
  }

  h2 {
    margin: 0 0 var(--space-2);
    font-size: var(--font-size-md);
  }

  .intro,
  .feedback,
  .help {
    margin: 0;
  }

  .feedback {
    min-height: 1.5em;
  }

  .help {
    margin-bottom: var(--space-2);
    font-size: var(--font-size-sm);
    color: var(--color-text-muted);
  }

  .bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2) var(--space-4);
  }

  .bar p {
    margin: 0;
  }

  .progress {
    font-weight: 700;
  }

  .time {
    font-variant-numeric: tabular-nums;
  }

  .work {
    display: grid;
    gap: var(--space-4);
  }

  @media (min-width: 60rem) {
    .work {
      grid-template-columns: minmax(0, 3fr) minmax(16rem, 2fr);
      align-items: start;
    }
  }

  .side {
    display: grid;
    gap: var(--space-4);
  }

  ul {
    display: grid;
    gap: var(--space-1);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .joint,
  .hand {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1);
  }

  .hand {
    margin-top: var(--space-2);
  }

  /* The part in hand: tint, edge and bar, not colour alone. */
  button[aria-pressed='true'] {
    border-color: var(--color-accent);
    background: var(--color-accent-soft);
    box-shadow: inset 0 -3px 0 var(--color-accent);
    font-weight: 650;
  }

  .done {
    padding: var(--space-3);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    background: var(--color-surface);
  }

  .done p {
    margin: 0 0 var(--space-2);
  }
</style>
